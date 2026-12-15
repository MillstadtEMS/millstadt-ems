/**
 * Adult training model • Draft: awaiting clinical review
 *
 * Simulator settings are illustrative unless explicitly sourced to a guideline.
 * They carry no local protocol or device authority.
 */
export const MONITOR_RULES = {
  // Fictional instrument presets, 2026-12-14. Alarms cue assessment only.
  // Synthetic detector averaging, pleth response and graph scale (same date).
  qrsTimeoutSec: 4,
  rrIntervals: 4,
  artifactRefractorySec: 0.18,
  motionBeatSec: 0.5,
  pulseDelaySec: 0.16,
  capnoScale: 60,
  earlyPvcRatio: 0.8,
  pvcStrength: 0.4,
  silenceSec: 60,
  limits: {
    hrLow: { min: 30, max: 80, step: 5 },
    hrHigh: { min: 90, max: 180, step: 5 },
    spo2Low: { min: 70, max: 99, step: 1 },
  },
  hrLow: 40,
  hrHigh: 140,
  criticalLow: 30,
  criticalHigh: 180,
  spo2Low: 90,
  repeatMs: { critical: 2_000, warning: 4_000, advisory: 8_000 },

  // Doukky et al., May 2003, https://pmc.ncbi.nlm.nih.gov/articles/PMC6376978/
  // 40–80 mA often sufficient in minimally compromised patients. The default
  // here is synthetic. Capture depends on the patient. Check perfusion
  // independently. Rate and maximum output are fictional device settings.
  captureThresholdMa: 65,
  pacingRateBpm: 70,
  maxPacingRateBpm: 180,
  maxCurrentMa: 200,

  // AHA Adult Advanced Life Support (2025), sections on cardioversion and
  // cardiac arrest, https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
  // Sync targets the R wave. Timeouts, signal blanking and AV block duration
  // are visual model assumptions (2026-12-14), never treatment timers.
  // Part 9, polymorphic ventricular tachycardia: unreliable synchronization.
  unreliableSync: ['vent.torsades', 'vent.polymorphic-vt'],
  syncTimeoutSec: 4,
  shockBlankSec: 0.6,
  pauseStartSec: 0.75,
  pauseEndSec: 3.1,
  // Illustrative flutter-wave frequency during simulated AV block.
  flutterWavesPerMinute: 300,
  // Fictional compression artifact within the 100–120/min AHA 2025 adult BLS
  // range. https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support
  compressionsPerMinute: 110,
} as const;

import type { RhythmId } from './ecg/types';
import type { Patient } from './patient';

export const DRAFT = 'Draft: awaiting clinical review';

// AHA 2025 CPR & ECC adult algorithms, figures 2, 6, 7 and 8
// https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms/
// Part 9, adult ALS https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
// Part 7, adult BLS https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support
// The biphasic energy is THIS fictional unit's recommendation. Use the actual
// manufacturer's recommendation in practice. These are initial settings.
// See the review sheet for alternatives and scenarios deliberately omitted.
export const ALS = {
  defibJ: 200, monoOrNarrowJ: 100, fibFlutterJ: 200,
  cprSec: 120, pulseCheckLimitSec: 10, compressionFraction: 0.60,
  epiMg: 1, atropineMg: 1, atropineMaxMg: 3, repeatMinSec: 180, repeatMaxSec: 300,
  adenosineMg: [6, 12], infusionMg: 150, infusionMin: 10,
  // 2025 ACC/AHA ACS guideline §§3, 4.1, 4.3.1 https://doi.org/10.1161/CIR.0000000000001309
  // 324 mg is one choice within 162–325 mg. Assumes eligibility screening.
  aspirinMg: 324, oxygenBelow: 90, twelveTargetSec: 600,
} as const;

// Synthetic device controls and cycle times, 2026-12-14. Pacing range and
// simulated capture values are not treatment targets. See MONITOR_RULES above.
export const SETTINGS = {
  energies: [50, ALS.monoOrNarrowJ, 150, ALS.defibJ],
  current: { min: 0, max: MONITOR_RULES.maxCurrentMa, step: 5 },
  pacerRate: { min: 30, max: 140, step: 5 },
  chargeSec: 3, autoDumpSec: 60, bpSec: 12, twelveSec: 10,
} as const;

