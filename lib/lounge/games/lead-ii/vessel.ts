import { ECG_LEADS, type ECGLead } from "./ecg/leadTypes";
import { PAPER_GAIN_MM_PER_MV as gain } from "./ecg/constants";
import {
  VESSEL_DURATION, VESSEL_FIRST_QRS, VESSEL_HZ, vesselCases,
  type Supplement, type VesselCase, type VesselSignal,
} from "./vesselClinical";

export type VesselTrace = {
  lead:string;
  samples:number[]; // mV
  j:number; s:number; r:number; tLevel:number; // signed mm at standard gain
  jTime:number; // ms from start to first J
};
type Lead = ECGLead | Supplement;
type Independent = Exclude<Lead,"III"|"aVR"|"aVL"|"aVF">;
type Shape = [p:number,q:number,r:number,s:number,rTime:number];
const base:Record<Independent,Shape> = {
  I:[1,-0.55,7.8,-1.5,38], II:[1.55,-0.8,11,-1.8,38],
  V1:[0.55,0,1.4,-8.8,26], V2:[0.7,0,3.5,-11,30], V3:[0.95,0,6.5,-8.5,34],
  V4:[1,-0.2,10.5,-5,38], V5:[0.9,-0.55,11.5,-2.8,40], V6:[0.8,-0.65,9.5,-1.5,42],
  V7:[0.65,-0.45,7.5,-1,42], V8:[0.5,-0.35,5.4,-0.85,44], V9:[0.4,-0.25,4.2,-0.6,44],
  V3R:[0.5,0,2.6,-7,30], V4R:[0.4,0,1.9,-6.5,30],
  V5R:[0.35,0,1.45,-5,28], V6R:[0.3,0,1.15,-3.8,26],
};
const early = ["V1","V2","V3","V4"];
const mirror:Shape[] = [[0.55,0,4.8,-6,32],[0.7,0,9.5,-3.5,34],[0.9,0,10,-4.5,36]];
const slow:Shape[] = [[0.55,0,0.65,-9.5,24],[0.7,0,1.4,-11,28],[0.9,0,2.8,-9,32],[1,-0.1,6.5,-6.5,36]];
const independent = ["I","II","V1","V2","V3","V4","V5","V6"] as const;
const additionalT:Record<Supplement,number>={V7:4,V8:3.25,V9:2.5,V3R:3.5,V4R:4,V5R:3,V6R:2.5};
const dt=1000/VESSEL_HZ;
const count=VESSEL_DURATION*VESSEL_HZ;
type Knot = [ms:number,mm:number];

// Cubic Hermite interpolation with a shared, slope-limited derivative at
// interior knots. This leaves sharp but continuous QRS turns without ringing,
// retaining real sloping limbs through intermediate points and the J level.
function smooth(knots:Knot[],dest:Float64Array,onset:number) {
  const slope=knots.slice(1).map(([x,y],i)=>(y-knots[i][1])/(x-knots[i][0]));
  const tangent=knots.map((_,i)=>{
    const a=slope[i-1], b=slope[i];
    return a*b>0 ? 2*a*b/(a+b) : 0;
  });
  for(let k=1;k<knots.length;k++){
    const [start,lo]=knots[k-1], [end,hi]=knots[k], span=end-start;
    const from=Math.max(0,Math.ceil((onset+start)/dt)), until=Math.min(count,Math.ceil((onset+end)/dt));
    for(let i=from;i<until;i++){
      const t=(i*dt-onset-start)/span;
      dest[i]=lo+(hi-lo)*t*t*(3-2*t)+span*t*(1-t)*((1-t)*tangent[k-1]-t*tangent[k]);
    }
  }
}

function timing({rr}:VesselSignal) {
  const qt=2*Math.round(202*Math.cbrt(rr/1000)); // modest rate adaptation, not a correction exercise
  const peak=qt-2*Math.round(qt*0.135);
  const beats:number[]=[];
  // A partial preceding beat can be visible on the left at faster rates.
  for(let n=-1,onset=VESSEL_FIRST_QRS-rr;onset<VESSEL_DURATION*1000+200;n++){
    beats.push(onset);
    onset+=rr+(n<0?0:2*Math.round(4*Math.sin(n*1.42)));
  }
  return {qt,peak,beats};
}

