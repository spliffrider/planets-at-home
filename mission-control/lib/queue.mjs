import { createHash, randomInt, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { readFileSync } from "node:fs";
import { creditError } from "../public/name-policy.js";
import { archiveCredit } from "../public/archive-credit.js";

const catalog = JSON.parse(readFileSync(new URL("../public/sky.json",import.meta.url)));
export const ids = catalog.map(([id])=>id);
const minute = 60_000;
const method = "gaia-g-v1", release = "Gaia DR4";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-)4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const iso = t => new Date(t).toISOString();
const hash = (scope,key) => createHash("sha256").update(scope+":"+key).digest("hex");
export class Invalid extends Error {
  constructor(status,reason){
    super(reason);
    this.status=status;
    // Let both rolling start windows clear before retrying a refused claim.
    if(status===429)this.retryAfter=5*minute/1000;
  }
}
function requireThat(ok, code=400, reason="Invalid mission fields"){
  if (!ok) throw new Invalid(code,reason);
}
const fields = (o,names) => o && typeof o==="object" && !Array.isArray(o) &&
  isDeepStrictEqual(Object.keys(o).sort(),names.split(" ").sort());
const number = (v,lo,hi) => Number.isFinite(v) && v>=lo && v<=hi;
export function validate(report,source){
  const named=report!=null && Object.hasOwn(report,"credit");
  requireThat(fields(report,"release source_id method input_sha256 first_g_obs_time result"+(named?" credit":"")));
  if(named){
    const error=creditError(report.credit);
    requireThat(!error,400,error);
  }
  const r=report.result;
  requireThat(report.release===release && report.method===method && report.source_id===source &&
    typeof report.input_sha256==="string" && /^[0-9a-f]{64}$/.test(report.input_sha256) &&
    number(report.first_g_obs_time,-10000,50000) && r && typeof r==="object");
  let keys="verdict period_days epoch_day duration_days early_visits late_visits early_cycles late_cycles score";
  const trial=r.period_days!==null;
  if(trial) keys+=" early_depth_mmag late_covered_cycles"+(r.late_covered_cycles>=2?" late_depth_mmag":"");
  requireThat(fields(r,keys));
  for (const k of ["early","late"]) {
    const n=r[k+"_visits"], hit=r[k+"_cycles"];
    requireThat(Number.isInteger(n) && number(n,0,2048) && Number.isInteger(hit) && number(hit,0,n));
  }
  const total=r.early_visits+r.late_visits;
  requireThat(number(total,1,2048));
  const enough=total>=50 && r.early_visits>=30 && r.late_visits>=12;
  if(!trial){
    requireThat(r.score===null && r.epoch_day===null && r.duration_days===null &&
      r.early_cycles===0 && r.late_cycles===0 &&
      r.verdict===(enough?"No convincing signal":"Insufficient coverage"));
  }else{
    requireThat(enough && number(r.period_days,1,8) && number(r.epoch_day,0,r.period_days) &&
      Number.isFinite(r.duration_days) && Math.abs(r.duration_days-r.period_days*.04)<1e-8 &&
      r.early_cycles>=3 && number(r.score,0,r.early_cycles) && number(r.early_depth_mmag,4,50000) &&
      Number.isInteger(r.late_covered_cycles) && number(r.late_covered_cycles,r.late_cycles,r.late_visits));
    if(r.late_covered_cycles<2) requireThat(r.verdict==="Insufficient coverage");
    else {
      requireThat(number(r.late_depth_mmag,-50000,50000));
      if(r.verdict==="Repeat for review") requireThat(r.late_cycles>=2 &&
        r.late_cycles>=3*(r.late_covered_cycles-r.late_cycles) &&
        number(r.late_depth_mmag/r.early_depth_mmag,.5,2));
      else requireThat(r.verdict==="No reliable repeat");
    }
  }
}

// The database sees only hashed identifiers. Never forward a raw request body.
export function writePayload(body){
  const {key,action,agent,report}=body||{};
  requireThat(typeof key==="string" && uuid.test(key));
  const signature=hash("lease",key);
  if(action==="claim"){
    requireThat(fields(body,"action agent key") && typeof agent==="string" && uuid.test(agent) && agent!==key);
    return {action,signature,client:hash("installation",agent)};
  }
  if(action==="release"){
    requireThat(fields(body,"action key"));
    return {action,signature};
  }
  requireThat(action==="submit" && fields(body,"action key report") &&
    typeof report?.source_id==="string" && /^[1-9][0-9]{0,18}$/.test(report.source_id));
  validate(report,report.source_id); // The transaction checks the source against the lease as well.
  return {action,signature,report};
}

