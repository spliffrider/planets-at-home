import { dispatch, Invalid } from "../lib/queue.mjs";
import { supabaseStore } from "../lib/supabase.mjs";

function productionStore(){
  return supabaseStore(process.env.MISSION_SUPABASE_URL, {
    publishableKey:process.env.MISSION_SUPABASE_PUBLISHABLE_KEY,
    token:process.env.MISSION_DB_TOKEN
  });
}
export default async function mission(req,res){
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Cache-Control","private, no-store");
  try{
    if(req.method==="POST"){
      if(!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||""))
        throw new Invalid(415,"Use application/json");
      if(!req.body || Number(req.headers["content-length"])>4096 ||
        JSON.stringify(req.body).length>4096)throw new Invalid(400,"Invalid payload");
    }
    const result=await dispatch(productionStore(),{method:req.method,query:req.query,body:req.body});
    if(req.method==="GET" && !req.query.receipt && !req.query.export){
      res.setHeader("Cache-Control","public, max-age=0, must-revalidate");
      res.setHeader("Vercel-CDN-Cache-Control","public, s-maxage=10");
    }
    res.status(200).end(JSON.stringify(result));
  }catch(e){
    res.status(e instanceof Invalid?e.status:503).end(JSON.stringify({
      error:e instanceof Invalid?e.message:"Mission ledger temporarily unavailable. Retry with the same key."}));
  }
}
