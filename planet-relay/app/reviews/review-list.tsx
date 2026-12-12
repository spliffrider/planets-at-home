"use client";
import { useEffect, useState } from "react";
import { localHistory, receiptLink } from "../history";
import { Outcome } from "../claim-panel";
import { type Receipt } from "@/lib/gaia";
import { readResult } from "@/lib/api-response";

export function ReviewList() {
  const [data,setData]=useState<Receipt[]>([]),[item,setItem]=useState<Receipt|null>(null);
  const [detail,setDetail]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState("");
  const [refresh,setRefresh]=useState(0);
  useEffect(()=>{
    const id=new URLSearchParams(location.search).get("id");
    const controller=new AbortController();setDetail(Boolean(id));setBusy(true);setError("");
    if(!id)setData(localHistory());
    (async()=>{
      const res=await fetch("/api/reviews"+(id?"?id="+encodeURIComponent(id):""),{signal:controller.signal});
      if(id)setItem(await readResult<Receipt>(res));
      else {const result=await readResult<{reviews:Receipt[]}>(res);const all:Receipt[]=[...result.reviews,...localHistory()];setData([...new Map(all.map(r=>[r.id,r])).values()].sort((a,b)=>b.createdAt-a.createdAt));}
    })().catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setBusy(false);});
    return ()=>controller.abort();
  },[refresh]);
  return <div className="secondary"><div className="breadcrumb"><a href="/">Observations</a><span>/</span><a href="/reviews">My reviews</a></div><h1>{detail?"Review receipt":"My reviews"}</h1>
    <p className="lead">{detail?"A saved check against the project’s Gaia observations.":"This browser remembers your benchmark receipts. Survey checkouts appear on the dashboard."}</p>
    {busy&&<p role="status">Loading reviews…</p>}{error&&<p role="alert" className="error">{error} <button className="text-button" onClick={()=>setRefresh(x=>x+1)}>Retry</button></p>}
    {detail&&item&&<article className="panel receipt"><h2>TIC 108425384</h2><dl><dt>Star</dt><dd>{item.source}</dd><dt>Proposed period</dt><dd>{item.period} days</dd><dt>First recorded</dt><dd>{new Date(item.createdAt).toLocaleString()}</dd><dt>Receipt</dt><dd className="mono">{item.id}</dd></dl><Outcome result={item.check}/><a href="/">Back to observation</a></article>}
    {!detail&&data.length>0&&<div className="panel table-scroll"><table><thead><tr><th>Star</th><th>Period (days)</th><th>Result</th><th>Receipt</th></tr></thead><tbody>{data.map(r=><tr key={r.id}><td>{r.source}</td><td>{r.period}</td><td>{r.check.status}</td><td><a href={receiptLink(r.id)}>View receipt</a></td></tr>)}</tbody></table></div>}
    {!busy&&!error&&!detail&&!data.length&&<div className="panel empty"><h2>No reviews yet</h2><p>Open the observation, check a period, and choose “Contribute this review” to save your first receipt.</p><a className="primary" href="/">Open observation</a></div>}
  </div>;
}
