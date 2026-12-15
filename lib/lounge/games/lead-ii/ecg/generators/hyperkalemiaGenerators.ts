/**
 * Three sustained adult teaching examples. The patient engine selects the
 * presentation. A strip's start time, length, seed or redraw never advances
 * a disease stage. The historical "progression" ID is retained for callers.
 *
 * Morphology: https://litfl.com/hyperkalaemia-ecg-library/
 * Stabilization and reassessment: UK Kidney Association, Management of
 * Hyperkalaemia in Adults (2026), ECG changes and IV calcium sections.
 * The waveform timings and amplitudes are fictional model parameters.
 * Neither an ECG nor its response supplies a serum potassium concentration.
 */
import type { ECGEvent, ECGSettings, GeneratedECGSignal } from '../types';
import { resolveHrFor } from '../rhythmRateControl';
import { sampleTimes } from './gaussianBeat';

// Common ventricular clock for untreated and responsive recordings. Maintaining
// the same R peak when conduction improves prevents an extra or missing beat.
const P = 0.025;
const R = 0.190;
const T = 0.420;
const T_MV = 1.10;
const WIDE = { half:0.096, flank:0.062, q:-0.30, r:1.30, s:-0.48 };
const NARROW = { half:0.048, flank:0.030, q:-0.14, r:1.20, s:-0.27 };

function smooth(from:number,to:number,x:number) {
  return from + (to-from)*x*x*(3-2*x);
}

// Finite support makes the start and end of depolarization measurable on
// the actual trace. Smoothing retains distinct Q, R and S deflections.
function qrs(offset:number,shape:typeof WIDE) {
  const {half,flank,q,r,s}=shape;
  const d=Math.abs(offset);
  if(d>=half) return 0;
  const trough=offset<0?q:s;
  if(d<flank) return smooth(r,trough,d/flank);
  return smooth(trough,0,(d-flank)/(half-flank));
}

function bump(offset:number,radius:number) {
  if(Math.abs(offset)>=radius)return 0;
  return Math.cos(Math.PI*offset/(2*radius))**2;
}

function discrete(settings:ECGSettings,tStart:number,tEnd:number,wide:boolean):GeneratedECGSignal {
  const id=wide?'electrolyte.hyperk-progression':'electrolyte.hyperk-peaked-t';
  const hr=resolveHrFor(id,settings.heartRate);
  const rr=60/hr;
  const shape=wide?WIDE:NARROW;
  const points=sampleTimes(tStart,tEnd,settings.sampleRateHz).map(t=>{
    // Even at 100/min, the active beat fits from -23 to +510 ms. Start the
    // interval in electrical silence so small streamed windows stitch exactly.
    const local=t-Math.floor((t+0.040)/rr)*rr;
    const p=wide?0:0.145*bump(local-P,0.048);
    const peakedT=T_MV*bump(local-T,0.090)**2;
    return {t,mv:p+qrs(local-R,shape)+peakedT};
  });

  const events:ECGEvent[]=[];
  const last=Math.ceil(tEnd/rr);
  for(let slot=Math.floor(tStart/rr)-1;slot<=last;slot++){
    const beat=slot*rr;
    const p=beat+P, r=beat+R, t=beat+T;
    if(!wide && p>=tStart && p<tEnd)events.push({kind:'p-wave',tSec:p});
    if(r>=tStart && r<tEnd)events.push({
      kind:wide?'qrs-wide':'qrs-narrow',tSec:r,
      meta:{hrBpm:hr,qrsApproxMs:2000*shape.half,peakedT:true},
    });
    if(t>=tStart && t<tEnd)events.push({
      kind:'t-wave',tSec:t,meta:{peakedT:true,amplitudeMv:T_MV},
    });
  }
  return {rhythmId:settings.rhythmId,windowStartSec:tStart,windowEndSec:tEnd,
    sampleRateHz:settings.sampleRateHz,points,events};
}

export function hyperkalemiaPeakedTGenerator(settings:ECGSettings,tStart:number,tEnd:number) {
  return discrete(settings,tStart,tEnd,false);
}

export function hyperkalemiaProgressionGenerator(settings:ECGSettings,tStart:number,tEnd:number) {
  return discrete(settings,tStart,tEnd,true);
}

export function hyperkalemiaSineWaveGenerator(
  settings:ECGSettings,tStart:number,tEnd:number,
):GeneratedECGSignal {
  const hr=resolveHrFor('electrolyte.hyperk-sine-wave',settings.heartRate);
  const rr=60/hr;
  // The smooth, merged complex has no separately measurable T or QRS
  // boundary. Mark one crest per cycle solely for the electrical clock.
  const points=sampleTimes(tStart,tEnd,settings.sampleRateHz).map(t=>({
    t,mv:Math.cos(2*Math.PI*(t-R)/rr),
  }));
  const events:ECGEvent[]=[];
  const last=Math.ceil(tEnd/rr);
  for(let slot=Math.floor(tStart/rr)-1;slot<=last;slot++){
    const t=slot*rr+R;
    if(t>=tStart && t<tEnd)events.push({
      kind:'qrs-wide',tSec:t,
      meta:{hrBpm:hr,mergedQrsT:true,sineWave:true,frequencyHz:1/rr},
    });
  }
  return {rhythmId:settings.rhythmId,windowStartSec:tStart,windowEndSec:tEnd,
    sampleRateHz:settings.sampleRateHz,points,events};
}
