import { Footer, SiteHeader } from "../site-header";
import { dashboard, QueueError, readReceipt } from "@/lib/survey-queue";
import { demo, targets } from "@/lib/survey-data";
import { RegisterPanel, TargetHistory } from "./register";
import { SurveyPlot } from "./survey-plot";
import "./dashboard.css";

export const dynamic = "force-dynamic";
const names:Record<string,string> = {candidate:"Possible repeat",no_candidate:"No convincing repeat",insufficient_data:"Insufficient data"};
const sourceId = (dataset:string) => dataset.split("-")[1];
const sourceLabel = demo ? "Demo source" : "Gaia DR4";
type Receipt = Awaited<ReturnType<typeof readReceipt>>;
const recorded = new Intl.DateTimeFormat("en-GB", {dateStyle:"medium", timeStyle:"short", timeZone:"UTC"});

function LatestFinding({review}:{review:Receipt}) {
  const {check, outcome, period}=review;
  const source=sourceId(review.dataset);
  const target=targets.find(t=>t.id===review.dataset);
  let earlySummary: string;
  if(outcome==="candidate") {
    earlySummary=`The volunteer found a possible ${period}-day repeat in ${check.early} early visits.`;
  } else if(outcome==="insufficient_data") {
    earlySummary=`The volunteer could not assess a repeat from the ${check.early} early visits.`;
  } else {
    earlySummary=`The volunteer searched ${check.early} early visits and found no convincing pattern of recurring dips.`;
  }
  const laterSummary = check.hits !== null
    ? `Across ${check.later} later visits, the proposed period predicted ${check.hits} deep dimmings, with ${check.misses} missed and ${check.falseAlarms} false alarms.`
    : check.laterDeep===0
      ? `None of the ${check.later} later visits met the project's deep-dimming threshold.`
      : `${check.laterDeep} of the ${check.later} later visits met the project's deep-dimming threshold.`;
  return <section className="latest-finding" aria-labelledby="latest-title">
    <h2 id="latest-title">Latest finding</h2>
    <div className="finding-grid">
      <article className="panel finding-summary">
        <p className="finding-source">{sourceLabel} {source}</p>
        <h3>{names[outcome]}</h3>
        <p>{earlySummary}</p><p>{laterSummary}</p>
        <p className="finding-check"><strong>Project check</strong> {check.status}</p>
        <a href={review.view}>View review receipt</a>
        <time dateTime={new Date(review.submitted).toISOString()}>{recorded.format(review.submitted)} UTC</time>
      </article>
      {target && <SurveyPlot target={target}/>}
    </div>
  </section>;
}

async function SurveyReceipt({id}:{id:string}) {
  const r=await readReceipt(id);
  const c=r.check;
  const target=targets.find(t=>t.id===r.dataset);
  return <article className="secondary"><p className="breadcrumb"><a href="/queue">Survey dashboard</a> / Review receipt</p>
    <h1>{names[r.outcome]}</h1><p className="lead"><a href={"/queue?dataset="+r.dataset}>{sourceLabel} {sourceId(r.dataset)}</a></p>
    <div className="panel receipt"><h2>Volunteer finding</h2><p>{r.evidence}</p>
      {r.period!==null && <p>Proposed period: {r.period} days.</p>}
      <h2>Project check</h2><p><strong>{c.status}.</strong> {c.reason}</p>
      <dl><dt>Early visits</dt><dd>{c.early}</dd><dt>Reserved later visits</dt><dd>{c.later}</dd>
      <dt>Distinct early deep dips</dt><dd>{c.episodes}</dd>
      <dt>Distinct later deep dips</dt><dd>{c.laterEpisodes}</dd>
      {c.hits!==null && <><dt>Later predictions</dt><dd>{c.hits} hits · {c.falseAlarms} false alarms · {c.misses} misses</dd></>}
      <dt>Review pass</dt><dd>{r.pass}</dd><dt>Recorded</dt><dd>{new Date(r.submitted).toISOString()}</dd>
      {r.record && <><dt>Search</dt><dd>{r.record.search}</dd><dt>Method reported</dt><dd>{r.record.method}</dd>
        <dt>Project check</dt><dd>{r.record.verifier}</dd><dt>Early CSV SHA-256</dt><dd>{r.record.earlySha256}</dd></>}</dl>
      <a href={"/api/queue?packet="+r.dataset}>Download early measurements</a> · <a href={r.receipt}>JSON receipt</a>
    </div>{target && <SurveyPlot target={target}/>}</article>;
}

