import type { Patient } from './patient';
import { arrest, MODEL, shockResponse } from './clinical';
import { SHOCK_MODEL } from './shockClinical';
import { shockPauseSec, shockTime, syncRiskModeForRhythm, type MonitorInterventionScript } from './ecg/monitorInterventions';
import { resolveHrFor } from './ecg/rhythmRateControl';
import { narrowBeatComponents } from './ecg/generators/gaussianBeat';
import { simulateWindow } from './ecg/simulator';
import type { ECGSettings, RhythmId } from './ecg/types';

type Response = {
  rhythm: RhythmId;
  success: boolean;
  unsafe?: string;
  review?: string;
  pauseSec?: number;
};

// Compare against the actual generator clock, including jitter, ectopy and
// rate changes. A generator without T landmarks cannot support this inference.
export function nearDrawnT(settings: ECGSettings, at: number): boolean {
  const radius = SHOCK_MODEL.prominentT.some(id => id === settings.rhythmId)
    ? SHOCK_MODEL.narrowPeakToleranceSec : SHOCK_MODEL.peakToleranceSec;
  const events = simulateWindow(settings, Math.max(0, at - radius), at + radius).signal?.events;
  return !!events?.some(e => e.kind === 't-wave' && Math.abs(e.tSec - at) < radius);
}

function practiceResponse(p: Patient, settings: ECGSettings, trigger: number, baseline: Response): Response {
  const variants = SHOCK_MODEL.variants;
  const variant = variants[(p.seed + (p.shockCount ?? 0)) % variants.length];
  const same = { rhythm: p.rhythm, success: false };
  if (arrest(p.rhythm)) {
    if (!baseline.success) {
      const nonshockable = p.rhythm === 'vent.pea' || p.rhythm === 'vent.asystole';
      return {
        ...same, unsafe: baseline.unsafe,
        review: nonshockable
          ? 'PEA and asystole are nonshockable. The shock left the arrest unchanged. Prioritize CPR and reversible causes.'
          : 'The arrest rhythm persisted at this simulated setting. Resume CPR promptly and reassess at the rhythm check.',
      };
    }
    if (variant.response === 'persistent') return {
      ...same,
      review: 'The shockable rhythm persisted. A shock can fail despite appropriate settings. Resume CPR promptly.',
    };
    if (variant.response === 'pea' || variant.response === 'asystole') return {
      rhythm: variant.response === 'pea' ? MODEL.noOutput : 'vent.asystole', success: true,
      review: variant.response === 'pea'
        ? 'The shock ended the arrhythmia, but circulation did not return. Resume CPR promptly. At the rhythm check, organized activity without a pulse is PEA.'
        : 'The shock ended the arrhythmia, but asystole followed. Continue arrest care. Asystole is nonshockable.',
    };
    return { ...baseline, review: 'An organized tracing followed the shock. Resume CPR promptly after arrest shocks. At the rhythm check, confirm circulation if organized.' };
  }

  const falseLock = p.sync && syncRiskModeForRhythm(p.rhythm, p.seed) === 't-wave-risk';
  // A real premature ventricular beat can coincide with the prior T. Keep
  // this distinct from a detector that mistakes repolarization for a beat.
  const overlap = p.rhythm === 'vent.r-on-t' && nearDrawnT(settings, trigger) &&
    simulateWindow(settings, trigger - 1 / settings.sampleRateHz, trigger + 1 / settings.sampleRateHz)
      .signal?.events.some(e => e.meta?.rOnT === true);
  const onT = falseLock || overlap || (!p.sync && nearDrawnT(settings, trigger));
  const timing = falseLock ? 'Sync marked T instead of QRS.'
    : overlap ? 'The shock coincided with a premature ventricular beat on the prior T wave.'
    : p.sync ? 'Sync marked the QRS.'
    : onT ? 'The unsynchronized shock landed near the T peak.'
    : 'An unsynchronized shock reached a patient with a pulse.';

  if (onT && variant.susceptible) return {
    rhythm: MODEL.inducedArrest, success: false,
    unsafe: timing + ' Reassess immediately.',
    review: timing + (overlap ? ' VF followed. Timing alone cannot distinguish the effect of the premature beat from that of the shock.'
      : ' A shock during vulnerable repolarization triggered VF in this patient. VF is a shockable arrest rhythm.'),
  };

  const af = SHOCK_MODEL.af.some(id => id === p.rhythm);
  const pauseSec = variant.pause ? af ? SHOCK_MODEL.afPauseSec : SHOCK_MODEL.shortPauseSec : undefined;
  if (af && pauseSec) return {
    rhythm: 'sinus.bradycardia', success: true, pauseSec,
    unsafe: baseline.success ? undefined : 'Reassess immediately. A rhythm change alone cannot justify this shock.',
    review: timing + ' AF ended with a prolonged pause, then sinus bradycardia. This rare asystolic pause can reveal sinus node dysfunction. Reassess perfusion.',
  };
  if (!baseline.success || falseLock) return {
    ...same, pauseSec,
    unsafe: timing + ' Reassess the indication and rhythm.',
    review: timing + (pauseSec ? ' Electrical activity paused briefly and the previous rhythm returned.' : ' There was no sustained rhythm change.')
      + (onT ? ' A shock on T can provoke VF even though it did not here.' : ' This does not establish that the shock was safe or indicated.'),
  };
  if (variant.response === 'persistent') return {
    ...same, review: timing + ' The tachyarrhythmia persisted despite synchronization. Reassess the patient and rhythm.',
  };
  return {
    ...baseline, pauseSec,
    review: timing + (pauseSec ? ' A short pause preceded sinus rhythm.' : ' Sinus rhythm followed.')
      + ' Reassess perfusion. Conversion alone cannot establish an indication for cardioversion.',
  };
}

