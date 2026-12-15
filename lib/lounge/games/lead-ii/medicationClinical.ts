/**
 * Draft: awaiting clinical review • fictional adults only • 2026-12-14
 *
 * Sources establish indications and possible responses. The scripted
 * seconds, offsets, relative amplitudes, seeds and recovery curves below
 * are original teaching examples. They are NOT incidence, dose-response,
 * pharmacokinetics, treatment targets or times to wait before intervening.
 * See docs/LEAD_II_DRUGS.md for scope, comparison and source sections.
 *
 * AHA adult ALS (2025) §§10–12,15–19:
 * https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
 * ACS guideline (2025) §§4.1,4.3.1: https://doi.org/10.1161/CIR.0000000000001309
 * KDIGO emergency hyperkalemia (2020), Fig 3: https://doi.org/10.1097/MEJ.0000000000000691
 * FDA labeling via DailyMed. Append the following setids to
 * https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=
 * 3eef2920-0129-6dc2-e063-6294a90ac22a epinephrine §§5,6,10
 * aa92c1aa-76f1-4604-b036-26015de6ee84 lidocaine infusion Warnings / Adverse Reactions
 * 1f00c333-9667-4ebc-8849-009a3779c0c9 amiodarone injection §§5.1–2
 * fecdce1e-4233-f44c-e053-6294a90a714f adenosine bolus Warnings / Adverse Reactions
 * e9fd624a-9abd-dfea-e053-2a95a90a8e9d atropine §5.2
 * cc865351-34e8-4e8e-b8bf-23336c45bc61 chewable aspirin Drug Facts
 * 3cbf6bf7-2415-4435-b3df-41855514a05d calcium gluconate §§5.3–4
 * Border-zone injury with prolonged hypoperfusion is one possibility.
 * No ECG or pressure threshold diagnoses it. https://doi.org/10.25122/jml-2023-0127
 */
import type { RhythmId } from './ecg/types';
import type { Patient } from './patient';

export const MEDICATION_LABEL = {
  epi: 'Epinephrine', atropine: 'Atropine', adenosine: 'Adenosine',
  amiodarone: 'Amiodarone', aspirin: 'Aspirin', calcium: 'Calcium',
  lidocaine: 'Lidocaine', oxygen: 'Oxygen',
} as const;

export type MedicationId = keyof typeof MEDICATION_LABEL;
type Delta = readonly [sbp:number, dbp:number, saturation:number, capnography:number, respiration:number];
export type ElectricalChange = 'accelerate' | 'ectopy' | 'ventricularRun' | 'collapse'
  | 'restore' | 'slow' | 'suppress';
export type DrugStep = {
  after:number;
  observation:string;
  /** Alternate wording for findings that depend on a change to the trace. */
  ifSuppressed?:string;
  delta:Delta;
  electrical?:ElectricalChange;
  rate?:number;
  risk?:boolean;
};
export type DrugExposure = {
  id:MedicationId;
  started:number;
  before:RhythmId;
  rate:number;
  profile:Profile;
  steps:readonly DrugStep[];
  reached:number;
  stoppedAt?:number;
  stopDelta?:Delta;
  expected:boolean;
  /** Only restore a rhythm changed by this exposure, never a later intervention. */
  changedTo?:RhythmId;
  interrupted?:boolean;
  /** Repeated low-flow observations, never a diagnostic stroke timer. */
  lowFlowAt?:number;
  neurologicConcern?:boolean;
};

// KDIGO conference report (2020), p.333 and UK Kidney Association
// adult hyperkalaemia guideline July 2026, Fig. 5, p.77. IV calcium can
// improve conduction within 1–3 min. Protection may last only 30–60 min.
// Here the simulation starts after supervised administration is complete.
// https://guidelines.ukkidney.org/wp-content/uploads/2026/06/FINAL-VERSION-UKKA-CLINICAL-PRACTICE-GUIDELINE-MANAGEMENT-OF-HYPERKALAEMIA-IN-ADULTS-UPDATED-JULY-2026.pdf
export const CALCIUM_EXAMPLE = {
  responseSec:60, reassessSec:30, followupSec:1800,
  // Avoid changing templates during the 192 ms wide complex centered
  // on the 190 ms R marker. This is a drawing constraint only.
  transitionStart:0.09, transitionEnd:0.50,
  narrow:'electrolyte.hyperk-peaked-t', widened:'electrolyte.hyperk-progression',
  merged:'electrolyte.hyperk-sine-wave', wideRate:60, mergedRate:48,
} as const;

