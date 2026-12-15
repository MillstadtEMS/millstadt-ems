/**
 * Adult training model • Draft: awaiting clinical review
 *
 * Simulator settings are illustrative unless explicitly sourced to a guideline.
 * They carry no local protocol or device authority.
 */
// Fixed synthetic ventricular rates. Counts over a minute of the inherited
// flutter and AV block generators, verified 2026-12-14. Grouped beats have
// variable instantaneous HR. These presets never override the QRS counter.
export const FIXED_RATES = {
  flutter: 100, flutterRatio: '3:1', twoToOne: 30, completeBlock: 30,
  wenckebach: 45, mobitzII: 37,
} as const;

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
import { simDecline } from './simLabClinical';
import { supportDelta, supportExam, type SupportProfile } from './supportClinical';
import { aspirinAllergy, CALCIUM_EXAMPLE, currentDrugConcern, DRUG_SIM, drugActive, lowOxygenExample, medicationDelta, responseVariant } from './medicationClinical';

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
  supportProfile?: SupportProfile;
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
  // AHA 2025 Adult Bradycardia. Atropine has no durable effect in this
  // fictional patient. Controlled pacing restores a stronger pulse.
  {
    id: '02', title: 'Near faint at breakfast', difficulty: 1,
    dispatch: 'An adult turned pale and almost fell while making coffee.',
    alternate: 'An adult needed help sitting down after sudden dizziness.',
    appearance: 'Drowsy and clammy. Dizzy even when supine. IV access established.',
    diagnosis: 'Symptomatic sinus bradycardia',
    rhythm: 'sinus.bradycardia', goal: 'pace', initial: [34,72,44,92,23,22], deadline: 260,
    why: 'Hypotension and poor mentation suggest inadequate perfusion. Address reversible causes. This patient is unlikely to respond to atropine. Pacing or a vasoactive infusion may be appropriate. With pacing, verify improved pulse and pressure. Plan pain control when feasible.',
  },
  // ACC/AHA 2025 ACS, references above. PCI alert and eligible aspirin
  // administration are the exercise endpoint, not completion of care.
  // Fifth Universal Definition of MI (2026), §§5–6, Table 5. A working
  // diagnosis pending biomarkers. https://doi.org/10.1161/CIR.0000000000001477
  {
    id: '03', title: 'Dinner interrupted', difficulty: 2,
    dispatch: 'An adult has nausea, sweating and pressure high in the abdomen.',
    alternate: 'An adult feels clammy and describes indigestion radiating to the shoulder.',
    appearance: 'Awake. Persistent pressure at rest and nausea. No known aspirin contraindication.',
    diagnosis: 'Suspected inferior STEMI',
    rhythm: 'ischemia.inferior-stemi', goal: 'pci', initial: [78,116,70,97,35,18], deadline: 630,
    why: 'ST elevation in II, III and aVF with reciprocal changes supports a working diagnosis. Act promptly without waiting for biomarkers. Obtain the 12-lead within 10 minutes. Screen for aspirin contraindications and alert the receiving PCI center promptly. Consider right-sided leads. Oxygen is not routine when saturation is at least 90%.',
  },
  // AHA 2025 Adult Cardiac Arrest. Hypoxia is the suspected reversible
  // factor. The partner assists ventilation. The player selects oxygen.
  {
    id: '04', title: 'Trouble breathing', difficulty: 2,
    dispatch: 'An adult became unresponsive after several minutes of severe breathing trouble.',
    alternate: 'An adult worker gasped and collapsed after struggling for air.',
    appearance: 'Unresponsive, blue lips, no normal breathing.',
    diagnosis: 'Pulseless electrical activity',
    rhythm: 'vent.pea', goal: 'nonshock', initial: [30,0,0,0,0,0], deadline: 390,
    why: 'An organized trace does not prove a pulse. Start CPR, support ventilation with oxygen, give epinephrine promptly and treat reversible causes. Hypoxia was suspected here. Do not shock this tracing.',
  },
  {
    id: '05', title: 'Found down', difficulty: 2,
    dispatch: 'A family member found an adult unresponsive after a reported breathing emergency.',
    alternate: 'An adult stopped breathing after worsening shortness of breath.',
    appearance: 'Unresponsive. No chest rise.',
    diagnosis: 'Asystole',
    rhythm: 'vent.asystole', goal: 'nonshock', initial: pulseless, deadline: 390,
    why: 'Check leads and confirm the tracing. Prioritize CPR, ventilation with oxygen, early epinephrine and reversible causes. Shock and pacing do not treat established asystolic arrest. Recovery here is a fictional response to reversal of hypoxia.',
  },
  // AHA 2025 adult tachyarrhythmia and electrical cardioversion. A stable
  // regular wide case and an unstable one use the same morphology.
  {
    id: '06', title: 'Sudden chest pressure', difficulty: 2,
    dispatch: 'An adult felt a sudden pounding heartbeat and is now hard to keep awake.',
    alternate: 'An adult became confused after sudden racing in the chest.',
    appearance: 'New confusion, weak pulse and crushing pressure with sudden racing heartbeat.',
    diagnosis: 'Unstable regular wide tachycardia with a pulse · presumed monomorphic VT',
    rhythm: 'vent.vtach-stable', goal: 'sync', initial: [190,68,42,93,22,26], deadline: 180,
    why: 'A single lead cannot settle the mechanism. Shock and altered mentation were caused by the rapid rhythm. Check pulse and R-wave markers. Synchronized cardioversion starts at 100 J here. Sedate when feasible without delaying urgent treatment. Recheck synchronization before another attempt.',
  },
  {
    id: '07', title: 'Palpitations at rest', difficulty: 3,
    dispatch: 'An adult reports a steady pounding in the chest while reading.',
    alternate: 'An adult felt a racing heartbeat after sitting down at work.',
    appearance: 'Alert, warm, speaking in full sentences. No chest pain, dyspnea or faintness.',
    diagnosis: 'Stable regular wide tachycardia · presumed monomorphic VT',
    rhythm: 'vent.vtach-stable', goal: 'infuse', initial: [164,126,78,98,36,18], deadline: 260,
    why: 'VT is the working diagnosis. A supraventricular rhythm with aberrancy can look similar. Assess perfusion, monitor pressure, review a 12-lead when feasible and seek expert input. Consider a monitored antiarrhythmic infusion. In this scenario it is 150 mg over 10 minutes. This is separate from an arrest bolus. Continue monitoring for instability.',
  },
  {
    id: '08', title: 'Abrupt pounding', difficulty: 1,
    dispatch: 'A seated adult reports a racing heartbeat that started like a switch flipped.',
    alternate: 'An adult felt sudden regular pounding in the chest while watching a show.',
    appearance: 'Alert, warm and well perfused. Sudden regular pounding, no chest pain.',
    diagnosis: 'Regular narrow-complex SVT',
    rhythm: 'atrial.svt', goal: 'svt', initial: [182,124,74,98,34,17], deadline: 210,
    why: 'Try a vagal maneuver in a stable patient. Adenosine can interrupt AV node-dependent circuits. A response alone cannot identify the circuit. Screen for contraindications including asthma. Observe the transient pause and reassess. Do not generalize this choice to irregular wide complexes.',
  },
  {
    id: '09', title: 'Uneven pounding', difficulty: 2,
    dispatch: 'An adult reports fatigue and intermittent pounding for several days.',
    alternate: 'An adult describes tiring easily and feeling intermittent fluttering in the chest.',
    appearance: 'Alert with warm skin. No chest pain. Unclear onset, medications unknown.',
    diagnosis: 'Atrial fibrillation with rapid ventricular response',
    rhythm: 'atrial.fib-rvr', goal: 'consult', initial: [130,132,76,98,34,18], deadline: 230,
    why: 'Irregular ventricular intervals and no consistent P waves. In this stable patient with unclear onset, assess pressure, obtain a 12-lead and consult for rate control and underlying causes. If the rate causes instability, urgent synchronized cardioversion is appropriate.',
  },
  // AHA 2025 ALS Part 9. Immediate pacing can be considered for unstable
  // high-degree block without IV or IO access.
  {
    id: '10', title: 'Repeated blackouts', difficulty: 3,
    dispatch: 'An adult has had two brief blackouts in a waiting area.',
    alternate: 'An adult is drifting in and out of consciousness after a brief faint.',
    appearance: 'Barely responsive, cool and clammy. IV and IO access not yet available.',
    diagnosis: 'Complete heart block',
    rhythm: 'av-block.third-degree', goal: 'block', initial: [FIXED_RATES.completeBlock,66,40,93,21,24], deadline: 155,
    why: 'Atrial and ventricular activity are independent. In unstable high-grade block without IV or IO access, consider prompt pacing. Reassess the pulse and pressure after capture, arrange expert care and address discomfort if feasible.',
  },
  // AHA 2025 ALS Part 9. Sustained polymorphic VT cannot be reliably
  // synchronized. The patient in this case has no pulse.
  {
    id: '11', title: 'Collapse after illness', difficulty: 3,
    dispatch: 'An adult collapsed after days of vomiting. A recent sinus ECG shows marked QTc prolongation.',
    alternate: 'An adult suddenly became unresponsive. A prior sinus ECG shows marked QTc prolongation.',
    appearance: 'Unresponsive and gasping. Recent new medication and gastrointestinal losses.',
    diagnosis: 'Pulseless sustained polymorphic VT · suspected torsades',
    rhythm: 'vent.torsades', goal: 'defib', initial: [215,0,0,0,0,0], deadline: 335,
    why: 'Sustained polymorphic VT needs immediate high-energy unsynchronized shock. Resume CPR promptly. The separate QTc history supports torsades. The twisting pattern alone cannot establish it. With long QT, address contributing drugs and electrolytes. Magnesium may be considered for recurrent torsades.',
  },
  // KDIGO Acute Hyperkalemia conference report (2020) Figure 3, ED context
  // https://kdigo.org/wp-content/uploads/2018/04/KDIGO-Acute-Hyperkalemia-conf-report-FINAL.pdf
  // AHA 2025 Part 10 §15 https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/
  // Patient has a pulse. Drug preparation, dose and scope need local review.
  {
    id: '12', title: 'Progressive weakness', difficulty: 3,
    dispatch: 'An adult missed dialysis and is too weak to stand.',
    alternate: 'An adult awaiting dialysis feels profoundly weak and nauseated.',
    appearance: 'Drowsy, generalized weakness. A recent critical lab result is available from medical control.',
    diagnosis: 'Hyperkalemia with ECG changes',
    rhythm: 'electrolyte.hyperk-progression', goal: 'calcium', initial: [60,96,58,95,30,21], deadline: 260,
    why: 'The initial wide complexes, history and lab support cardiac toxicity. In this responder the QRS narrows while T waves remain peaked. Ordered IV calcium can stabilize the myocardium. It does not lower potassium. Arrange urgent definitive treatment. Benefit of calcium during hyperkalemic arrest remains uncertain.',
  },
  // AHA 2025 Adult BLS: assess responsiveness, breathing and pulse. The
  // loose contact and its correction are fictional signal model assumptions.
  {
    id: '13', title: 'Lightheaded in transit', difficulty: 1,
    dispatch: 'An adult briefly felt lightheaded while riding a shuttle.',
    alternate: 'An adult at a transit stop felt briefly dizzy and is now talking.',
    appearance: 'Alert and joking. Normal breathing, warm and dry skin. One electrode edge is lifting.',
    diagnosis: 'Lead motion artifact',
    rhythm: 'sinus.normal', goal: 'repair', initial: [76,122,76,98,37,16], deadline: 150,
    why: 'A talking patient with a palpable pulse and strong pleth needs reassessment. Correct electrode contact and reassess. The underlying rhythm is only interpretable after the noise clears. A chaotic trace by itself never establishes cardiac arrest.',
  },
];

