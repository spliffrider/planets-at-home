import http from "node:http";
import fs from "node:fs";
import {localDispatch} from "./lib/local-views.mjs";
const types={html:"text/html",js:"text/javascript",svg:"image/svg+xml",css:"text/css",json:"application/json",woff2:"font/woff2",webp:"image/webp",zip:"application/zip",xml:"application/xml"};
const file=".dev-state/ledger.json";
fs.mkdirSync(".dev-state",{recursive:true,mode:0o700});
let data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,"utf8")):[],rev=0;
const store={
 async read(){return {rows:structuredClone(data),version:rev}},
 async replace(v,r){
   if(v!==rev)return false;
   fs.writeFileSync(file+".tmp",JSON.stringify(r),{mode:0o600});
   fs.renameSync(file+".tmp",file);
   data=r;rev++;return true
 }
};
http.createServer(async(req,res)=>{
 const url=new URL(req.url,"http://127.0.0.1");
 if(url.pathname==="/api/mission"){
   res.setHeader("content-type","application/json");
   try{
    let b="";for await(const chunk of req)b+=chunk;
    const value=await localDispatch(store,{method:req.method,query:Object.fromEntries(url.searchParams),body:b?JSON.parse(b):null});
    res.end(JSON.stringify(value));
   }catch(e){
    if(e.retryAfter)res.setHeader("Retry-After",String(e.retryAfter));
    res.writeHead(e.status||400);res.end(JSON.stringify({error:e.message}))
   }
   return
 }
 const name=url.pathname==="/"?"/index.html":url.pathname==="/join"?"/join.html":url.pathname;
 if(!/^\/[a-zA-Z0-9._-]+$/.test(name) || !fs.existsSync("public"+name)){res.writeHead(404);res.end();return}
 res.setHeader("content-type",types[name.split(".").pop()]||"text/plain");
 res.end(fs.readFileSync("public"+name));
}).listen(5198,"127.0.0.1",()=>console.log("http://127.0.0.1:5198"));
