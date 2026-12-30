import {productionStore} from "../lib/supabase.mjs";
import {research} from "../lib/research.mjs";
import {Invalid} from "../lib/invalid.mjs";

export async function researchHandler(req,res,store){
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Cache-Control","private, no-store");
  try{
    if(req.method==="POST"){
      if(!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||""))
        throw new Invalid(415,"Use application/json.");
      if(!req.body || Number(req.headers["content-length"])>4096 || Buffer.byteLength(JSON.stringify(req.body))>4096)
        throw new Invalid(400,"Report missing or too large.");
    }
    const result=await research(store||productionStore(),req);
    if(req.method==="GET" && !Object.keys(req.query||{}).length){
      res.setHeader("Cache-Control","public, max-age=0, must-revalidate");
      res.setHeader("Vercel-CDN-Cache-Control","public, s-maxage=30");
    }
    res.statusCode=200;
    res.end(JSON.stringify(result));
  }catch(e){
    if(e instanceof Invalid && e.retryAfter)res.setHeader("Retry-After",String(e.retryAfter));
    res.statusCode=e instanceof Invalid?e.status:503;
    res.end(JSON.stringify({error:e instanceof Invalid?e.message:"Research ledger unavailable. Retry the same report."}));
  }
}
export default function handle(req,res){return researchHandler(req,res);}
