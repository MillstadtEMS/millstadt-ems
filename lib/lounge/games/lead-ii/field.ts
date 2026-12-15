import { fieldEvidence, fieldModel as model, type FieldStep } from "./fieldClinical";
import { MONITOR_RULES } from "./clinical";
import { DEFAULT_ARTIFACT } from "./ecg/artifacts";
import { DEFAULT_SAMPLE_RATE_HZ as hz } from "./ecg/constants";
import { isBeepableQrsEvent } from "./ecg/liveMonitorTiming";
import { simulateMonitorWindow } from "./ecg/monitorInterventions";
import { resolveHrFor } from "./ecg/rhythmRateControl";

const sources = {
  regular:"sinus.normal", pace:"pacer.ventricular", noise:"sinus.normal", chaos:"vent.vfib",
  miss:"pacer.failure-to-capture",gap:"pacer.failure-to-pace",
} as const;

/** Scoring reads the same cycle observations as the accessible strip.
 * No grading by generator name. No synthetic optical wave on a bad probe. */
export function fieldStrip(step:FieldStep) {
  const rhythmId=sources[step.source];
  const rate=resolveHrFor(rhythmId,step.rate);
  const cycle=step.options.includes("gap") ? 60/rate : 0;
  const start=cycle ? cycle*(1-model.leadIn) : 0;
  const duration=cycle ? cycle*model.cycleCount : model.paperSeconds;
  const signal=simulateMonitorWindow({rhythmId,heartRate:rate,sampleRateHz:hz,artifact:DEFAULT_ARTIFACT,variantSeed:model.seed},
    0,start+duration,step.source==="noise"?{kind:"movement-artifact",startSec:0}:undefined).signal!;
  const spikes=signal.events.filter(e=>e.kind==="paced-spike").map(e=>e.tSec-start).filter(t=>t>=0);
  const beats=signal.events.filter(isBeepableQrsEvent).map(e=>e.tSec-start);
  const points=signal.points.filter(p=>p.t>=start).map(p=>{
    const t=p.t-start;
    let optical=0;
    if(step.optical==="present") for(const r of beats) {
      // Schematic finger pulse with delayed upstroke. Unitless amplitude.
      const age=t-r-MONITOR_RULES.pulseDelaySec;
      if(age>0 && age<0.66) optical+=age*21*Math.exp(-8*age);
    }
    return {t,mv:p.mv,optical};
  });
  const cycles=cycle?Array.from({length:model.cycleCount},(_,i)=>{
    const within=(t:number)=>t>=i*cycle && t<(i+1)*cycle;
    return {stimulus:spikes.some(within),qrs:beats.some(within),
      flow:points.some(p=>within(p.t)&&p.optical>0.5)};
  }):[];
  return {points,spikes,cycles,duration,beats:beats.filter(t=>t>=0)};
}

export type FieldSelection=FieldStep["options"][number];
export function interpret(step:FieldStep,cycles:ReturnType<typeof fieldStrip>["cycles"]) {
  if(step.options.includes("gap")) {
    const slot=cycles.findIndex(c=>!c.qrs);
    if(slot<0 || cycles[slot].flow || cycles.filter(c=>!c.qrs).length!==1) return null;
    const answer=cycles[slot].stimulus?"miss":step.report===fieldEvidence.falseSense?"noiseInhibited":"gap";
    return {slot,answer} as const;
  }
  if (step.options.includes("flow")) {
    const answer=step.pulse==="definite"?"flow":step.pulse==="absent"?"noFlow":"unknown";
    return {answer,slot:-1,proof:answer==="unknown"?3:1} as const;
  }
  if (step.source==="chaos" && !step.secondLead) return null;
  if (step.secondLead===fieldEvidence.verified && step.pulse!=="absent") return null;
  const answer=step.pulse==="definite"?"support":step.pulse!=="absent"?"review":
    step.secondLead===fieldEvidence.verified?"shock":"cpr";
  return {answer,slot:-1} as const;
}