export function readOptions(query){
  requireThat(Object.values(query).every(v=>typeof v==="string"));
  if(!Object.keys(query).length)return {};
  if(Object.hasOwn(query,"candidates")){
    requireThat(fields(query,"candidates") && query.candidates==="all");
    return {candidates:"all"};
  }
  if(Object.hasOwn(query,"leaderboard")){
    requireThat(fields(query,"leaderboard") && query.leaderboard==="all");
    return {leaderboard:"all"};
  }
  if(query.receipt){
    requireThat(fields(query,"receipt")&&uuid.test(query.receipt),404,"Receipt not found");
    return {receipt:query.receipt};
  }
  if(query.export==="json"){
    requireThat(fields(query,"export") || (fields(query,"export after")&&uuid.test(query.after)));
    return {...query};
  }
  requireThat(["recent","all","open","active","done","flag"].includes(query.log) &&
    Object.keys(query).every(k=>["log","q","cell","offset"].includes(k)) &&
    /^[0-9]{0,19}$/.test(query.q??"") && /^[0-9]{1,9}$/.test(query.offset??"0"));
  const out={log:query.log,q:query.q||"",offset:Number(query.offset||0)};
  if(query.cell!==undefined){
    requireThat(/^[0-9]{1,4}$/.test(query.cell)&&Number(query.cell)<3072);
    out.cell=Number(query.cell);
  }
  return out;
}

function checkAnswer(data){
  const messages={400:"Invalid mission fields",404:"Receipt not found",409:"Claim conflict",
    410:"Claim has ended",429:"Queue busy. Try again later."};
  if(data?.error && Object.hasOwn(messages,data.error))throw new Invalid(Number(data.error),messages[data.error]);
  requireThat(data && typeof data==="object" && !Array.isArray(data) && !data.error,503,"Survey unavailable");
  return data;
}

// Recheck on read so a later rule can hide an abusive byline without rewriting
// the measurement, receipt or saved ledger. Never mutate the store's objects.
function publicCredit(row){
  if(!Object.hasOwn(row,"credit") || !creditError(row.credit))return row;
  const {credit,...rest}=row;
  return rest;
}
function publicRead(data){
  if(data.report)return {...data,report:publicCredit(data.report)};
  if(Array.isArray(data.reports))return {...data,reports:data.reports.map(publicRead)};
  if(Array.isArray(data.events))return {...data,events:data.events.map(publicCredit)};
  return data;
}

// Rank the complete set of currently displayable bylines, independent of the
// recent event list. Only these aggregate fields can cross the public API.
export function publicLeaderboard({asOf,returned,contributors}){
  const check=ok=>requireThat(ok,503,"Leaderboard unavailable");
  const timestamp=t=>typeof t==="string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(t);
  check(timestamp(asOf) && Number.isSafeInteger(returned) && returned>=0 && Array.isArray(contributors));
  const rows=[], names=new Set();
  let named=0;
  for(const item of contributors){
    if(creditError(item?.credit))continue;
    const {credit,reports,stars,visits,followups,latest,lastSubmitted}=item;
    check(!names.has(credit) && [reports,stars,visits,followups].every(Number.isSafeInteger) &&
      reports>0 && stars>0 && stars<=reports && visits>=reports && followups>=0 && followups<=reports &&
      typeof latest==="string" && uuid.test(latest) && timestamp(lastSubmitted));
    names.add(credit);
    named+=reports;
    rows.push({credit,reports,stars,visits,followups,latest,lastSubmitted});
  }
  check(named<=returned);
  rows.sort((a,b)=>b.reports-a.reports || (a.credit<b.credit?-1:a.credit>b.credit?1:0));
  // Competition ranking. A tie shares the place and skips the next one.
  rows.forEach((row,i)=>{
    row.rank=row.reports===rows[i-1]?.reports?rows[i-1].rank:i+1;
    if(row.credit===archiveCredit.nickname)row.archive=archiveCredit.work;
  });
  return {asOf,returned,named,contributors:rows};
}

export async function survey(store,{method:verb,query={},body}){
  if(verb==="GET"){
    const opts=readOptions(query);
    const data=checkAnswer(await store.readSurvey(opts));
    if(opts.candidates){
      requireThat(fields(data,"asOf reports") && Array.isArray(data.reports) &&
        data.reports.every(r=>fields(r,"id source_id purpose started state submitted report") &&
          r.state==="submitted" && r.report?.source_id===r.source_id),503,"Candidate reports unavailable");
    }
    return opts.leaderboard?publicLeaderboard(data):publicRead(data);
  }
  requireThat(verb==="POST",405,"Use GET or POST");
  const payload=writePayload(body);
  const a=checkAnswer(await store.writeSurvey(payload));
  if(a.state==="released" || a.state==="empty")return {state:a.state};
  if(!uuid.test(a.id) || typeof a.source!=="string")throw new Error("Missing assignment");
  if(a.submitted)return receipt(a);
  return {...publicSlot(a),release,method,state:"assigned",expires:iso(a.expires)};
}