function potential(lead:Independent,j:number,t:number,spec:VesselSignal,times:ReturnType<typeof timing>) {
  const {pr,width:w,shape}=spec;
  const {qt,peak,beats}=times;
  const ix=early.indexOf(lead);
  const [p,q,r,s,rTime]=(shape==="mirror" ? mirror[ix] : shape==="slow transition" ? slow[ix] : null)??base[lead];
  const voltage=spec.voltage[lead==="I" ? 0 : lead==="II" ? 1 : 2];
  const v=new Float64Array(count);
  const upslope=shape==="upslope" && ["V2","V3","V4","V5","V6"].includes(lead);
  const concave=shape==="concave";
  for(const onset of beats) {
    const cycle=(onset-VESSEL_FIRST_QRS)*2*Math.PI/4160;
    const a=voltage*(1+0.022*Math.sin(cycle));
    const b=1+0.018*Math.sin(cycle*0.82);
    const atrial:Knot[]=lead==="V1"
      ? [[-pr+30,p*a],[-pr+76,-0.55*a]]
      : [[-pr+44,p*a],[-pr+72,0.55*p*a]];
    // A continuous early upstroke and steeper descent distinguish the QRS
    // from the slower ST–T transition. No spurious q before right chest r.
    const qrs:Knot[]=q<0
      ? [[12,q*a],[rTime-12,0.36*r*a]]
      : [[rTime-12,0.42*r*a]];
    const terminal=Math.min(s,(j-0.18)/a);
    const st:Knot[]=upslope
      ? [[w+42,j*0.48],[peak-(qt-peak),0],[peak-54,t*b*0.52]]
      : concave && j>0
        ? [[w+48,j+0.05*(t*b-j)],[peak-56,j+0.45*(t*b-j)]]
        : j>0.6
          ? [[w+52,j+0.13*(t*b-j)],[peak-60,j+0.58*(t*b-j)]]
          : [[w+54,j],[peak-64,j+0.32*(t*b-j)]];
    smooth([
      [-pr,0],...atrial,[-pr+100,0],[0,0],...qrs,[rTime,r*a],
      [rTime+12,(0.59*r+0.41*terminal)*a],[w-22,terminal*a],
      [w-8,0.28*terminal*a+0.72*j],[w,j],...st,
      [peak,t*b],[peak+(qt-peak)*0.48,0.54*t*b],[qt,0],
    ],v,onset);
  }
  return v;
}

function describe(lead:Lead,mm:Float64Array,spec:VesselSignal,peak:number):VesselTrace {
  const start=VESSEL_FIRST_QRS/dt;
  const jTime=VESSEL_FIRST_QRS+spec.width;
  // Measure the first beat on exactly the same sample grid as the learner.
  const r=Math.max(0,...mm.subarray(start,start+56/dt));
  // In aVR the main negative deflection follows a small initial r.
  const s=Math.min(0,...mm.subarray(start+(lead==="aVR"?18:56)/dt,jTime/dt));
  return {lead,samples:Array.from(mm,x=>x/gain),j:mm[jTime/dt],r,s,
    tLevel:mm[start+peak/dt],jTime};
}

export function vesselTraces(card:VesselCase):VesselTrace[] {
  const spec=card.signal, times=timing(spec);
  const signals={} as Record<Lead,Float64Array>;
  independent.forEach((l,i)=>{ signals[l]=potential(l,spec.j[i],spec.t[i],spec,times); });
  // The four dependent leads share every sample of the same two simultaneous
  // limb potentials, including atrial activation and respiratory variation.
  signals.III=signals.II.map((ii,k)=>ii-signals.I[k]);
  signals.aVR=signals.I.map((i,k)=>-(i+signals.II[k])/2);
  signals.aVL=signals.I.map((i,k)=>i-signals.II[k]/2);
  signals.aVF=signals.II.map((ii,k)=>ii-signals.I[k]/2);
  const extra=Object.keys(spec.extra??{}) as Supplement[];
  for(const l of extra) signals[l]=potential(l,spec.extra![l]!,additionalT[l],spec,times);
  return [...ECG_LEADS,...extra].map(l=>describe(l,signals[l],spec,times.peak));
}

// Only the authored observations, choices and electrical evidence support
// these decisions. Losing supplemental leads or changing the vignette
// invalidates the read. A fictional angiogram never participates in grading.
const gradingEvidence=(card:VesselCase)=>JSON.stringify([
  card.context,card.observations,card.signal,card.territories,card.vessels,card.territory,card.vessel,
]);
const authored=new Map(vesselCases.map(c=>[c.id,gradingEvidence(c)]));
export function gradeVessel(card:VesselCase,territory:number,vessel:number) {
  const supported=authored.get(card.id)===gradingEvidence(card);
  const area=supported&&territory===card.territory, artery=supported&&vessel===card.vessel;
  return {territory:area,vessel:artery,ok:area&&artery};
}