export function calciumResponseDelay(start:number,rate:number) {
  const model=CALCIUM_EXAMPLE;
  const phase=(start+model.responseSec)%(60/rate);
  return model.responseSec + (phase>=model.transitionStart && phase<model.transitionEnd
    ? model.transitionEnd-phase : 0);
}

export const DRUG_SIM = {
  // Fixed contexts used by the unranked comparison station.
  usual:1001, resistant:1002, susceptible:1003, severe:1004,
  oxygenStart:86, oxygenRise:8, oxygenRiseSeconds:20, oxygenFadeSeconds:18,
  infusionFadeSeconds:90,
  // End of this recorded segment, not a maximum treatment duration.
  lidocaineObservationSeconds:300,
  maxRecords:24,
  // Script checkpoints only. Distress can occur sooner or at higher
  // pressures and does not prove any particular cerebral pathology.
  lowFlowPerfusion:0.58, lowFlowInterval:90, lowFlowFirstCheck:45, neuroCheck:150,
  // Numerical display bounds, not definitions of shock or respiratory failure.
  sbp:[42,256], dbp:[22,155], saturation:[65,100], co2:[8,56], rr:[5,42],
  pulsePressureFloor:12, arrestCo2WithVentilation:18, arrestCo2Baseline:12,
} as const;

// Unranked examples use deterministic alternate scripts. No frequency can
// be inferred from how often any script is selected.
export function responseVariant(p:Patient) {
  if (p.scenario || p.seed===DRUG_SIM.usual) return 'usual';
  if (p.seed===DRUG_SIM.severe || p.seed%47===19) return 'severe';
  if (p.seed===DRUG_SIM.susceptible || p.seed%23===10) return 'susceptible';
  if (p.seed===DRUG_SIM.resistant || p.seed%17===6) return 'resistant';
  return 'usual';
}

export function lowOxygenExample(p:Patient) {
  return !p.scenario && p.seed===DRUG_SIM.susceptible && p.baselineRhythm==='sinus.bradycardia';
}

export function aspirinAllergy(p:Patient) {
  return !p.scenario && p.seed===DRUG_SIM.susceptible && p.baselineRhythm==='ischemia.inferior-stemi';
}

const none:Delta=[0,0,0,0,0];
const step=(after:number,observation:string,delta:Delta=none,electrical?:ElectricalChange,rate?:number,risk=false):DrugStep=>
  ({after,observation,delta,electrical,rate,risk});
const danger=(after:number,observation:string,delta:Delta,electrical?:ElectricalChange,rate?:number)=>
  step(after,observation,delta,electrical,rate,true);
const onTrace=(event:DrugStep,ifSuppressed='Rhythm response unconfirmed. Reassess the patient, pulse and ECG now.'):DrugStep=>
  ({...event,ifSuppressed});
const epiOnset = [
  danger(0,'Arrest bolus given with circulation. Dangerous exposure. Get urgent help and monitor continuously.',none),
  danger(4,'Tremulous, pale and increasingly breathless. Recheck pressure.',[35,16,0,-2,5],'accelerate',119),
  danger(12,'Pounding heartbeat and a severe headache. Check pressure and perfusion now.',[112,58,-1,-6,12],'accelerate',164),
];
const epiRecovery = [
  danger(45,'Palpitations persist. Check the pulse and repeat the pressure.',[68,29,-2,-5,8],'accelerate',147),
  step(95,'Tremor easing. Continue monitoring for complications.',[22,9,-1,-2,4],'accelerate',112),
  step(180,'Pressure is trending toward baseline in this example. Further assessment is still needed.',none,'restore'),
];
const lidoToxic = [
  step(0,'Infusion running. Monitor ECG, pressure, breathing and responsiveness.'),
  danger(15,'Ringing in the ears and numb lips. Stop the infusion and obtain urgent help.',[-14,-8,0,-2,1]),
  danger(45,'Drowsy, dizzy and cool. Pressure is falling. Check ventilation and circulation.',[-48,-26,-3,-7,-3],'slow',48),
  danger(90,'Weak pulse and slow breathing. Severe hypotension threatens cerebral perfusion.',[-56,-36,-8,-10,-6],'slow',41),
  danger(DRUG_SIM.neuroCheck,'New speech difficulty after sustained low pressure. Emergency neurologic assessment needed. Toxicity and cerebral ischemia are possible.',[-60,-38,-10,-11,-7]),
];
const amioToxic = [
  step(0,'Infusion started. Monitor rhythm and pressure.'),
  danger(20,'Lightheaded and clammy. Repeat the cuff pressure and reassess the infusion.',[-14,-7,0,-1,3]),
  danger(60,'Weak pulse and worsening hypotension during infusion. Stop the infusion and get urgent help.',[-38,-18,-2,-6,6],'slow',47),
  danger(120,'Poorly responsive. Reassess circulation immediately.',[-43,-22,-4,-9,8]),
];
const oxygenSupport = [step(0,'Assisted ventilation with oxygen. Check chest rise and monitor exhaled CO₂.'),
  step(20,'Ventilation continues. Pulse oximetry is unreliable without spontaneous circulation.')];