const needsReview = a => a.purpose==="first" && a.report?.result.verdict==="Repeat for review";
const active = (a,now) => !a.submitted && !a.released && a.expires>now;
function publicSlot(a){
  return {id:a.id,source_id:a.source,started:iso(a.started),purpose:a.purpose};
}
function receipt(a){
  return {...publicSlot(a),state:"submitted",submitted:iso(a.submitted),report:publicCredit(a.report)};
}
export function lookup(log,id){
  const found=log.find(a=>a.id===id && a.submitted);
  requireThat(found,404,"Receipt not found");
  return receipt(found);
}
export function overview(log,now){
  const rows=log.filter(a=>a.submitted||active(a,now));
  const used=new Set(rows.map(a=>a.source));
  const confirmed=rows.filter(a=>a.submitted);
  const completed=new Set(confirmed.map(a=>a.source));
  const review=new Set(confirmed.filter(a=>a.report.result.verdict==="Repeat for review").map(a=>a.source));
  return {project:"Planets@Home",release,method,asOf:iso(now),total:ids.length,
    available:ids.length-used.size,returned:confirmed.length,covered:completed.size,
    active:rows.length-confirmed.length,review:review.size,
    agents:new Set(rows.map(a=>a.client)).size,
    events:rows.map(a=>a.submitted?{...publicSlot(a),state:"submitted",submitted:iso(a.submitted),
       ...(publicCredit(a.report).credit ? {credit:a.report.credit} : {}),
       verdict:a.report.result.verdict,period:a.report.result.period_days,
       visits:a.report.result.early_visits+a.report.result.late_visits}:
       {...publicSlot(a),state:"assigned",expires:iso(a.expires)})
       .sort((a,b)=>(b.submitted||b.started).localeCompare(a.submitted||a.started))};
}

// The storage adapter atomically replaces a versioned ledger. On conflict, re-evaluate
// the request against the winning version, including ownership and expiration.
function transition(log,input,now){
  const {key,action,agent,report}=input||{};
  requireThat(typeof key==="string" && uuid.test(key));
  const signature=hash("lease",key);
  let a=log.find(t=>t.signature===signature);
  if(action==="claim"){
    requireThat(fields(input,"action agent key") && typeof agent==="string" && uuid.test(agent) && agent!==key);
    const client=hash("installation",agent);
    if(a){
      requireThat(a.client===client,409,"Claim conflict");
      if(a.submitted)return [receipt(a)];
      requireThat(active(a,now),410,"Claim has ended");
    }else{
      const current=log.filter(t=>active(t,now));
      requireThat(!current.some(t=>t.client===client),409,"This installation has an active claim");
      requireThat(current.length<150 && log.filter(t=>t.started>now-minute).length<10 &&
        log.filter(t=>t.started>now-5*minute).length<30 &&
        log.filter(t=>t.client===client && t.started>now-5*minute).length<5,429,"Queue busy. Try again later.");
      const reserved=new Set(current.map(t=>t.source));
      const first=new Set(),second=new Set();
      for(const row of log)if(row.submitted)(row.purpose==="first"?first:second).add(row.source);
      const verify=log.find(t=>needsReview(t) && t.client!==client && !reserved.has(t.source) && !second.has(t.source));
      const available=ids.filter(id=>!reserved.has(id)&&!first.has(id));
      if(!verify && !available.length)return [{state:"empty"}];
      a={signature,client,id:randomUUID(),source:verify?.source??available[randomInt(available.length)],
        purpose:verify?"followup":"first",started:now,expires:now+30*minute};
      log.push(a);
      return [{...publicSlot(a),release,method,state:"assigned",expires:iso(a.expires)},true];
    }
    return [{...publicSlot(a),release,method,state:"assigned",expires:iso(a.expires)}];
  }
  requireThat(action==="release"||action==="submit");
  requireThat(a,410,"No such assignment");
  if(action==="release"){
    requireThat(fields(input,"action key") && !a.submitted,409,"Cannot release this assignment");
    if(a.released)return [{state:"released"}];
    a.released=now;
    return [{state:"released"},true];
  }
  requireThat(fields(input,"action key report"));
  if(a.submitted){
    requireThat(isDeepStrictEqual(a.report,report),409,"Report already frozen");
    return [receipt(a)];
  }
  requireThat(active(a,now),410,"Claim expired");
  validate(report,a.source);
  a.report=report;a.submitted=now;
  return [receipt(a),true];
}

export async function dispatch(store,{method:verb,query={},body},clock=Date.now){
  for(let i=0;i<8;i++){
    const {version,rows}=await store.read();
    const now=clock();
    if(verb==="GET"){
      if(query.receipt)return lookup(rows,query.receipt);
      if(query.export==="json")return {method,release,asOf:iso(now),reports:rows.filter(r=>r.submitted).map(receipt)};
      return overview(rows,now);
    }
    requireThat(verb==="POST",405,"Use GET or POST");
    const [answer,changed]=transition(rows,body,now);
    if(!changed)return answer;
    // Keep an expiration tombstone for a day. Completed receipts never expire.
    const retain=rows.filter(t=>t.submitted || t.expires+24*60*minute>now);
    if(await store.replace(version,retain))return answer;
    await new Promise(resolve=>setTimeout(resolve,25+randomInt(40*(i+1))));
  }
  throw new Invalid(503,"Busy. Retry using the same key.");
}