export type Scenario = {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3;
  dispatch: string;
  alternate: string;
  appearance: string;
  diagnosis: string;
  why: string;
  rhythm: RhythmId;
  goal: 'defib' | 'nonshock' | 'pace' | 'block' | 'sync' | 'infuse' | 'svt' | 'consult' | 'pci' | 'calcium' | 'repair';
  /** HR, systolic, diastolic, SpO2, EtCO2, respiratory rate */
  initial: Vitals;
  deadline: number;
};
export type Vitals = readonly [number,number,number,number,number,number];

// All case stories, initial physiology, response outcomes and timeouts are
// fictional adult training assumptions (2026-12-14), not probabilities,
// prognostic cutoffs, termination rules or Millstadt protocol. Timers end a
// practice segment only. The source of each care pathway is noted below.
const pulseless: Vitals = [0,0,0,0,0,0];
export const CASES: Scenario[] = [
  // AHA 2025 Adult Cardiac Arrest. One responsive shock, then organized
  // electrical activity without an immediate palpable pulse.
  {
    id: '01', title: 'Courtside collapse', difficulty: 1,
    dispatch: 'An adult collapsed during a pickup game. A bystander reports gasping.',
    alternate: 'A spectator suddenly slumped in the bleachers and is not responding.',
    appearance: 'Unresponsive. Occasional gasps, no normal breathing.',
    diagnosis: 'Ventricular fibrillation',
    rhythm: 'vent.vfib', goal: 'defib', initial: pulseless, deadline: 360,
    why: 'Chaotic activity without a pulse needs rapid defibrillation. Resume CPR immediately after the shock. An organized trace alone does not establish circulation. At the rhythm check, verify a pulse if organized.',
  },
];

// Synthetic physiology and response model (2026-12-14). Values are for
// display variation. Intervals model instrument and scene delays. None of
// these predict a patient's response or direct a crew to wait.
export const MODEL = {
  captureMa: [60,65,70,75,80], adequatePacedBpm: [60,90],
  perfusionDelay: 3, atropineDelay: 15, oxygenDelay: 20, calciumDelay: 60,
  afterCare: 5, infusionCheck: 12, pacingCheck: 2, noFlowLimit: 100,
  freeRecoverySec: 15, maxTimeline: 500,
  goodRecognition: 10, goodTreatment: 45, introDeadline: 360,
  shockResponse: 'sinus.normal', noOutput: 'vent.pea', inducedArrest: 'vent.vfib',
  calciumResponse: 'electrolyte.hyperk-peaked-t',
} as const;
const shockable: RhythmId[] = ['vent.vfib','vent.vfib-fine','vent.polymorphic-vt','vent.torsades','vent.flutter'];
const absent: RhythmId[] = [...shockable, 'vent.pea', 'vent.asystole'];
const narrow: RhythmId[] = ['atrial.svt','atrial.avnrt','atrial.avrt'];
const monomorphic: RhythmId[] = ['vent.vtach-stable', 'vent.rvot-vt', 'vent.fascicular-vt'];
const fibrillation: RhythmId[] = ['atrial.fib','atrial.fib-rvr','atrial.flutter','atrial.flutter-atypical'];

export function arrest(id: RhythmId) { return absent.includes(id); }
export function capture(p: Patient) {
  const ma = MODEL.captureMa[p.seed % MODEL.captureMa.length];
  // AHA 2025 Part 9. Pacing in established arrest is not routine care.
  // Here electrical capture can occur without cardiac output. No current
  // fixes electromechanical dissociation.
  const output = !arrest(p.rhythm) && !p.noOutput;
  return { captureThresholdMa: ma, mechanicalCaptureThresholdMa: output ? ma : Infinity };
}

