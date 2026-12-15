import { ECG_LEADS, type ECGLead } from "./ecg/leadTypes";
import { applyLARAReversal, type LeadAmplitudes } from "./ecg/leadReversalTransforms";
import { filterMvSamples } from "./ecg/signalFilters";
import { PAPER_GAIN_MM_PER_MV as gain } from "./ecg/constants";
import { deskCases, deskCriteria, deskModel as m, disproportionate, repairOptions, trendOptions,
  type DeskCase, type DeskFrame, type Mapping, type DeskLead, type ExtraLead } from "./deskClinical";

type Levels = Record<ECGLead, number>;
type Shapes = Record<ECGLead,LeadAmplitudes>;

// Fictional simultaneous potentials on calibrated paper. Deriving the limb
// vectors sample-by-sample preserves Einthoven's law, even during tremor.
function vectors(i:number, ii:number, v1:number, v2:number, v3:number, v4:number, v5:number, v6:number): Levels {
  return { I:i, II:ii, III:ii-i, aVR:-(i+ii)/2, aVL:i-ii/2, aVF:ii-i/2,
    V1:v1, V2:v2, V3:v3, V4:v4, V5:v5, V6:v6 };
}
const P = vectors(1.1,1.6,0.4,0.7,0.9,1.1,1,0.8);
const Q = vectors(-0.5,-0.6,0,0,0,-0.3,-0.6,-0.5);
const R = vectors(8,12,1,3,6,10,12,10);
const S = vectors(-1,-1.5,-9,-10,-7,-4,-1.5,-1);
const T = vectors(2.4,4,0,2.5,3.6,3.4,2.8,2.2);
function shapes(frame:DeskFrame) {
  let q=Q, r=R, s=S, t=T;
  switch(frame.pattern) {
    case "mirror": r=vectors(8,12,5,10,10,10,12,10); s=vectors(-1,-1.5,-6,-3,-4,-4,-1.5,-1); t=vectors(2.4,4,2,4,4,3.4,2.8,2.2); break;
    case "upslope": t=vectors(2.4,4,1,8,11,10,8,3); break;
    case "inversion": t=vectors(2.4,4,0,-4,-5,2,2,2); break;
    case "scooped": t=vectors(1,2,0,2.5,2,1,1,1); break;
    case "bundle":
      q=vectors(0,0,0,0,0,0,0,0);
      r=vectors(11,5,1,1,2,5,12,11);
      s=vectors(0,-3,-9,m.deepS,-8,-4,0,0);
      t=vectors(-3,-1,3,4.5,3,1,-4,-3);
      break;
    case "peaked": t=vectors(5,7,3,9,10,10,9,7); break;
    case "flat": t=vectors(0.5,0.8,0,0.6,0.7,0.8,0.8,0.7); break;
    case "terminal": s=vectors(-6,-4,-6,-6,-7,-6,-5,-5); break;
  }
  const original = Object.fromEntries(ECG_LEADS.map(l => [l,{p:P[l],q:q[l],r:r[l],s:s[l],t:t[l]}])) as Shapes;
  if(frame.fault==="high") {
    original.V1.p=-1.2;
    original.V2.p=-0.9;
    original.V1.r=0.5;
    original.V2.r=1.4;
  }
  return frame.fault==="arms" ? applyLARAReversal(original) as Shapes : original;
}
// Separate posterior/rightward sample vectors, never a relabelled V1–V6.
const extraShape:Record<ExtraLead,LeadAmplitudes> = {
  V7:{p:0.7,q:-0.4,r:7,s:-1,t:2.8},
  V8:{p:0.5,q:-0.3,r:5,s:-0.8,t:2.3},
  V9:{p:0.4,q:-0.3,r:4,s:-0.6,t:1.8},
  V3R:{p:0.5,q:0,r:3,s:-7,t:2.8},
  V4R:{p:0.5,q:0,r:2,s:-6,t:3.2},
  V5R:{p:0.4,q:0,r:1.5,s:-5,t:2.4},
  V6R:{p:0.3,q:0,r:1,s:-4,t:1.2},
};
function isExtra(l:DeskLead):l is ExtraLead { return Object.hasOwn(extraShape,l); }
type Knot = [number,number];
function beat(a: LeadAmplitudes, j:number, frame:DeskFrame, lead:DeskLead): Knot[] {
  const {p,q,r,s,t} = a;
  const wide = frame.pattern==="bundle";
  const duration = wide ? m.wide : frame.pattern==="terminal" ? m.broad : m.qrs;
  const qrs: Knot[] = wide
    ? [[20,r*0.4],[60,r],[80,r*0.83+s*0.52],[104,r+s],[130,r*0.6+s*0.7]]
    : [[14,q],[34,r],[duration-22,s]];
  // In V1–V3 the LBBB complex has a small initial r and a deep, broad S.
  if (wide && lead.startsWith("V") && ["V1","V2","V3","V4"].includes(lead)) {
    qrs.splice(0,qrs.length,[20,r],[54,s*0.5],[80,s],[106,s*0.84],[130,s*0.61]);
  }
  const peak = frame.pattern==="early" ? m.earlyPeak : frame.pattern==="late" ? m.latePeak :
    frame.rr===m.fastRR ? 260 : wide ? 350 : m.ordinaryPeak;
  const half = frame.pattern==="peaked" ? 68 : frame.rr===m.fastRR ? 80 : m.halfT;
  const u: Knot[] = frame.pattern==="flat" ? [[478,lead==="V2" || lead==="V3" ? 3 : p],[554,0]] : [];
  const pr=frame.rr===m.slowRR?m.slowPR:m.pr;
  const st:Knot[]=[[peak-half,j]];
  if (frame.pattern==="upslope" && ["V2","V3","V4","V5"].includes(lead))
    st.splice(0,1,[peak-half,0]);
  if(frame.pattern==="scooped"){
    const depth = vectors(-2,-1.5,0,0,-0.5,-1.5,-2,-1.75);
    st.splice(0,1,[154,isExtra(lead)?0:depth[lead]],[224,isExtra(lead)?0:depth[lead]*0.65]);
  }
  return [[-pr,0],[-pr+46,p],[-pr+94,0],[0,0],...qrs,[duration,j],
    ...st,[peak,t],[peak+half,0],...u];
}
function at(knots:Knot[],time:number) {
  if (time<=knots[0][0]) return 0;
  for (let i=1;i<knots.length;i++) {
    const [end,to]=knots[i];
    if (time>end) continue;
    if (time===end) return to;
    const [start,from]=knots[i-1];
    return from + (to-from)*(1-Math.cos(Math.PI*(time-start)/(end-start)))/2;
  }
  return 0;
}
export type DeskTrace = { lead:DeskLead; tLevel:number; tTime:number; samples:(number|null)[]; jTime:number; j:number; s:number };
// J and S values are extracted from the plotted samples, only used for clean
// mapping cases. A missing channel is a gap, never a fabricated flat line.
export function deskTraces(frame:DeskFrame, leads:readonly DeskLead[] = ECG_LEADS): DeskTrace[] {
  const values = shapes(frame);
  const j = frame.j ? vectors(...frame.j) : vectors(0,0,0,0,0,0,0,0);
  const rr = frame.rr ?? m.rr;
  const jTime = m.onset + (frame.pattern==="bundle" ? m.wide : frame.pattern==="terminal" ? m.broad : m.qrs);
  const step = 1000/m.hz;
  return leads.map(lead => {
    const level=isExtra(lead)?frame.extra?.[lead]:j[lead];
    if(level===undefined) throw new Error("Missing supplemental acquisition");
    const knots=beat(isExtra(lead)?extraShape[lead]:values[lead],level,frame,lead);
    const pr=frame.rr===m.slowRR ? m.slowPR : m.pr;
    const warm = frame.fault==="band" ? rr*8 : 0;
    const raw:number[]=[];
    const motion = isExtra(lead)?0:vectors(-1,-1,-1/3,-1/3,-1/3,-1/3,-1/3,-1/3)[lead];
    for (let ms=-warm; ms<m.duration; ms+=step) {
      const time = ((ms-m.onset+pr+rr+warm)%rr)-pr;
      const shake = frame.fault==="shake" ?
        motion *
        (4*Math.sin(2*Math.PI*m.tremorHz*ms/1000)+1.2*Math.sin(ms*0.08)) : 0;
      raw.push((at(knots,time)+shake)/gain);
    }
    const samples:(number|null)[] = warm
      ? filterMvSamples(raw,{mode:"monitor",notch:"off"},m.hz).slice(warm/step) : raw;
    if (frame.fault==="lift" && lead==="V3") samples.fill(null,m.gap[0]/step,m.gap[1]/step);
    // T marker is enabled only on the dedicated symmetric-inversion pair.
    const tTime=m.onset+m.ordinaryPeak;
    return {lead,samples,jTime,tTime,tLevel:Number(((samples[tTime/step]??NaN)*gain).toFixed(4)),j:Number(((samples[jTime/step] ?? NaN)*gain).toFixed(4)),
      s: Math.min(...samples.slice(m.onset/step,jTime/step).map(v=>v ?? NaN))*gain};
  });
}

