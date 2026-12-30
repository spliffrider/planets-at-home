import {createHash} from "node:crypto";
import {creditError} from "../public/name-policy.js";
import {Invalid} from "./invalid.mjs";
import {isUuid,keys,hex,clientHash,validateMeasurements,validateReport,fingerprint} from "./research.mjs";
import {fileList,checkWindows} from "./peer-data.mjs";

const concerns=["none","coverage","binary","blend","alias","systematics"];
const byline=r=>creditError(r.credit)?{}:{credit:r.credit};
const count=n=>Number.isSafeInteger(n)&&n>=0;
function need(ok,status=400,message="Invalid review fields."){
  if(!ok)throw new Invalid(status,message);
}
function stored(ok){need(ok,503,"Review data unavailable.");}
function answer(row){
  const messages={400:"Invalid review.",404:"Review not found.",409:"Assignment or reviewer conflict.",
    410:"Assignment ended.",429:"Review queue busy. Wait five minutes."};
  if(Object.hasOwn(messages,row?.error))throw new Invalid(Number(row.error),messages[row.error]);
  stored(row && typeof row==="object" && !row.error);
  return row;
}
function validateFinding(f){
  need(keys(f,"source_id tic period_days epoch_btjd duration_days training checks concern") && concerns.includes(f.concern));
  validateMeasurements(f,true);
}

// The unguessable lease key is the private receipt. It never enters the database.
export function peerPayload(body){
  const {action,agent,key,credit,id,finding}=body||{};
  need(isUuid(key)&&isUuid(agent)&&agent!==key);
  const payload={action,client:clientHash(agent),signature:createHash("sha256").update("peer:"+key).digest("hex")};
  if(action==="claim" && Object.hasOwn(body,"credit")){
    const error=creditError(credit);
    need(keys(body,"action agent key credit")&&!error,400,error||"Invalid claim.");
    return {...payload,credit};
  }
  if(action==="submit"){
    need(keys(body,"action agent key id finding") && isUuid(id));
    validateFinding(finding);
    checkWindows(finding,true);
    return {...payload,id,finding};
  }
  need(["claim","mine","release"].includes(action) && keys(body,"action agent key"));
  return payload;
}

function sealed(row){
  stored(row.state==="submitted" && isUuid(row.id) && Number.isFinite(Date.parse(row.submitted)));
  try{validateFinding(row.finding);}catch{stored(false);}
  return {state:"submitted",id:row.id,submitted:row.submitted,...byline(row),finding:row.finding};
}
function assignment(row){
  if(row.state==="empty" || row.state==="released")return {state:row.state};
  if(row.state==="submitted")return sealed(row);
  stored(row.state==="assigned" && isUuid(row.id) && Number.isFinite(Date.parse(row.expires)));
  const {source_id,tic,training,checks}=row.task??{};
  stored(typeof source_id==="string" && /^[1-9]\d{0,18}$/.test(source_id) &&
    typeof tic==="string" && /^[1-9]\d{0,11}$/.test(tic));
  const project=files=>{
    stored(Array.isArray(files)&&files.length>=1&&files.length<=8);
    return files.map(({sector,sha256})=>{
      stored(Number.isInteger(sector) && sector>0 && sector<=999 && hex(sha256));
      return {sector,sha256};
    });
  };
  const task={source_id,tic,training:project(training),checks:project(checks)};
  return {state:"assigned",id:row.id,expires:row.expires,...byline(row),task,files:fileList(task)};
}

// Agreement describes the timing only. A matching eclipse can still be stellar.
export function compareTiming(parent,f){
  if(f.concern==="coverage")return "inconclusive";
  if(f.period_days===null)return "no repeat";
  const covered=f.checks.reduce((n,x)=>n+x.covered,0);
  const dimmed=f.checks.reduce((n,x)=>n+x.dips,0);
  if(covered<3 || f.checks.filter(x=>x.covered).length<2)return "inconclusive";
  if(3*dimmed<2*covered || f.checks.filter(x=>x.median_ppt>0).length<2)return "no repeat";
  // Compare nearby predicted centres at the original epoch and 1,000 days later.
  // A full trial window accommodates the accumulated drift of a two-season fit.
  const p=parent.period_days,t=parent.epoch_btjd,w=parent.duration_days;
  const periodError=Math.abs(f.period_days-p);
  if(periodError*1000/p>w){
    const ratio=f.period_days/p;
    return [.5,2,1/3,3].some(m=>Math.abs(ratio/m-1)*1000<=w)?"possible alias":"different timing";
  }
  for(const time of [t,t+Math.round(1000/p)*p]){
    const cycles=Math.round((time-f.epoch_btjd)/f.period_days);
    if(Math.abs(time-f.epoch_btjd-cycles*f.period_days)>w)return "different timing";
  }
  return "timing agrees";
}

function group(row,query){
  const {active,submitted}=row;
  stored(count(active)&&count(submitted)&&active+submitted<=3);
  const progress={active,submitted,open:3-active-submitted};
  if(submitted<3)return {...progress,state:"sealed"};
  const {research,report,reviews}=row;
  stored(hex(research)&&(!query.research||query.research===research)&&Array.isArray(reviews)&&reviews.length===3);
  try{validateReport(report,false);}catch{stored(false);}
  stored(fingerprint(report)===research);
  const results=reviews.map(r=>{
    const item=sealed(r),f=item.finding;
    stored(f.source_id===report.source_id && f.tic===report.tic);
    for(const k of ["training","checks"])stored(f[k].length===report[k].length &&
      f[k].every((x,i)=>x.sector===report[k][i].sector&&x.sha256===report[k][i].sha256));
    return {...item,comparison:compareTiming(report,f),verification:checkWindows(f)};
  });
  const ids=new Set(results.map(r=>r.id));
  stored(ids.size===3 && (!query.receipt||ids.has(query.receipt)));
  const agree=results.filter(x=>x.comparison==="timing agrees").length;
  const inconclusive=results.filter(x=>x.comparison==="inconclusive").length;
  const issues=[...new Set(results.map(r=>r.finding.concern).filter(c=>c!=="none"))];
  const status=inconclusive===3?"Insufficient coverage":agree===3?"Three timing matches":
    agree>0?"Mixed results":"No timing consensus";
  return {...progress,state:"complete",research,source_id:report.source_id,tic:report.tic,
    status,agree,inconclusive,issues,reviews:results};
}

export async function peers(store,{method,body,query={}}){
  if(method==="POST"){
    need(!Object.keys(query).length);
    return assignment(answer(await store.writePeer(peerPayload(body))));
  }
  need(method==="GET",405,"Use GET or POST.");
  const overview=Object.keys(query).length===0;
  need(overview || (keys(query,"receipt")&&isUuid(query.receipt)) ||
    (keys(query,"research")&&hex(query.research)));
  const row=answer(await store.readPeer(query));
  if(!overview)return group(row,query);
  const {rounds,open,active,submitted,complete,closed}=row;
  stored([rounds,open,active,submitted,complete].every(count) && open+active+submitted===rounds*3 &&
    Array.isArray(closed)&&closed.length<=20&&closed.every(hex));
  return {rounds,open,active,submitted,complete,closed};
}
