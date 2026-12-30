import {createHash} from "node:crypto";
import {readFileSync,readdirSync} from "node:fs";
import {creditError} from "../public/name-policy.js";
import {Invalid} from "./invalid.mjs";

export const hex=v=>typeof v==="string" && /^[0-9a-f]{64}$/.test(v);
export function keys(obj,expected){
  if(!obj || typeof obj!=="object" || Array.isArray(obj))return false;
  const allowed=expected.split(" ");
  return Object.keys(obj).length===allowed.length && allowed.every(k=>Object.hasOwn(obj,k));
}
const between=(n,lo,hi)=>Number.isFinite(n) && n>=lo && n<=hi;
function check(ok,message="Invalid TESS report"){
  if(!ok)throw new Invalid(400,message);
}

export function validateReport(r,checkCredit=true){
  const named=r!=null && Object.hasOwn(r,"credit");
  check(keys(r,"receipt source_id tic method period_days epoch_btjd duration_days training checks"+(named?" credit":"")));
  if(named && checkCredit){
    const error=creditError(r.credit);
    check(!error,error);
  }
  check(r.method==="tess-window-v1" && isUuid(r.receipt),"Check the Gaia receipt and method.");
  validateMeasurements(r);
}

export const isUuid=v=>typeof v==="string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-)4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
export function clientHash(id){
  check(isUuid(id),"Use a private installation UUID.");
  return createHash("sha256").update("installation:"+id).digest("hex");
}

export function validateMeasurements(r,allowNoPeriod=false){
  check(typeof r.source_id==="string" && /^[1-9]\d{0,18}$/.test(r.source_id) &&
    typeof r.tic==="string" && /^[1-9]\d{0,11}$/.test(r.tic),"Check the Gaia receipt, source, TIC and method.");
  const missing=allowNoPeriod && r.period_days===null;
  if(missing)check(r.epoch_btjd===null && r.duration_days===null);
  else check(between(r.period_days,.2,1000) && r.epoch_btjd>0 && Number.isFinite(r.epoch_btjd) && r.epoch_btjd<100000 &&
    between(r.duration_days,0,1) && r.duration_days>0 && r.duration_days<r.period_days/4,"Invalid timing or duration.");
  let last=0;
  const inputs=new Set();
  for(const name of ["training","checks"]){
    const later=name==="checks",list=r[name];
    check(Array.isArray(list) && between(list.length,1,8),"Supply 1–8 sectors for each stage.");
    for(const row of list){
      check(keys(row,later?"sector sha256 covered dips median_ppt":"sector sha256"));
      const {sector,sha256,covered,dips,median_ppt}=row;
      check(Number.isInteger(sector) && between(sector,last+1,999) && hex(sha256) && !inputs.has(sha256),
        "Use distinct files and chronological TESS sectors. Check sectors must follow training.");
      last=sector;
      inputs.add(sha256);
      if(!later)continue;
      if(missing)check(covered===0,"A measurement requires a prediction.");
      check(Number.isInteger(covered) && between(covered,0,1000) && Number.isInteger(dips) && between(dips,0,covered) &&
        (covered?between(median_ppt,-1000,1000):median_ppt===null),"Invalid event counts or median depth.");
      if(covered && dips*2!==covered)
        check(dips*2>covered?median_ppt>=0:median_ppt<=0,"Dip count and median disagree.");
    }
  }
}

// Only validated scientific fields are hashed. Postgres can reorder JSONB keys.
export function fingerprint(report){
  return createHash("sha256").update(JSON.stringify(report,(_,v)=>
    v && typeof v==="object" && !Array.isArray(v)
      ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)).digest("hex");
}

function median(values){
  const v=values.slice().sort((a,b)=>a-b);
  return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;
}

