import {readReviews,loadRound} from "./peer-board.js";

const el=id=>document.getElementById(id);
const refresh=el("refresh-reviews");
const params=new URLSearchParams(location.search);
const query=/^[a-f0-9]{64}$/.test(params.get("research"))?"?research="+params.get("research"):
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-)4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(params.get("receipt"))?
    "?receipt="+params.get("receipt"):"";
const status=el("queue-status");
let success=false;
async function sync(){
  if(refresh.disabled)return;
  refresh.disabled=true;
  if(query){
    el("round").hidden=false;
    loadRound(el("round"),query);
  }
  try{
    const data=await readReviews();
    for(const key of ["open","active","submitted","complete"])el(key).textContent=data[key].toLocaleString("en-US");
    status.textContent=data.open?"Each star needs three reviews. Open slots depend on eligibility.":
      "No free slots right now. Check back later.";
    el("closed").replaceChildren();
    for(const id of data.closed){
      const a=document.createElement("a");
      a.href="/review?research="+id;
      a.textContent="Round "+id.slice(0,10)+" →";
      el("closed").append(a);
    }
    el("recent").hidden=!data.closed.length;
    success=true;
  }catch{
    status.textContent=success?"Could not refresh. Showing the last counts.":"Queue unavailable. Please retry.";
  }finally{refresh.disabled=false;}
}
refresh.onclick=sync;
sync();
setInterval(()=>{if(!document.hidden)sync()},120000);