export function deskLeads(card:DeskCase):readonly DeskLead[] {
  if(card.kind==="map" && card.current.extra) return [...ECG_LEADS,...Object.keys(card.current.extra) as ExtraLead[]];
  if(card.current.fault==="high") return ["V1","V2","V3"];
  if(card.current.pattern==="scooped") return ["I","II","V5","V6"];
  if(card.kind==="map" || card.current.fault==="arms") return ECG_LEADS;
  if(card.kind==="chemistry") return ["I","aVR","V2","V3"];
  if(card.current.fault==="shake") return ["I","II","III"];
  return ["V2","V3","V4"];
}

export function mapTargets(card:Mapping) {
  const now=deskTraces(card.current,card.group);
  const prior=deskTraces(card.previous,card.group);
  return now.filter(({j,s,tLevel},i) => {
    if(card.mode==="inverted") return tLevel<0;
    if(card.mode==="upslope") return j < -deskCriteria.elevationMm;
    if(card.mode==="proportional") return disproportionate(j,s);
    if(card.mode==="depressed") return j<=-deskCriteria.elevationMm;
    return j>=deskCriteria.elevationMm && prior[i].j<deskCriteria.elevationMm;
  }).map(t=>t.lead);
}

export function deskMeasurement(card:Mapping) {
  const trace=deskTraces(card.current,[card.focus])[0];
  return card.mode==="inverted"?trace.tLevel:trace.j;
}
export type DeskAttempt = { leads: DeskLead[]; mm:number; choice?:number; trend?:number; checks:number[]; report:boolean };
export const blankDesk:DeskAttempt = {leads:[],mm:0,checks:[],report:false};
export function gradeDesk(card:DeskCase,attempt:DeskAttempt) {
  const notes:string[]=[];
  if (card.kind==="map") {
    const targets=mapTargets(card);
    const measured=deskMeasurement(card);
    const missed=targets.filter(l=>!attempt.leads.includes(l));
    const extra=attempt.leads.filter(l=>!targets.includes(l));
    if (missed.length) notes.push("Recheck "+missed.join(", ")+".");
    if (extra.length) notes.push("Outside this target: "+extra.join(", ")+".");
    if (attempt.leads.length!==new Set(attempt.leads).size) notes.push("Duplicate lead.");
    if (!Number.isFinite(attempt.mm) || !(Math.abs(measured-attempt.mm)<=m.tolerance))
      notes.push("Your ruler is at "+attempt.mm+" mm. The "+(card.mode==="inverted"?"T level":"J point")+" in "+card.focus+" is at "+measured+" mm.");
  }
  if (card.kind==="repair" && ![0,1,2].every(i=>attempt.checks.includes(i) && card.checks[i]))
    notes.push("Check the patient, connections and recording before choosing a repair.");
  if (card.kind==="chemistry") {
    if (!attempt.report || !card.report) notes.push("Review the blood sample and history first.");
    if (attempt.trend!==card.trend) notes.push("Compare both strips again. The observation is “"+trendOptions[card.trend]+"”.");
  }
  const answer = card.kind==="repair" ? card.action : card.conclusion;
  const options=card.kind==="repair" ? repairOptions : card.choices;
  if (attempt.choice!==answer) notes.push("Best match: "+options[answer]+".");
  return {ok:notes.length===0, notes};
}

export function deskMisses(raw:string|null) {
  try {
    const stored:unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(stored)) return deskCases.filter(c=>stored.includes(c.id)).map(c=>c.id);
  } catch { /* Ignore unreadable local history. */ }
  return [];
}
export function toggleDesk<T>(items:T[], value:T) {
  return items.includes(value) ? items.filter(v=>v!==value) : [...items,value];
}
