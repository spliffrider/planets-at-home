import {boundary,tileAt} from "./healpix.js";

export const colors={open:"#8aa7ef",active:"#bf97ff",done:"#66ffe0",flag:"#ffbf78"};
export const labels={open:"Available",active:"Active",done:"Checked",flag:"Flagged"};
export const regionState=tile=>tile?.[3]?"Sampled":tile?.[2]?"Insufficient coverage":tile?.[6]?"Archive queried":"No reports";

function regionPaths(){
 const mesh=new Path2D(),paths=[];
 for(let i=0;i<3072;i++){
  const path=new Path2D(),edge=boundary(i);
  // Add a second copy for tiles crossing RA zero. The canvas clips the excess.
  const shifts=edge.some(([ra])=>ra<0)?[0,360]:[0];
  for(const shift of shifts){
   edge.forEach(([ra,dec],k)=>path[k?"lineTo":"moveTo"](360-ra-shift,90-dec));
   path.closePath();
  }
  paths.push(path);mesh.addPath(path);
 }
 return {mesh,paths};
}

export function skyMap(canvas,pick,region){
 const by=id=>document.getElementById(id);
 const tip=by("tip"),coords=by("coords"),layer=by("layer"),card=by("sky").parentElement;
 const ctx=canvas.getContext("2d"),cache=document.createElement("canvas"),base=cache.getContext("2d");
 const {mesh,paths}=regionPaths();
 const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
 let w,h,zoom=1,x=0,y=0,drag=null,items=[],tiles=new Map(),markers=[],ready=false;
 let regions=true,hover=null,cursor=null;
 const atlas=new Image();
 atlas.onload=()=>draw();atlas.src="./atlas.webp";

 function project(c){
  const u=w*zoom/360,v=h*zoom/180;
  c.translate(x,y);c.scale(u,v);
  return 1/Math.sqrt(u*v);
 }
 function drawTiles(){
  base.save();
  const unit=project(base);
  base.lineWidth=unit*.53;
  base.strokeStyle=zoom<1.6?"#97b6e534":"#97b6e54d";
  base.stroke(mesh);
  for(const tile of tiles.values()){
   const [id,,checked,screened,,,queried]=tile;
   if(!checked && !queried)continue;
   const color=screened?"#68e4c8":checked?"#ffbf78":"#819bfa";
   base.fillStyle=color+(screened?"80":checked?"60":"43");
   base.strokeStyle=color+(checked?"ec":"a3");
   base.lineWidth=unit*(checked?1.15:.8);
   base.fill(paths[id]);base.stroke(paths[id]);
  }
  base.restore();
 }

 function draw(){
  if(!w||!h)return;
  x=limit(x,w-w*zoom,0);y=limit(y,h-h*zoom,0);
  const W=w*zoom,H=h*zoom;
  base.fillStyle="#070f1c";base.fillRect(0,0,w,h);
  if(atlas.naturalWidth)base.drawImage(atlas,x,y,W,H);
  base.fillStyle="#040e2145";base.fillRect(0,0,w,h);
  if(regions)drawTiles();
  base.lineWidth=.85;base.font="12px Plex, monospace";base.fillStyle="#c7d7efa8";
  function grid(a,b,c,d,main=false){
   base.strokeStyle=main?"#bbd7ff41":"#b3cffa22";
   base.setLineDash(main?[4,4]:[]);base.beginPath();base.moveTo(a,b);base.lineTo(c,d);base.stroke();
  }
  base.textAlign="center";
  for(let i=0;i<24;i+=zoom>2?1:w<520?4:2){
    let u=x+i/24*W;grid(u,0,u,h);
    if(u>22 && u<w-22)base.fillText((24-i)+"h",u,20);
  }
  base.textAlign="left";
  for(let j=1;j<12;j++){
    const v=y+j/12*H;grid(0,v,w,v,j===6);
    if(v>17 && v<h-30 && (j%2===0 || zoom>1.5))
     base.fillText((j<6?"+":"")+(90-15*j)+"°",9,v-6);
  }
  base.setLineDash([]);items=[];
  for(const [id,ra,dec,state,cell] of markers){
   if(!regions && layer.value!=="all" && state!==layer.value)continue;
   const a=x+(360-ra)/360*W,b=y+(90-dec)/180*H;
   if(a>=0 && a<=w && b>=0 && b<=h)items.push({id,ra,dec,a,b,state,cell});
  }
  base.fillStyle=regions?"#adcfff65":"#adcfffbd";
  for(const p of items)if(p.state==="open"){
   base.beginPath();base.arc(p.a,p.b,(zoom<2?1.32:1.9)*(regions ? .74 : 1),0,Math.PI*2);base.fill();
  }
  const sparse=items.length<400;
  for(const p of items)if(p.state!=="open"){
   const tile=tiles.get(p.cell);
   const color=regions && tile?.[2] ? (tile[3]?colors.done:colors.flag) : colors[p.state];
   base.strokeStyle=base.fillStyle=color;
   base.shadowBlur=sparse?9:0;base.shadowColor=color;
   base.beginPath();base.arc(p.a,p.b,sparse?3.5:2,0,Math.PI*2);base.fill();base.shadowBlur=0;
   if(!regions && sparse){
    base.beginPath();base.arc(p.a,p.b,8,0,Math.PI*2);base.stroke();
   }
  }
  if(!regions && ready && !items.length){
   base.textAlign="center";base.font="14px Inter";base.fillStyle="white";
   base.fillText("No matching markers in this view",w/2,h/2);
  }
  by("minus").disabled=zoom<=1;by("plus").disabled=zoom>=8;
  overlay();
 }

 // Cache the projected grid, background and markers while moving the cursor.
 function overlay(){
  ctx.drawImage(cache,0,0,w,h);
  if(!hover)return;
  ctx.save();ctx.strokeStyle="#fff";
  if(regions){
   ctx.lineWidth=project(ctx)*1.5;
   ctx.fillStyle="#ffffff1f";ctx.fill(paths[hover.id]);ctx.stroke(paths[hover.id]);
  }else{
   ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(hover.a,hover.b,8,0,2*Math.PI);ctx.stroke();
  }
  ctx.restore();
 }
 function hide(){tip.hidden=true;hover=null;cursor=null;coords.textContent="ICRS · RA / DEC"}
 function resize(){
  hide();
  const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2.5);
  x=x*r.width/(w||1);y=y*r.height/(h||1);w=r.width;h=r.height;
  cache.width=canvas.width=Math.round(w*d);cache.height=canvas.height=Math.round(h*d);
  for(const c of [base,ctx])c.setTransform(d,0,0,d,0,0);
  draw();
 }
 new ResizeObserver(resize).observe(canvas);
 function scale(f,u=w/2,v=h/2){
  hide();const next=limit(zoom*f,1,8);
  x=u-(u-x)*next/zoom;y=v-(v-y)*next/zoom;zoom=next;draw();
 }
 by("plus").onclick=()=>scale(1.6);by("minus").onclick=()=>scale(1/1.6);
 by("reset").onclick=()=>scale(1/zoom);
 layer.onchange=()=>{hide();draw()};
 const modes=card.querySelectorAll("[data-map]");
 for(const button of modes)button.onclick=()=>{
  regions=button.dataset.map==="regions";
  for(const option of modes)option.setAttribute("aria-pressed",String(option===button));
  card.classList.toggle("stars",!regions);
  canvas.setAttribute("aria-label",regions?"HEALPix region map. Use arrow keys to explore and Enter for details.":"Star map. Select markers for details or use the search log.");
  hide();draw();
 };
 const expand=by("expand");
 expand.onclick=()=>{
  const big=card.classList.toggle("expanded");
  expand.firstElementChild.firstElementChild.setAttribute("href","./icons.svg#"+(big?"Minimize2":"Maximize2"));
  expand.title=big?"Collapse sky map":"Expand sky map";expand.setAttribute("aria-label",expand.title);
 };
 document.addEventListener("keydown",ev=>{
  if(ev.key==="Escape" && card.classList.contains("expanded") && !by("dialog").open)expand.click();
 });
 function target(u,v){
  if(!ready)return;
  if(regions){
   const ra=(360-360*(u-x)/(w*zoom))%360,dec=90-180*(v-y)/(h*zoom);
   return {id:tileAt(ra,dec),ra,dec,a:u,b:v};
  }
  let d=15,hit;
  for(const p of items){
   const dist=Math.hypot(u-p.a,v-p.b);
   if(dist<d){hit=p;d=dist}
  }
  return hit;
 }
 function pointTo(u,v){
  const p=target(u,v);
  if(p){
   tip.replaceChildren();const b=document.createElement("b");
   if(regions){
    const row=tiles.get(p.id);
    b.textContent="Region "+p.id+" · "+regionState(row);
    tip.append(b,(row?.[3]||0)+" usable · "+(row?.[2]||0)+" checked · "+(row?.[1]||0)+" loaded");
   }else{
    b.textContent=p.id;tip.append(b,labels[p.state]);
   }
   tip.hidden=false;
   tip.style.left=limit(p.a+12,3,w-tip.offsetWidth-5)+"px";
   tip.style.top=limit(p.b-tip.offsetHeight-10,4,h-tip.offsetHeight-5)+"px";
   coords.textContent=p.ra.toFixed(2)+"° / "+p.dec.toFixed(2)+"°";
  }else hide();
  canvas.style.cursor=p?"pointer":zoom>1?"grab":"crosshair";
  hover=p;overlay();
 }
 function inspect(p){if(p)(regions?region:pick)(p.id)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);drag={u:e.clientX,v:e.clientY,x,y};hide();
 };
 canvas.onpointermove=e=>{
  if(drag){
   x=drag.x+e.clientX-drag.u;y=drag.y+e.clientY-drag.v;draw();return
  }
  pointTo(e.offsetX,e.offsetY);
 };
 canvas.onpointerup=e=>{
   if(drag && Math.hypot(e.clientX-drag.u,e.clientY-drag.v)<6)inspect(target(e.offsetX,e.offsetY));
   drag=null;hide();overlay();
 };
 canvas.onpointercancel=()=>{drag=null};canvas.onpointerleave=canvas.onblur=()=>{hide();overlay()};
 canvas.onkeydown=e=>{
  if(e.key==="+"||e.key==="=")scale(1.6);
  if(e.key==="-")scale(1/1.6);
  if(e.key==="Home"){e.preventDefault();scale(1/zoom)}
  if(e.key==="Enter" && hover){e.preventDefault();inspect(hover)}
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(step && regions && ready){
   e.preventDefault();
   const [u,v]=cursor||[w/2,h/2];
   cursor=[limit(u+step[0]*w*zoom/160,0,w),limit(v+step[1]*h*zoom/100,0,h)];
   pointTo(...cursor);
  }
 };
 return next=>{
  tiles=new Map(next.cells.map(row=>[row[0],row]));
  markers=next.markers.map(row=>[...row,Number(BigInt(row[0])>>51n)]);ready=true;
  hide();draw();
 };
}