// Synthetic physiology and response model (2026-12-14). Values are for
// display variation. Intervals model instrument and scene delays. None of
// these predict a patient's response or direct a crew to wait.
export const MODEL = {
  captureMa: [60,65,70,75,80], adequatePacedBpm: [60,90],
  perfusionDelay: 3, atropineDelay: 15, oxygenDelay: 20, calciumDelay: CALCIUM_EXAMPLE.responseSec,
  infusionCheck: 12, untreatedChange: 90, supportBeforeReview: 15,
  maxTimeline: 500, goodPulse: 10, goodRecognition: 30, goodTreatment: 45,
  shockResponse: 'sinus.normal', noOutput: 'vent.pea', inducedArrest: 'vent.vfib',
  calciumResponse: CALCIUM_EXAMPLE.narrow,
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
  const diagnosticTrial = monomorphic.includes(p.rhythm) && p.scenario?.goal !== 'sync';
  // Isolate the regular flutter demonstration from irregular rhythms.
  const freeReveal = !p.scenario && p.rhythm === 'atrial.flutter';
  const allowed = (regular || diagnosticTrial || freeReveal) && p.pulse && p.connected && !p.cpr && !p.pacing;
  const converts = regular && (p.adenosine > 0 || (p.caseId ? p.seed % 2 === 0
    : responseVariant(p)!=='resistant' && responseVariant(p)!=='severe'));
  const kind = converts ? 'adenosine-svt-conversion'
    : p.rhythm.startsWith('atrial.flutter') ? 'adenosine-av-block-reveal-flutter'
    : p.rhythm.startsWith('atrial.fib') ? 'adenosine-af-no-conversion'
    : 'adenosine-generic-pause';
  return { allowed, converts, kind, diagnosticTrial, freeReveal } as const;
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
  if (p.rhythm===CALCIUM_EXAMPLE.widened) return [60,96,58,95,30,21];
  const active=p.drugs.find(d=>d.changedTo && d.changedTo===p.rhythm && !d.interrupted && d.profile!=='lidocaine');
  const rate=active?.rate??p.rate;
  return rate < 50 ? poor : rate >= 140 ? fast : normal;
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
  // The ventilation trace during CPR is schematic. Partner airway care is
  // abstracted. Display cadence uses the AHA 2025 advanced-airway example,
  // not an instruction to bag at that rate without an advanced airway.
  if (!pulse) return {
    pulse, spo2: 0, rr: p.cpr ? 10 : 0, etco2: p.cpr ? (p.oxygen ? DRUG_SIM.arrestCo2WithVentilation : DRUG_SIM.arrestCo2Baseline) : 0, perfusion: 0,
    pressure: 'Failed', perfusing: false,
  };
  const stable = p.scenario && ['consult', 'infuse', 'svt'].includes(p.scenario.goal);
  const decline = p.simLab ? simDecline(p) : p.scenario && p.scenario.goal !== 'repair' && !perfusing && p.recoveredAt == null && p.infusionAt == null
    ? Math.min(stable ? 0.35 : 1, time / p.scenario.deadline) : 0;
  const wobble = Math.sin(time / 5 + (p.seed % 13));
  const [s,d,o,c,r]=medicationDelta(p);
  const support=supportDelta(p);
  const bounded=(x:number,limits:readonly [number,number])=>Math.min(limits[1],Math.max(limits[0],Math.round(x)));
  const systolic = bounded(sbp + wobble * 3 - decline * 28 + s + support.sys,DRUG_SIM.sbp);
  const diastolic = Math.min(systolic-DRUG_SIM.pulsePressureFloor,bounded(dbp + wobble * 2 - decline * 12 + d + support.dia,DRUG_SIM.dbp));
  const baseline=lowOxygenExample(p)?DRUG_SIM.oxygenStart:saturation;
  return {
    pulse,
    spo2: bounded(baseline + o + support.oxygen + wobble - decline * 7,DRUG_SIM.saturation),
    rr: bounded(resp + decline * 6 + wobble + r + support.rr,DRUG_SIM.rr),
    etco2: bounded(co2 - decline * 7 + wobble * 2 + c + support.co2,DRUG_SIM.co2),
    perfusion: Math.min(support.flowLimit, Math.max(0.1, (systolic - 40) / 75)),
    pressure: p.cpr ? 'Failed' : systolic + '/' + diastolic,
    perfusing,
  };
}
export function assessment(p: Patient) {
  if (p.cpr) return 'Compressions in progress. Pulse cannot be judged during compressions.';
  if (!p.pulse) return p.scenario && arrest(p.scenario.rhythm)
    ? p.scenario.appearance : 'Unresponsive. No normal breathing.';
  const concern=currentDrugConcern(p);
  if (concern?.neurologicConcern) return 'New trouble speaking. Obtain urgent neurologic assessment even if pressure improves.';
  const changes=supportExam(p);
  if (p.support.siteRisk || p.support.fluidWarning) return changes!;
  if (concern) return concern.steps[concern.reached].observation;
  if (changes) return changes;
  if (aspirinAllergy(p)) return 'Awake. Reports facial swelling after aspirin. Recheck history before medication.';
  if (lowOxygenExample(p)) return 'Pale, breathing rapidly. Confirm low saturation against a reliable signal and check ventilation.';
  if (physiology(p).perfusing) return 'More alert. Skin is warming. Recheck circulation.';
  if (p.recoveredAt != null) return 'Skin color improving. Reassess circulation and prepare ongoing care.';
  if (!p.simLab && p.scenario && !['repair','consult','infuse','svt'].includes(p.scenario.goal) && p.time > p.scenario.deadline * 0.6) return 'More pale and diaphoretic. Responds slowly to voice.';
  if (p.scenario?.goal === 'repair' && !p.motion) return 'Alert and comfortable. Electrodes secure.';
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
    : p.scenario?.goal === 'nonshock' && p.oxygenAt != null && p.lastEpi != null
      && p.time - Math.max(p.oxygenAt, p.lastEpi) >= MODEL.supportBeforeReview;
  return ready && enough && arrest(p.rhythm);
}
export function drugAllowed(p: Patient, drug: 'epi' | 'amiodarone' | 'atropine' | 'aspirin' | 'calcium') {
  const goal = p.scenario?.goal;
  if (p.recoveredAt != null) return false;
  // Free Monitor has no case history. Restrict these scripted responses to
  // compatible adult demonstrations. No arrest bolus or infusion substitution.
  if (!goal) {
    if (drug === 'epi') return (p.rhythm === 'vent.pea' || p.rhythm === 'vent.asystole')
      && !p.pulse && p.pulseAt != null && p.cpr;
    if (!p.pulse || p.cpr || p.pacing) return false;
    switch (drug) {
      case 'amiodarone': return monomorphic.includes(p.rhythm);
      case 'atropine': return p.rhythm === 'sinus.bradycardia' && p.perfusion < 0.6;
      case 'aspirin': return p.rhythm === 'ischemia.inferior-stemi';
      case 'calcium': return p.rhythm.startsWith('electrolyte.hyperk') && p.consulted;
    }
  }
  if (drug !== 'epi' && (!p.pulse || p.cpr)) return false;
  switch (drug) {
    case 'epi': return goal === 'nonshock' && p.connected && p.pulseAt != null && !p.pulse && p.cpr;
    case 'amiodarone': return goal === 'infuse' && p.connected && p.pulseAt != null && p.pressureAt != null && !p.pacing;
    case 'atropine': return goal === 'pace';
    case 'aspirin': return goal === 'pci';
    case 'calcium': return goal === 'calcium' && p.consulted && p.connected;
  }
}
export function completion(p: Patient) {
  if (!p.connected || !p.pulse || p.cpr || p.effect || p.motion || p.pulseAt == null || currentDrugConcern(p)) return false;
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
    case 'consult': return p.consulted && p.assessed && p.reviewed && p.pressureAt != null;
    case 'infuse': return p.consulted && p.reviewed && p.pressureAt != null && p.infusionAt != null && p.time >= p.infusionAt + MODEL.infusionCheck;
    case 'calcium': return p.recoveredAt != null && p.consulted && p.pulseAt >= p.recoveredAt;
    default: return false;
  }
}


