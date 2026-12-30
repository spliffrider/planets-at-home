import {test} from "node:test";
import assert from "node:assert/strict";
import {research, fingerprint, verifiedReviews, validateReport} from "../lib/research.mjs";
import {localResearchStore} from "../lib/local-research.mjs";
import {researchSignals, findCandidates} from "../public/candidates.js";
import {Invalid} from "../lib/queue.mjs";
import {researchHandler} from "../api/research.js";
import {readFileSync} from "node:fs";

const {report,review}=JSON.parse(readFileSync(new URL("../research/toi-2573.json",import.meta.url)));
const fixture=()=>({id:report.receipt,source:report.source_id,submitted:1,report:{result:{verdict:"No convincing signal"}}});
const post=(store,body)=>research(store,{method:"POST",body});
const get=(store,query={})=>research(store,{method:"GET",query});
const rejected=status=>e=>e instanceof Invalid && e.status===status;
function setup(rows=[fixture()]){
  return localResearchStore({read:async()=>({rows})},new Map(),()=>{},()=>100);
}

test("a negative Gaia receipt can gain a separate, reviewed TESS entry only after delivery", async()=>{
  const original=fixture(),store=setup([original]);
  assert.deepEqual((await get(store)).rows,[]);
  const rec=await post(store,report);
  assert.equal(rec.status,"reviewed");
  assert.equal(rec.review.target,"TOI 2573.01");
  assert.equal(rec.review.classification,"Known candidate");
  assert.equal(rec.report.receipt,original.id);
  assert.equal(rec.report.period_days,4.581426042323348);
  assert.deepEqual(rec.report.checks.map(x=>[x.sector,x.covered,x.dips]),[[68,3,3],[95,3,3]]);
  assert.equal(rec.report.credit,"sensiburner");
  assert.deepEqual(await post(store,Object.fromEntries(Object.entries(report).reverse())),rec);
  assert.deepEqual(await get(store,{id:rec.id}),rec);
  assert.deepEqual((await get(store)).rows,[rec]);
  const board=researchSignals([rec]);
  assert.equal(board[0].hits,6);
  assert.equal(board[0].covered,6);
  for(const name of ["TOI 2573.01","toi-2573.01","tic160037058","sensiburner",report.source_id])
    assert.equal(findCandidates(board,name).length,1,name);
  assert.deepEqual(original,fixture());
});

test("no scores, credit, sector summaries or links can promote an unreviewed submission",async()=>{
  const store=setup();
  const anon=structuredClone(report);
  delete anon.credit;
  for(const r of [anon,{...report,period_days:2.6},{...report,credit:"Another"},
    {...report,checks:report.checks.map(q=>({...q,median_ppt:88}))}]){
    const row=await post(store,r);
    assert.equal(row.status,"pending");
    assert.ok(!row.review);
    assert.deepEqual(await get(store,{id:row.id}),row);
    assert.deepEqual(researchSignals([row]),[]);
  }
  assert.deepEqual((await get(store)).rows,[]);
  for(const change of [{review},{status:"reviewed"},{credit:"anon"},{credit:"<b>"},{credit:"N_4-Z-1"},
    {receipt:"1"},{link:"https://invalid.invalid"},{period_days:null},{source_id:1},{tic:"-3"},{training:[]},
    {duration_days:2},{epoch_btjd:Infinity},{training:report.training.slice().reverse()},
    {checks:[]},{checks:[report.checks[0],report.checks[0]]}]){
    await assert.rejects(post(store,{...report,...change}),rejected(400));
  }
  for(const change of [{sha256:"s"},{covered:0},{dips:4},{sector:1},{sector:"68"},{median_ppt:null}]){
    await assert.rejects(post(store,{...report,checks:[{...report.checks[0],...change}]}),rejected(400));
  }
  await assert.rejects(post(store,{...report,source_id:"123"}),rejected(409));
  await assert.rejects(post(setup([]),report),rejected(404));
  await assert.rejects(get(store,{id:"0".repeat(64)}),rejected(404));
  await assert.rejects(get(store,{id:"1"}),rejected(400));
  await assert.rejects(get(store,{all:"true"}),rejected(400));
  assert.equal((await post(store,report)).status,"reviewed");
  assert.deepEqual(await post(store,report),await get(store,{id:fingerprint(report)}));
});