// AHA 2025 electrical cardioversion and adult cardiac arrest algorithms.
// Success and failure are fictional outcomes, not efficacy predictions.
// A mistimed shock can precipitate fibrillation. Misapplied synchronized
// energy is modeled as failure without inducing an arrest.
export function shockResponse(p: Patient) {
  const free = !p.scenario;
  const isDefib = !p.sync && shockable.includes(p.rhythm);
  const isSync = p.sync && (
    (fibrillation.includes(p.rhythm) && free && p.energy >= ALS.fibFlutterJ)
    || ((narrow.includes(p.rhythm) || monomorphic.includes(p.rhythm))
      && (free || p.scenario?.goal === 'sync') && p.energy >= ALS.monoOrNarrowJ)
  );
  if (isDefib && p.energy === ALS.defibJ) {
    return { rhythm: free ? MODEL.shockResponse : MODEL.noOutput, success: true };
  }
  if (isSync) return { rhythm: MODEL.shockResponse, success: true };
  if (p.pulse && !p.sync) {
    return { rhythm: MODEL.inducedArrest, success: false, unsafe: 'Unsynchronized shock with a pulse caused loss of circulation in this case.' };
  }
  return { rhythm: p.rhythm, success: false, unsafe: 'Shock did not help. Reassess pulse, indication, synchronization and energy.' };
}

// AHA 2025 adult tachyarrhythmia with a pulse. Only the simulated AV
// node-dependent regular narrow rhythms terminate. A regular monomorphic
// stable wide rhythm may receive a diagnostic trial but will not convert
// here. The 2nd-dose branch models a variable response, not a success rate.
export function adenosineResponse(p: Patient) {
  const regular = narrow.includes(p.rhythm);
  const allowed = regular || (monomorphic.includes(p.rhythm) && p.scenario?.goal !== 'sync');
  const converts = regular && (!p.caseId || p.seed % 2 === 0 || p.adenosine > 0);
  const kind = converts ? 'adenosine-svt-conversion'
    : p.rhythm.startsWith('atrial.flutter') ? 'adenosine-av-block-reveal-flutter'
    : p.rhythm.startsWith('atrial.fib') ? 'adenosine-af-no-conversion'
    : 'adenosine-generic-pause';
  return { allowed, converts, kind } as const;
}

// Fictional training values. Oxygen and worsening perfusion change over
// time. CPR gives simulated exhaled CO2 with ventilation, not a spontaneous
// pleth or a readable oscillometric blood pressure.
const normal: Vitals = [80,122,76,98,37,16];
const poor: Vitals = [40,80,46,93,26,24];
const restored: Vitals = [84,108,66,95,36,18];
const fast: Vitals = [150,104,62,96,33,22];
function reference(p: Patient): Vitals {
  if (arrest(p.rhythm)) return pulseless;
  if (p.recoveredAt != null) return restored;
  if (p.scenario) return p.scenario.initial;
  return p.rate < 50 ? poor : p.rate >= 140 ? fast : normal;
}
export function initialRate(p: Patient) {
  const base = p.scenario?.initial[0];
  return base === undefined ? NaN : base + p.seed % 7 - 3;
}
export function physiology(p: Patient) {
  const time = p.time;
  const since = (start?: number) => start == null ? 0 : Math.max(0, time - start);
  const effect = p.effect && time >= p.effect.trigger;
  const paced = p.capturedAt != null && since(p.capturedAt) >= MODEL.perfusionDelay;
  const perfusing = paced && p.pacerRate >= MODEL.adequatePacedBpm[0] && p.pacerRate <= MODEL.adequatePacedBpm[1];
  const [ ,sbp,dbp,saturation,co2,resp] = perfusing ? restored : reference(p);
  const pulse = !effect && !arrest(p.rhythm) && !(p.pacing && p.noOutput && p.current >= capture(p).captureThresholdMa);
  if (!pulse) return {
    pulse, spo2: 0, rr: p.cpr ? 10 : 0, etco2: p.cpr ? (p.oxygen ? 18 : 12) : 0, perfusion: 0,
    pressure: 'Failed', perfusing: false,
  };
  const decline = p.scenario && p.scenario.goal !== 'repair' && !perfusing && p.recoveredAt == null && p.infusionAt == null
    ? Math.min(1, time / p.scenario.deadline) : 0;
  const wobble = Math.sin(time / 5 + (p.seed % 13));
  const oxygen = Math.min(since(p.oxygenAt) / MODEL.oxygenDelay, 1);
  const systolic = Math.round(sbp + wobble * 3 - decline * 28);
  const diastolic = Math.round(dbp + wobble * 2 - decline * 12);
  return {
    pulse,
    spo2: Math.min(100, Math.round(saturation + oxygen * 4 + wobble - decline * 7)),
    rr: Math.round(resp + decline * 6 + wobble),
    etco2: Math.round(co2 - decline * 7 + wobble * 2),
    perfusion: Math.min(1, Math.max(0.1, (systolic - 40) / 75)),
    pressure: p.cpr ? 'Failed' : systolic + '/' + diastolic,
    perfusing,
  };
}
export function assessment(p: Patient) {
  if (p.cpr) return 'Compressions in progress. Pulse cannot be judged during compressions.';
  if (!p.pulse) return 'Unresponsive. No normal breathing.';
  if (physiology(p).perfusing) return 'More alert. Skin is warming. Recheck circulation.';
  if (p.recoveredAt != null) return 'Skin color improving. Reassess circulation and prepare ongoing care.';
  if (p.scenario && p.scenario.goal !== 'repair' && p.time > p.scenario.deadline * 0.6) return 'More pale and diaphoretic. Responds slowly to voice.';
  return p.scenario?.appearance ?? (p.perfusion < 0.6 ? 'Pale, cool skin. Slow to respond.' : 'Awake and talking. Breathing spontaneously.');
}
export function pulseCheck(p: Patient) {
  return !p.pulse ? 'No central pulse felt.'
    : p.perfusion < 0.6 ? 'Weak central pulse. Cool skin.'
    : 'Central pulse palpable. Skin is warm.';
}

