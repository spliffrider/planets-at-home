import { median } from "@/lib/gaia";
import { demo, training, type Target } from "@/lib/survey-data";

export function SurveyPlot({target}:{target:Target}) {
  const rows=training(target);
  const base=median(rows.map(r=>r.mag));
  const flux=rows.map(r=>100*10**(-.4*(r.mag-base)));
  const low=Math.min(99.9,...flux), high=Math.max(100.1,...flux);
  const end=rows[rows.length-1].day;
  const x=(day:number)=>`${100*day/end}%`;
  const y=(value:number)=>144-(value-low)/(high-low)*128;
  const ticks=[low,100,high].filter(v=>v===100 || Math.abs(y(v)-y(100))>=16);
  return <figure className="panel receipt survey-plot"><h2>Measurements the volunteer saw</h2>
    <div className="survey-plot-area">
    <svg role="img" aria-label={rows.length+" early brightness measurements over "+end.toFixed(1)+" days."}
      width="100%" height="194">
      {ticks.map(v=><g key={v}><line x1="0" x2="100%" y1={y(v)} y2={y(v)} stroke="#d3dddb"/>
        <text x="-6" y={y(v)+4} textAnchor="end" fontSize="12" fill="#435a58">{v.toFixed(2)}%</text></g>)}
      {rows.map((r,i)=><circle key={i} cx={x(r.day)} cy={y(flux[i])} r="2.8" fill="#226b68"/>)}
      {[0,end/2,end].map(day=><text key={day} x={x(day)} y="166" textAnchor="middle" fontSize="12">{day.toFixed(0)}</text>)}
      <text x="50%" y="189" textAnchor="middle" fontSize="13">Days since first visit</text>
    </svg></div><figcaption>Each dot is one {demo?"simulated":"Gaia"} visit. Lower points are fainter. The early median brightness is 100%.</figcaption>
  </figure>;
}
