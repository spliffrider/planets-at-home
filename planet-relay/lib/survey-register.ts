import archive from "@/data/blind-pilot.json";
import type { surveyCheckouts, surveyReviews } from "@/db/schema";
import { demo, digest, packet, targets, training, type Target } from "./survey-data";

export type ReviewRow = typeof surveyReviews.$inferSelect;
export type Checkout = typeof surveyCheckouts.$inferSelect;
export type Purpose = Checkout["purpose"];
export const campaign = {
  search:"gaia-g-dips-v1", verifier:"later-visits-v2", minDays:0.25, maxDays:100,
  description:"Recurring dips in Gaia G brightness, first two-thirds of elapsed time",
  synthetic:demo,
};

interface Pilot {
  dataset:string; packet:string; packetSha256:string; earlySha256:string; seriesSha256:string;
  baseline:string; assisted:string; reason:string;
}
const pilot = new Map((archive.entries as Pilot[]).map(entry => [entry.dataset, entry]));

export async function fingerprints(target:Target) {
  const [earlySha256,seriesSha256]=await Promise.all([digest(packet(target)),digest(JSON.stringify(target.rows))]);
  return {earlySha256,seriesSha256};
}

type Stamp = Awaited<ReturnType<typeof fingerprints>>;
const matches=(a:Stamp,b:Stamp)=>a.earlySha256===b.earlySha256 && a.seriesSha256===b.seriesSha256;
export function current(checkout:Checkout, stamp:Stamp) {
  return checkout.search===campaign.search && checkout.verifier===campaign.verifier && matches(checkout,stamp);
}

// Explicit allowlist. The assignment key and its hash must never enter a dashboard or receipt.
export function provenance(c:Checkout) {
  return {purpose:c.purpose,started:c.started,expires:c.expires,search:c.search,
    method:c.method,verifier:c.verifier,earlySha256:c.earlySha256,seriesSha256:c.seriesSha256};
}
export type Status = Purpose | "active" | "review" | "done" | "blocked";

function classify(slots:ReviewRow[], prior:boolean, now:number):Status {
  if(slots.some(r=>r.submitted===null && r.expires>now)) return "active";
  const first=slots.find(r=>r.pass===1 && r.submitted!==null);
  if(!first) return prior ? "repeat" : "first";
  if(!first.followup) return "done";
  const second=slots.find(r=>r.pass===2 && r.submitted!==null);
  if(!second) return "followup";
  // A second pass is the end of automatic scheduling. Preserve unresolved signals.
  if(second.followup) return "review";
  const a=JSON.parse(first.finding!), b=JSON.parse(second.finding!);
  return a.outcome===b.outcome && a.period===b.period ? "done" : "review";
}

function group<T extends {dataset:string}>(rows:T[]) {
  const map=new Map<string,T[]>();
  for(const row of rows) {
    const list=map.get(row.dataset) ?? [];
    list.push(row);
    map.set(row.dataset,list);
  }
  return map;
}

export async function register(rows:ReviewRow[], checkouts:Checkout[], now:number) {
  const reviews=group(rows), attempts=group(checkouts);
  const entries=await Promise.all(targets.map(async target=>{
    const dataset=target.id;
    const slots=reviews.get(dataset) ?? [];
    const log=attempts.get(dataset) ?? [];
    const prior=pilot.get(dataset);
    const stamp=await fingerprints(target);
    const changed=!!(prior && !matches(prior,stamp)) ||
      log.some(a=>!matches(a,stamp) || a.search!==campaign.search);
    const offline=prior && matches(prior,stamp) ? prior : null;
    const status:Status=changed ? "blocked" : classify(slots,!!offline,now);
    function historyItem(id:string, pass:number, expires:number, checkout:Checkout|null) {
      const row=slots.find(s=>s.id===id);
      const submitted=row?.submitted ?? null;
      const state=submitted!==null ? "submitted" : row && expires>now ? "active" : "expired";
      return {id,pass,expires,started:checkout?.started ?? null,submitted,state,
        record:checkout ? provenance(checkout) : null,
        view:submitted!==null ? "/queue?receipt="+id : null};
    }
    const history=log.map(c=>historyItem(c.id,c.pass,c.expires,c));
    // The pilot's original receipt predates the checkout log. Do not invent its provenance.
    for(const row of slots) if(!log.some(c=>c.id===row.id))
      history.push(historyItem(row.id,row.pass,row.expires,null));
    history.sort((a,b)=>b.expires-a.expires);
    const early=training(target).length;
    const receipts=slots.filter(s=>s.submitted!==null);
    const screened=!!offline || (!changed && receipts.some(s=>JSON.parse(s.finding!).outcome!=="insufficient_data"));
    return {dataset,source:target.source,batch:target.batch,early,later:target.rows.length-early,
      ...stamp,status,offline,screened,history,receipts:receipts.length};
  }));
  const count=(s:Status)=>entries.filter(e=>e.status===s).length;
  return {campaign, asOf:now, entries, targets:entries.length,
    screened:entries.filter(e=>e.screened).length, offline:entries.filter(e=>e.offline).length,
    submitted:entries.reduce((n,e)=>n+e.receipts,0), first:count("first"), repeat:count("repeat"),
    followup:count("followup"), active:count("active"), review:count("review"), blocked:count("blocked"),
    pilotManifest:archive.manifestSha256, pilotScore:archive.scoreSha256};
}
export type Register = Awaited<ReturnType<typeof register>>;