/** Resolve the target first. A planned effect never counts as delivery.
 * Existing scored cases keep their fixed responses and assessment criteria. */
export function planShock(p: Patient, settings: ECGSettings) {
  const script: MonitorInterventionScript = {
    kind: p.sync ? 'sync-cardioversion-no-conversion' : 'defib-no-conversion',
    startSec: p.time, preRhythmId: p.rhythm, preHeartRate: p.rate,
    freeMonitorSeed: p.scenario && !p.simLab ? undefined : p.seed,
  };
  if (p.sync && p.motion) return null;
  const trigger = shockTime(settings, script);
  if (trigger == null) return null;
  const baseline = shockResponse(p);
  // Sim Lab preserves successful case pathways while exposing the same
  // adverse-shock branches as Free Monitor. No scored response varies.
  const simulate = !p.scenario || (p.simLab && !baseline.success);
  const response: Response = simulate ? practiceResponse(p, settings, trigger, baseline) : baseline;
  if (response.success) script.kind = p.sync ? 'sync-cardioversion-conversion' : 'defib-conversion';
  script.postRhythmId = response.rhythm;
  script.postHeartRate = response.rhythm === p.rhythm ? p.rate : resolveHrFor(response.rhythm, NaN);
  script.shockPauseSec = response.pauseSec;
  let end = trigger + shockPauseSec(script);
  if (response.pauseSec && (response.rhythm === 'sinus.bradycardia' || response.rhythm === 'sinus.normal')) {
    // Resume a complete sinus beat after the pause. Start the P wave on
    // its rising flank and withhold mechanical recovery through the QRS.
    const post = { ...settings, rhythmId: response.rhythm, heartRate: script.postHeartRate };
    const leadIn = 3 * narrowBeatComponents().p.sigmaSec;
    const events = simulateWindow(post, end + leadIn, end + 2 * 60 / script.postHeartRate).signal?.events;
    const atrial = events?.find(e => e.kind === 'p-wave');
    const ventricular = atrial && events?.find(e => e.kind === 'qrs-narrow' && e.tSec > atrial.tSec);
    if (atrial && ventricular) {
      script.shockPauseSec = atrial.tSec - leadIn - trigger;
      end = ventricular.tSec;
    }
  }
  return { script, trigger, end, unsafe: response.unsafe, shockReview: response.review };
}