export const DRUG_STORIES = {
  arrest: [step(0,'Arrest dose given. Continue resuscitation and address reversible causes.'),
    step(15,'A pulse is not guaranteed. Reassess at the planned rhythm check.')],
  epiPressure:[...epiOnset,...epiRecovery],
  epiEctopy:[...epiOnset,onTrace(danger(18,'Frequent early wide beats and chest discomfort. Check perfusion immediately.',[99,52,-2,-6,11],'ectopy',100),
    'Chest discomfort. Reassess circulation and the ECG immediately.'),...epiRecovery],
  epiCollapse:[...epiOnset,
    onTrace(danger(18,'Frequent early wide beats. Reassess immediately.',[90,44,-2,-7,12],'ectopy',100)),
    onTrace(danger(27,'Abrupt rapid wide complexes. The patient is fading. Check for a pulse.',[-35,-24,-6,-11,9],'ventricularRun',202)),
    onTrace(danger(36,'Unresponsive, no normal breathing. Check circulation and start indicated emergency care.',[-70,-40,-11,-18,8],'collapse'),
      'Dangerous exposure. Reassess responsiveness, breathing and circulation immediately.')],
  atropineResponse:[step(0,'Monitor rate and perfusion.'),
    step(15,'Pulse stronger. Recheck pressure and symptoms.')],
  atropineResistant:[step(0,'Monitor rate and perfusion.'),
    step(15,'No sustained improvement in this example. Reassess circulation without delay.')],
  atropineExcess:[danger(0,'No supported indication in this example. Monitor for acceleration and chest symptoms.',none),
    onTrace(danger(12,'Dry mouth and a racing heartbeat. Repeat ECG and pressure.',[12,5,0,-2,5],'accelerate',126),
      'Dry mouth. Repeat ECG and pressure.'),
    onTrace(danger(45,'Chest pressure with a fast pulse. Reassess for ischemia and instability.',[9,3,-1,-3,6],'accelerate',132),
      'Chest pressure. Reassess for ischemia and instability.'),
    onTrace(step(240,'Rate settling in this compressed example. Continue assessment.',none,'restore'))],
  amio:[step(0,'Monitored infusion started. Continue observing rhythm and pressure.'),
    step(12,'Continue monitoring. An early stable reading does not predict conversion.',[-3,-2,0,0,0]),
    step(60,'Repeat pulse, pressure and ECG during infusion.',[-5,-2,0,-1,0]),
    step(600,'Infusion completed. Reassess the rhythm and circulation.')],
  amioPersistent:[step(0,'Infusion running. Monitor closely.'),step(600,'No sustained rhythm response. Reassess and seek expert input.')],
  amioLow:amioToxic,
  lidocaine:[step(0,'Monitored maintenance infusion after an earlier load. Watch ECG, pressure and neurologic status.'),
    step(45,'Patient remains responsive. Continue ECG and pressure monitoring.'),
    onTrace(step(90,'Complexes narrow and the patient feels better in this example. Reassess for recurrence and toxicity.',none,'suppress'),
      'Suppression unconfirmed. Reassess the ECG, circulation and possible toxicity.')],
  lidocainePersistent:[step(0,'Infusion running. Monitor ECG, pressure and neurologic status.'),
    step(90,'No sustained rhythm change. Reassess the indication and response.')],
  lidocaineLow:lidoToxic,
  lidocaineSevere:[...lidoToxic,danger(180,'Breathing is shallow and responsiveness is markedly reduced. Emergency support needed.',[-64,-41,-16,-12,-10])],
  aspirin:[step(0,'Screen negative. Aspirin chewed. No immediate rhythm or pressure change is expected.'),
    step(60,'An unchanged tracing cannot measure platelet inhibition. Continue assessment for symptoms, bleeding or allergy.')],
  aspirinUnnecessary:[danger(0,'No indication established. An unchanged monitor cannot exclude bleeding or allergic risk.',none)],
  aspirinReaction:[step(0,'Screen initially negative. Continue observation.'),
    danger(45,'New hives, wheezing and lip swelling. Emergency assessment needed.',[-22,-12,-5,-4,8],'accelerate',112),
    danger(90,'Airway swelling and weak pulse. Seek immediate emergency support.',[-57,-32,-14,-9,13],'accelerate',136)],
  calcium:[step(0,'Ordered IV calcium given. Monitor continuously. Changes can take 1–3 minutes. Potassium still needs urgent treatment.'),
    step(10,'Inspect the IV site and repeat ECG and pulse assessment. Watch the QRS width.'),
    step(CALCIUM_EXAMPLE.reassessSec,'QRS still wide. Continue monitoring and arrange urgent potassium treatment.'),
    step(CALCIUM_EXAMPLE.responseSec,'QRS narrowed. T waves remain peaked. Recheck pulse and pressure. Calcium does not lower potassium.'),
    step(CALCIUM_EXAMPLE.followupSec,'Temporary protection may wear off. Repeat the ECG and reassess potassium urgently. The simulation does not model its removal.')],
  calciumNarrow:[step(0,'Ordered IV calcium given. The QRS was already narrow. Peaked T waves can persist.'),
    step(CALCIUM_EXAMPLE.responseSec,'No further narrowing to measure. Check the patient and labs. Calcium does not lower potassium.')],
  calciumResistant:[step(0,'Ordered calcium given. Continue ECG and IV site monitoring.'),
    step(CALCIUM_EXAMPLE.responseSec,'No clear electrical improvement. Recheck the patient and labs. Definitive potassium management is still needed.')],
  calciumLeak:[step(0,'Ordered calcium given. Monitor the IV site.'),
    danger(12,'New burning pain and swelling at the IV site. Suspect extravasation and get urgent assessment.',none)],
  adenosine:[step(0,'Rapid dose and saline flush given.'),step(1,'Brief flushing and chest pressure. Monitor continuously.'),
    step(4,'Reassess the rhythm and pulse. A response alone cannot prove the circuit.')],
  adenosineTrial:[step(0,'Diagnostic trial given. Ventricular complexes persist.'),
    step(5,'No sustained change. Reassess the patient.')],
  adenosineBronchospasm:[step(0,'Rapid dose given. Watch breathing and circulation.'),
    danger(4,'New wheeze and respiratory distress. Do not repeat. Get urgent help.',[-13,-6,-7,-4,10]),
    danger(20,'Wheezing persists. Check oxygenation, airway and ventilation.',[-16,-9,-10,-5,12])],
  oxygenSupport,
  oxygenLow:[step(0,'Oxygen applied for low saturation. Check the airway, breathing and signal quality.'),
    step(DRUG_SIM.oxygenRiseSeconds,'Saturation is improving. Assess the cause and reassess breathing.',[0,0,DRUG_SIM.oxygenRise,0,0])],
  oxygenNormal:[step(0,'Saturation already adequate. Avoid unnecessary oxygen and reassess the indication.'),
    step(20,'No expected acute benefit in this example. Saturation cannot quantify excess oxygen exposure.')],
} satisfies Record<string,readonly DrugStep[]>;

