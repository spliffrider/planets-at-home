import { productionStore } from "../lib/supabase.mjs";
import { fetchPage } from "../lib/gaia.mjs";

// A scheduler-issued ticket authorizes exactly one bounded, server-selected query.
// The caller cannot supply a URL, query, target, region or cursor.
export async function refill(store, nonce, fetcher=fetchPage){
  const task=await store.ingest("begin",nonce);
  if(task?.error===409)return 403;
  if(!Number.isInteger(task?.cell))throw new Error("Missing archive task");
  let failure=null;
  try{
    const page=await fetcher(task);
    if(page.blocked)failure={blocked:true};
    else if(page.delay)failure={delay:page.delay};
    if(page.job){
      const deferred=await store.ingest("defer",nonce,{job:page.job,...failure});
      if(deferred?.ok!==true)throw new Error("Cannot resume job");
      return 202;
    }
    if(failure)throw new Error("Archive requests suspended");
    if(!Array.isArray(page.targets) || page.exhausted!==(page.targets.length===0))
      throw new Error("Incomplete page");
    const result=await store.ingest("finish",nonce,page.targets);
    if(result?.ok!==true)throw new Error("Page not accepted");
    return 204;
  }catch{
    // A lost response after a commit cannot undo that commit. If unreachable,
    // a later scheduler tick retires the stale ticket without advancing the cursor.
    await store.ingest("fail",nonce,failure).catch(()=>{});
    return 503;
  }
}
export default async function handle(req,res){
  res.setHeader("Cache-Control","private, no-store");
  if(req.method!=="POST")return res.status(405).end();
  const ticket=req.headers["x-planets-import"];
  if(typeof ticket!=="string"|| !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-)4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(ticket))
    return res.status(403).end();
  try{
    res.status(await refill(productionStore(),ticket)).end();
  }catch{
    res.status(503).end();
  }
}
