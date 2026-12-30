import {skyMap,labels,regionState} from "./map.js";
import {point} from "./healpix.js";
import {joinInstructions} from "./credit.js";
import {isAnonymousReply} from "./name-policy.js";
import {leaderboard} from "./leaderboard.js";
import {candidateBoard} from "./candidates.js";
const $=id=>document.getElementById(id);
const icon=i=>'<svg class="i" aria-hidden="true"><use href="./icons.svg#'+i+'"/></svg>';
document.querySelectorAll("[data-i]").forEach(el=>el.outerHTML=icon(el.dataset.i));
const repo="https://github.com/spliffrider/planets-at-home";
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
let cases=[],feed=null,paint=()=>{},page=0,lastSync=0,cell=null;
let queryTimer,tableVersion=0,inspection=0;
function show(title,html){
 inspection++;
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
 show("Join the hunt",'<div class="modes" role="group" aria-label="Search frequency"><button aria-pressed="true" aria-controls="single">One star</button><button aria-pressed="false" aria-controls="ongoing">Keep searching</button></div>'+
 '<div class="credit-field"><label for="credit">Public nickname</label>'+
 '<input id="credit" type="text" placeholder="Or let your agent ask" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="credit-help credit-error">'+
 '<small id="credit-help"></small>'+
 '<small id="credit-error" role="status"></small>'+
 '<label class="anonymous-choice"><input id="anonymous" type="checkbox" autocomplete="off"> Contribute anonymously</label></div>'+
 '<section id="single"><p>Reserve one star for 30 minutes. Your computer checks Gaia observations and sends a public report back here, even if it finds no repeat.</p>'+
 '<p>You or your agent can <a href="/join">download the search client</a> and follow the one-star guide without Git or GitHub.</p>'+
 '<div id="single-instructions"></div>'+
 '<a href="'+repo+'/tree/main/gaia-benchmark" target="_blank" rel="noopener">Read the field guide on GitHub ↗</a></section>'+
 '<section id="ongoing" hidden><p>Opt in to one search about every five minutes. Each completed result is public, including negative findings. The worker checks hourly when the queue is empty.</p>'+
 '<div id="ongoing-instructions"></div>'+
 '<p>Press Ctrl+C to stop the terminal worker. Run one worker per computer.</p>'+
 '<a href="'+repo+'/blob/main/gaia-benchmark/README.md#keep-searching-automatically" target="_blank" rel="noopener">Worker setup and controls ↗</a></section>'+
 '<p>Public receipts include the Gaia ID, method, visit counts, input hash, result and timing. A random installation ID helps prevent duplicate claims. No account or raw observations are requested.</p>');
 const credit=$("credit"),anonymous=$("anonymous");
 function updateInstructions(){
  const options=joinInstructions(repo,credit.value,anonymous.checked);
  $("credit-help").textContent=anonymous.checked?
   "Your report will be public without a nickname.":credit.value?
   "This name appears on public receipts, logs and exports. Anyone can use it. Avoid personal details.":
   "Your agent will ask for a public nickname or “anon” if you haven’t already chosen.";
  credit.setAttribute("aria-invalid",String(!!options.error));
  $("credit-error").textContent=options.error||"";
  for(const mode of ["single","ongoing"]){
   const guide=options[mode];
   const section=$(mode+"-instructions");
   if(!guide){section.innerHTML="";continue}
   section.innerHTML='<h3>Ask your coding agent</h3>'+snippet(guide.prompt)+
    '<h3>Optional · Run from the GitHub repository</h3>'+(guide.command?
    '<p>Start in a new folder with Git and <a href="https://docs.astral.sh/uv/">uv</a> installed.</p>'+snippet(guide.command):
    '<p>Enter a nickname or choose anonymous credit above to get the terminal command.</p>');
   if(mode==="single" && guide.command)section.insertAdjacentHTML("beforeend",
    '<p>Already cloned? Update your checkout and run just the last line. If interrupted, repeat the same command to resume. For a private local check, run <code>uv run gaia-benchmark/hunt.py</code> without flags.</p>');
  }
 }
 credit.oninput=()=>{
  // Keep the field editable so someone typing Anon42 can finish their nickname.
  anonymous.checked=isAnonymousReply(credit.value);
  updateInstructions();
 };
 anonymous.onchange=()=>{
  credit.value="";
  credit.disabled=anonymous.checked;
  credit.placeholder=anonymous.checked?"Anonymous":"Or let your agent ask";
  $("credit-help").hidden=anonymous.checked;
  updateInstructions();
  if(!anonymous.checked)credit.focus();
 };
 updateInstructions();
 const modes=modal.querySelectorAll(".modes button");
 for(const button of modes)button.onclick=()=>{
  for(const item of modes){
   item.setAttribute("aria-pressed",String(item===button));
   $(item.getAttribute("aria-controls")).hidden=item!==button;
  }
 };
}
document.querySelectorAll("[data-join]").forEach(b=>b.onclick=join);
$("mapinfo").onclick=()=>{
 const c=feed?.coverage;if(!c)return;
 show("How much sky have we sampled?",
  '<p>We divide the sky into '+int(c.total)+' equal-area regions using HEALPix order 4. A region counts once when at least one star has a usable Gaia search. Other stars in the same region may still be untested.</p>'+
  dl([["Regions with reports",int(c.represented)],["Sampled regions",int(c.sampled)],["Only insufficient data",int(c.represented-c.sampled)],["Usable star searches",int(c.screened)],["Stars with reports",int(feed.covered)]])+
  '<p>Usable searches include negative results and exclude “Insufficient coverage”. Each star counts once, including the original target list. A second check never doubles the count. A flag calls for review.</p>'+
  '<p>The grid uses the region encoded in each Gaia source ID. Blue regions have an archive query and no returned report. Unshaded regions may still hold targets from the original list.</p>'+
  '<p>North is up. Right ascension increases to the left. The Milky Way is an illustration. The star view shows up to 2,000 markers, prioritising active, flagged and checked sources. Use the log to find any target.</p>');
};
$("archive-feed").onclick=()=>{
 const c=feed?.coverage;if(!c)return;
 const state={
  queued:"Waiting for a queued page",pending:"Waiting for the archive",
  paused:"Imports paused for review",
  failed:"Query failed · automatic retry pending",
  "storage limit":"Imports paused at the storage limit",
  complete:"Last page processed"
 }[c.lastOutcome]||"Waiting for the first query";
 const activity=[["Import status",state]];
 if(c.lastAttempt)activity.push(["Last attempt",date(c.lastAttempt)]);
 if(c.retryAfter)activity.push(["Retry eligible after",date(c.retryAfter)]);
 show("Gaia archive imports",
  '<p>Mission Control requests new targets from ESA across the sky, one region at a time. Importing a star only puts it in the queue. A volunteer still needs to search its brightness measurements.</p>'+
  dl([...activity,["Original targets",int(c.seedTargets)],["New targets",int(c.archiveTargets)],["Ready for a first search",int(feed.available)],
  ["Regions queried",int(c.queried)+" / "+int(c.total)],["Regions exhausted",int(c.exhausted)],["Last successful query",c.lastImport?date(c.lastImport):"None yet"]])+
  '<p>New targets have a mean G magnitude of 10–15, at least 600 G observations and no winning variability class in the Gaia DR4 source table. Several observations may come from the same visit.</p>'+
  '<p>A region is exhausted when the archive has no more matches for this selection. Search coverage is tracked separately.</p>'+
  '<a href="'+repo+'/tree/main/mission-control" target="_blank" rel="noopener">Survey details ↗</a>');
};
function inspectRegion(id){
 const tile=feed.coverage.cells.find(row=>row[0]===id);
 const [,loaded=0,checked=0,screened=0,active=0,flagged=0,queried=false,exhausted=false]=tile||[];
 const [ra,dec]=point(id);
 show("Region "+id,
  '<p>'+regionState(tile)+' · HEALPix order 4</p>'+
  dl([["Centre RA / Dec",((ra+360)%360).toFixed(2)+"° / "+dec.toFixed(2)+"°"],
   ["Catalogue",exhausted?"Exhausted":queried?"Queried":"Awaiting query"],["Targets loaded",int(loaded)],
   ["Stars checked",int(checked)],["Usable searches",int(screened)],["Active claims",int(active)],["Flagged stars",int(flagged)]])+
  (screened?'<p>At least one star has a usable search here. More stars may remain untested.</p>':
   checked?'<p>All returned reports so far have insufficient coverage.</p>':
   '<p>No searches have been returned for this region yet.</p>')+
  (loaded?'<button id="browse-region">Show targets in the log '+icon("Layers3")+'</button>':""));
 if(loaded)$("browse-region").onclick=()=>{
  dialog.close();
  if(document.querySelector(".skycard.expanded"))$("expand").click();
  cell=id;page=0;$("query").value="";$("filter").value="all";
  table();location.hash="#log";$("log").scrollIntoView();
 };
}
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
async function inspect(id){
 if(!/^[1-9][0-9]{0,18}$/.test(id))return;
 show("Source details","<p>Retrieving source…</p>");
 const version=inspection;
 try{
  const area=Number(BigInt(id)>>51n);
  const rows=await request("?log=all&cell="+area+"&q="+id+"&offset=0");
  if(!dialog.open || version!==inspection)return;
  const found=rows.events.filter(r=>r.source_id===id);
  if(!found.length)throw Error();
  const {ra,dec}=found[0];
  let body=dl([["Gaia DR4",id],["HEALPix region",area],["Approx. RA",ra.toFixed(3)+"°"],["Approx. Dec",dec.toFixed(3)+"°"]]);
  for(const r of found){
   if(r.state==="open"){
    body+='<p>Available for a first search. Mission Control assigns the next available task when you join.</p>';
    continue;
   }
   body+="<p>"+safe(title(r))+" · "+(r.purpose==="followup"?"Follow-up":"First pass")+"</p>";
   if(r.submitted)body+='<a href="'+link(r.id)+'">View receipt</a>';
   else body+="<p>Reserved until "+safe(date(r.expires))+"</p>";
  }
  body+='<h3>Independent local check</h3><p>This command does not claim work or submit a report.</p>'+snippet("uv run gaia-benchmark/hunt.py --source "+id);
  show("Source details",body);
 }catch{
  if(dialog.open && version===inspection)show("Source unavailable","<p>Refresh the search log and try again.</p>");
 }
}
async function request(path){
 const r=await fetch("./api/mission"+path,{headers:{Accept:"application/json"}});
 if(!r.ok)throw Error("Unavailable");
 return r.json();
}
async function fetchResearch(){
 const response=await fetch("./api/research",{headers:{Accept:"application/json"}});
 if(!response.ok)throw Error("Research unavailable");
 return response.json();
}
async function receipt(id){
 if(!/^[a-f0-9-]{36}$/.test(id))return show("Invalid receipt","<p>Check the receipt ID and try again.</p>");
 show("Search receipt","<p>Retrieving report…</p>");
 try{
  const entry=await request("?receipt="+id);
  if(!dialog.open || entry.id!==id || new URLSearchParams(location.search).get("receipt")!==id)return;
  const r=entry.report,v=r.result;
  const info=[["Gaia DR4",r.source_id],["Contributor",r.credit||"Anonymous"],["Method",r.method],["Submitted",date(entry.submitted)],["Search",entry.purpose==="first"?"First pass":"Follow-up"],["Early / later visits",v.early_visits+" / "+v.late_visits]];
  if(v.period_days!==null)info.push(["Trial period",v.period_days.toFixed(8)+" days"],["Faint cycles",v.early_cycles+" early · "+v.late_cycles+" later"],["Later cycles covered",v.late_covered_cycles]);
  info.push(["Input SHA-256",r.input_sha256],["Receipt ID",id]);
  show("Search receipt",'<span class="verdict '+status({state:"submitted",verdict:v.verdict})+'">'+safe(v.verdict)+'</span>'+dl(info)+
  '<p id="receipt-research"><a href="./follow-up.html?receipt='+id+'">Test this star with TESS ↗</a></p>'+
  (r.credit?'<p>The contributor chose this public name. Anyone can use the same name. <a id="rank-link" href="./#leaderboard/'+encodeURIComponent(r.credit)+'">View contributor rank</a></p>':'')+
  '<p>This record confirms delivery of an agent report. The scientific interpretation needs independent review.</p>'+
  '<h3>Reproduce locally</h3>'+snippet("uv run gaia-benchmark/hunt.py --source "+r.source_id)+
  '<a href="./api/mission?receipt='+id+'" target="_blank" rel="noopener">View JSON</a>');
  const navigateFromReceipt=event=>{
   if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
   event.preventDefault();
   history.replaceState(null,"",event.currentTarget.href);
   dialog.close();
   go();
  };
  if($("rank-link"))$("rank-link").onclick=navigateFromReceipt;
  const panel=$("receipt-research");
  fetchResearch().then(data=>{
    const extra=data.rows.find(row=>row.status==="reviewed" && row.report.receipt===id);
    if(!extra || !panel.isConnected)return;
    const jump=document.createElement("a");
    jump.href="./#candidates/tess/"+encodeURIComponent(r.source_id);
    jump.textContent="View TESS follow-up · "+extra.review.target;
    jump.onclick=navigateFromReceipt;
    panel.replaceChildren(jump);
  }).catch(()=>{}); // The original receipt remains useful while the other ledger is offline.
 }catch{if(dialog.open && new URLSearchParams(location.search).get("receipt")===id)show("Receipt unavailable","<p>Check the link or retry in a moment.</p>")}
}
function renderRows(buttons,start,count){
 const heading=["Gaia DR4 source","Pass","Result","Visits","Period","Updated (UTC)"];
 $("table").innerHTML='<div class="row headers">'+heading.map(x=>'<span>'+x+'</span>').join("")+'</div>';
 if(!buttons.length)$("table").innerHTML+='<div class="empty">'+(!feed.returned && !feed.active && $("filter").value==="recent" && !$("query").value && cell===null?"No activity yet. Join the hunt to check the first star.":"No matching entries.")+'</div>';
 for(const item of buttons){
  const b=document.createElement("button");b.className="row";
  const when=item.submitted||item.started;
  const byline=item.submitted&&item.credit?'<small>by '+safe(item.credit)+'</small>':"";
  b.innerHTML='<span class="id">'+safe(item.source_id)+byline+'</span><span>'+(item.purpose==="followup"?"Follow-up":item.purpose?"First pass":"—")+'</span><span class="verdict '+status(item)+'">'+safe(title(item))+'</span><span class="numeric">'+(item.visits||"—")+'</span><span class="numeric">'+(item.period?item.period.toFixed(4)+" d":"—")+'</span><time>'+(when?date(when).slice(5,16):"—")+'</time>';
  b.onclick=()=>{if(item.submitted){history.replaceState(null,"",link(item.id));receipt(item.id)}else inspect(item.source_id)};
  $("table").append(b);
 }
 $("range").textContent=count?int(start+1)+"–"+int(start+buttons.length)+" of "+int(count):"0 results";
 $("previous").disabled=!page;$("next").disabled=start+buttons.length>=count;
}
async function table(){
 if(!feed)return;
 clearTimeout(queryTimer);
 const version=++tableVersion;
 const q=$("query").value.trim(),filter=$("filter").value,start=page*rowsPerPage;
 const area=$("region-filter");area.hidden=cell===null;
 if(cell!==null)area.innerHTML="Region "+cell+icon("X");
 $("table").setAttribute("aria-busy","true");
 $("next").disabled=$("previous").disabled=true;
 try{
  if(!/^[0-9]{0,19}$/.test(q)){
   $("table").innerHTML='<div class="empty">Enter a numeric Gaia DR4 source ID.</div>';
   $("range").textContent="";return;
  }
  if(filter==="recent" && !q && cell===null && (start<feed.events.length || !start)){
   return renderRows(feed.events.slice(start,start+rowsPerPage),start,feed.returned+feed.active);
  }
  const opts=new URLSearchParams({log:filter==="recent" && q?"all":filter,q,offset:start});
  if(cell!==null)opts.set("cell",cell);
  const rows=await request("?"+opts);
  if(version!==tableVersion)return;
  if(start>=rows.count && page>0){page=0;return table()}
  renderRows(rows.events,rows.offset,rows.count);
 }catch{
  if(version!==tableVersion)return;
  $("table").innerHTML='<div class="empty">Search log unavailable. <button id="retry">Retry</button></div>';
  $("range").textContent="";$("retry").onclick=table;
 }finally{
  if(version===tableVersion)$("table").setAttribute("aria-busy","false");
 }
}
$("query").oninput=()=>{
 clearTimeout(queryTimer);page=0;tableVersion++;queryTimer=setTimeout(table,270);
};
$("filter").onchange=()=>{page=0;table()};
$("region-filter").onclick=()=>{cell=null;page=0;table()};
$("previous").onclick=()=>{page--;table()};$("next").onclick=()=>{page++;table()};
$("download").onclick=async()=>{
 const button=$("download");button.disabled=true;
 try{
  const result=await request("?export=json");
  let next=result.next;
  while(next){
   if(!/^[a-f0-9-]{36}$/.test(next))throw Error();
   button.title="Downloading reports · "+int(result.reports.length);
   const more=await request("?export=json&after="+next);
   if(more.next && more.next<=next)throw Error();
   result.reports.push(...more.reports);next=more.next;
  }
  delete result.next;
  const blob=new Blob([JSON.stringify(result,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="planets-at-home-gaia-g-v1.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }catch{show("Download unavailable","<p>Could not reach Mission Control. Try again shortly.</p>")}
 finally{button.disabled=false;button.title="Download public reports (JSON)"}
};
const leaders=leaderboard({request,show,receipt,safe,int,date,repo});
const candidates=candidateBoard({request,fetchResearch,show,safe,int,date,icon,repo});
async function sync(){
 if($("refresh").disabled)return;
 $("refresh").disabled=true;
 leaders.refresh();
 candidates.refresh();
 try{
  const next=await request("");
  const c=next.coverage;
  if(next.method!=="gaia-g-v1" || c?.order!==4 || c.total!==3072 || !Array.isArray(c.markers) || !Array.isArray(c.cells))throw Error();
  feed=next;
  for(const k of ["total","active","covered","review"])$(k).textContent=int(feed[k]);
  $("available").textContent=int(feed.available)+" available";
  $("usable").textContent=int(c.screened)+" usable";
  $("installations").textContent=int(feed.agents)+" total installations";
  $("fraction").textContent=(c.sampled/c.total*100).toFixed(2)+"%";
  $("sampled").textContent=int(c.sampled)+" of "+int(c.total)+" regions sampled";
  $("displayed").textContent=int(c.markers.length)+" of "+int(feed.total)+" star markers";
  $("feed-state").innerHTML='<b>Gaia archive</b> · '+int(c.queried)+' '+(c.queried===1?"region":"regions")+' queried · '+int(c.exhausted)+' exhausted · '+int(c.archiveTargets)+' added';
  $("archive-feed").title=c.lastImport?"Last successful query "+date(c.lastImport):"No archive queries yet";
  $("archive-feed").disabled=$("mapinfo").disabled=false;
  paint(c);table();lastSync=Date.now();
  $("status").textContent="Live";$("status").className="status live";$("notice").hidden=true;
  $("refresh").title="Last update "+date(next.asOf)+". Refresh";
 }catch{
  $("status").textContent="Offline";$("status").className="status";$("notice").hidden=false;
  if(!lastSync){
   $("feed-state").textContent="Archive feed unavailable";
   $("table").innerHTML='<div class="empty">Waiting for the survey log.</div>';
   $("previous").disabled=$("next").disabled=true;
  }
  $("notice").textContent=lastSync?"Showing saved status from "+date(lastSync)+". Could not refresh.":"Could not reach the live queue. Please refresh to try again.";
 }finally{$("refresh").disabled=false}
}
$("refresh").onclick=sync;
function clock(){$("clock").textContent=new Date().toISOString().slice(11,19)+" UTC"}
clock();setInterval(clock,1000);
setInterval(()=>{if(!document.hidden)sync()},120000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden && Date.now()-lastSync>120000)sync()});
const go=()=>{
 const section=candidates.navigate(leaders.navigate())||"#overview";
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("current",a.hash===section));
};
window.addEventListener("hashchange",go);go();
$("archive-feed").disabled=$("mapinfo").disabled=true;
const receiptId=new URLSearchParams(location.search).get("receipt");
if(receiptId)receipt(receiptId);
paint=skyMap($("atlas"),inspect,inspectRegion);
sync();
try{
 const response=await fetch("./profiles.json");
 cases=await response.json();
 $("case").replaceChildren(...cases.map((v,i)=>new Option("TIC "+v.tic,String(i))));
 spotlight();
}catch{$("caption").textContent="The archived profiles could not be loaded."}
