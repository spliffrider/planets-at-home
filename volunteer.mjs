// One local Planets@Home review. Node 20+; no credentials or dependencies.
import { createHash, randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

const origin = "http://127.0.0.1:5193";
const bins = 64;

function median(values) {
  const sorted = [...values].sort((a,b) => a-b);
  const middle = Math.floor(sorted.length/2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle-1]+sorted[middle])/2;
}

// Scan for narrow boxes of fainter measurements across phases at each trial frequency.
// Clip unusually large residuals so a single bad measurement has limited influence.
export function analyze(rows) {
  if(rows.length < 20) return {outcome:"insufficient_data",period:null,evidence:"Fewer than 20 early visits were available for the period screen."};
  const times = rows.map(r => r[0]);
  const baseline = median(rows.map(r => r[1]));
  const scatter = 1.4826 * median(rows.map(r => Math.abs(r[1]-baseline)));
  const residuals = rows.map(([,mag,error]) => Math.max(-8,Math.min(8,(mag-baseline)/Math.max(scatter,error/1000,.0001))));
  const total = residuals.reduce((a,b)=>a+b,0);
  const span = Math.max(...times)-Math.min(...times);
  if(span<=0) return {outcome:"insufficient_data",period:null,evidence:"The visits have no usable time baseline."};
  const step = 1/(64*span);
  const counts = new Int32Array(bins);
  const sums = new Float64Array(bins);
  let best = {score:-Infinity,frequency:0,start:0,width:0};
  let trials=0;
  for(let frequency=.01;frequency<=4;frequency+=step) {
    trials++;
    counts.fill(0); sums.fill(0);
    for(let i=0;i<times.length;i++) {
      const bin = Math.floor(times[i]*frequency*bins) % bins;
      counts[bin]++; sums[bin]+=residuals[i];
    }
    for(const width of [2,4]) {
      let n=0, sum=0;
      for(let j=0;j<width;j++) { n+=counts[j]; sum+=sums[j]; }
      for(let start=0;start<bins;start++) {
        const out=times.length-n;
        if(n>=3 && n<=times.length*.2) {
          const score=(sum/n-(total-sum)/out)/Math.sqrt(1/n+1/out);
          if(score>best.score) best={score,frequency,start,width};
        }
        const next=(start+width)%bins;
        n+=counts[next]-counts[start];
        sum+=sums[next]-sums[start];
      }
    }
  }
  if(!best.frequency) return {outcome:"insufficient_data",period:null,evidence:"Too few visits landed together to evaluate a narrow repeat."};
  const cycles=new Set();
  for(let i=0;i<times.length;i++) {
    const cycle=times[i]*best.frequency-best.start/bins;
    if(cycle-Math.floor(cycle)<best.width/bins && residuals[i]>=2) cycles.add(Math.floor(cycle));
  }
  const passed=cycles.size>=3 && best.score>=8;
  const evidence=rows.length+" early visits across "+span.toFixed(1)+" days; "+trials+" trial frequencies (0.25–100 d). Best box score "+best.score.toFixed(2)+" (screen threshold 8), with dim visits in "+cycles.size+" distinct cycles (minimum 3).";
  return {outcome:passed?"candidate":"no_candidate",period:passed?Number((1/best.frequency).toFixed(8)):null,evidence};
}

function localUrl(path) {
  const url=new URL(path,origin);
  if(url.origin!==origin || url.username || url.password) throw Error("Unexpected destination in queue manifest.");
  return url;
}
async function request(path, data) {
  const url=localUrl(path);
  for(let attempt=0;;attempt++) {
    let response;
    try {
      response=await fetch(url,{method:data?"POST":"GET",redirect:"error",credentials:"omit",
        headers:data?{"Content-Type":"application/json"}:{},body:data?JSON.stringify(data):undefined,
        signal:AbortSignal.timeout(20000)});
    } catch(error) {
      if(attempt<2) continue;
      throw error;
    }
    if(response.ok) return response;
    if(attempt<2 && response.status>=500) continue;
    throw Error("Queue returned "+response.status+" "+(await response.text()).slice(0,200));
  }
}
async function run() {
  const manifest=await (await request("/api/queue")).json();
  if(manifest.project!=="Planets@Home" || manifest.version!==1) throw Error("Unknown survey protocol.");
  const key=randomUUID();
  const repeat=process.argv[2]==="--repeat";
  if(manifest.campaign?.synthetic) console.log("Synthetic demonstration. These measurements are simulated.");
  const assigned=await (await request(manifest.claim,{key,method:"box-search-v1",...(repeat?{mode:"repeat"}:{})})).json();
  if(assigned.state==="empty") { console.log(assigned.message); return; }
  if(assigned.state!=="assigned") throw Error("No usable assignment.");
  console.log("Claimed "+(manifest.campaign?.synthetic?"demo source ":"Gaia DR4 ")+assigned.source+" from the local queue.");
  if(assigned.checkout) console.log("Checkout "+assigned.checkout+" ("+assigned.purpose+"), expires "+assigned.expires);
  const bytes=Buffer.from(await (await request(assigned.csv)).arrayBuffer());
  if(createHash("sha256").update(bytes).digest("hex")!==assigned.sha256) throw Error("Packet checksum mismatch.");
  const [header,...lines]=bytes.toString("utf8").trimEnd().split(/\r?\n/);
  if(header!=="elapsed_day,G_mag,sigma_mmag") throw Error("Unknown packet format.");
  const rows=lines.map(line=>line.split(",").map(Number));
  if(rows.length!==assigned.earlyVisits || rows.some(r=>r.length!==3 || !r.every(Number.isFinite) || r[0]<0 || r[2]<=0))
    throw Error("Invalid measurements.");
  const finding=analyze(rows);
  console.log(finding.evidence);
  const frozen={key,dataset:assigned.dataset,...finding};
  const check=await (await request(manifest.check,frozen)).json();
  const submitted=await (await request(manifest.contribute,frozen)).json();
  const saved=await (await request(submitted.receipt)).json();
  if(saved.id!==submitted.id || saved.dataset!==assigned.dataset || saved.period!==finding.period ||
     saved.outcome!==finding.outcome || saved.evidence!==finding.evidence || JSON.stringify(saved.check)!==JSON.stringify(check))
    throw Error("Saved receipt differs from the submitted finding.");
  console.log(JSON.stringify({source:assigned.source, ...finding,check, receipt:localUrl(saved.view).href},null,2));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  run().catch(error=>{console.error(error.message);process.exitCode=1;});
