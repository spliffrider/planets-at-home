"use client";
import { useState } from "react";
import { Activity, Check, ClipboardCopy, Database, Download, FileText } from "lucide-react";
import { archive, baseline, measurements, points, prompt, sourceNames, sources, type Source } from "@/lib/gaia";
import { GaiaChart } from "./gaia-chart";
import { ClaimPanel } from "./claim-panel";

type Filter=Source|"Both";
export function Observatory() {
  const [tab,setTab]=useState<"curve"|"data">("curve");
  const [filter,setFilter]=useState<Filter>("Both");
  const [mode,setMode]=useState<"time"|"phase">("time");
  const [period,setPeriod]=useState("");
  const [page,setPage]=useState(0);
  const [copy,setCopy]=useState<"idle"|"done"|"fallback">("idle");
  const visible=filter==="Both"?points:measurements[filter];
  const pages=Math.ceil(visible.length/10);
  const canFold=period.trim()!==""&&Number(period)>=.25&&Number(period)<=100;
  async function copyPrompt() {
    try {await navigator.clipboard.writeText(prompt);setCopy("done");}
    catch {setCopy("fallback");}
  }
  function fold() {setMode("phase");setTab("curve");document.getElementById("evidence")?.scrollIntoView({block:"start"});}
  return <>
    <div className="breadcrumb"><span>Observations</span><span aria-hidden="true">/</span><span>Gaia DR4</span></div>
    <div className="field-intro"><div><div className="title-line"><h1>TIC 108425384</h1><span className="tag">Benchmark field</span></div>
      <p>Two stars, 2.65 arcseconds apart. Which star dims repeatedly?</p></div>
      <a className="outline download" href="/api/observation?format=csv" download><Download/>Download CSV</a>
    </div>
    <div className="meta"><span><strong>249</strong> measurements</span><span><strong>2</strong> sources</span><span><strong>1,909</strong>-day span</span></div>
    <div className="workspace"><div className="column">
      <section id="evidence" className="panel evidence" aria-label="Observation data">
        <div className="tabs" aria-label="Evidence view"><button aria-pressed={tab==="curve"} onClick={()=>setTab("curve")}><Activity/>Light curve</button><button aria-pressed={tab==="data"} onClick={()=>setTab("data")}><Database/>Measurements</button></div>
        <div className="chart-controls"><div className="legend" aria-label="Visible sources">{(["Both",...sourceNames] as const).map(s=><button key={s} onClick={()=>{setFilter(s);setPage(0);}} aria-pressed={filter===s}>{s!=="Both"&&<i className={"dot "+s}/>} {s==="Both"?"Both stars":s}</button>)}</div>
          {tab==="curve"&&<select aria-label="Chart horizontal axis" value={mode} onChange={e=>setMode(e.target.value as "time"|"phase")}><option value="time">Elapsed time</option><option value="phase">Fold by period</option></select>}
        </div>
        {tab==="curve"?<>
          {mode==="phase"&&<div className="fold-entry"><label htmlFor="fold-period">Fold period (days)</label><input id="fold-period" type="number" step="any" min=".25" max="100" value={period} placeholder="0.25–100" onChange={e=>setPeriod(e.target.value)}/></div>}
          {mode==="time"||canFold?<GaiaChart key={mode+filter} filter={filter} period={mode==="phase"?Number(period):null}/>:<p className="placeholder">Enter a period from 0.25 to 100 days to align the visits by phase.</p>}
          <div className="chart-note">Each dot is one Gaia visit. Lower points indicate dimmer starlight.</div>
        </>:<div className="measurements"><div className="table-scroll"><table><thead><tr><th>Star</th><th>Elapsed day</th><th>G magnitude</th><th>Error (mmag)</th></tr></thead><tbody>
          {visible.slice(page*10,page*10+10).map(p=><tr key={p.source+p.day}><td><i className={"dot "+p.source}/>{p.source}</td><td>{p.day.toFixed(5)}</td><td>{p.mag.toFixed(5)}</td><td>{p.sigma.toFixed(2)}</td></tr>)}</tbody></table></div>
          <div className="pager"><span>{page*10+1}–{Math.min((page+1)*10,visible.length)} of {visible.length}</span><button className="outline" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><button className="outline" disabled={page+1>=pages} onClick={()=>setPage(page+1)}>Next</button></div>
        </div>}
      </section>
      <section className="panel sources"><div className="panel-head"><h2>Sources in this field</h2></div>
        <div className="table-scroll"><table><thead><tr><th>Star</th><th>Gaia DR4 source ID</th><th>Visits</th><th>Median G</th></tr></thead><tbody>{sourceNames.map(s=><tr key={s}><td><b><i className={"dot "+s}/>{s}</b><small>{sources[s].role}</small></td><td className="mono">{sources[s].id}</td><td>{measurements[s].length}</td><td>{baseline[s].toFixed(3)}</td></tr>)}</tbody></table></div>
        <div className="source-note"><a href={archive} target="_blank" rel="noreferrer">Gaia DR4 data documentation</a></div>
      </section>
    </div><div className="column aside"><ClaimPanel period={period} setPeriod={setPeriod} fold={fold}/>
      <section className="packet"><div className="panel-head"><FileText size={18}/><h2>Observation packet</h2></div>
        <p>Take the measurements and review question into your own analysis tool.</p>
        <button className="outline" onClick={copyPrompt}>{copy==="done"?<Check/>:<ClipboardCopy/>}{copy==="done"?"Packet copied":"Copy review packet"}</button>
        {copy==="fallback"&&<p role="status">Clipboard unavailable. <a href="/api/observation?format=prompt">Download the packet</a></p>}
      </section>
    </div></div>
  </>;
}
