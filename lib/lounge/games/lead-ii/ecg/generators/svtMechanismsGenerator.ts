/**
 * Two fictional regular narrow tachycardias. Atrial timing may suggest a
 * mechanism, but short and long RP intervals overlap across mechanisms.
 * Preserve ventricular repolarization independently of the atrial signal.
 */
import { SVT_SURFACE } from '../../clinical';
import type {
  ECGEvent,
  ECGSettings,
  GeneratedECGSignal,
} from '../types';
import { resolveHrFor } from '../rhythmRateControl';
import {
  type AbsBeatComponents,
  evaluateAbsBeat,
  narrowBeatComponents,
  sampleTimes,
} from './gaussianBeat';

interface SvtVariant {
  rhythmId: 'atrial.avnrt' | 'atrial.avrt';
  /** Simulated R to retrograde P peak in seconds. */
  retrogradePOffsetSec: number;
  /** Amplitude of the retrograde P (negative — downward in lead II). */
  retrogradePAmpMv: number;
  mechanismLabel: 'avnrt' | 'avrt';
}

function buildBeat(variant: SvtVariant, rr: number): AbsBeatComponents {
  const c = narrowBeatComponents(0.10);
  const t = SVT_SURFACE.repolarization;
  c.t = {
    amplitudeMv:t.amplitudeMv, centerFraction:c.r.centerFraction + rr * t.fractionOfCycle,
    sigmaSec:t.sigmaSec,
  };
  c.p = {
    amplitudeMv: variant.retrogradePAmpMv,
    centerFraction: c.r.centerFraction + variant.retrogradePOffsetSec,
    sigmaSec: 0.020,
  };
  return c;
}

function svtMechanismGenerator(variant: SvtVariant) {
  return function generate(
    settings: ECGSettings,
    tStart: number,
    tEnd: number,
  ): GeneratedECGSignal {
    const hr = resolveHrFor(variant.rhythmId, settings.heartRate);
    const rr = 60 / hr;
    const beat = buildBeat(variant, rr);
    const firstSlot = Math.floor((tStart - 0.70) / rr);
    const lastSlot = Math.ceil((tEnd + 0.10) / rr);

    const times = sampleTimes(tStart, tEnd, settings.sampleRateHz);
    const points = new Array<{ t: number; mv: number }>(times.length);
    for (let i = 0; i < times.length; i++) {
      const t = times[i] as number;
      let mv = 0;
      for (let s = firstSlot; s <= lastSlot; s++) {
        const beatStart = s * rr;
        if (Math.abs(t - beatStart) > 0.7) continue;
        mv += evaluateAbsBeat(t, beatStart, beat);
      }
      points[i] = { t, mv };
    }

    const events: ECGEvent[] = [];
    for (let s = firstSlot; s <= lastSlot; s++) {
      const beatStart = s * rr;
      const rT = beatStart + beat.r.centerFraction;
      const retroPT = beatStart + beat.p.centerFraction;
      const tPeak = beatStart + beat.t.centerFraction;
      if (tPeak >= tStart && tPeak < tEnd) events.push({ kind:'t-wave', tSec:tPeak });
      if (rT >= tStart && rT < tEnd) {
        events.push({
          kind: 'qrs-narrow',
          tSec: rT,
          meta: { hrBpm: hr, mechanism: variant.mechanismLabel },
        });
      }
      if (retroPT >= tStart && retroPT < tEnd) {
        events.push({
          kind: 'p-wave',
          tSec: retroPT,
          meta: {
            retrograde: true,
            mechanism: variant.mechanismLabel,
            rpIntervalSec: variant.retrogradePOffsetSec,
          },
        });
      }
    }

    return {
      rhythmId: settings.rhythmId,
      windowStartSec: tStart,
      windowEndSec: tEnd,
      sampleRateHz: settings.sampleRateHz,
      points,
      events: events.sort((a,b) => a.tSec - b.tSec),
    };
  };
}

export const avnrtGenerator = svtMechanismGenerator({
  rhythmId: 'atrial.avnrt',
  ...SVT_SURFACE.nodal,
  mechanismLabel: 'avnrt',
});

export const avrtGenerator = svtMechanismGenerator({
  rhythmId: 'atrial.avrt',
  ...SVT_SURFACE.pathway,
  mechanismLabel: 'avrt',
});

/** Lead II companion to the fictional EP timing diagram. Keep a separate
 * T wave, since retrograde atrial activity may overlap repolarization.
 * Equal illustrative onset-to-peak offsets make the separation of the
 * drawn peaks approximate the supplied VA. Do not infer VA from a strip. */
export function teachingSvt(timing: import('../../clinical').Timing) {
  const rr = timing.cycle / 1000;
  const offset = (timing.ha - timing.hv) / 1000;
  const beat = narrowBeatComponents(0.10);
  beat.p = { amplitudeMv:-0.16, centerFraction:beat.r.centerFraction + offset, sigmaSec:0.019 };
  beat.t = { amplitudeMv:0.12, centerFraction:beat.r.centerFraction + rr * 0.48, sigmaSec:0.043 };
  return function generate(settings: ECGSettings, tStart: number, tEnd: number): GeneratedECGSignal {
    const points = sampleTimes(tStart,tEnd,settings.sampleRateHz).map(t => ({t,mv:0}));
    const events: ECGEvent[] = [];
    for (let n = Math.floor((tStart - 0.7) / rr); n <= Math.ceil((tEnd+0.05) / rr); n++) {
      const origin = n * rr;
      const r = origin + beat.r.centerFraction;
      const a = origin + beat.p.centerFraction;
      if (r >= tStart && r < tEnd) events.push({kind:'qrs-narrow',tSec:r});
      if (a >= tStart && a < tEnd) events.push({kind:'p-wave',tSec:a,meta:{retrograde:true}});
      for (const point of points) point.mv += evaluateAbsBeat(point.t,origin,beat);
    }
    return {windowStartSec:tStart,windowEndSec:tEnd,sampleRateHz:settings.sampleRateHz,
      rhythmId:settings.rhythmId,points,events};
  };
}