// Seed changes the dispatch, adult age, morphology, capture threshold and
// individual response. Cases are written for adult physiology only.
export function dispatchFor(scenario: Scenario, seed: number) {
  const age = 36 + (seed % 47);
  return 'Age ' + age + ' · ' + (seed % 2 ? scenario.dispatch : scenario.alternate);
}

// These time courses and outcomes are fictional training branches, not
// drug kinetics or treatment targets (2026-12-14). In Free Monitor the
// selected responsive example can improve after the infusion finishes.
export function untreatedCourse(p: Patient): RhythmId | undefined {
  if (p.cpr || p.firstCpr != null || p.shockAt != null || p.effect || p.pacing) return;
  if (p.caseId === '01' && p.rhythm === 'vent.vfib') return 'vent.vfib-fine';
  if (p.caseId === '04' && p.rhythm === 'vent.pea') return 'vent.asystole';
}
export function atropineResponse(p: Patient) {
  return !p.scenario && p.rhythm === 'sinus.bradycardia' && !p.pacing && drugActive(p,'atropineResponse');
}
export function infusionResponse(p: Patient) {
  return !p.scenario && monomorphic.includes(p.rhythm) && drugActive(p,'amio');
}
export function targetLabel(c?: Scenario) {
  switch (c?.goal) {
    case 'sync': return 'Synchronized shock';
    case 'defib': return 'Effective defibrillation';
    case 'nonshock': return 'Epinephrine';
    case 'svt': return 'Adenosine';
    case 'pace':
    case 'block': return 'Effective pacing';
    case 'calcium': return 'Calcium';
    case 'consult': return 'Medical consultation';
    case 'infuse': return 'Infusion started';
    case 'pci': return 'PCI center notification';
    case 'repair': return 'Electrodes secured';
    default: return 'Key intervention';
  }
}

