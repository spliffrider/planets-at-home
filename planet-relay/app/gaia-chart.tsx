"use client";
import { useEffect, useId, useRef, useState } from "react";
import { baseline, points, span, type Source } from "@/lib/gaia";

const colors={Larch:"#386ca1",Maple:"#b85a18"};
const flux=(point:typeof points[number])=>100*10**(-.4*(point.mag-baseline[point.source]));
const brightness=points.map(flux);
const low=10*Math.floor(Math.min(...brightness)/10);
const high=10*Math.ceil(Math.max(...brightness)/10);
const brightnessTicks=Array.from({length:1+(high-low)/10},(_,i)=>low+10*i);
export function GaiaChart({filter,period}:{filter:Source|"Both";period:number|null}) {
  const figure=useRef<HTMLElement>(null);
  const [width,setWidth]=useState(760);
  useEffect(()=>{
    if(!figure.current)return;
    const observer=new ResizeObserver(([entry])=>setWidth(Math.max(260,Math.round(entry.contentRect.width))));
    observer.observe(figure.current);return ()=>observer.disconnect();
  },[]);
  const W=width,H=width<480?225:270,L=37,R=W-24,T=14,B=H-35;
  const [selected,setSelected]=useState<number|null>(null);
  const clip=useId().replace(/:/g,"");
  const rows=points.filter(p=>filter==="Both"||p.source===filter);
  const x=(day:number)=>L+(period? (day/period)%1 :day/2000)*(R-L);
  const y=(value:number)=>B-(value-low)/(high-low)*(B-T);
  const current=selected===null?null:rows[selected];
  const ticks=period?[0,.25,.5,.75,1]:[0,500,1000,1500,2000];
  const activeText=current?`${current.source} · day ${current.day.toFixed(2)} · ${flux(current).toFixed(2)}% brightness`:null;
  return <figure ref={figure} className="graph"><div className="plot-unit">Relative brightness (%)</div>
    <svg role="img" aria-label={"Brightness of "+filter+" across "+(period?"the proposed cycle.":"1,909 days. Full values are in the measurements table.")} viewBox={`0 0 ${W} ${H}`} onPointerLeave={()=>setSelected(null)}
      onPointerMove={event=>{
        const svg=event.currentTarget, matrix=svg.getScreenCTM(); if(!matrix)return;
        const p=svg.createSVGPoint(); p.x=event.clientX; p.y=event.clientY;
        const local=p.matrixTransform(matrix.inverse());
        let closest=-1, distance=15**2;
        rows.forEach((v,i)=>{const d=(x(v.day)-local.x)**2+(y(flux(v))-local.y)**2; if(d<distance){closest=i;distance=d;}});
        setSelected(closest<0?null:closest);
      }}>
      <defs><clipPath id={clip}><rect x={L-3} y={T-3} width={R-L+6} height={B-T+6}/></clipPath></defs>
      {brightnessTicks.map(value=><g key={value}><line x1={L} x2={R} y1={y(value)} y2={y(value)} className="gridline"/><text x={L-11} y={y(value)+4} textAnchor="end">{value}</text></g>)}
      {ticks.map(v=>{const px=L+v/(period?1:2000)*(R-L);return <g key={v}><line x1={px} x2={px} y1={T} y2={B} className="gridline v"/><text x={px} y={B+21} textAnchor="middle">{v.toLocaleString("en-US")}</text></g>;})}
      <g clipPath={`url(#${clip})`}>{rows.map((p,i)=><circle key={i} cx={x(p.day)} cy={y(flux(p))} r={p.source==="Maple"?3.1:2.8} fill={colors[p.source]} opacity=".8"/>)}</g>
      {current&&<circle cx={x(current.day)} cy={y(flux(current))} r="5.6" stroke="#1b2530" strokeWidth="1.5" fill="white" fillOpacity=".45"/>}
    </svg>
    <figcaption>{activeText??(period?`Phase of a ${period}-day cycle (0–1)`:"Days since first Gaia observation")}</figcaption>
    <span className="sr-only">The field spans {span.toFixed(1)} days. Choose Measurements for the accessible data table.</span>
  </figure>;
}