async function QueueHome(filter?:string,dataset?:string) {
  const q=await dashboard();
  if(dataset) {
    const entry=q.entries.find(e=>e.dataset===dataset);
    if(!entry) throw new QueueError("Unknown survey dataset.",404);
    return <TargetHistory entry={entry} q={q}/>;
  }
  const [latest,...previous]=q.recent;
  return <div className="survey-dashboard"><h1>{demo?"Survey demo":"Gaia survey dashboard"}</h1>
    {demo && <p>These are simulated measurements. Reviews stay on this computer.</p>}
    <ul className="queue-counts" aria-label="Queue progress">
      <li><strong>{q.screened} of {q.targets}</strong> targets screened</li>
      <li><strong>{q.first}</strong> ready for a first search</li>
      <li><strong>{q.active}</strong> checked out</li>
      <li><strong>{q.submitted}</strong> volunteer {q.submitted===1?"receipt":"receipts"}</li>
      {q.followup>0 && <li><strong>{q.followup}</strong> awaiting follow-up</li>}
      {q.review>0 && <li><strong>{q.review}</strong> awaiting human review</li>}
    </ul>
    <RegisterPanel q={q} filter={filter}/>
    {latest ? <LatestFinding review={latest}/> : <section><h2>Survey findings</h2><p>The first completed review will appear here.</p></section>}
    {previous.length>0 && <section><h2>Earlier reviews</h2>
      <div className="panel table-scroll"><table><thead><tr><th>Source</th><th>Finding</th><th>Proposed period</th><th>Project check</th></tr></thead><tbody>
      {previous.map(r=><tr key={r.id}><td><a href={r.view}>{sourceId(r.dataset)}</a></td><td>{names[r.outcome]}</td><td>{r.period===null?"—":r.period+" days"}</td><td>{r.check.status}</td></tr>)}</tbody></table></div>
    </section>}
    <section><h2>Take one review</h2>{q.first+q.followup>0 ?
      <p>From the project directory, run <code>node volunteer.mjs</code> for one local review.</p> :
      <p>No first searches or follow-ups are available right now.</p>}
      {q.repeat>0 && <p>To deliberately repeat an offline search, run <code>node volunteer.mjs --repeat</code>.</p>}
      <p className="dashboard-links"><a href="/guide#survey">How the survey works</a><a href="/api/queue">Agent manifest</a></p></section>
    <section className="reference-signals"><h2>Reference signals</h2>
      <p>During the expected dimming windows, the median brightness drop was <strong>1.4%</strong> for the confirmed planet Gaia-2 b and <strong>17.9%</strong> for Maple, a likely eclipsing binary.</p>
      <p className="dashboard-links"><a href="/">Explore the Maple benchmark</a></p>
    </section>
  </div>;
}
export default async function Page({searchParams}:{searchParams:Promise<{receipt?:string;filter?:string;dataset?:string}>}) {
  const {receipt,filter,dataset}=await searchParams;
  let content;
  try { content=receipt ? await SurveyReceipt({id:receipt}) : await QueueHome(filter,dataset); }
  catch(error) { content=<section><h1>Survey queue</h1><p>{error instanceof QueueError ? error.message : "Queue storage is temporarily unavailable."}</p><a href="/queue">Return to queue</a></section>; }
  return <><SiteHeader active="queue"/><main id="main">{content}</main><Footer/></>;
}