// Working impressions are categories of observations from the initial exam.
// Only the list is sent to UI controls. Priority mapping remains internal
// until the call closes. Grouping is for practice (2026-12-14), based on
// the AHA algorithms and case sources above, not a diagnostic classifier.
const priorities = {
  defib: 'No pulse · shock indicated',
  nonshock: 'No pulse · no shock indicated',
  brady: 'Pulse · slow with poor perfusion',
  sync: 'Pulse · fast, regular and unstable',
  infuse: 'Pulse · stable wide complexes',
  svt: 'Pulse · stable, regular and narrow',
  consult: 'Pulse · stable, irregular and narrow',
  pci: 'Pulse · regional ST changes',
  calcium: 'Pulse · systemic cause with ECG changes',
  repair: 'Pulse · patient and tracing disagree',
};
export const IMPRESSIONS: readonly string[] = Object.values(priorities);
export function initialPriority(scenario: Scenario) {
  const goal = scenario.goal;
  return priorities[goal === 'pace' || goal === 'block' ? 'brady' : goal];
}

// Adult EP study examples. Fictional timing values, in ms (2026-12-14).
// LITFL SVT, 2020-08-01, surface findings only.
// https://litfl.com/supraventricular-tachycardia-svt-ecg-library/
// ESC SVT (2019), Table 12. The circuit is independently established in
// these examples. VA here uses ventricular onset and the next atrial
// activation in the His recording. Surface R–P is not a substitute.
// https://academic.oup.com/view-large/570754508
// Katritsis & Josephson, Europace 2013. Intermediate examples exist.
// https://doi.org/10.1093/europace/eut100
export type Timing = { cycle:number; ah:number; ha:number; hv:number };
export const LAB_TIMINGS: Timing[] = [
  {cycle:360, ah:295, ha:65, hv:45},
  {cycle:360, ah:110, ha:250, hv:45},
  {cycle:360, ah:215, ha:145, hv:45},
  {cycle:360, ah:180, ha:180, hv:45},
];
export const EP_NAMES = ["Typical · slow–fast","Atypical · fast–slow","Atypical · slow–slow","Atypical · unclassified"] as const;
export const EP_CLUES = [
  "The returning atrial signal overlaps the ventricular complex. A tiny terminal notch may be the only surface clue.",
  "Atrial activation comes back late. The negative deflection may blend into the T wave. The H-to-A interval is longer than A-to-H.",
  "Both directions take time. A-to-H is longer than H-to-A. A retrograde P may look like it belongs to the next beat.",
  "The return is delayed, but AH and its relationship to HA do not meet either traditional subgroup definition. Keep the atypical classification.",
];
export function epEvidence(t:Timing) {
  const va = t.ha - t.hv;
  const ratio = t.ah / t.ha;
  const coherent = [t.ha, t.hv, t.ah, t.cycle].every(n => Number.isSafeInteger(n) && n > 0)
    && t.ah + t.ha === t.cycle && t.hv < t.cycle;
  const label = !coherent ? undefined : t.ha <= 70 && va <= 60 && ratio > 1 ? EP_NAMES[0]
    : t.ha <= 70 || va <= 60 ? undefined
    : ratio < 1 && t.ah < 200 ? EP_NAMES[1]
    : ratio > 1 && t.ah > 200 ? EP_NAMES[2] : EP_NAMES[3];
  return { label, va, ratio, coherent };
}
export const EP_RULE = "For established AVNRT, typical timing has HA ≤70 ms, VA at His ≤60 ms and AH longer than HA. With both return intervals above those cutoffs, the traditional fast–slow pattern has AH under 200 ms and shorter than HA. Slow–slow has AH over 200 ms and longer than HA. Some examples fit neither subgroup. These traditional subgroups have inconsistent definitions and no established treatment role.";

