import { and, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { surveyCheckouts as checkouts, surveyReviews as reviews } from "@/db/schema";
import { assess, targets, training, type Finding } from "./survey-data";
import { campaign, current, fingerprints, provenance, register, type Checkout, type Purpose } from "./survey-register";

type Row = typeof reviews.$inferSelect;
const leaseMinutes = 30;
const endpoint = "/api/queue";
export class QueueError extends Error {
  constructor(message:string, readonly status=400) { super(message); }
}
const rowForKey = (hash:string) => getDb().select().from(reviews).where(eq(reviews.keyHash, hash)).get();
const logForId = (id:string) => getDb().select().from(checkouts).where(eq(checkouts.id,id)).get();

export async function dashboard() {
  const db=getDb();
  const [rows,log]=await db.batch([db.select().from(reviews),db.select().from(checkouts)]);
  const summary=await register(rows,log,Date.now());
  const done=rows.filter(r=>r.submitted!==null).sort((a,b)=>b.submitted!-a.submitted!);
  return {...summary, recent:done.slice(0,20).map(r=>receipt(r,log.find(c=>c.id===r.id)))};
}

export const protocol = {
  project:"Planets@Home", version:1, release:"Gaia DR4", leaseMinutes,
  claim:endpoint+"?action=claim", check:endpoint+"?action=check", contribute:endpoint+"?action=submit",
  receipt:endpoint+"?receipt=", method:"POST application/json",
  campaign, coverage:endpoint+"?coverage=1",
  assignment:"Generate a fresh random UUIDv4 as key. POST {key} for a follow-up or a first search. Reuse that key for retries. Only request mode 'repeat' for intentional reruns of previously screened data. Keep the key private. The checkout ID is safe to share.",
  analysis:"Verify the same-origin CSV against sha256. It contains only early visits for one star, with elapsed days, G magnitude and formal error in mmag. Larger magnitudes are fainter. Estimate any credible dimming repeat from these data alone.",
  submission:"POST {key,dataset,outcome,period,evidence} to check and then contribute, unchanged. outcome is candidate, no_candidate or insufficient_data. Only candidate has a numeric period (0.25–100 days, up to 8 decimals); otherwise use null. Evidence is 8–400 characters. Read back the returned receipt.",
};

async function validatePacket(row:Row, checkout:Checkout|undefined) {
  const target=targets.find(t=>t.id===row.dataset);
  if(!target) throw new QueueError("Packet unavailable.",410);
  if(!checkout || !current(checkout,await fingerprints(target)))
    throw new QueueError("This checkout does not match the current data or search version.",409);
  return {target,checkout};
}

async function assignment(row:Row) {
  if (row.submitted) return {state:"submitted", receipt:endpoint+"?receipt="+row.id};
  if (row.expires<=Date.now()) throw new QueueError("This assignment expired. Start a new review.",410);
  const {target,checkout}=await validatePacket(row,await logForId(row.id));
  return {state:"assigned", dataset:target.id, source:target.source, release:"Gaia DR4",
    checkout:row.id,purpose:checkout.purpose,pass:row.pass,search:checkout.search,
    csv:endpoint+"?packet="+target.id, sha256:checkout.earlySha256, earlyVisits:training(target).length,
    expires:new Date(row.expires).toISOString()};
}

export async function claim(hash:string, mode:unknown, method:unknown) {
  if(mode!==undefined && mode!=="repeat") throw new QueueError("Unknown claim mode.");
  if(method!==undefined && method!=="box-search-v1") throw new QueueError("Unknown method.");
  const existing=await rowForKey(hash);
  if(existing) return assignment(existing);
  const db=getDb();
  const [rows,log]=await db.batch([db.select().from(reviews),db.select().from(checkouts)]);
  if(log.some(c=>c.keyHash===hash)) {
    const retry=await rowForKey(hash);
    if(retry) return assignment(retry);
    throw new QueueError("This checkout has expired and been reassigned.",410);
  }
  const {entries,repeat}=await register(rows,log,Date.now());
  const purposes:Purpose[]=mode==="repeat" ? ["repeat"] : ["followup","first"];
  for(const purpose of purposes) for(const entry of entries) {
    if(entry.status!==purpose) continue;
    const pass=purpose==="followup" ? 2 : 1;
    const now=Date.now();
    const lease={id:crypto.randomUUID(),keyHash:hash,expires:now+leaseMinutes*60000};
    try {
      const reserve=db.insert(reviews).values({dataset:entry.dataset,pass,...lease})
        .onConflictDoUpdate({target:[reviews.dataset,reviews.pass],
          set:{...lease,finding:null,result:null,followup:false},
          setWhere:and(isNull(reviews.submitted),lte(reviews.expires,now))}).returning();
      // The log and the exclusive slot commit together. Losing a race inserts no history.
      const record=db.insert(checkouts).select(db.select({
        id:reviews.id,keyHash:reviews.keyHash,dataset:reviews.dataset,pass:reviews.pass,
        purpose:sql`${purpose}`.as("purpose"),started:sql`${now}`.as("started"),expires:reviews.expires,
        search:sql`${campaign.search}`.as("search"),method:sql`${method ?? "unspecified"}`.as("method"),
        verifier:sql`${campaign.verifier}`.as("verifier"),earlySha256:sql`${entry.earlySha256}`.as("early_sha256"),
        seriesSha256:sql`${entry.seriesSha256}`.as("series_sha256"),
      }).from(reviews).where(eq(reviews.id,lease.id)));
      const [[row]]=await db.batch([reserve,record]);
      if(row) return assignment(row);
    } catch (error) {
      const retry=await rowForKey(hash);
      if(retry) return assignment(retry);
      throw error;
    }
    const retry=await rowForKey(hash);
    if(retry) return assignment(retry);
  }
  return {state:"empty",message:mode==="repeat" ? "No repeat reviews available." :
    "No new searches or follow-ups available."+(repeat ? " Previously screened targets are reserved for deliberate repeats." : "")};
}

function parseFinding(input:Record<string,unknown>, dataset:string): Finding {
  if(input.dataset!==dataset) throw new QueueError("Dataset does not match your assignment.");
  const {outcome,period,evidence}=input;
  if(outcome!=="candidate" && outcome!=="no_candidate" && outcome!=="insufficient_data") throw new QueueError("Unknown survey outcome.");
  if(typeof evidence!=="string" || evidence.trim().length<8 || evidence.length>400) throw new QueueError("Supply 8–400 characters of evidence.");
  if(outcome==="candidate") {
    if(typeof period!=="number" || !Number.isFinite(period) || period<.25 || period>100 || Number(period.toFixed(8))!==period)
      throw new QueueError("Candidate periods must be 0.25–100 days with up to 8 decimal places.");
  } else if(period!==null) throw new QueueError("Use a null period for a review without a candidate.");
  return {dataset,outcome,period:period as number|null,evidence:evidence.trim()};
}

function receipt(row:Row, checkout?:Checkout) {
  if(row.submitted===null || !row.finding || !row.result) throw new QueueError("Review has not been submitted.",409);
  return {id:row.id, ...JSON.parse(row.finding) as Finding, check:JSON.parse(row.result) as ReturnType<typeof assess>, pass:row.pass,
    submitted:row.submitted, record:checkout ? provenance(checkout) : null,
    receipt:endpoint+"?receipt="+row.id, view:"/queue?receipt="+row.id};
}
export async function readReceipt(id:string) {
  const row=await getDb().select().from(reviews).where(eq(reviews.id,id)).get();
  if(!row?.submitted) throw new QueueError("Receipt not found.",404);
  return receipt(row,await logForId(row.id));
}

export async function review(hash:string, input:Record<string,unknown>, submit:boolean) {
  const row=await rowForKey(hash);
  if(!row) throw new QueueError("Unknown or reassigned reservation.",410);
  const finding=parseFinding(input,row.dataset);
  const frozen=JSON.stringify(finding);
  if(row.finding && row.finding!==frozen) throw new QueueError("A different finding is already frozen for this review.",409);
  const checkout=await logForId(row.id);
  if(row.submitted) return submit ? receipt(row,checkout) : JSON.parse(row.result!);
  const now=Date.now();
  if(row.expires<=now) throw new QueueError("This reservation expired.",410);
  const {target}=await validatePacket(row,checkout);
  const result=assess(target,finding);
  const set={finding:frozen,result:JSON.stringify(result),...(submit?{submitted:now,followup:result.followup}:{})};
  const updated=await getDb().update(reviews).set(set).where(and(eq(reviews.id,row.id),eq(reviews.keyHash,hash),
    gt(reviews.expires,now),isNull(reviews.submitted),or(isNull(reviews.finding),eq(reviews.finding,frozen)))).returning().get();
  if(!updated) {
    const retry=await rowForKey(hash);
    if(retry?.submitted && retry.finding===frozen) return submit ? receipt(retry,checkout) : JSON.parse(retry.result!);
    throw new QueueError("The reservation changed or another finding was frozen.",409);
  }
  return submit ? receipt(updated,checkout) : result;
}
