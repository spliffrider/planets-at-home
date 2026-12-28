export const colors={open:"#8aa7ef",active:"#bf97ff",done:"#66ffe0",flag:"#ffbf78"};
export const labels={open:"Available",active:"Active",done:"Checked",flag:"Flagged"};
export function skyMap(canvas,targets,pick){
 const ctx=canvas.getContext("2d"), by=id=>document.getElementById(id);
 const tip=by("tip"),coords=by("coords"),layer=by("layer"),card=by("sky").parentElement;
 let w,h,zoom=1,x=0,y=0,drag=null,states=new Map(),items=[],selected=null;
 const atlas=new Image();
 atlas.onload=()=>draw();atlas.src="./atlas.webp";
 const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
 function draw(){
  if(!w||!h)return;
  x=limit(x,w-w*zoom,0);y=limit(y,h-h*zoom,0);
  const W=w*zoom,H=h*zoom;
  ctx.clearRect(0,0,w,h);
  if(atlas.naturalWidth)ctx.drawImage(atlas,x,y,W,H);
  ctx.fillStyle="#040e2145";ctx.fillRect(0,0,w,h);
  ctx.lineWidth=.85;ctx.font="12px Plex, monospace";ctx.fillStyle="#a6bfe5c4";
  function grid(a,b,c,d,main=false){
   ctx.strokeStyle=main?"#bbd7ff41":"#b3cffa22";
   ctx.setLineDash(main?[4,4]:[]);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();
  }
  ctx.textAlign="center";
  for(let i=0;i<24;i+=zoom>2?1:w<520?4:2){
    let u=x+i/24*W;grid(u,0,u,h);
    if(u>22 && u<w-22)ctx.fillText((24-i)+"h",u,20);
  }
  ctx.textAlign="left";
  for(let j=1;j<12;j+=1){
    const v=y+j/12*H;grid(0,v,w,v,j===6);
    if(v>17 && v<h-30 && (j%2===0 || zoom>1.5))
     ctx.fillText((j<6?"+":"")+(90-15*j)+"°",9,v-6);
  }
  ctx.setLineDash([]);
  items=[];
  for(const [id,ra,dec] of targets){
   const state=states.get(id)||"open";
   if(layer.value!=="all" && state!==layer.value)continue;
   const a=x+(360-ra)/360*W,b=y+(90-dec)/180*H;
   if(a>=0 && a<=w && b>=0 && b<=h)items.push({id,ra,dec,a,b,state});
  }
  for(const p of items.filter(t=>t.state==="open")){
    ctx.fillStyle="#adcfffad";ctx.beginPath();ctx.arc(p.a,p.b,zoom<2?1.32:1.9,0,Math.PI*2);ctx.fill();
  }
  for(const p of items.filter(t=>t.state!=="open")){
   ctx.strokeStyle=ctx.fillStyle=colors[p.state];ctx.shadowBlur=10;ctx.shadowColor=colors[p.state];
   ctx.beginPath();ctx.arc(p.a,p.b,3.8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
   ctx.beginPath();ctx.arc(p.a,p.b,8,0,Math.PI*2);ctx.stroke();
  }
  if(selected){
   ctx.strokeStyle="#fff";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(selected.a,selected.b,8,0,2*Math.PI);ctx.stroke();
  }
  if(!items.length){ctx.textAlign="center";ctx.font="14px Inter";ctx.fillStyle="white";ctx.fillText(zoom>1?"No matching targets in this view":"No matching targets yet",w/2,h/2)}
  by("minus").disabled=zoom<=1;by("plus").disabled=zoom>=8;
 }
 function hide(){tip.hidden=true;selected=null;coords.textContent="ICRS · RA / DEC"}
 function resize(){
  hide();
  const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2.5);
  x=x*r.width/(w||1);y=y*r.height/(h||1);w=r.width;h=r.height;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0);draw();
 }
 new ResizeObserver(resize).observe(canvas);
 function scale(f,u=w/2,v=h/2){
  hide();const next=limit(zoom*f,1,8);
  x=u-(u-x)*next/zoom;y=v-(v-y)*next/zoom;zoom=next;draw();
 }
 by("plus").onclick=()=>scale(1.6);by("minus").onclick=()=>scale(1/1.6);
 by("reset").onclick=()=>scale(1/zoom);
 layer.onchange=()=>{hide();draw()};
 const expand=by("expand");
 expand.onclick=()=>{
  const big=card.classList.toggle("expanded");
  expand.firstElementChild.firstElementChild.setAttribute("href","./icons.svg#"+(big?"Minimize2":"Maximize2"));
  expand.title=big?"Collapse sky map":"Expand sky map";expand.setAttribute("aria-label",expand.title);
 };
 document.addEventListener("keydown",ev=>{
  if(ev.key==="Escape" && card.classList.contains("expanded") && !by("dialog").open)expand.click();
 });
 function nearest(u,v){
  let d=15,hit;
  for(const p of items){
   const dist=Math.hypot(u-p.a,v-p.b);
   if(dist<d){hit=p;d=dist}
  }return hit;
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);drag={u:e.clientX,v:e.clientY,x,y};hide();
 };
 canvas.onpointermove=e=>{
  if(drag){
   x=drag.x+e.clientX-drag.u;y=drag.y+e.clientY-drag.v;draw();return
  }
  const u=e.offsetX,v=e.offsetY;
  const p=nearest(u,v);
  if(p){
   tip.replaceChildren();let b=document.createElement("b");b.textContent=p.id;
   tip.append(b,labels[p.state]);tip.hidden=false;
   tip.style.left=limit(p.a+12,3,w-tip.offsetWidth-5)+"px";tip.style.top=limit(p.b-52,4,h-68)+"px";
   coords.textContent=p.ra.toFixed(2)+"° / "+p.dec.toFixed(2)+"°";
  }else hide();
  canvas.style.cursor=p?"pointer":zoom>1?"grab":"crosshair";
  selected=p;draw();
 };
 canvas.onpointerup=e=>{
   if(drag && Math.hypot(e.clientX-drag.u,e.clientY-drag.v)<6){
    const target=nearest(e.offsetX,e.offsetY);if(target)pick(target.id);
   }
   drag=null;hide();draw()
 };
 canvas.onpointercancel=()=>{drag=null};canvas.onpointerleave=()=>{hide();draw()};
 canvas.onkeydown=e=>{
  if(e.key==="+"||e.key==="=")scale(1.6);
  if(e.key==="-")scale(1/1.6);
  if(e.key==="Home")scale(1/zoom);
 };
 return next=>{states=next;hide();draw()};
}