// A reviewer reproduces the measurement from the archived FITS files before
// adding the exact report and its event table. Submissions cannot write reviews.
export function verifiedReviews(packets){
  const reviews=new Map(), sources=new Set();
  check(packets.length<=100);
  for(const packet of packets){
    check(keys(packet,"report review"));
    const {report:r,review:q}=packet;
    check(keys(q,"target classification refined_period_days refined_depth_pct refined_duration_hours events training_uris check_uris caveat"+
      (q?.classification==="Known candidate"?" catalog_period_days":"")));
    validateReport(r,false);
    check(!sources.has(r.source_id) && ["Known candidate","Project lead"].includes(q.classification));
    sources.add(r.source_id);
    check(typeof q.target==="string" && q.target.length>0 && typeof q.caveat==="string" && q.caveat.length>0);
    check(between(q.refined_period_days,.2,1000) && between(q.refined_depth_pct,0,100) && q.refined_depth_pct>0 &&
      between(q.refined_duration_hours,0,24) && q.refined_duration_hours>0 &&
      (q.classification!=="Known candidate" || between(q.catalog_period_days,.2,1000)));
    for(const [sectors,uris,product] of [[r.training,q.training_uris,"tglc"],[r.checks,q.check_uris,"qlp"]]){
      check(Array.isArray(uris) && uris.length===sectors.length && uris.every((u,i)=>
        typeof u==="string" && /^mast:HLSP\/[A-Za-z0-9_.\/-]+\.fits$/.test(u) && !u.includes("..") &&
        u.startsWith("mast:HLSP/"+product+"/s"+String(sectors[i].sector).padStart(4,"0")+"/") &&
        (product!=="qlp" || u.endsWith("-"+r.tic.padStart(16,"0")+"_tess_v01_llc.fits"))));
    }
    check(Array.isArray(q.events) && q.events.length===r.checks.reduce((n,x)=>n+x.covered,0));
    let lastCycle=-Infinity;
    for(const row of r.checks){
      const samples=q.events.filter(e=>e.sector===row.sector);
      check(samples.length===row.covered && samples.filter(e=>e.depth_ppt>0).length===row.dips);
      for(const e of samples){
        check(keys(e,"sector cycle btjd depth_ppt") && Number.isSafeInteger(e.cycle) &&
          e.cycle>lastCycle && between(e.depth_ppt,-1000,1000) &&
          Number.isFinite(e.btjd) && Math.abs(e.btjd-r.epoch_btjd-e.cycle*r.period_days)<.000001);
        lastCycle=e.cycle;
      }
      if(row.covered)check(Math.abs(median(samples.map(e=>e.depth_ppt))-row.median_ppt)<.000002);
    }
    check(r.checks.filter(row=>row.median_ppt>0).length>=2 &&
      q.events.length>=3 && q.events.filter(e=>e.depth_ppt>0).length*3>=2*q.events.length);
    reviews.set(fingerprint(r),q);
  }
  return reviews;
}

const folder=new URL("../research/",import.meta.url);
let registry;

function available(ok){
  if(!ok)throw new Invalid(503,"Research records unavailable.");
}

function receipt(row){
  available(hex(row?.id) && typeof row.submitted==="string" && Number.isFinite(Date.parse(row.submitted)));
  try{validateReport(row.report,false);}catch{available(false);}
  available(row.id===fingerprint(row.report));
  const {id,submitted}=row,report={...row.report};
  if(creditError(report.credit))delete report.credit;
  const review=registry.get(id);
  return {id,submitted,report,...(review?{status:"reviewed",review}:{status:"pending"})};
}

export async function research(store,{method,query={},body,headers={}}){
  registry??=verifiedReviews(readdirSync(folder).filter(f=>f.endsWith(".json"))
    .map(f=>JSON.parse(readFileSync(new URL(f,folder),"utf8"))));
  if(method==="POST"){
    check(!Object.keys(query).length);
    validateReport(body);
    const id=fingerprint(body);
    const owner=headers["x-planets-installation"];
    const row=owner===undefined?await store.writeResearch({id,report:body}):
      await store.writePeerResearch({id,report:body,client:clientHash(owner)});
    const messages={400:"Invalid report.",404:"No submitted Gaia receipt.",409:"Receipt or report mismatch.",429:"Please retry in five minutes."};
    if(Object.hasOwn(messages,row?.error))throw new Invalid(Number(row.error),messages[row.error]);
    available(row?.id===id);
    return receipt(row);
  }
  if(method!=="GET")throw new Invalid(405,"Use GET or POST.");
  const single=Object.hasOwn(query,"id");
  check(single?keys(query,"id") && hex(query.id):!Object.keys(query).length);
  const ids=single?[query.id]:[...registry.keys()];
  const data=await store.readResearch(ids);
  available(Array.isArray(data?.rows) && data.rows.length<=ids.length);
  const allowed=new Set(ids);
  const rows=data.rows.map(r=>{
    available(allowed.delete(r?.id));
    return receipt(r);
  });
  if(!single)return {rows};
  if(!rows.length)throw new Invalid(404,"Research receipt not found.");
  return rows[0];
}
