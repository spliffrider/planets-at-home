import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {Invalid} from "./invalid.mjs";

const packed=new URL("../public/peer-data/", import.meta.url);
let files;
const cache=new Map();

// Use only project-owned files. The volunteer provides identifiers, never paths.
export function fileList(task){
  files??=JSON.parse(readFileSync(new URL("index.json",packed)));
  return [...task.training,...task.checks].flatMap(({sector,sha256})=>{
    if(!Object.hasOwn(files,sha256))return [];
    const file=files[sha256];
    if(file.sector!==sector || !/^[a-f0-9]{64}$/.test(sha256))return [];
    return [{sector,input_sha256:sha256,path:"/peer-data/"+sha256+".csv",
      sha256:file.sha256,rows:file.rows,cadence_days:file.cadence_days,product:file.product}];
  });
}
function load(f){
  if(cache.has(f.sha256))return cache.get(f.sha256);
  const bytes=readFileSync(new URL(f.input_sha256+".csv",packed));
  if(createHash("sha256").update(bytes).digest("hex")!==f.sha256)throw Error("CSV hash mismatch");
  const lines=bytes.toString("ascii").trim().split(/\r?\n/);
  if(lines.shift()!=="btjd,flux"||lines.length!==f.rows)throw Error("Invalid CSV shape");
  let previous=-Infinity;
  const samples=lines.map(line=>{
    const pair=line.split(",").map(Number);
    if(pair.length!==2||!pair.every(Number.isFinite)||pair[0]<=previous)throw Error("Invalid sample");
    previous=pair[0];
    return pair;
  });
  cache.set(f.sha256,samples);
  return samples;
}
function median(values){
  values.sort((a,b)=>a-b);
  const n=values.length;
  return (values[(n-1)>>1]+values[n>>1])/2;
}

// Recompute covered windows once at the supplied timing, never a period search.
export function measured(samples,dt,{period_days:p,epoch_btjd:t,duration_days:d}){
  if(samples.length<10)return {covered:0,dips:0,median_ppt:null};
  const events=new Map(),min=Math.max(2,Math.ceil(.5*d/dt-1e-6));
  for(const [time,flux] of samples){
    const phase=(time-t)/p,low=Math.floor(phase);
    const k=phase-low===.5 && low%2===0?low:Math.round(phase),x=(phase-k)/(d/p);
    if(Math.abs(x)>2.25)continue;
    if(!events.has(k))events.set(k,[[],[],[]]);
    const [left,centre,right]=events.get(k);
    if(x<=-.75)left.push([x,flux]);
    else if(x>=.75)right.push([x,flux]);
    else if(Math.abs(x)<=.5)centre.push([x,flux]);
  }
  const depths=[];
  const point=arr=>[0,1].map(i=>median(arr.map(z=>z[i])));
  for(const [left,centre,right] of events.values()){
    if(Math.min(left.length,centre.length,right.length)<min)continue;
    const [a,y]=point(left),[b,z]=point(right);
    if(y<=0||z<=0)continue;
    depths.push(median(centre.map(([x,f])=>1000*(1-f/(y+(z-y)*(x-a)/(b-a))))));
  }
  return {covered:depths.length,dips:depths.filter(d=>d>0).length,
    median_ppt:depths.length?median(depths):null};
}

export function checkWindows(finding,strict=false){
  if(finding.period_days===null)return "no prediction";
  const available=fileList(finding);
  let all=true;
  for(const row of finding.checks){
    const file=available.find(f=>f.product==="QLP" && f.input_sha256===row.sha256);
    if(!file){all=false;continue;}
    const summary=measured(load(file),file.cadence_days,finding);
    if(summary.covered!==row.covered || summary.dips!==row.dips ||
       Math.abs(summary.median_ppt-row.median_ppt)>.00002){
      if(strict)throw new Invalid(422,"Window measurements differ from the supplied data. Check your timing and files.");
      return "different measurements";
    }
  }
  return all?"windows checked":"unverified files";
}
