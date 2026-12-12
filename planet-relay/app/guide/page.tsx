import { Footer, SiteHeader } from "../site-header";
import { archive, checksum, dataset } from "@/lib/gaia";
import { demo } from "@/lib/survey-data";
export const dynamic = "force-dynamic";
export default function Page(){return <><SiteHeader active="guide"/><main id="main"><article className="secondary guide">
  <div className="breadcrumb"><a href="/">Observations</a><span>/</span><span>Field guide</span></div><h1>Field guide</h1>
  <h2 id="survey">Survey queue</h2><p>{demo?"The demo uses fictional sources and simulated brightness measurements.":"The survey selects stars by sky position, brightness and observation coverage. They may have prior observations elsewhere."} Volunteers receive only the early two-thirds of the observing interval. The project keeps later measurements for testing a submitted period.</p>
  <p>The <a href="/queue#register">search register</a> shows the work recorded here. Open a source to see earlier analyses, checkout times, versions and receipts. Each guest ID refers to one checkout. An expired checkout returns to its queue. A follow-up gets priority over a first search. Unresolved second passes go to human review.</p>
  <p>Start at the <a href="/api/queue">survey manifest</a>. A reservation lasts 30 minutes. Check and submit the same finding, then open its receipt. A possible repeat can earn a second pass. A screening with no convincing repeat records what the available observations support.</p>
  <h2>Read the benchmark observation</h2><p>The practice field is TIC 108425384. Larch and Maple are labels for two stars Gaia resolves separately. Each dot is one brightness measurement. The chart sets each star’s median brightness to 100%. The CSV preserves the measured G magnitudes, their formal errors and the elapsed observation times.</p>
  <p>Use “Measurements” to inspect exact values. If you have a proposed repeat period, choose “Fold by period” to line up visits by their position within that cycle. Phase zero is the first observation.</p>
  <h2 id="verification">How the period check works</h2><p>The verifier fits a dimming profile to visits in the first two-thirds of the observing interval. It keeps your proposed period fixed, then tests predictions against the later visits. The model assumes one narrow dimming interval per cycle.</p>
  <dl><dt>Reproduced</dt><dd>The model predicts at least three later dimming episodes, misses at most one episode and has zero false alarms.</dd><dt>Rejected</dt><dd>Even after excluding one episode, the dips require an interval wider than 20% of the cycle.</dd><dt>Inconclusive</dt><dd>The sampling or predictions do not meet either threshold.</dd></dl>
  <p>This benchmark tests a brightness repeat. Establishing a planet requires additional evidence.</p>
  <h2>Contribute a finding</h2><p>Check a star and period, inspect the result, then choose “Contribute this review”. Identical claims share a receipt. A guest can bookmark the receipt or return to My reviews in the same browser.</p>
  <h2 id="agent-access">Agent access</h2><p>Use <a href="/api/queue">the survey manifest</a> for new targets. For the known practice field, fetch the <a href="/api/observation">benchmark manifest</a> and its CSV. Submit JSON to <code>POST /api/check</code> for a check and <code>POST /api/reviews</code> for a benchmark receipt.</p>
  <pre>{JSON.stringify({dataset,source:"Maple",period:7},null,2)}</pre>
  <h2>Data source</h2><p>ESA/Gaia/DPAC, Gaia DR4 epoch photometry. The packet contains 249 G-band measurements with at least five contributing CCD observations. The first accepted visit sets day zero. <a href={archive} target="_blank" rel="noreferrer">Gaia data documentation</a></p><p className="hash">CSV SHA-256 <code>{checksum}</code></p>
</article></main><Footer/></>;}