// Fictional reports for the inherited timed sets, 2026-12-14. The longer
// record supplies evidence that can be absent from one short Lead II window.
// ACC/AHA/HRS (2018) Table 3, https://doi.org/10.1161/CIR.0000000000000628
// ESC 2019 SVT §11, https://doi.org/10.1093/eurheartj/ehz467
// ESC 2022 VA §3.1, https://doi.org/10.1093/eurheartj/ehac262
// AHA 2025 ALS (above), polymorphic VT. AHA terminology for slow rhythm in
// the acute algorithm differs from the descriptive <60 convention in Learn.
// AIVR ranges differ between authors. The practice example uses gradual onset
// and independent ventricular activity. No mechanism is assigned by rate alone.
// https://litfl.com/accelerated-idioventricular-rhythm-aivr/
// https://litfl.com/ecg-library/diagnosis/
export const QUIZ_REPORTS: Readonly<Partial<Record<RhythmId,string>>> = {
  'sinus.normal': 'Regular, 80/min. Upright P before each narrow QRS. Normal PR.',
  'sinus.tachycardia': 'Gradual acceleration to 120/min. Sinus P waves persist 1:1.',
  'sinus.bradycardia': 'Regular, 45/min. Upright sinus P before every QRS. Normal PR.',
  'atrial.fib': 'Irregularly irregular. No discrete P waves across clean leads.',
  'atrial.flutter': 'Continuous sawtooth waves, three per QRS on a longer tracing.',
  'vent.vtach-stable': 'Uniform wide complexes at 150/min. Prior strip shows AV dissociation and fusion.',
  'vent.vfib': 'No pulse. Large chaotic waves in two leads. No discernible QRS.',
  'av-block.first-degree': 'Sinus P waves conduct 1:1 with a constant PR over 200 ms.',
  'vent.asystole': 'No pulse. Leads and gain checked. No complexes in two leads.',
  'atrial.pac': 'An early, different P precedes a narrow beat on the longer strip.',
  'vent.pvc': 'Early broad beat without a preceding P. A full pause follows.',
  'atrial.svt': 'Abrupt regular narrow tachycardia. P waves obscured. Circuit unknown.',
  'junctional.rhythm': 'Regular narrow escape at 42/min. Inverted P close to each QRS.',
  'junctional.accelerated': 'Regular narrow rhythm at 65/min. Inverted P close to each QRS.',
  'vent.aivr': 'Gradual wide takeover at 55/min after reperfusion. Earlier fusion.',
  'atrial.mat': 'Irregular. Three distinct P shapes in one lead. Mean rate over 100/min.',
  'vent.vfib-fine': 'No pulse. Small chaotic waves persist in two leads. No QRS.',
  'pacer.ventricular': 'Device output only to the ventricle. Each spike precedes a wide QRS.',
  'pacer.atrial': 'One stimulus before each P, then native AV conduction.',
  'av-block.second-mobitz-i': 'Steady P waves. PR lengthens, one P blocks, then PR shortens.',
  'av-block.second-mobitz-ii': 'Steady P waves. Two conduct, one blocks. PR fixed across the gap.',
  'av-block.third-degree': 'Faster P waves march through wide escape beats. No P conducts.',
  'av-block.2-1': 'Only alternate sinus P waves conduct. No other ratios recorded.',
  'vent.torsades': 'Twisting wide run after a pause. Markedly long QTc in preceding sinus rhythm.',
  'pacer.av': 'One stimulus before each P and a second before each wide QRS.',
  'sinus.arrest': 'P waves disappear during a gap. No early P on clean alternate leads.',
  'atrial.wandering-pacemaker': 'Irregular. Three P shapes in one lead. Mean rate below 100/min.',
  'vent.idioventricular': 'Slow wide escape at 30/min. No atrial activity or pacing spikes.',
  'av-block.dissociation': 'Independent atrial and ventricular clocks. Narrow QRS slightly faster.',
};

