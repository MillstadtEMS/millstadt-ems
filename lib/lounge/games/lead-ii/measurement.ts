/** Finite, annotated teaching segments. These use the ECG engine's time,
 * amplitude, event and small-box units. No public monitor selector or score. */
import type { ECGPoint, ECGEvent } from "./ecg/types";
import { msToMm, mvToMm, rrMsToBpm } from "./ecg/ecgMeasurementStandards";
import { fridericia, paperModel as model, paperTolerance as tol, type Problem, type WaveSet } from "./measurementClinical";

export const workshops = [
  {id:"detect",title:"Beat detective",skill:"Mark a P wave, an R peak and an early deflection. Explain the pause."},
  {id:"caliper",title:"Caliper rounds",skill:"Measure heart rate, PR, QRS and QT. Check your corrected QT."},
  {id:"march",title:"The missing beat",skill:"Project the atrial rhythm through a gap. Decide what the signal supports."},
] as const;
export type Mark = number | undefined;
type Shape = {start:number; end:number; peak:number; kind:ECGEvent["kind"]|"u"; knots:[number,number][]; rounded:boolean};

function shapes(beat:WaveSet) {
  const {p,q,wide,width,qt,inverted,u} = beat;
  const {amplitude:a} = model;
  const waves:Shape[] = [];
  function arc(kind:Shape["kind"],start:number,duration:number,mv:number) {
    waves.push({kind,start,end:start+duration,peak:start+duration/2,
      knots:[[0,0],[duration/2,mv],[duration,0]],rounded:true});
  }
  if (p != null) arc("p-wave",p,model.pDuration,inverted?a.inverted:a.p);
  if (q != null) {
    const peak = wide?model.broadPeak:model.rPeak;
    waves.push({kind:wide?"qrs-wide":"qrs-narrow",start:q,end:q+width,peak:q+peak,rounded:false,
      knots:wide?[[0,0],[20,0.22],[peak,1.13],[90,0.81],[108,0.86],[134,-0.19],[width,0]]:
        [[0,0],[14,a.q],[peak,a.r],[width-18,a.s],[width,0]]});
    arc("t-wave",q+qt-model.tWidth,model.tWidth,wide?-a.t:a.t);
    if (u) arc("u",q+qt+model.uAfterT,model.uWidth,a.u);
  }
  return waves;
}
function voltage(wave:Shape, t:number) {
  const dt = t-wave.start;
  if (wave.rounded) return wave.knots[1][1]*Math.sin(Math.PI*dt/(wave.end-wave.start));
  for (let i=1;i<wave.knots.length;i++) {
    const [x1,y1] = wave.knots[i-1], [x2,y2] = wave.knots[i];
    if (dt <= x2) return y1+(y2-y1)*(dt-x1)/(x2-x1);
  }
  return 0;
}

export function teachingStrip(problem:Problem) {
  const {gap} = problem;
  const all = problem.beats.flatMap(shapes);
  const waves = all.filter(w=>!gap || w.end<gap[0] || w.start>gap[1]);
  const duration = Math.ceil((all[all.length-1].end+model.margin)/200)*200;
  const points:ECGPoint[] = [];
  const events:ECGEvent[] = [];
  const transcript:string[] = [];
  // SVG path coordinates are virtual millimeters. Move across missing data
  // with a pen lift, never a flat line or a concealed tracing.
  const pen:string[] = [];
  let move = true;
  for (let t=0;t<duration;t+=model.sampleMs) {
    if (gap && t>=gap[0] && t<gap[1]) {move=true;continue;}
    let mv = problem.drift?model.baselineWander*Math.sin(t/420):0;
    for (const wave of waves) if (wave.start<=t && t<wave.end) mv+=voltage(wave,t);
    points.push({t:t/1000,mv});
    pen.push((move?"M":"L")+msToMm(t).toFixed(2)+" "+(15-mvToMm(mv)).toFixed(3));
    move=false;
  }
  for (const w of waves) {
    if (w.kind!=="u") events.push({kind:w.kind,tSec:w.peak/1000});
    const form = w.rounded ? "rounded" : "sharp complex";
    transcript.push(w.start+"–"+w.end+" ms · "+form+" · "+voltage(w,w.peak).toFixed(2)+" mV at "+w.peak+" ms");
  }
  return {duration,points,events,transcript,path:pen.join("")};
}

export function landmarks(problem:Problem) {
  const [one,two,,early] = problem.beats;
  const p1 = one.p!+model.pPeak, p2 = two.p!+model.pPeak;
  const r1 = one.q!+model.rPeak, r2 = two.q!+model.rPeak;
  if (problem.exercise==="detect") return [
    {label:"First P peak",ms:p1},{label:"First R peak",ms:r1},
    {label:"Early peak",ms:early.p!=null ? early.p+model.pPeak : early.q!+model.broadPeak},
  ];
  if (problem.exercise==="march") return [
    {label:"First P peak",ms:p1},{label:"Second P peak",ms:p2},
  ];
  return [
    {label:"First R peak",ms:r1},{label:"Second R peak",ms:r2},
    {label:"P start 2",ms:two.p!},{label:"QRS start 2",ms:two.q!},
    {label:"QRS end 2",ms:two.q!+two.width},{label:"T end 2",ms:two.q!+two.qt},
  ];
}

export function projectedTicks([a,b]:Mark[], duration:number) {
  if (a==null || b==null || b<=a) return [];
  const ticks:number[] = [];
  for (let t=b+b-a;t<duration && ticks.length<30;t+=b-a) ticks.push(t);
  return ticks;
}

export function readings(marks:Mark[]) {
  const span = (a:number,b:number) => marks[a]!=null && marks[b]!=null ? marks[b]!-marks[a]! : undefined;
  const rr = span(0,1), qt = span(3,5);
  return {
    rr,pr:span(2,3),qrs:span(3,4),qt,
    rate:rr && rr>0 ? Math.round(rrMsToBpm(rr)) : undefined,
    qtc:qt && rr ? fridericia(qt,rr) : undefined,
  };
}

export function reviewPaper(problem:Problem, marks:Mark[], answer:string) {
  const target = landmarks(problem);
  const caliper = problem.exercise==="caliper";
  const observed = readings(marks), expected = readings(target.map(t=>t.ms));
  const tolerance = problem.exercise==="detect" ? tol.peak : tol.fiducial;
  const errors:string[] = [];
  for (const [i,{label,ms}] of target.entries()) {
    const mark = marks[i];
    if (mark==null || !Number.isFinite(mark) || Math.abs(mark-ms)>tolerance) {
      const detail = mark==null || !Number.isFinite(mark) ? "missing" :
        Math.abs(mark-ms)+" ms "+(mark<ms?"early":"late");
      errors.push(label+" was "+detail+". Aim for "+ms+" ms.");
    }
  }
  const check = caliper?["rr","pr","qrs","qt"] as const:problem.exercise==="march"?["rr"] as const:[];
  for (const key of check) {
    const delta = Math.abs((observed[key]??NaN)-expected[key]!);
    if (!(delta<=tol.interval)) errors.push((caliper?key.toUpperCase():"P–P")+" should span "+expected[key]+" ms.");
  }
  if (caliper) {
    if (!(Math.abs(Number(answer)-expected.rate!)<=tol.rate))
      errors.push("Use 60,000 divided by the R–R interval in ms. Aim for "+expected.rate+" beats/min.");
  } else if (!problem.conclusion || answer!==problem.conclusion || !problem.options?.includes(answer)) {
    errors.push("Recheck the sequence of atrial and ventricular activity.");
  }
  return {passed:!errors.length,errors,expected,observed};
}
