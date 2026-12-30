import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID,createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {peers,compareTiming,peerPayload} from "../lib/peers.mjs";
import {measured,checkWindows,fileList} from "../lib/peer-data.mjs";
import {localPeers} from "../lib/local-peers.mjs";
import {research,fingerprint,clientHash} from "../lib/research.mjs";
import {Invalid} from "../lib/invalid.mjs";

const {report,review}=JSON.parse(readFileSync(new URL("../research/toi-2573.json",import.meta.url)));
const {credit,method,receipt,...measurements}=report;
const finding={...measurements,concern:"none"};
const claim=(name)=>({action:"claim",agent:randomUUID(),key:randomUUID(),...(name?{credit:name}:{})});
const checkCode=n=>e=>e instanceof Invalid && e.status===n;
const none={...finding,period_days:null,epoch_btjd:null,duration_days:null,
  checks:finding.checks.map(q=>({...q,covered:0,dips:0,median_ppt:null}))};

test("the public calibration data reproduce the original six measurements",()=>{
  const files=fileList(finding);
  assert.equal(files.length,4);
  for(const file of files){
    const bytes=readFileSync(new URL("../public"+file.path,import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"),file.sha256);
    const lines=bytes.toString().trim().split(/\r?\n/);
    assert.equal(lines.shift(),"btjd,flux");
    assert.equal(lines.length,file.rows);
    if(file.product!=="QLP")continue;
    const m=measured(lines.map(l=>l.split(",").map(Number)),file.cadence_days,finding);
    assert.equal(m.dips,3);
    assert.equal(m.covered,3);
    assert.equal(+m.median_ppt.toFixed(6),finding.checks.find(q=>q.sector===file.sector).median_ppt);
  }
  assert.equal(checkWindows(finding,true),"windows checked");
  assert.equal(checkWindows(none,true),"no prediction");
  assert.throws(()=>checkWindows({...finding,period_days:2.55},true),checkCode(422));
  assert.equal(checkWindows({...finding,checks:finding.checks.map(q=>({...q,sha256:"f".repeat(64)}))}),"unverified files");
});

test("phase, aliases, data gaps and the possibility of stellar eclipses stay distinct",()=>{
  assert.equal(compareTiming(report,finding),"timing agrees");
  assert.equal(compareTiming(report,{...finding,epoch_btjd:report.epoch_btjd+2}),"different timing");
  assert.equal(compareTiming(report,{...finding,period_days:report.period_days*2}),"possible alias");
  assert.equal(compareTiming(report,{...finding,period_days:review.refined_period_days}),"timing agrees");
  assert.equal(compareTiming(report,{...finding,concern:"coverage"}),"inconclusive");
  assert.equal(compareTiming(report,{...finding,checks:[finding.checks[0]]}),"inconclusive");
  assert.equal(compareTiming(report,none),"no repeat");
});

test("private keys never enter the database and extra fields never cross the public API",async()=>{
  const raw=claim("Sky");
  const hashed=peerPayload(raw);
  assert.equal(hashed.client,clientHash(raw.agent));
  assert(!JSON.stringify(hashed).includes(raw.agent) && !JSON.stringify(hashed).includes(raw.key));
  for(const changed of [{credit:"anon"},{key:raw.agent},{key:"key"},{state:"yes"},{credit:"N_4-Z-1"}])
    assert.throws(()=>peerPayload({...raw,...changed}),checkCode(400));
  for(const changed of [{concern:"message"},{period_days:null},{credit:"Sky"},{...none,epoch_btjd:5}]){
    assert.throws(()=>peerPayload({...claim(),action:"submit",id:randomUUID(),finding:{...finding,...changed}}),checkCode(400));
  }
  const store={readPeer:async()=>({active:0,submitted:2,report,reviews:[finding],secret:"oops"})};
  assert.deepEqual(await peers(store,{method:"GET",query:{receipt:randomUUID()}}),
    {state:"sealed",active:0,submitted:2,open:1});
  await assert.rejects(peers(store,{method:"GET",query:{receipt:randomUUID(),all:"1"}}),checkCode(400));
  const author=randomUUID();
  await research({writePeerResearch:async r=>{
    assert.equal(r.client,clientHash(author));
    assert(!JSON.stringify(r).includes(author));
    return {...r,submitted:new Date().toISOString()};
  }},{method:"POST",body:report,headers:{"x-planets-installation":author}});
});

test("three outside installations can arrive together, release and finish a round",async t=>{
  const owner=claim(),analyst=claim();
  const parent={id:receipt,source:report.source_id,started:1,submitted:2,expires:3,
    client:clientHash(owner.agent),purpose:"first",report:{source_id:report.source_id,credit:"GaiaFirst"}};
  const id=fingerprint(report);
  const store=await localPeers({read:async()=>({rows:[parent]})},new Map([[id,{
    id,submitted:new Date().toISOString(),client:clientHash(analyst.agent),report
  }]]),"memory://");
  t.after(()=>store.close());
  const get=(query={})=>peers(store,{method:"GET",query});
  const send=body=>peers(store,{method:"POST",body});
  for(const conflict of [owner,analyst,claim("Sensiburner"),claim("gaiaFIRST")])
    assert.equal((await send(conflict)).state,"empty");
  const parties=[claim("Birch"),claim(),claim("Ocean"),claim("Sun")];
  const leases=await Promise.all(parties.map(send));
  assert.equal(leases.filter(s=>s.state==="assigned").length,3);
  assert.equal((await get()).open,0);
  const slots=leases.flatMap((s,i)=>s.state==="assigned"?[{input:parties[i],lease:s}]:[]);
  for(const {input,lease} of slots){
    assert.equal(lease.files.length,4);
    assert.deepEqual(lease,await send(input));
    assert.doesNotMatch(JSON.stringify(lease),/sensiburner|period_days|median_ppt|dips|concern|duration_days|signature|client|TOI 2573/i);
  }
  const out=slots.pop();
  await send({action:"release",key:out.input.key,agent:out.input.agent});
  const replacement=claim("NewStar");
  slots.push({input:replacement,lease:await send(replacement)});
  const submissions=slots.map(({input,lease},i)=>({action:"submit",agent:input.agent,key:input.key,id:lease.id,
    finding:[finding,{...finding,concern:"binary"},none][i]}));
  const first=await send(submissions[0]);
  assert.deepEqual(await send(submissions[0]),first);
  await assert.rejects(send({...submissions[0],finding:none}),checkCode(409));
  await send(submissions[1]);
  assert.deepEqual(await get({receipt:first.id}),{state:"sealed",active:1,submitted:2,open:0});
  await send(submissions[2]);
  const result=await get({research:id});
  assert.equal(result.state,"complete");
  assert.equal(result.agree,2);
  assert.deepEqual(result.issues,["binary"]);
  assert.equal(result.status,"Mixed results");
  assert.deepEqual(await get({receipt:first.id}),result);
  assert.deepEqual((await get()).closed,[id]);
  assert.equal((await send(claim("Extra"))).state,"empty");
});
