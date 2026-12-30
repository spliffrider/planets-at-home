const hex=id=>/^[a-f0-9]{64}$/.test(id);
function append(el,tag,text,href){
  const child=document.createElement(tag);
  child.textContent=text;
  if(href)child.href=href;
  el.append(child);
  return child;
}
export async function readReviews(query=""){
  const response=await fetch("/api/reviews"+query,{headers:{Accept:"application/json"},cache:"no-store"});
  if(!response.ok)throw Error(String(response.status));
  return response.json();
}

export async function loadRound(panel,query){
  panel.replaceChildren();
  append(panel,"b","Group review");
  const progress=append(panel,"span"," Checking progress…");
  try{
    const round=await readReviews(query);
    if(round.state==="sealed"){
      progress.textContent=" · "+round.submitted+" of 3 received · "+round.active+" reserved · "+round.open+" open";
      append(panel,"small","Findings and reviewer names stay hidden until three reviews arrive.");
      append(panel,"a","How to take part →","/review");
      return;
    }
    if(round.state!=="complete" || !hex(round.research))throw Error();
    progress.textContent=" · "+round.status+" · "+round.agree+" of 3 agree with the timing";
    append(panel,"small","TIC "+round.tic+" · Submitted by separate installations. A timing match can also be a stellar eclipse.");
    const list=append(panel,"ul","");
    for(const row of round.reviews){
      const f=row.finding;
      const item=append(list,"li","");
      append(item,"b",row.credit||"Anonymous");
      const timing=f.period_days===null?"no period":f.period_days.toFixed(6)+" d";
      item.append(" · "+timing+" · "+row.comparison+" · "+row.verification);
      if(f.concern!=="none")item.append(" · Flagged "+f.concern);
    }
    const links=append(panel,"div","");
    links.className="candidate-links";
    append(links,"a","Original TESS report","/api/research?id="+round.research);
    append(links,"a","All three measurements","/api/reviews?research="+round.research);
    append(links,"a","Share this review","/review?research="+round.research);
  }catch(e){
    progress.textContent=e.message==="404"?" · No round for this report.":" · Temporarily unavailable.";
    if(e.message!=="404")append(panel,"button","Retry").onclick=()=>loadRound(panel,query);
  }
}

// Request only the rows a visitor opens. Unrelated candidate lists stay usable
// when the group service is slow or offline.
export function attachRounds(container){
  for(const panel of container.querySelectorAll("[data-round]")){
    const details=panel.closest("details");
    const update=()=>{
      if(details.open && !panel.childElementCount && hex(panel.dataset.round))
        loadRound(panel,"?research="+panel.dataset.round);
    };
    details.addEventListener("toggle",update);
    update();
  }
}