// Synthetic surface morphology, 2026-12-14. LITFL SVT and ESC SVT cited
// above. These illustrative peak offsets and amplitudes do not define any
// mechanism or constitute an intracardiac recording.
export const SVT_SURFACE = {
  nodal: { retrogradePOffsetSec:0.030, retrogradePAmpMv:-0.08 },
  pathway: { retrogradePOffsetSec:0.120, retrogradePAmpMv:-0.14 },
  repolarization: { amplitudeMv:0.17, fractionOfCycle:0.52, sigmaSec:0.041 },
} as const;

// Timing arithmetic can describe a simulated tracing, but the question must
// establish both the circuit and its measurements before assigning a subtype.
export type NodalReport = { confirmed: boolean; timing?: Timing };
export const INSUFFICIENT_EP = "Insufficient evidence to classify";
export function classifyNodalReport(report?: NodalReport) {
  if (report?.confirmed !== true || !report.timing) return INSUFFICIENT_EP;
  return epEvidence(report.timing).label ?? INSUFFICIENT_EP;
}


// Rate checks • 2026-12-14. https://litfl.com/ecg-rate-interpretation/
// At 25 mm/s the interval between equivalent ventricular landmarks spans
// 1500/rate minor squares or 300/rate major squares in a regular rhythm.
// Irregular schedules below specify whole-cycle means or an underlying
// rhythm. A short rolling RR estimate need not equal a full strip count.
// PEA can have an organized electrical rate despite absence of pulse.
// https://litfl.com/ventricular-flutter-ecg-library/
// Sinusoidal waveforms have a cycle frequency, not separable R complexes.
// Synthetic bounds cover all diagnostic pattern sliders, including the
// slow hypothermia and fast pre-excitation examples.
export const PATTERN_BASE_RANGE = { minBpm:30, maxBpm:180 } as const;

// Preset audit · 2026-12-14. Numeric limits are synthetic teaching controls,
// not diagnostic criteria. See sources for QUIZ_REPORTS above. The clinical
// categories overlap. AIVR is deliberately kept away from faster VT examples.
// In ectopy, pacing faults and pauses, the preset describes the underlying
// schedule, not the observed count of ventricular complexes.
export type RhythmRateControl =
  | {
      kind: 'adjustable';
      /** Lower clamp for the user-controlled rate. */
      minBpm: number;
      /** Upper clamp for the user-controlled rate. */
      maxBpm: number;
      /** Rate to seed when the rhythm is freshly selected. */
      defaultBpm: number;
    }
  | {
      kind: 'locked-fixed';
      /** Nominal rate for a non-adjustable model. */
      fixedBpm: number;
      /** One short tag the UI can display next to the rate (e.g. 'FIXED 2:1'). */
      lockLabel?: string;
    }
  | {
      kind: 'locked-zero';
      /** Why HR is shown as 0 (e.g. 'PULSELESS' or 'NO ELECTRICAL ACTIVITY'). */
      lockLabel: string;
    };

