import { measurements, median, span, type Claim, type Check } from "./gaia";

type Point = {day:number; mag:number};
const wrap = (x:number) => x-Math.floor(x);
const mean = (v:number[]) => v.reduce((a,b)=>a+b,0)/v.length;

function groups(points: Point[]) {
  const result: Point[][] = [];
  points.forEach((p,i) => {
    if (!i || p.day-points[i-1].day>0.25) result.push([]);
    result[result.length-1].push(p);
  });
  return result;
}

// Same fixed-period Gaussian profile family as the independently tested Python benchmark.
function fit(early:Point[], deep:Point[], base:number, period:number) {
  const real=deep.reduce((sum,p)=>sum+(p.mag-base)*Math.cos(2*Math.PI*p.day/period),0);
  const imag=deep.reduce((sum,p)=>sum+(p.mag-base)*Math.sin(2*Math.PI*p.day/period),0);
  const center=Math.atan2(imag,real)/(2*Math.PI);
  const magMean=mean(early.map(p=>p.mag));
  const phase=early.map(p=>wrap(p.day/period-center+.5)-.5);
  let best={gain:-1,center,width:1,amp:0,base:magMean};
  for (const width of [.003,.005,.008,.012,.018,.027,.04,.06,.09]) {
    for (const offset of [-.5*width,0,.5*width]) {
      const shape=phase.map(x=>Math.exp(-.5*((x-offset)/width)**2));
      const avg=mean(shape);
      let dot=0, variance=0;
      shape.forEach((x,i)=>{ dot+=(x-avg)*(early[i].mag-magMean); variance+=(x-avg)**2; });
      if (variance<=0) continue;
      const gain=Math.max(dot,0)**2/Math.max(variance,1e-12);
      if (gain>best.gain) best={gain,center:center+offset,width,amp:dot/variance,base:magMean-dot/variance*avg};
    }
  }
  return best;
}

export function verify({source,period}: Claim): Check {
  return verifyPeriod(measurements[source], span, period);
}

export function verifyPeriod(data: Point[], span: number, period: number): Check {
  const early=data.filter(p=>p.day<=span*2/3);
  const later=data.filter(p=>p.day>span*2/3);
  const base=median(early.map(p=>p.mag));
  const threshold=base+6*1.4826*median(early.map(p=>Math.abs(p.mag-base)));
  const earlyDeep=early.filter(p=>p.mag>threshold);
  const sizes={early:early.length,later:later.length};
  if (groups(earlyDeep).length<4) return {status:"Inconclusive",reason:"The early observations contain too few distinct deep dimmings to test a repeat.",...sizes,hits:null,falseAlarms:null,misses:null};
  const model=fit(early,earlyDeep,base,period);
  const predicted = (p:Point) => {
    const phase=wrap(p.day/period-model.center+.5)-.5;
    return model.base+model.amp*Math.exp(-.5*(phase/model.width)**2)>threshold;
  };
  const observed=later.filter(p=>p.mag>threshold);
  const hits=observed.filter(predicted).length;
  const falseAlarms=later.filter(p=>p.mag<=threshold && predicted(p)).length;
  const episodes=groups(observed);
  const matched=episodes.filter(g=>g.some(predicted)).length;
  const peaks=groups(data.filter(p=>p.mag>threshold)).map(g=>g.reduce((a,b)=>a.mag>b.mag?a:b));
  const phases=peaks.map(p=>wrap(p.day/period)).sort((a,b)=>a-b);
  const circle=[...phases,...phases.map(x=>x+1)];
  const required=Math.min(...phases.map((x,i)=>circle[i+phases.length-2]-x));
  const scores={...sizes,hits,falseAlarms,misses:observed.length-hits};
  if (required>.20) return {...scores,status:"Rejected",reason:`Even after excluding one episode, the dips need ${(required*100).toFixed(1)}% of each cycle. This test allows one eclipse spanning up to 20%.`};
  if (matched>=3 && episodes.length-matched<=1 && falseAlarms===0) return {...scores,status:"Reproduced",reason:"The proposed repeat predicted dimming in later Gaia visits. Other possible periods and the physical cause remain open."};
  return {...scores,status:"Inconclusive",reason:"The observations do not meet the benchmark’s criteria for either reproducing or rejecting this repeat."};
}
