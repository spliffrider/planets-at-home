import shortlist from "./shortlist.json" with { type: "json" };
import {creditError} from "./name-policy.js";
import {archiveCredit} from "./archive-credit.js";
import {attachRounds} from "./peer-board.js";

const author=archiveCredit.nickname;
export const project=shortlist.filter(c=>c.origin==="Project search").sort((a,b)=>a.rank-b.rank);
export const prior=shortlist.filter(c=>c.origin==="Previously listed");
const byline=r=>creditError(r.report.credit)?"Anonymous":r.report.credit;
const flag="Repeat for review";
const statuses=["Same result","Awaiting check","Inconclusive check","Different result"];

function sameResult(a,b){
  if(!a.input_sha256 || a.input_sha256!==b.input_sha256 || a.method!==b.method ||
     a.release!==b.release || a.first_g_obs_time!==b.first_g_obs_time)return false;
  const keys=Object.keys(a.result);
  return keys.length===Object.keys(b.result).length && keys.every(k=>a.result[k]===b.result[k]);
}

// Keep finder and rechecks distinct even if receipts arrive in reverse order.
// A replay on identical Gaia data can establish reproducibility only.
export function liveSignals(reports){
  const groups=new Map();
  for(const entry of reports){
    if(entry.state!=="submitted")continue;
    const source=entry.source_id;
    if(!groups.has(source))groups.set(source,{source,checks:[]});
    const group=groups.get(source);
    if(entry.purpose==="followup")group.checks.push(entry);
    else if(entry.purpose==="first" && entry.report.result.verdict===flag)group.first=entry;
  }
  const signals=[];
  for(const {source,first,checks} of groups.values()){
    if(!first)continue;
    const order=checks.length?Math.max(...checks.map(check=>
      check.report.result.verdict==="Insufficient coverage"?2:sameResult(first.report,check.report)?0:3)):1;
    const {period_days,late_cycles}=first.report.result;
    signals.push({source,first,checks,order,status:statuses[order],finder:byline(first),
      period:period_days.toFixed(6),hits:late_cycles,target:"Gaia "+source});
  }
  signals.sort((a,b)=>a.order-b.order || b.hits-a.hits || a.source.localeCompare(b.source));
  signals.forEach((s,i)=>{
    const prev=signals[i-1];
    s.rank=prev && prev.order===s.order && prev.hits===s.hits ? prev.rank : i+1;
  });
  return signals;
}

export function researchSignals(rows){
  const signals=rows.filter(r=>r.status==="reviewed" && r.review).map(entry=>{
    const {report:r,review:q}=entry;
    return {entry,source:r.source_id,target:q.target,alias:"TIC "+r.tic,method:"TESS",
      period:q.refined_period_days.toFixed(6),finder:byline(entry),
      hits:r.checks.reduce((n,x)=>n+x.dips,0),covered:r.checks.reduce((n,x)=>n+x.covered,0)};
  });
  signals.sort((a,b)=>b.hits-a.hits || a.source.localeCompare(b.source));
  signals.forEach((s,i)=>s.rank=signals[i-1]?.hits===s.hits?signals[i-1].rank:i+1);
  return signals;
}

export function findCandidates(rows,query){
  const clean=s=>s.toLowerCase().replace(/^toi-/,"toi").replace(/\s+/g,"");
  const q=clean(query);
  if(!q)return rows;
  return rows.filter(r=>[r.target,r.alias,r.source,"Gaia DR4 "+r.source,r.method,
    r.finder,r.listedBy,!r.first&&!r.entry&&author,!r.first&&!r.entry&&archiveCredit.publishedAs,
    ...(r.checks||[]).map(byline)].some(s=>s && clean(s).includes(q)));
}