// Synthetic response rules for the pathways above. The crew challenges
// inappropriate medication orders before administration. A failed objective
// ends the exercise, never a recommendation to terminate actual care.
export function cycleResponse(p: Patient) {
  const enough = p.compressed >= ALS.cprSec * ALS.compressionFraction;
  const ready = p.scenario?.goal === 'defib' ? p.shockAt != null
    : p.scenario?.goal === 'nonshock' && p.oxygen && p.lastEpi != null;
  return ready && enough && arrest(p.rhythm);
}
export function drugAllowed(p: Patient, drug: 'epi' | 'amiodarone' | 'atropine' | 'aspirin' | 'calcium') {
  const goal = p.scenario?.goal;
  if (!goal) return true;
  if (p.recoveredAt != null) return false;
  switch (drug) {
    case 'epi': return goal === 'nonshock';
    case 'amiodarone': return goal === 'infuse';
    case 'atropine': return goal === 'pace';
    case 'aspirin': return goal === 'pci';
    case 'calcium': return goal === 'calcium' && p.consulted;
  }
}
export function completion(p: Patient) {
  if (!p.connected || !p.pulse || p.cpr || p.effect || p.motion || p.pulseAt == null) return false;
  switch (p.scenario?.goal) {
    case 'nonshock':
    case 'defib':
    case 'sync':
    case 'svt':
      return p.recoveredAt != null && p.pulseAt >= p.recoveredAt;
    case 'block':
    case 'pace': {
      if (p.capturedAt == null || !physiology(p).perfusing) return false;
      const after = p.capturedAt + MODEL.perfusionDelay;
      return p.pulseAt >= after && p.pressureAt != null && p.pressureAt >= after;
    }
    case 'repair': return p.assessed && p.treatmentAt != null;
    case 'pci': return p.twelveDone != null && p.pci && p.aspirin;
    case 'consult': return p.consulted && p.assessed && p.twelveDone != null && p.pressureAt != null;
    case 'infuse': return p.consulted && p.pressureAt != null && p.infusionAt != null && p.time >= p.infusionAt + MODEL.infusionCheck;
    case 'calcium': return p.recoveredAt != null && p.consulted && p.pulseAt >= p.recoveredAt;
    default: return false;
  }
}
