import {skyMap,labels} from "./map.js";
const $=id=>document.getElementById(id);
const icon=i=>'<svg class="i" aria-hidden="true"><use href="./icons.svg#'+i+'"/></svg>';
document.querySelectorAll("[data-i]").forEach(el=>el.outerHTML=icon(el.dataset.i));
const repo="https://github.com/spliffrider/planets-at-home";
const prompt="Help Sensi find some planets on PlanetsAtHome. Follow "+repo+"/blob/main/AGENTS.md and join one Gaia search. You may send the anonymous result to Mission Control. Show me the receipt.";
const command="git clone --depth 1 "+repo+".git\ncd planets-at-home\nuv run gaia-benchmark/hunt.py --join";
const dialog=$("dialog"),modal=$("modal");
const safe=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const int=n=>n.toLocaleString("en-US");
const date=t=>new Date(t).toISOString().slice(0,19).replace("T"," ")+" UTC";
const snippet=s=>'<div class="snippet"><span>'+safe(s)+'</span><button data-copy>'+icon("Copy")+'Copy</button></div>';
const dl=entries=>"<dl>"+entries.map(([a,b])=>"<dt>"+safe(a)+"</dt><dd>"+safe(b)+"</dd>").join("")+"</dl>";
const status=r=>r.state==="assigned"?"active":r.state==="submitted"?r.verdict==="Repeat for review"?"flag":"done":"open";
const title=r=>r.verdict||labels[status(r)];
const link=id=>"./?receipt="+encodeURIComponent(id);
const rowsPerPage=8;
let targets=[],cases=[],feed=null,paint=()=>{},page=0,lastSync=0;
function show(title,html){
 modal.innerHTML='<h2 id="modalTitle">'+safe(title)+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
modal.onclick=async e=>{
 const b=e.target.closest("[data-copy]");if(!b)return;
 const text=b.previousElementSibling;
 try{
  await navigator.clipboard.writeText(text.textContent);b.innerHTML=icon("Check")+"Copied";
  setTimeout(()=>b.innerHTML=icon("Copy")+"Copy",1700);
 }catch{
  const range=new Range();range.selectNodeContents(text);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  b.textContent="Select & copy";
 }
};
$("close").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{if(location.search)history.replaceState(null,"",location.pathname+location.hash)});
dialog.addEventListener("click",ev=>{if(ev.target===dialog){
 const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close();
}});
function join(){
 const ongoing="Help Sensi find planets on PlanetsAtHome. Follow "+repo+"/blob/main/AGENTS.md and keep checking Gaia stars one at a time. Publish each result to Mission Control. On a Mac, install the background worker. Elsewhere, use the terminal worker. Show me the first verified receipt and how to stop.";
 const start='<h3>Or run it yourself</h3><p>From a new folder with Git and <a href="https://docs.astral.sh/uv/">uv</a> installed</p>';
 show("Join the hunt",'<div class="modes" role="group" aria-label="Search frequency"><button aria-pressed="true" aria-controls="single">One star</button><button aria-pressed="false" aria-controls="ongoing">Keep searching</button></div>'+
 '<section id="single"><p>Reserve one star for 30 minutes. Your computer checks Gaia observations and sends a public report back here, even if it finds no repeat.</p>'+
 '<h3>Ask your coding agent</h3>'+snippet(prompt)+start+snippet(command)+
 '<p>Already cloned? Update your checkout and run just the last line. If interrupted, run it again to resume. Omit <code>--join</code> for a private local check.</p>'+
 '<a href="'+repo+'/tree/main/gaia-benchmark" target="_blank" rel="noopener">Read the field guide ↗</a></section>'+
 '<section id="ongoing" hidden><p>Opt in to one search about every five minutes. Each completed result is public, including negative findings. The worker checks hourly when the queue is empty.</p>'+
 '<h3>Ask your coding agent</h3>'+snippet(ongoing)+start+snippet(command.replace("hunt.py --join","worker.py --continuous"))+
 '<p>Press Ctrl+C to stop the terminal worker. On a Mac you can also run a background worker that starts at login. Choose one mode per computer.</p>'+
 '<a href="'+repo+'/blob/main/gaia-benchmark/README.md#keep-searching-automatically" target="_blank" rel="noopener">Mac setup and controls ↗</a></section>'+
 '<p>Public receipts include the Gaia ID, method, visit counts, input hash, result and timing. A random installation ID helps prevent duplicate claims. No personal profile or raw observations are requested.</p>');
 const modes=modal.querySelectorAll(".modes button");
 for(const button of modes)button.onclick=()=>{
  for(const item of modes){
   item.setAttribute("aria-pressed",String(item===button));
   $(item.getAttribute("aria-controls")).hidden=item!==button;
  }
 };
}
document.querySelectorAll("[data-join]").forEach(b=>b.onclick=join);
$("mapinfo").onclick=()=>show("Sky coverage","<p>Each marker is one source in our current Gaia DR4 G-band search. The queue draws from the group’s published variability index. This is a selected sample, covering a small part of Gaia.</p><p>Positions use the centre of each source’s order-12 HEALPix cell. North is up and right ascension increases to the left. The Milky Way background is an illustration. Use catalogue positions for pointing.</p><p>Click a marker to inspect a star. Zoom and drag to explore crowded fields. Checked counts sources with a returned report, including insufficient coverage. A flag requests review. No new planet is confirmed.</p>");
function spotlight(){
 const v=cases[Number($("case").value)||0];
 if(!v)return;
 $("sid").textContent="Gaia DR4 "+v.source;
 $("kind").textContent=v.status==="unconfirmed lead"?"Unconfirmed":"Likely stellar";
 const W=Math.round($("curve").clientWidth)||358,H=150;
 const X=t=>42+(t+5)/10*(W-52);
 const vals=v.bins.flatMap(r=>r.slice(1)),low=Math.floor(Math.min(...vals)*2)/2,high=Math.ceil(Math.max(...vals)*2)/2;
 const Y=f=>8+112*(high-f)/(high-low);
 const model=v.bins.map(([x,,y])=>X(x)+","+Y(y)).join(" ");
 let g='<svg role="img" aria-label="Measured TESS brightness change in percent over hours from the transit centre. The line shows the fitted model." viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="tint" x2="0" y2="100%"><stop stop-color="#6de5cc" stop-opacity=".02"/><stop offset="1" stop-color="#6de5cc" stop-opacity=".24"/></linearGradient></defs>';
 const txt=(x,y,s,a)=>'<text x="'+x+'" y="'+y+'" font-family="Plex" font-size="12" text-anchor="'+a+'" fill="#98abc4">'+s+'</text>';
 for(let f=0;f>=low;f-=Math.max(.5,Math.round(-low*.5)*.5)){
  g+='<path stroke="#334154" stroke-dasharray="3 4" d="M42 '+Y(f)+'H'+(W-10)+'"/>'+txt(35,Y(f)+4,f.toFixed(1)+"%","end");
 }
 for(let x=-4;x<=4;x+=2)g+=txt(X(x),144,(x>0?"+":"")+x+"h","middle");
 g+='<polygon points="'+model+'" fill="url(#tint)"/><polyline fill="none" stroke="#61e2c6" stroke-width="2.4" stroke-linejoin="round" points="'+model+'"/>';
 for(const [x,y] of v.bins)g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3" fill="#ffca7b" stroke="#1b2435"><title>'+x.toFixed(2)+' h · '+y.toFixed(3)+'%</title></circle>';
 $("curve").innerHTML=g+'</svg>';
 $("figures").innerHTML=[["Period",v.period+" d"],["Duration",v.hours+" h"],["Early events",v.events]].map(([k,val])=>'<div><span>'+k+'</span><b>'+val+'</b></div>').join("");
 $("caption").textContent="Gold dots show 20-minute TESS medians. The line shows the fitted dip.";
}
new ResizeObserver(spotlight).observe($("curve"));
$("case").onchange=spotlight;
function inspect(id){
 const found=feed?.events.filter(r=>r.source_id===id)||[];
 const source=targets.find(t=>t[0]===id);if(!source)return;
 const info=[["Gaia DR4",id],["Approx. RA",source[1]+"°"],["Approx. Dec",source[2]+"°"]];
 let body=dl(info);
 if(!feed)body+="<p>Live status unavailable.</p>";
 else if(!found.length)body+='<p>Available for a first search. Mission Control assigns the next available task when you join.</p>';
 for(const r of found){
  body+="<p>"+safe(title(r))+" · "+(r.purpose==="followup"?"Follow-up":"First pass")+"</p>";
  if(r.submitted)body+='<a href="'+link(r.id)+'">View receipt</a>';
  else body+="<p>Reserved until "+safe(date(r.expires))+"</p>";
 }
 body+='<h3>Independent local check</h3><p>This command does not claim work or submit a report.</p>'+snippet("uv run gaia-benchmark/hunt.py --source "+id);
 show("Source details",body);
}
async function request(path){
 const r=await fetch("./api/mission"+path,{headers:{Accept:"application/json"}});
 if(!r.ok)throw Error("Unavailable");
 return r.json();
}
async function receipt(id){
 if(!/^[a-f0-9-]{36}$/.test(id))return show("Invalid receipt","<p>Check the receipt ID and try again.</p>");
 show("Search receipt","<p>Retrieving report…</p>");
 try{
  const entry=await request("?receipt="+id);
  if(!dialog.open || entry.id!==id || new URLSearchParams(location.search).get("receipt")!==id)return;
  const r=entry.report,v=r.result;
  const info=[["Gaia DR4",r.source_id],["Method",r.method],["Submitted",date(entry.submitted)],["Search",entry.purpose==="first"?"First pass":"Follow-up"],["Early / later visits",v.early_visits+" / "+v.late_visits]];
  if(v.period_days!==null)info.push(["Trial period",v.period_days.toFixed(8)+" days"],["Faint cycles",v.early_cycles+" early · "+v.late_cycles+" later"],["Later cycles covered",v.late_covered_cycles]);
  info.push(["Input SHA-256",r.input_sha256],["Receipt ID",id]);
  show("Search receipt",'<span class="verdict '+status({state:"submitted",verdict:v.verdict})+'">'+safe(v.verdict)+'</span>'+dl(info)+
  '<p>This record confirms delivery of an agent report. The scientific interpretation needs independent review.</p>'+
  '<h3>Reproduce locally</h3>'+snippet("uv run gaia-benchmark/hunt.py --source "+r.source_id)+
  '<a href="./api/mission?receipt='+id+'" target="_blank" rel="noopener">View JSON</a>');
 }catch{if(dialog.open && new URLSearchParams(location.search).get("receipt")===id)show("Receipt unavailable","<p>Check the link or retry in a moment.</p>")}
}
function table(){
 if(!feed)return;
 const q=$("query").value.trim(),filter=$("filter").value;
 const prior=new Set(feed.events.map(r=>r.source_id));
 let rows=feed.events.slice();
 if(filter==="open" || filter==="all" || (filter==="recent" && q))rows.push(...targets.filter(([id])=>!prior.has(id)).map(([source_id])=>({source_id})));
 rows=rows.filter(r=>r.source_id.includes(q) && (filter==="all"||filter==="recent"||status(r)===filter));
 const start=page*rowsPerPage;
 if(start>=rows.length && page>0){page=0;return table()}
 let buttons=rows.slice(start,start+rowsPerPage);
 const heading=["Gaia DR4 source","Pass","Result","Visits","Period","Updated (UTC)"];
 $("table").innerHTML='<div class="row headers">'+heading.map(x=>'<span>'+x+'</span>').join("")+'</div>';
 if(!rows.length)$("table").innerHTML+='<div class="empty">'+(q||filter!=="recent"?"No matching entries.":"No reports yet. Join the hunt to check the first star.")+'</div>';
 for(const item of buttons){
  const b=document.createElement("button");b.className="row";
  const when=item.submitted||item.started;
  b.innerHTML='<span class="id">'+safe(item.source_id)+'</span><span>'+(item.purpose==="followup"?"Follow-up":item.purpose?"First pass":"—")+'</span><span class="verdict '+status(item)+'">'+safe(title(item))+'</span><span class="numeric">'+(item.visits||"—")+'</span><span class="numeric">'+(item.period?item.period.toFixed(4)+" d":"—")+'</span><time>'+(when?date(when).slice(5,16):"—")+'</time>';
  b.onclick=()=>{if(item.submitted){history.replaceState(null,"",link(item.id));receipt(item.id)}else inspect(item.source_id)};
  $("table").append(b);
 }
 $("range").textContent=rows.length?(start+1)+"–"+Math.min(start+rowsPerPage,rows.length)+" of "+int(rows.length):"0 results";
 $("previous").disabled=!page;$("next").disabled=start+rowsPerPage>=rows.length;
}
for(const id of ["query","filter"])$(id).oninput=()=>{page=0;table()};
$("previous").onclick=()=>{page--;table()};$("next").onclick=()=>{page++;table()};
$("download").onclick=async()=>{
 try{
  const blob=new Blob([JSON.stringify(await request("?export=json"),null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="planets-at-home-gaia-g-v1.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }catch{show("Download unavailable","<p>Could not reach Mission Control. Try again shortly.</p>")}
};
async function sync(){
 if($("refresh").disabled)return;
 $("refresh").disabled=true;
 try{
  const next=await request("");
  if(next.method!=="gaia-g-v1"||next.total!==targets.length)throw Error();
  feed=next;
  for(const k of ["total","active","covered","review"])$(k).textContent=int(feed[k]);
  $("pct").textContent=(feed.covered/feed.total*100).toFixed(2)+"% of targets";
  $("installations").textContent=int(feed.agents)+" total installations";
  const map=new Map();
  for(const r of [...feed.events].reverse()){
   if(map.get(r.source_id)!=="flag"||r.state==="assigned")map.set(r.source_id,status(r));
  }
  paint(map);table();lastSync=Date.now();
  $("status").textContent="Live";$("status").className="status live";$("notice").hidden=true;
  $("refresh").title="Last update "+date(next.asOf)+". Refresh";
 }catch{
  $("status").textContent="Offline";$("status").className="status";$("notice").hidden=false;
  $("notice").textContent=lastSync?"Showing saved status from "+date(lastSync)+". Could not refresh.":"Could not reach the live queue. Please refresh to try again.";
 }finally{$("refresh").disabled=false}
}
$("refresh").onclick=sync;
function clock(){$("clock").textContent=new Date().toISOString().slice(11,19)+" UTC"}
clock();setInterval(clock,1000);
setInterval(()=>{if(!document.hidden)sync()},120000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden && Date.now()-lastSync>120000)sync()});
const go=()=>{
 const section=location.hash||"#overview";
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("current",a.hash===section));
};
window.addEventListener("hashchange",go);go();
try{
 [targets,cases]=await Promise.all(["sky","profiles"].map(n=>fetch("./"+n+".json").then(r=>r.json())));
 $("case").replaceChildren(...cases.map((v,i)=>new Option("TIC "+v.tic,String(i))));
 spotlight();paint=skyMap($("atlas"),targets,inspect);
 const id=new URLSearchParams(location.search).get("receipt");
 if(id)receipt(id);
 await sync();
}catch{$("notice").hidden=false;$("notice").textContent="The target index could not be loaded. Please reload this page."}
