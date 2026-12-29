import { survey, Invalid } from "../lib/queue.mjs";
import { productionStore } from "../lib/supabase.mjs";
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
    const result=await survey(productionStore(),{method:req.method,query:req.query,body:req.body});
    if(req.method==="GET" && (!Object.keys(req.query).length || req.query.leaderboard==="all" || req.query.candidates==="all")){
      res.setHeader("Cache-Control","public, max-age=0, must-revalidate");
      res.setHeader("Vercel-CDN-Cache-Control","public, s-maxage=30");
    }
    res.status(200).end(JSON.stringify(result));
  }catch(e){
    if(e instanceof Invalid && e.retryAfter)res.setHeader("Retry-After",String(e.retryAfter));
    res.status(e instanceof Invalid?e.status:503).end(JSON.stringify({
      error:e instanceof Invalid?e.message:"Mission ledger temporarily unavailable. Retry with the same key."}));
  }
}