export const RHYTHM_RATE_CONTROL: Record<string, RhythmRateControl> = {
  'sinus.normal':            { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80  },
  'sinus.bradycardia':       { kind: 'adjustable', minBpm: 30,  maxBpm: 59,  defaultBpm: 45  },
  'sinus.tachycardia':       { kind: 'adjustable', minBpm: 101, maxBpm: 180, defaultBpm: 120 },
  'sinus.arrhythmia':        { kind: 'adjustable', minBpm: 50,  maxBpm: 100, defaultBpm: 75  },
  // These two very different rhythms share an R–R interval.
  'atrial.svt':              { kind: 'adjustable', minBpm: 150, maxBpm: 250, defaultBpm: 150 },
  'vent.pvc':                { kind: 'adjustable', minBpm: 60,  maxBpm: 110, defaultBpm: 80  },
  'vent.vtach-stable':       { kind: 'adjustable', minBpm: 120, maxBpm: 250, defaultBpm: 150 },
  'av-block.first-degree':   { kind: 'adjustable', minBpm: 50,  maxBpm: 100, defaultBpm: 70  },

  // ── Locked-fixed (generator runs at a fixed rate) ─────────────────
  // Irregular rates are nominal. Use the actual measured ventricular rate.
  'atrial.fib':              { kind: 'locked-fixed', fixedBpm: 90, lockLabel: 'IRREG' },
  'atrial.flutter':          { kind: 'locked-fixed', fixedBpm: FIXED_RATES.flutter, lockLabel: FIXED_RATES.flutterRatio   },
  'vent.pea':                { kind: 'locked-fixed', fixedBpm: 30,  lockLabel: 'PULSELESS' },
  'av-block.second-mobitz-i':  { kind: 'locked-fixed', fixedBpm: FIXED_RATES.wenckebach, lockLabel: 'CYCLE' },
  'av-block.second-mobitz-ii': { kind: 'locked-fixed', fixedBpm: FIXED_RATES.mobitzII, lockLabel: 'CYCLE' },
  'av-block.third-degree':   { kind: 'locked-fixed', fixedBpm: FIXED_RATES.completeBlock, lockLabel: 'AV-DISSOC' },

  // ── Locked-zero (no measurable QRS rate) ──────────────────────────
  'vent.vfib':               { kind: 'locked-zero', lockLabel: 'VF' },
  'vent.asystole':           { kind: 'locked-zero', lockLabel: 'NO ACTIVITY' },

  // ── Phase 4: intermediate pack ────────────────────────────────────
  'atrial.pac':              { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80  },
  'atrial.avnrt':            { kind: 'adjustable', minBpm: 150, maxBpm: 250, defaultBpm: 150 },
  'atrial.avrt':             { kind: 'adjustable', minBpm: 150, maxBpm: 250, defaultBpm: 160 },
  'junctional.rhythm':       { kind: 'adjustable', minBpm: 40,  maxBpm: 60,  defaultBpm: 42  },
  'junctional.accelerated':  { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 65  },
  'vent.pvc-couplet':        { kind: 'adjustable', minBpm: 60,  maxBpm: 110, defaultBpm: 80  },
  'vent.pvc-triplet':        { kind: 'adjustable', minBpm: 60,  maxBpm: 110, defaultBpm: 80  },
  'vent.bigeminy':           { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80  },
  'vent.trigeminy':          { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80  },
  'vent.idioventricular':    { kind: 'adjustable', minBpm: 20,  maxBpm: 40,  defaultBpm: 30  },
  'vent.aivr':               { kind: 'adjustable', minBpm: 50,  maxBpm: 100, defaultBpm: 55  },
  'vent.nsvt':               { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 75  },
  'vent.vfib-fine':          { kind: 'locked-zero', lockLabel: 'FINE VF' },
  'av-block.2-1':            { kind: 'locked-fixed', fixedBpm: FIXED_RATES.twoToOne, lockLabel: '2:1' },

  // ── Phase 5: expert pack ──────────────────────────────────────────
  // Polymorphic / unusual VTs
  'vent.torsades':           { kind: 'adjustable', minBpm: 150, maxBpm: 250, defaultBpm: 200 },
  'vent.polymorphic-vt':     { kind: 'adjustable', minBpm: 150, maxBpm: 250, defaultBpm: 200 },
  'vent.bidirectional-vt':   { kind: 'adjustable', minBpm: 120, maxBpm: 250, defaultBpm: 140 },
  'vent.fascicular-vt':      { kind: 'adjustable', minBpm: 120, maxBpm: 250, defaultBpm: 140 },
  'vent.rvot-vt':            { kind: 'adjustable', minBpm: 120, maxBpm: 250, defaultBpm: 140 },

  // AV blocks
  'av-block.high-grade':     { kind: 'locked-fixed', fixedBpm: 20,  lockLabel: 'HIGH-GRADE' },
  'av-block.dissociation':   { kind: 'locked-fixed', fixedBpm: 75,  lockLabel: 'AV-DISSOC' },

  // Paced rhythms
  'pacer.atrial':            { kind: 'adjustable', minBpm: 50, maxBpm: 100, defaultBpm: 70 },
  'pacer.ventricular':       { kind: 'adjustable', minBpm: 50, maxBpm: 100, defaultBpm: 70 },
  'pacer.av':                { kind: 'adjustable', minBpm: 50, maxBpm: 100, defaultBpm: 70 },

  // Pacemaker malfunctions — locked-fixed cycle patterns
  'pacer.failure-to-pace':   { kind: 'locked-fixed', fixedBpm: 56,  lockLabel: 'MALFUNCTION' },
  'pacer.failure-to-capture':{ kind: 'locked-fixed', fixedBpm: 53,  lockLabel: 'MALFUNCTION' },
  'pacer.failure-to-sense':  { kind: 'locked-fixed', fixedBpm: 70,  lockLabel: 'MALFUNCTION' },
  'pacer.oversensing':       { kind: 'locked-fixed', fixedBpm: 53,  lockLabel: 'MALFUNCTION' },
  'pacer.undersensing':      { kind: 'locked-fixed', fixedBpm: 70,  lockLabel: 'MALFUNCTION' },
  'pacer.pmt':               { kind: 'locked-fixed', fixedBpm: 130, lockLabel: 'PMT' },
  'pacer.runaway':           { kind: 'locked-fixed', fixedBpm: 200, lockLabel: 'RUNAWAY' },

  // Hyperkalemia
  'electrolyte.hyperk-peaked-t':    { kind: 'adjustable', minBpm: CALCIUM_EXAMPLE.mergedRate, maxBpm: 100, defaultBpm: 70 },
  'electrolyte.hyperk-progression': { kind: 'locked-fixed', fixedBpm: CALCIUM_EXAMPLE.wideRate, lockLabel: 'HYPERK' },
  'electrolyte.hyperk-sine-wave':   { kind: 'locked-fixed', fixedBpm: CALCIUM_EXAMPLE.mergedRate, lockLabel: 'SINE' },

  // ── Phase 8: paramedic-curriculum rhythms ─────────────────────────
  // AFib with RVR: locked at 130 bpm average ventricular response (irregularly irregular).
  'atrial.fib-rvr':                 { kind: 'locked-fixed', fixedBpm: 130, lockLabel: 'RVR' },
  // AFlutter with variable conduction (2:1/3:1/4:1 rotating).
  'atrial.flutter-atypical':        { kind: 'locked-fixed', fixedBpm: 110, lockLabel: 'VARIABLE' },
  // MAT: adjustable, defaults > 100 since "tachycardia" is part of the name.
  'atrial.mat':                     { kind: 'adjustable', minBpm: 101, maxBpm: 180, defaultBpm: 110 },
  'junctional.tachycardia':         { kind: 'adjustable', minBpm: 101, maxBpm: 180, defaultBpm: 110 },
  // PJC: ectopics on a sinus background — adjustable underlying sinus rate.
  'junctional.pjc':                 { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 75 },

  // ── Curriculum Basic/Core additions ────────────────────────────────
  'sinus.arrest':                   { kind: 'adjustable', minBpm: 50,  maxBpm: 90,  defaultBpm: 70 },
  'atrial.wandering-pacemaker':     { kind: 'adjustable', minBpm: 50,  maxBpm: 99,  defaultBpm: 75 },
  'atrial.focal-atrial-tach':       { kind: 'adjustable', minBpm: 101, maxBpm: 250, defaultBpm: 150 },
  'vent.pvc-multifocal':            { kind: 'adjustable', minBpm: 60,  maxBpm: 110, defaultBpm: 80 },
  'vent.r-on-t':                    { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80 },
  'vent.quadrigeminy':              { kind: 'adjustable', minBpm: 60,  maxBpm: 100, defaultBpm: 80 },
  'vent.ventricular-escape':        { kind: 'adjustable', minBpm: 20,  maxBpm: 40,  defaultBpm: 30 },
  // Nerd/Expert
  'vent.flutter':                   { kind: 'locked-fixed', fixedBpm: 280, lockLabel: 'V-FLUTTER' },

  // 12-lead morphology patterns exposed on the live monitor through a sinus
  // base plus the diagnostic pattern layer.
  'conduction.rbbb':                 { kind: 'adjustable', minBpm: 40, maxBpm: 160, defaultBpm: 80 },
  'conduction.lbbb':                 { kind: 'adjustable', minBpm: 40, maxBpm: 160, defaultBpm: 80 },
  'conduction.wpw':                  { kind: 'adjustable', minBpm: 50, maxBpm: 180, defaultBpm: 90 },
  'conduction.wpw-type-a':           { kind: 'adjustable', minBpm: 50, maxBpm: 180, defaultBpm: 90 },
  'conduction.wpw-type-b':           { kind: 'adjustable', minBpm: 50, maxBpm: 180, defaultBpm: 90 },
  'conduction.brugada-pattern':      { kind: 'adjustable', minBpm: 50, maxBpm: 120, defaultBpm: 75 },
  'ischemia.st-depression':          { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.inferior-stemi':         { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.anterior-stemi':         { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.lateral-stemi':          { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.anterolateral-stemi':    { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.septal-stemi':           { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.posterior-stemi':        { kind: 'adjustable', minBpm: 50, maxBpm: 160, defaultBpm: 90 },
  'ischemia.sgarbossa':              { kind: 'adjustable', minBpm: 40, maxBpm: 150, defaultBpm: 80 },
  'ischemia.modified-sgarbossa':     { kind: 'adjustable', minBpm: 40, maxBpm: 150, defaultBpm: 80 },
  'special.brugada-type-1':          { kind: 'adjustable', minBpm: 50, maxBpm: 120, defaultBpm: 75 },
  'special.brugada-type-2':          { kind: 'adjustable', minBpm: 50, maxBpm: 120, defaultBpm: 75 },
  'special.hypothermia':             { kind: 'adjustable', minBpm: 30, maxBpm: 80, defaultBpm: 45 },
};

// AV interval templates (seconds) and atrial/ventricular clocks (/min).
// These model the patterns in ACC/AHA/HRS 2018 Table 3, not measurements
// on arbitrary Gaussian silhouettes. No localization from width alone.
export const AV_CLOCKS = {
  FIRST_DEGREE_PR_SEC: 0.30,
  MOBITZ_I_ATRIAL_BPM: 60,
  MOBITZ_I_PR_PROGRESSION_SEC: [0.16, 0.22, 0.30, /* dropped */ null] as const,
  MOBITZ_II_ATRIAL_BPM: 55,
  MOBITZ_II_PR_SEC: 0.18,
  MOBITZ_II_CYCLE_LENGTH: 3,
  TWO_TO_ONE_ATRIAL_BPM: 60,
  TWO_TO_ONE_PR_SEC: 0.18,
  CHB_ATRIAL_BPM: 85,
  CHB_VENTRICULAR_BPM: 30,
  CHB_P_PHASE_OFFSET_SEC: 0.27,
  HIGH_GRADE_ATRIAL_BPM: 80,
  HIGH_GRADE_PR_SEC: 0.18,
  HIGH_GRADE_CYCLE: 4,
  DISSOC_ATRIAL_BPM: 70,
  DISSOC_VENTRICULAR_BPM: 75,
} as const;

// Fictional collision model for unranked undersensing demonstrations.
// Keep atrial activity and each stimulus, but suppress an overlapping second
// ventricular response. The separation is neither a refractory-period
// measurement nor a pacemaker programming recommendation. No fusion model.
export const SENSING_DEMO = { sinusBpm:70, deviceBpm:65, separationSec:0.32 } as const;

// Dated case banks and references for unranked practice. Kept in separate
// modules so the monitor can tree-shake the annotated teaching examples.
export * as fieldPractice from "./fieldClinical";
export * as measurementPractice from "./measurementClinical";
export * as conferencePractice from "./conferenceClinical";
export * as diagnosticPractice from "./deskClinical";
export * as axisPractice from "./axisClinical";
export { vesselCases, VESSEL_HZ, VESSEL_DURATION, VESSEL_FIRST_QRS } from "./vesselClinical";

export * as medicationPractice from "./medicationClinical";
export * as drugResponsePractice from "./drugRoundsClinical";
export { SHOCK_MODEL, SHOCK_SOURCES } from "./shockClinical";
export * as supportPractice from "./supportClinical";