export type Profile = keyof typeof DRUG_STORIES;

export function deltaAt(exposure:DrugExposure, time:number):Delta {
  if (exposure.stoppedAt!=null && exposure.stopDelta) {
    const fade=exposure.id==='oxygen'?DRUG_SIM.oxygenFadeSeconds:DRUG_SIM.infusionFadeSeconds;
    const fraction=Math.max(0,1-(time-exposure.stoppedAt)/fade);
    return exposure.stopDelta.map(n=>n*fraction) as unknown as Delta;
  }
  const elapsed=Math.max(0,time-exposure.started);
  let last=exposure.steps[0];
  for (const step of exposure.steps.slice(1)) {
    if (elapsed<=step.after) {
      const f=(elapsed-last.after)/(step.after-last.after);
      return last.delta.map((n,i)=>n+(step.delta[i]-n)*f) as unknown as Delta;
    }
    last=step;
  }
  return last.delta;
}

export const drugActive = (p:Patient, profile:Profile) =>
  p.drugs.some(d=>d.profile===profile && d.stoppedAt==null && !d.interrupted);

export function currentDrugConcern(p:Patient) {
  return p.drugs.find(d=>d.neurologicConcern) ?? p.drugs.find(d=>!d.interrupted && d.steps[d.reached].risk
    && (d.stoppedAt==null || p.time-d.stoppedAt<DRUG_SIM.infusionFadeSeconds));
}

export function medicationDelta(p:Patient):Delta {
  let systolic=0,diastolic=0,saturation=0,co2=0,respiration=0;
  for (const d of p.drugs) {
    // A shock cannot remove a drug already delivered.
    const [s,b,o,c,r]=deltaAt(d,p.time);
    systolic+=s;
    diastolic+=b;
    saturation+=o;
    co2+=c;
    respiration+=r;
  }
  return [systolic,diastolic,saturation,co2,respiration];
}