export function candidateBoard({request,fetchResearch,show,safe,int,date,icon,repo}){
  const el=k=>document.getElementById("candidate-"+k);
  const list=el("list"),search=el("search"),more=el("more");
  const buttons=Array.from(el("tabs").querySelectorAll("button"));
  const groups={project,prior,live:[],tess:[]};
  let researchReady=false,researchError=false;
  let mode="project",limit=4,asOf="",version=0,selected="",error=false;
  const link=(c)=>"#candidates/"+(c.entry?"tess/":c.first?"live/":"")+c.source;
  const outside=(path,label)=>'<a target="_blank" rel="noopener" href="'+repo+'/blob/main/'+safe(path)+'">'+safe(label)+' ↗</a>';
  const analyst='<a class="archive-author" href="#leaderboard/'+encodeURIComponent(author)+'">'+safe(author)+'</a>';
  const action=(c)=>'<a href="'+link(c)+'">Link to this signal</a>';
  const receipt=(r,label)=>'<a href="./?receipt='+encodeURIComponent(r.id)+'">'+label+' receipt</a>';
  function research(c){
    return '<p><b>What remains open</b> '+safe(c.caveat)+'</p><p><b>'+(c.prior?'Earlier listing':'Why this rank')+
      '</b> '+safe(c.prior||c.reason)+'</p><p>Gaia DR4 '+safe(c.source)+(c.alias?' · '+safe(c.alias):'')+
      ' · Archive analysis by '+analyst+' · '+outside("research/README.md","Original citation")+'</p>'+
      '<div class="candidate-links">'+c.refs.map(ref=>outside(ref.path,ref.title)).join("")+action(c)+'</div>';
  }
  function reportLine(r,role){
    const name=byline(r), v=r.report.result;
    const owner=name==="Anonymous"?name:'<a href="#leaderboard/'+encodeURIComponent(name)+'">'+safe(name)+'</a>';
    return '<p><b>'+role+'</b> '+owner+' · '+safe(date(r.submitted))+' · '+safe(v.verdict)+
      (v.period_days!==null?' · '+v.period_days.toFixed(6)+' d':'')+' · '+receipt(r,role)+'</p>';
  }
  function liveDetail(c){
    const earlier=shortlist.find(r=>r.source===c.source);
    return reportLine(c.first,"First flag")+c.checks.map(r=>reportLine(r,"Recheck")).join("")+
      '<p>A repeat run checks the same Gaia observations. Another instrument or a different method would provide new evidence.</p>'+
      (earlier?'<p>Also in the archive as <a href="'+link(earlier)+'">'+safe(earlier.target)+'</a>. The signals may differ.</p>':'')+
      '<div class="candidate-links">'+action(c)+'</div>';
  }
  function tessDetail(c){
    const {report:r,review:q,id}=c.entry;
    const sectorList=new Intl.ListFormat("en").format(r.training.map(x=>int(x.sector)));
    const records=r.checks.map(x=>{
      const depths=q.events.filter(e=>e.sector===x.sector).map(e=>
        '<span title="Predicted centre '+safe(e.btjd.toFixed(4))+' BTJD">'+safe((e.depth_ppt/10).toFixed(2))+'%</span>');
      return '<div><b>Sector '+int(x.sector)+'</b><small>'+int(x.dips)+' of '+int(x.covered)+' dimmed</small>'+depths.join("")+'</div>';
    }).join("");
    const nasa='https://exoplanetarchive.ipac.caltech.edu/TAP/sync?request=doQuery&amp;lang=ADQL&amp;format=csv&amp;query='+
      encodeURIComponent("select tid,toi,tfopwg_disp,pl_orbper from toi where tid="+r.tic);
    return '<p><b>'+safe(c.alias)+'</b> Gaia DR4 '+safe(c.source)+'</p>'+
      '<p><b>Prediction</b> We used TESS '+(r.training.length>1?'sectors ':'sector ')+sectorList+' to predict a dip every '+safe(r.period_days.toFixed(8))+
      ' days. We kept that timing fixed for the later observations.</p>'+
      '<div class="tess-depths"><b>Light lost at each predicted transit</b>'+records+'</div>'+
      '<p><b>Fit using all sectors</b> '+safe(q.refined_period_days.toFixed(8))+' days between dips · '+
      safe(q.refined_depth_pct)+'% fitted depth · '+safe(q.refined_duration_hours)+' hours</p>'+
      (q.classification==="Known candidate"?'<p>The <a href="'+nasa+'" target="_blank" rel="noopener">NASA Exoplanet Archive ↗</a> already lists this candidate at '+
        safe(q.catalog_period_days)+' days. Credit here is for recovering the signal.</p>':'')+
      '<p><b>Still open</b> '+safe(q.caveat)+'</p>'+
      '<div class="peer-status" data-round="'+safe(id)+'" aria-live="polite"></div>'+
      '<div class="candidate-links">'+receipt({id:r.receipt},"Original Gaia")+
      '<a href="./api/research?id='+encodeURIComponent(id)+'" target="_blank" rel="noopener">TESS receipt &amp; measurements</a>'+
      action(c)+'</div>';
  }
  function row(c,open){
    const live=!!c.first, result=c.first?.report.result;
    const evidence=c.entry?'<b>'+safe(c.entry.review.classification)+'</b> · TESS recorded dips in '+int(c.hits)+' of '+int(c.covered)+
      ' predicted windows with coverage.':live?'<b>'+c.status+'</b> · '+int(result.early_cycles)+' early dips. '+int(c.hits)+
      ' of '+int(result.late_covered_cycles)+' sampled later cycles dimmed.':safe(c.evidence);
    const credit=live||c.entry?c.finder:c.listedBy||author;
    return '<details class="candidate-row" data-source="'+safe(c.source)+'"'+(open?' open':'')+'>'+
      '<summary><span class="candidate-rank">'+(c.rank?'#'+int(c.rank):icon("BookOpen"))+'</span>'+
      '<span class="candidate-target"><b>'+safe(c.target)+'</b><small>'+safe(c.period)+' d · '+(live?'Gaia G':safe(c.method))+'</small></span>'+
      '<span class="candidate-evidence">'+evidence+'</span>'+
      '<span class="candidate-by"><small>'+(live?'First flag':c.prior?'Listed by':'Analysis by')+'</small>'+safe(credit)+
      (c.prior?'<small>Analysis by</small>'+safe(author):'')+'</span>'+
      icon("ChevronDown")+'</summary><div class="candidate-eval">'+(c.entry?tessDetail(c):live?liveDetail(c):research(c))+'</div></details>';
  }
  function render(){
    const data=groups[mode],live=mode==="live",tess=mode==="tess";
    el("research").hidden=!tess;
    el("warning").hidden=!(live&&error || tess&&researchError);
    el("warning").querySelector("span").textContent=tess?
      (researchReady?"Could not refresh TESS follow-ups. Showing the last results.":"Could not fetch TESS follow-ups."):
      (asOf?"Live flags last updated "+date(asOf)+".":"Could not fetch live flags.");
    for(const button of buttons){
      const key=button.dataset.board;
      button.setAttribute("aria-pressed",String(key===mode));
      button.querySelector("span").textContent=(key==="live"&&!asOf || key==="tess"&&!researchReady)?"–":int(groups[key].length);
    }
    const matches=selected?data.filter(row=>row.source===selected):findCandidates(data,search.value);
    if(selected && tess && matches.length)search.value=matches[0].target;
    const shown=matches.slice(0,limit);
    const open=new Set(Array.from(list.querySelectorAll("details[open]"),d=>d.dataset.source));
    const missing=selected && !shown.some(c=>c.source===selected);
    let message="No match in this list. Try another name or ID.";
    if(live&&!asOf)message=error?"Live flags unavailable.":"Checking live reports…";
    else if(live&&!data.length)message="No volunteer signal has passed the later-visit repeat test yet.";
    if(tess&&!researchReady)message=researchError?"TESS follow-ups unavailable.":"Checking TESS follow-ups…";
    else if(tess&&!data.length)message="No TESS follow-ups have passed review yet.";
    list.innerHTML=shown.length?shown.map(c=>row(c,open.has(c.source)||c.source===selected)).join(""):
      '<div class="empty">'+message+'</div>';
    if(tess)attachRounds(list);
    if(!tess && search.value.trim() && !shown.length && findCandidates(groups.tess,search.value).length){
      const jump=document.createElement("button");
      jump.textContent="See matching TESS follow-ups";
      jump.onclick=()=>{const q=search.value;clearLink("tess");reset("tess");search.value=q;render()};
      list.firstElementChild.replaceChildren(jump);
    }
    el("note").textContent=missing && (!live||asOf) && (!tess||researchReady)?"No signal for this source in this list.":
      tess?"Ranked by the number of later dips. A repeat can also be a stellar eclipse.":
      live?"First flags and rechecks from Mission Control. Each receipt records a report, not a discovery.":
      mode==="prior"?"Earlier catalogue entries · Follow-up analysis by "+author:"7–28 Dec 2026 · Select a lead for caveats and evidence.";
    more.hidden=matches.length<=4;
    more.textContent=matches.length>limit?(live&&matches.length>limit+8?"Show 8 more":"Show all "+int(matches.length)):"Show fewer";
  }
  function reset(next){
    mode=next;
    limit=4;
    search.value="";
    selected="";
    list.replaceChildren();
  }
  function clearLink(next=mode){
    selected="";
    if(location.hash.startsWith("#candidates"))history.replaceState(null,"","#candidates"+(next==="project"?"":"/"+next));
  }
  function navigate(hash){
    if(hash==="#candidates/live"||hash==="#candidates/prior"||hash==="#candidates/tess"){
      reset(hash.split("/")[1]);
      render();
      document.getElementById("candidates").scrollIntoView();
      return "#candidates";
    }
    const match=/^#candidates\/(?:(live|tess)\/)?([1-9][0-9]{0,18})$/.exec(hash);
    if(match){
      reset(match[1]||(prior.some(c=>c.source===match[2])?"prior":"project"));
      search.value=selected=match[2];
      render();
      document.getElementById("candidates").scrollIntoView();
      return "#candidates";
    }
    if(hash==="#candidates"){reset("project");render()}
    return hash;
  }
  async function refresh(){
    const current=++version;
    el("retry").disabled=true;
    await Promise.all(["live","tess"].map(async key=>{
      try{
        const data=await (key==="live"?request("?candidates=all"):fetchResearch());
        if(current!==version)return;
        if(key==="live"){
          if(!Array.isArray(data.reports)||!Number.isFinite(Date.parse(data.asOf)))throw Error();
          groups.live=liveSignals(data.reports);
          asOf=data.asOf;
          error=false;
        }else{
          groups.tess=researchSignals(data.rows);
          researchReady=true;
          researchError=false;
        }
      }catch{
        if(current!==version)return;
        if(key==="live")error=true;else researchError=true;
      }
      if(mode===key || (key==="tess" && search.value && !list.querySelector("details")))render();
      else if(key==="live"?asOf:researchReady)
        buttons.find(b=>b.dataset.board===key).querySelector("span").textContent=int(groups[key].length);
    }));
    if(current===version)el("retry").disabled=false;
  }
  el("info").onclick=()=>show("How candidates are ranked",
    "<p>TESS follow-ups use a fixed prediction and later measurements. The project checks each report before listing it. More dips in covered windows rank higher within this tab. The rank measures repeat observations, not the chance of a planet. Credit belongs to the analyst.</p>"+
    "<p>Project leads are a curated follow-up list based on the December archive. We prioritise timing across surveys, evidence for which star dims, and tests that rule out stellar alternatives. Similar cases share a rank. These are judgement calls, not planet probabilities.</p>"+
    "<p>"+safe(author)+" published the archive as "+safe(archiveCredit.publishedAs)+". Earlier listings keep their catalogue credit. The archive cannot establish who first discovered a planet.</p>"+
    "<p>Live flags come from volunteer reports. An identical result on the same Gaia data ranks first, followed by pending, inconclusive and differing checks. More distinct dimming cycles in the later data break ties. A shared nickname does not prove identity.</p>");
  for(const button of buttons)button.onclick=()=>{
    clearLink(button.dataset.board);reset(button.dataset.board);render();
  };
  search.oninput=()=>{clearLink();limit=4;render()};
  more.onclick=()=>{
    limit=limit<findCandidates(groups[mode],search.value).length?limit+8:4;
    render();
  };
  el("retry").onclick=refresh;
  render();
  return {navigate,refresh};
}
