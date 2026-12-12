import type { Register, Status } from "@/lib/survey-register";

const labels:Record<Status,string> = {
  first:"Ready for a first search", active:"Checked out", repeat:"Repeat only", followup:"Follow-up needed",
  review:"Needs human review", done:"Review recorded", blocked:"Version mismatch",
};
const outcomes:Record<string,string> = {candidate:"Possible repeat",no_candidate:"No convincing repeat",insufficient_data:"Insufficient data"};
const when = (ms:number) => new Date(ms).toISOString().slice(0,16).replace("T"," ")+" UTC";
const link = (dataset:string) => "/queue?dataset="+encodeURIComponent(dataset);
type Entry = Register["entries"][number];

export function RegisterPanel({q,filter}:{q:Register;filter?:string}) {
  const view=Object.hasOwn(labels,filter ?? "") ? filter : undefined;
  const entries=view ? q.entries.filter(e=>e.status===view) : q.entries;
  return <section id="register" aria-labelledby="register-title">
    <div className="register-title">
      <h2 id="register-title">Search register</h2>
      <form method="get" action="/queue#register">
        <select name="filter" aria-label="Filter by queue status" defaultValue={view ?? ""}>
          <option value="">All targets ({q.targets})</option>
          {Object.entries(labels).map(([v,name])=><option key={v} value={v}>{name} ({q.entries.filter(e=>e.status===v).length})</option>)}
        </select>
        <button className="outline" type="submit">Show</button>
      </form>
    </div>
    <p>We look for dips every 0.25 to 100 days using the first two-thirds of each observing span. Each target counts once for this search.</p>
    {q.offline>0 && <p>The offline pilot screened {q.offline} {q.offline===1?"target":"targets"}. The queue skips those unless a repeat or follow-up is requested.</p>}
    {entries.length===0 ? <p>No targets match this status. <a href="/queue#register">Show all targets</a></p> :
    <div className="panel table-scroll"><table className="register-table">
      <thead><tr><th>{q.campaign.synthetic?"Demo source":"Gaia DR4 source"}</th><th>Queue status</th><th>Early visits</th><th>Offline pilot</th><th>Receipts</th><th>Current checkout</th></tr></thead>
      <tbody>{entries.map(e=>{
        const active=e.history.find(h=>h.state==="active");
        return <tr key={e.dataset}>
          <td><a href={link(e.dataset)}>{e.source}</a></td><td>{labels[e.status]}</td><td>{e.early}</td>
          <td>{e.offline?"Screened":"—"}</td><td>{e.receipts}</td>
          <td>{active ? <>Guest {active.id.slice(0,8)}<small>Until {when(active.expires)}</small></> : "—"}</td>
        </tr>;
      })}</tbody></table></div>}
    <p className="register-foot">As of {when(q.asOf)} · <a href="/queue#register">Refresh</a> · <a href="/api/queue?coverage=1">Download register (JSON)</a></p>
  </section>;
}

export function TargetHistory({entry:e,q}:{entry:Entry; q:Register}) {
  const {offline}=e;
  return <article className="secondary guide register-record">
    <p className="breadcrumb"><a href="/queue#register">Search register</a> / Target history</p>
    <h1>{q.campaign.synthetic?"Demo source":"Gaia DR4"} {e.source}</h1>
    <p className="lead">{labels[e.status]} · {e.early} early visits · {e.later} reserved for checking</p>
    {e.status==="blocked" && <p className="error">This packet differs from the recorded version. New checkouts are paused until the data are reconciled.</p>}
    <h2>Search scope</h2><p>{q.campaign.description}. Periods from {q.campaign.minDays} to {q.campaign.maxDays} days. A screen can miss planets.</p>
    <details><summary>Data and method versions</summary>
      <dl className="hash"><dt>Dataset</dt><dd>{e.dataset}</dd><dt>Search</dt><dd>{q.campaign.search}</dd>
        <dt>Current check</dt><dd>{q.campaign.verifier}</dd>
        <dt>Batch SHA-256</dt><dd>{e.batch}</dd><dt>Early CSV SHA-256</dt><dd>{e.earlySha256}</dd>
        <dt>All visits SHA-256</dt><dd>{e.seriesSha256}</dd>
        {offline && <><dt>Offline manifest SHA-256</dt><dd>{q.pilotManifest}</dd><dt>Offline results SHA-256</dt><dd>{q.pilotScore}</dd></>}
      </dl>
    </details>
    <p><a href={"/api/queue?packet="+e.dataset}>Download early measurements</a></p>
    <h2>Volunteer checkouts</h2>
    <p>Each guest ID identifies one checkout. A volunteer can have more than one ID.</p>
    {e.history.length===0 && <p>No volunteer checkouts recorded.</p>}
    {e.history.map(h=><article key={h.id} className="panel register-checkout">
      <strong>Guest {h.id.slice(0,8)} · Pass {h.pass} · {h.state}</strong>
      {h.record ? <p>Started {when(h.record.started)} · {h.record.purpose} · reported method {h.record.method} · check {h.record.verifier}</p> :
        <p>This review predates method tracking.</p>}
      <p>{h.view && h.submitted ? <a href={h.view}>Receipt from {when(h.submitted)}</a> : "Reservation ends "+when(h.expires)}</p>
    </article>)}
    {offline && <><h2>Offline pilot</h2>
      <p>The pilot used the same early visits, with each star’s median brightness subtracted. These two analyses share the same data.</p>
      <dl><dt>Packet</dt><dd>{offline.packet}</dd><dt>Automated search</dt><dd>{outcomes[offline.baseline] ?? offline.baseline}</dd>
      <dt>Second search with Codex review</dt><dd>{outcomes[offline.assisted] ?? offline.assisted}. {offline.reason}</dd></dl>
    </>}
  </article>;
}
