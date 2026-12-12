"use client";
import { useState, type FormEvent } from "react";
import { CheckCircle2, SlidersHorizontal } from "lucide-react";
import { dataset, parseClaim, sourceNames, type Source, type Claim, type Check, type Receipt } from "@/lib/gaia";
import { readResult } from "@/lib/api-response";
import { remember, receiptLink } from "./history";

export function Outcome({result}:{result:Check}) {
  return <div className={"outcome "+result.status.toLowerCase()}><strong>{result.status}</strong><p>{result.reason}</p>
    {result.hits!==null && <p className="score">Later visits: {result.hits} hits · {result.falseAlarms} false alarms · {result.misses} misses</p>}
  </div>;
}
export function ClaimPanel({period,setPeriod,fold}:{period:string;setPeriod:(p:string)=>void;fold:()=>void}) {
  const [source,setSource]=useState<Source|"">("");
  const [checked,setChecked]=useState<{claim:Claim;result:Check}|null>(null);
  const [saved,setSaved]=useState<Receipt|null>(null);
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  function reset() {setChecked(null);setSaved(null);setError("");}
  const valid=checked && checked.claim.source===source && checked.claim.period===Number(period);
  async function check(e:FormEvent) {
    e.preventDefault(); if(busy)return;
    reset();setBusy(true);
    try {
      const claim=parseClaim({dataset,source,period:Number(period)});
      const res=await fetch("/api/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(claim)});
      const data=await readResult<Check>(res);
      setChecked({claim,result:data});
    } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
  }
  async function contribute() {
    if(!valid||!checked||busy)return;
    setBusy(true);setError("");
    try {
      const res=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(checked.claim)});
      const data=await readResult<Receipt & {guest:boolean}>(res);
      if (data.guest) remember(data);
      setSaved(data);
    } catch(e){setError((e as Error).message);} finally{setBusy(false);}
  }
  return <aside className="panel test"><div className="panel-head"><SlidersHorizontal size={19}/><h2>Test a period</h2></div>
    <p>Check whether a proposed repeat predicts dimming in later Gaia visits.</p>
    <form onSubmit={check}>
      <label htmlFor="source">Star</label><select id="source" disabled={busy} value={source} onChange={e=>{setSource(e.target.value as Source);reset();}} required><option value="" disabled>Choose a star</option>{sourceNames.map(s=><option key={s}>{s}</option>)}</select>
      <label htmlFor="period">Proposed period</label><div className="input-unit"><input id="period" type="number" placeholder="e.g. 7.0" step="any" min=".25" max="100" required disabled={busy} value={period} onChange={e=>{setPeriod(e.target.value);reset();}}/><span>days</span></div>
      <small>0.25 to 100 days</small>
      <button className="primary full" disabled={busy}>{busy?"Working…":"Check period"}</button>
    </form>
    {valid&&checked&&<div aria-live="polite"><Outcome result={checked.result}/>
      <button className="text-button" onClick={fold}>View folded light curve</button>
      {saved?<div className="save-confirm"><CheckCircle2 size={16}/><a href={receiptLink(saved.id)}>View saved receipt</a></div>:<button className="outline full" disabled={busy} onClick={contribute}>Contribute this review</button>}
    </div>}
    {error&&<p className="error" role="alert">{error}</p>}
    <div className="test-foot">Guest reviews welcome. <a href="/guide#verification">How the check works</a></div>
  </aside>;
}