test("the review fails closed if the stored bytes or supporting measurements disagree",async()=>{
  const rec=await post(setup(),report);
  for(const changed of [{...rec.report,period_days:5},{...rec.report,credit:"wrong"}]){
    await assert.rejects(get({readResearch:async()=>({rows:[{...rec,report:changed}]})}),rejected(503));
  }
  const bad=structuredClone(review);
  bad.events[0].depth_ppt=-10;
  assert.throws(()=>verifiedReviews([{report,review:bad}]));
  for(const change of [{check_uris:Array(2).fill(review.check_uris[0])},
    {check_uris:review.check_uris.map(x=>x.replace(report.tic,"160037059"))},{refined_depth_pct:0},
    {events:review.events.slice().reverse()},{refined_duration_hours:0},{private_note:"never expose"}])
    assert.throws(()=>verifiedReviews([{report,review:{...review,...change}}]));
  assert.throws(()=>verifiedReviews([{report,review},{report,review}]));
  const noData={...report,checks:[{...report.checks[0],covered:0,dips:0,median_ppt:null}]};
  assert.doesNotThrow(()=>validateReport(noData));
  assert.throws(()=>verifiedReviews([{report:noData,review}]));
});

test("parallel retries share one receipt and no-coverage results remain pending", async()=>{
  const store=setup();
  const [a,b]=await Promise.all([post(store,report),post(store,report)]);
  assert.deepEqual(a,b);
  const gaps={...report,checks:report.checks.map(x=>({...x,covered:0,dips:0,median_ppt:null}))};
  const received=await post(store,gaps);
  assert.equal(received.status,"pending");
  assert.deepEqual((await get(store,{id:received.id})).report,gaps);
  assert.deepEqual((await get(store)).rows,[a]);
});

test("anonymous submissions keep their own credit choice and never inherit the original byline",async()=>{
  const parent=fixture();
  parent.report.credit="GaiaAnalyst";
  const {credit,...anon}=report;
  const store=setup([parent]);
  const submission=await post(store,anon);
  assert.equal(Object.hasOwn(submission.report,"credit"),false);
  assert.equal(parent.report.credit,"GaiaAnalyst");
  assert.equal(submission.status,"pending");
  assert.notEqual(fingerprint(report),submission.id);
  const blocked={...report,credit:"N_4-Z-1"};
  const id=fingerprint(blocked);
  const hidden=await get({readResearch:async()=>({rows:[{id,submitted:submission.submitted,
    report:blocked,internal:"private"}]})},{id});
  assert.equal(Object.hasOwn(hidden.report,"credit"),false);
  assert.equal(Object.hasOwn(hidden,"internal"),false);
});

test("HTTP errors distinguish invalid requests, throttling and outages without disclosing internals",async()=>{
  async function send(change,store=setup()){
    const res={headers:{},setHeader(k,v){this.headers[k]=v},end(b){this.result=JSON.parse(b)}};
    await researchHandler({method:"POST",body:report,headers:{"content-type":"application/json"},...change},res,store);
    return res;
  }
  assert.equal((await send({headers:{"content-type":"text/plain"}})).statusCode,415);
  assert.equal((await send({body:{...report,extra:"x".repeat(4096)}})).statusCode,400);
  assert.equal((await send({method:"DELETE"})).statusCode,405);
  const rate=await send({},{writeResearch:async()=>({error:429})});
  assert.equal(rate.statusCode,429);
  assert.equal(rate.headers["Retry-After"],"300");
  const failure=await send({method:"GET"},{readResearch:async()=>{throw Error("private message")}});
  assert.equal(failure.statusCode,503);
  assert.doesNotMatch(failure.result.error,/private/);
  assert.equal(failure.headers["Cache-Control"],"private, no-store");
});
