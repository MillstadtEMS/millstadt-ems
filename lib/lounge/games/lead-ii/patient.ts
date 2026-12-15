import type { ECGSettings, RhythmId } from './ecg/types';
import { DEFAULT_ARTIFACT } from './ecg/artifacts';
import { DEFAULT_SAMPLE_RATE_HZ } from './ecg/constants';
import { resolveHrFor } from './ecg/rhythmRateControl';
import { hasTwelveLeadPattern } from './ecg/twelveLeadRegistry';
import { shockTime, tcpHasMechanicalCapture, type MonitorInterventionScript } from './ecg/monitorInterventions';
import {
  ALS, CASES, MONITOR_RULES, MODEL, SETTINGS, type Scenario, capture, arrest,
  assessment, physiology, pulseCheck, shockResponse, adenosineResponse,
  initialRate, cycleResponse, completion, drugAllowed, dispatchFor, untreatedCourse,
  atropineResponse, infusionResponse, targetLabel, IMPRESSIONS, initialPriority,
} from './clinical';

export { SETTINGS, DRAFT, IMPRESSIONS } from './clinical';
export const CALLS = CASES.map(({ id, title, difficulty, dispatch }) => ({ id, title, difficulty, dispatch }));

export type Action = 'connect' | 'assess' | 'pulse' | 'oxygen' | 'cpr' | 'cycle' | 'leads' | 'vagal' | 'consult' | 'pci'
  | 'sync' | 'charge' | 'shock' | 'pace' | 'bp' | 'twelve' | 'motion' | 'noOutput'
  | 'epi' | 'adenosine' | 'amiodarone' | 'atropine' | 'aspirin' | 'calcium'
  | 'reviewed' | 'impression' | 'pacerRate' | 'current' | 'energy' | 'rate' | 'rhythm';
export type Control = {
  id: Action;
  label: string;
  group: 'care' | 'drugs' | 'monitor' | 'therapy' | 'free';
  disabled: boolean;
};
export type LogEntry = {
  at: number;
  label: string;
  rhythm: RhythmId;
};
type Effect = {
  script: MonitorInterventionScript;
  trigger: number;
  end: number;
  unsafe?: string;
};
export type Patient = {
  seed: number;
  time: number;
  caseId?: string;
  dispatch: string;
  connected: boolean;
  rhythm: RhythmId;
  pattern?: RhythmId;
  rate: number;
  spo2: number;
  etco2: number;
  rr: number;
  perfusion: number;
  pulse: boolean;
  script?: MonitorInterventionScript;
  motion: boolean;
  noOutput: boolean;
  cpr: boolean;
  cycleLeft: number;
  oxygen: boolean;
  sync: boolean;
  pacing: boolean;
  pacerRate: number;
  current: number;
  energy: number;
  charge: 'off' | 'charging' | 'ready' | 'pending';
  chargeAt: number;
  nibp: string;
  bpAt: number;
  twelveAt: number;
  twelve: boolean;
  message: string;
  outcome: 'playing' | 'won' | 'lost';

  // Internal simulation data. Render only observations during a call.
  scenario?: Scenario;
  events: LogEntry[];
  unsafe: string[];
  treatmentAt?: number;
  initialPulseAt?: number;
  impression?: number;
  impressionAt?: number;
  revisions: number;
  reviewed: boolean;
  pulseAt?: number;
  assessed: boolean;
  consulted: boolean;
  vagal: boolean;
  pci: boolean;
  aspirin: boolean;
  calciumAt?: number;
  infusionAt?: number;
  adenosine: number;
  atropine: number;
  lastEpi?: number;
  lastAtropine?: number;
  atropineCheck?: number;
  infusionEnd?: number;
  reassessAt?: number;
  pacerAt: number;
  capturedAt?: number;
  effect?: Effect;
  recoveredAt?: number;
  connectedAt?: number;
  oxygenAt?: number;
  motionAt: number;
  cprAt?: number;
  cycleAt?: number;
  compressed: number;
  interruption: number;
  firstCpr?: number;
  shockAt?: number;
  postShockCycle?: boolean;
  standbyAt?: number;
  pressureAt?: number;
  twelveDone?: number;
  reason: string;
};

export function ecgSettings(p: Patient): ECGSettings {
  return {
    rhythmId: p.rhythm, heartRate: p.rate, sampleRateHz: DEFAULT_SAMPLE_RATE_HZ,
    variantSeed: p.seed, artifact: DEFAULT_ARTIFACT,
  };
}

function change(p: Patient, rhythm: RhythmId, requested = NaN) {
  p.rhythm = rhythm;
  p.pattern = hasTwelveLeadPattern(rhythm) ? rhythm : undefined;
  p.rate = resolveHrFor(rhythm, requested);
}

/** Every input and environmental change uses the simulation clock. Nothing
 * reads Date.now, location, browser APIs or Math.random in this model. */
export function createPatient(seed: number, caseId?: string, freeRhythm: RhythmId = 'sinus.normal'): Patient {
  seed = seed >>> 0;
  const scenario = CASES.find(c => c.id === caseId);
  if (caseId && !scenario) throw new Error('Unknown practice call');
  const motion = scenario?.goal === 'repair';
  const p: Patient = {
    seed, time: 0, caseId, scenario,
    dispatch: scenario ? dispatchFor(scenario, seed) : '',
    connected: !scenario, rhythm: scenario?.rhythm ?? freeRhythm, rate: 0,
    spo2: 0, etco2: 0, rr: 0, perfusion: 0, pulse: false,
    motion, noOutput: false, motionAt: 0, cpr: false, cycleLeft: 0, oxygen: false,
    sync: false, pacing: false, pacerRate: MONITOR_RULES.pacingRateBpm, pacerAt: 0, current: 0,
    energy: ALS.defibJ, charge: 'off', chargeAt: 0, nibp: '—', bpAt: 0,
    twelveAt: 0, twelve: false, message: scenario ? 'On scene. Assess and connect.' : 'Monitor connected.',
    outcome: 'playing', events: [], unsafe: [], assessed: false,
    revisions: 0, reviewed: false, consulted: false, vagal: false, pci: false, aspirin: false, adenosine: 0,
    atropine: 0, compressed: 0, interruption: 0, reason: '',
  };
  change(p, p.rhythm, initialRate(p));
  project(p);
  note(p, 'On scene');
  return p;
}

// State is copy-on-write. A renderer may safely hold an earlier frame or
// replay recorded inputs without its snapshot changing underneath it.
function note(p: Patient, label: string) {
  p.events = [...p.events.slice(1 - MODEL.maxTimeline), { at: p.time, label, rhythm: p.rhythm }];
}
function say(p: Patient, label: string) {
  p.message = label;
  note(p, label);
}
function unsafe(p: Patient, issue: string) {
  p.unsafe = [...p.unsafe.slice(1 - MODEL.maxTimeline), issue];
  say(p, issue);
}
function project(p: Patient) {
  const script: MonitorInterventionScript | undefined = p.effect?.script
    ?? (p.cpr ? { kind: 'cpr-artifact', startSec: p.cprAt! }
      : p.motion ? { kind: 'movement-artifact', startSec: p.motionAt }
      : p.pacing ? {
        kind: 'tcp', startSec: p.pacerAt, pacingRateBpm: p.pacerRate,
        pacingMilliamp: p.current, ...capture(p),
      } : undefined);
  p.script = script;
  if (script?.kind === 'tcp' && tcpHasMechanicalCapture(script)) {
    if (p.capturedAt == null) {
      p.capturedAt = p.time;
      p.reassessAt = p.time + MODEL.perfusionDelay;
    }
  } else {
    p.capturedAt = undefined;
    p.reassessAt = undefined;
  }
  const vitals = physiology(p);
  p.pulse = vitals.pulse;
  p.perfusion = vitals.perfusion;
  p.spo2 = vitals.spo2;
  p.rr = vitals.rr;
  p.etco2 = vitals.etco2;
  p.cycleLeft = p.cycleAt == null ? 0 : Math.max(0, p.cycleAt - p.time);
}
export function controls(p: Patient): Control[] {
  const menu: Control[] = [];
  function add(group: Control['group'], id: Action, label: string, disabled = false) {
    menu.push({ group, id, label, disabled: disabled || p.outcome !== 'playing' });
  }
  const busy = !!p.effect || p.charge === 'pending';
  if (!p.connected) add('care', 'connect', 'Connect monitor');
  add('care', 'assess', 'Assess');
  add('care', 'pulse', 'Check pulse', p.cpr);
  add('care', 'oxygen', p.oxygen ? 'Stop O₂' : 'Apply O₂');
  add('care', 'cpr', p.cpr ? 'Stop CPR' : 'Start CPR', p.pacing || p.charge === 'pending');
  if (p.cpr && p.cycleLeft > 0) add('care', 'cycle', 'Finish CPR cycle', busy || p.charge !== 'off');
  add('care', 'leads', 'Reseat leads', !p.connected);
  add('care', 'vagal', 'Vagal maneuver', busy);
  add('care', 'consult', 'Medical control', p.consulted);
  add('care', 'pci', 'Alert PCI center', p.pci);
  add('monitor', 'bp', 'NIBP', !p.connected || !!p.bpAt);
  add('monitor', 'twelve', '12-lead', !p.connected || !!p.twelveAt || busy);
  add('therapy', 'sync', p.sync ? 'Sync on' : 'Sync off', !p.connected || p.pacing || busy);
  add('therapy', 'charge', p.charge === 'off' ? 'Charge' : 'Disarm', !p.connected || p.pacing || !!p.effect && p.charge !== 'pending');
  add('therapy', 'shock', 'Shock', p.charge !== 'ready' || p.cpr || busy);
  add('therapy', 'pace', p.pacing ? 'Stop pacing' : 'Start pacing', !p.connected || p.cpr || p.charge !== 'off' || busy);
  add('drugs', 'epi', 'Epinephrine ' + ALS.epiMg + ' mg IV/IO', busy || (p.lastEpi != null && p.time - p.lastEpi < ALS.repeatMinSec));
  add('drugs', 'adenosine', 'Adenosine ' + (ALS.adenosineMg[p.adenosine] ?? ALS.adenosineMg[1]) + ' mg rapid IV + flush', busy || p.charge !== 'off' || p.pacing || p.adenosine >= ALS.adenosineMg.length);
  add('drugs', 'atropine', 'Atropine ' + ALS.atropineMg + ' mg IV', busy || p.atropine >= ALS.atropineMaxMg || (p.lastAtropine != null && p.time - p.lastAtropine < ALS.repeatMinSec));
  add('drugs', 'amiodarone', 'Amiodarone ' + ALS.infusionMg + ' mg IV over ' + ALS.infusionMin + ' min', busy || p.infusionAt != null);
  add('drugs', 'aspirin', 'Aspirin ' + ALS.aspirinMg + ' mg PO · screen & chew', busy || p.aspirin);
  add('drugs', 'calcium', 'Calcium IV · per order', busy || p.calciumAt != null);
  if (!p.scenario) {
    add('free', 'motion', p.motion ? 'Stop movement' : 'Add movement', busy || p.cpr || p.pacing);
    add('free', 'noOutput', p.noOutput ? 'Allow mechanical capture' : 'Electrical capture only');
  }
  return menu;
}

function disarm(p: Patient) {
  if (p.charge === 'pending') p.effect = undefined;
  p.charge = 'off';
  p.chargeAt = 0;
  p.standbyAt = undefined;
}
function shock(p: Patient) {
  const response = shockResponse(p);
  const script: MonitorInterventionScript = {
    kind: p.sync ? response.success ? 'sync-cardioversion-conversion' : 'sync-cardioversion-no-conversion'
      : response.success ? 'defib-conversion' : 'defib-no-conversion',
    startSec: p.time, preRhythmId: p.rhythm, preHeartRate: p.rate,
    postRhythmId: response.rhythm,
    postHeartRate: response.rhythm === p.rhythm ? p.rate : resolveHrFor(response.rhythm, NaN),
  };
  const trigger = shockTime(ecgSettings(p), script);
  if (trigger == null) {
    p.charge = 'pending';
    p.chargeAt = p.time + MONITOR_RULES.syncTimeoutSec;
    say(p, 'Waiting for a reliable R wave.');
    return;
  }
  p.effect = { script, trigger, end: trigger + MONITOR_RULES.shockBlankSec, unsafe: response.unsafe };
  p.charge = 'pending';
  p.chargeAt = trigger;
  say(p, p.sync ? 'Waiting for R wave.' : 'Clear.');
}
function adenosine(p: Patient) {
  const response = adenosineResponse(p);
  if (!response.allowed) return unsafe(p, 'Team held the dose. Recheck the indication before giving this drug.');
  if (response.diagnosticTrial) {
    // AV nodal block does not suppress the ventricular complexes.
    p.adenosine++;
    say(p, 'Diagnostic trial given. Ventricular complexes persist.');
    return;
  }
  const rhythm = response.converts ? MODEL.shockResponse : p.rhythm;
  const script: MonitorInterventionScript = {
    kind: response.kind, startSec: p.time, preRhythmId: p.rhythm, preHeartRate: p.rate,
    postRhythmId: rhythm, postHeartRate: response.converts ? resolveHrFor(rhythm, NaN) : p.rate,
  };
  p.effect = { script, trigger: p.time + MONITOR_RULES.pauseStartSec, end: p.time + MONITOR_RULES.pauseEndSec };
  p.adenosine++;
  if (p.scenario?.goal === 'svt') p.treatmentAt ??= p.time;
  say(p, response.freeReveal ? 'Demonstration only. This is not a recommended treatment for this tracing.'
    : 'Rapid IV dose and saline flush given.');
}

function startCycle(p: Patient) {
  p.cycleAt = p.time + ALS.cprSec;
  p.compressed = 0;
}
function cpr(p: Patient) {
  p.cpr = !p.cpr;
  if (p.cpr) {
    p.cprAt = p.time;
    p.firstCpr ??= p.time;
    if (p.pulse) unsafe(p, 'Compressions started on a patient with a pulse.');
    else say(p, 'CPR started. Partner assists ventilation.');
    if (!p.cycleAt) startCycle(p);
  } else {
    p.cprAt = undefined;
    say(p, 'Compressions paused.');
  }
}

function setValue(p: Patient, id: Action, n: number) {
  if (!Number.isFinite(n)) return;
  if (id === 'energy' && p.charge === 'off' && SETTINGS.energies.some(v => v === n)) p.energy = n;
  if (id === 'current' || id === 'pacerRate') {
    const { min, max, step } = SETTINGS[id];
    const setting = Math.max(min, Math.min(max, Math.round(n / step) * step));
    if (p[id] === setting) return;
    p[id] = setting;
    if (p.pacing) {
      if (id === 'pacerRate') {
        // Prior pulse and pressure belong to the old pacing rate.
        p.pacerAt = p.time;
        p.capturedAt = undefined;
        p.reassessAt = undefined;
      }
      note(p, 'Pacing ' + p.pacerRate + '/min at ' + p.current + ' mA');
    }
  }
  if (id === 'rate' && !p.scenario && !p.effect) p.rate = resolveHrFor(p.rhythm, n);
}

function treat(p: Patient, id: 'epi' | 'amiodarone' | 'atropine' | 'aspirin' | 'calcium') {
  if (!drugAllowed(p, id)) {
    unsafe(p, id === 'calcium' && !p.consulted ? 'Order required. Contact medical control.'
      : 'Partner held the medication. Reassess indication and timing.');
    return;
  }
  switch (id) {
    case 'epi':
      p.lastEpi = p.time;
      p.treatmentAt ??= p.time;
      say(p, 'Epinephrine given. Continue resuscitation and address reversible causes.');
      break;
    case 'aspirin':
      p.aspirin = true;
      say(p, 'Screen negative. Patient chewed aspirin.');
      break;
    case 'atropine':
      p.atropine += ALS.atropineMg;
      p.lastAtropine = p.time;
      p.atropineCheck = p.time + MODEL.atropineDelay;
      say(p, 'Atropine given. Monitor response.');
      break;
    case 'calcium':
      p.calciumAt = p.time;
      p.treatmentAt ??= p.time;
      say(p, 'Ordered dose given. Continue monitoring and arrange definitive care.');
      break;
    case 'amiodarone':
      p.infusionAt = p.time;
      p.infusionEnd = p.time + ALS.infusionMin * 60;
      p.treatmentAt ??= p.time;
      say(p, 'Infusion started. Monitor pressure and consult medical control.');
      break;
  }
}

function cancelAcquisition(p: Patient) {
  p.twelveAt = 0;
  p.twelve = false;
  say(p, 'Recording interrupted. Repeat when signal is stable.');
}

export function act(previous: Patient, action: Action, value?: number | RhythmId): Patient {
  if (previous.outcome !== 'playing') return previous;
  const p = { ...previous };
  const control = controls(p).find(c => c.id === action);
  if (control?.disabled) return previous;
  if (!control && !['impression', 'reviewed', 'pacerRate', 'current', 'energy', 'rate', 'rhythm'].includes(action)) return previous;
  if (control) note(p, control.label);
  if (p.twelveAt && (control?.group === 'drugs' ||
    ['cpr','motion','pace','current','pacerRate','rate','shock','leads','vagal'].includes(action))) cancelAcquisition(p);
  switch (action) {
    case 'impression':
      if (!p.scenario || !p.connected || typeof value !== 'number' || !Number.isInteger(value)
        || IMPRESSIONS[value] == null || value === p.impression) return previous;
      if (p.impression != null) p.revisions++;
      p.impression = value;
      p.impressionAt = p.time;
      note(p, 'Initial impression · ' + IMPRESSIONS[value]);
      p.message = 'Initial impression recorded. Review it in the debrief.';
      break;
    case 'reviewed':
      if (!p.twelve || p.reviewed) return previous;
      p.reviewed = true;
      note(p, '12-lead reviewed');
      break;
    case 'connect':
      p.connected = true;
      p.connectedAt = p.time;
      say(p, 'Monitor and pads attached.');
      break;
    case 'assess':
      p.assessed = true;
      say(p, assessment(p));
      break;
    case 'pulse':
      p.pulseAt = p.time;
      p.initialPulseAt ??= p.time;
      say(p, pulseCheck(p));
      break;
    case 'cpr': cpr(p); break;
    case 'cycle': return advance(p, p.cycleLeft);
    case 'oxygen':
      p.oxygen = !p.oxygen;
      p.oxygenAt = p.oxygen ? p.time : undefined;
      say(p, !p.oxygen ? 'Oxygen off.' : p.pulse ? 'Supplemental oxygen applied.' : 'Partner supports ventilation with oxygen.');
      break;
    case 'leads':
      if (p.motion) p.treatmentAt ??= p.time;
      p.motion = false;
      say(p, 'Electrodes reseated. Compare signal with the patient.');
      break;
    case 'consult':
      p.consulted = true;
      if (p.scenario?.goal === 'consult') p.treatmentAt ??= p.time;
      say(p, p.scenario?.goal === 'calcium' ? 'Lab confirmed critical potassium. Order available. Expedite transport.'
        : 'Medical control contacted. Arrange monitored transport and reassessment.');
      break;
    case 'pci':
      if (p.twelveDone == null || !p.reviewed) say(p, 'Receiving team requests a tracing.');
      else if (p.scenario && p.scenario.goal !== 'pci') unsafe(p, 'Alert questioned. Reassess the tracing and symptoms.');
      else {
        p.pci = true;
        p.treatmentAt ??= p.time;
        say(p, 'Receiving center alerted. Continue care during transport.');
      }
      break;
    case 'vagal':
      if (p.scenario && p.scenario.goal !== 'svt') unsafe(p, 'Partner questions this maneuver. Reassess the patient.');
      else {
        p.vagal = true;
        say(p, 'Maneuver completed. Symptoms persist.');
      }
      break;
    case 'sync':
      p.sync = !p.sync;
      say(p, p.sync ? 'Verify markers on every R wave.' : 'Sync off.');
      break;
    case 'charge':
      if (p.charge === 'off') {
        p.charge = 'charging';
        p.chargeAt = p.time + SETTINGS.chargeSec;
        say(p, 'Charging to ' + p.energy + ' J.');
      } else {
        disarm(p);
        say(p, 'Charge canceled.');
      }
      break;
    case 'shock': shock(p); break;
    case 'pace':
      p.pacing = !p.pacing;
      p.pacerAt = p.time;
      p.sync = false;
      if (!p.pacing) p.current = 0;
      if (p.pacing && arrest(p.rhythm)) unsafe(p, 'Pacing cannot replace arrest care.');
      else say(p, p.pacing ? 'Pacer enabled. Check electrical and mechanical response.' : 'Pacer stopped.');
      break;
    case 'bp': p.bpAt = p.time + SETTINGS.bpSec; say(p, 'Cuff inflating.'); break;
    case 'twelve':
      p.twelve = false;
      p.reviewed = false;
      if (p.motion || p.cpr) cancelAcquisition(p);
      else {
        p.twelveAt = p.time + SETTINGS.twelveSec;
        say(p, 'Recording. Keep patient still.');
      }
      break;
    case 'motion': p.motion = !p.motion; p.motionAt = p.time; break;
    case 'noOutput': p.noOutput = !p.noOutput; break;
    case 'adenosine': adenosine(p); break;
    case 'epi': case 'aspirin': case 'amiodarone': case 'calcium': case 'atropine': treat(p, action); break;
    case 'rhythm': {
      if (p.scenario || typeof value !== 'string') return previous;
      return { ...createPatient(p.seed, undefined, value), time: p.time };
    }
    default: if (typeof value === 'number') setValue(p, action, value);
  }
  settle(p);
  return p;
}

function recover(p: Patient, rhythm: RhythmId) {
  p.recoveredAt = p.time;
  change(p, rhythm);
  p.cycleAt = undefined;
  if (p.twelveAt) cancelAcquisition(p);
  say(p, 'Trace changed. Reassess circulation.');
}
function settle(p: Patient) {
  if (p.charge !== 'off' && p.chargeAt <= p.time) {
    if (p.charge === 'charging') {
      p.charge = 'ready';
      p.chargeAt = 0;
      p.standbyAt = p.time + SETTINGS.autoDumpSec;
      say(p, 'Charged. Verify rhythm and clear everyone before discharge.');
    } else if (p.charge === 'pending' && !p.effect) {
      disarm(p);
      say(p, 'No reliable markers. No shock delivered. Reassess sync.');
    } else if (p.charge === 'pending' && p.effect) {
      const effect = p.effect;
      p.charge = 'off';
      disarm(p);
      say(p, (p.sync ? 'Synchronized ' : '') + p.energy + ' J delivered.');
      p.sync = false;
      if (effect.unsafe) unsafe(p, effect.unsafe);
      else {
        p.treatmentAt ??= p.time;
        p.shockAt = p.time;
      }
      // The operator cannot infer conversion from shock delivery. Continue
      // CPR after a shock during arrest, even when the energy was too low.
      if (p.scenario && arrest(p.rhythm)) {
        p.postShockCycle = true;
        startCycle(p);
        say(p, 'Shock delivered. Resume CPR now.');
      }
    } else if (p.standbyAt != null && p.time >= p.standbyAt) {
      disarm(p);
      say(p, 'Charge timed out. Disarmed.');
    }
  }
  if (p.effect && p.time >= p.effect.end) {
    const { script } = p.effect;
    p.effect = undefined;
    if (script.postRhythmId && p.rhythm !== script.postRhythmId) {
      if (script.postRhythmId === MODEL.shockResponse) recover(p, script.postRhythmId);
      else {
        change(p, script.postRhythmId);
        note(p, 'Post-shock tracing');
        if (p.scenario && p.rhythm === MODEL.inducedArrest) {
          p.outcome = 'lost';
          p.reason = 'Patient lost circulation after an unsynchronized shock.';
        }
      }
    }
  }
  if (p.scenario && p.time >= MODEL.untreatedChange) {
    const deteriorated = untreatedCourse(p);
    if (deteriorated) {
      change(p, deteriorated);
      if (p.twelveAt) cancelAcquisition(p);
      say(p, 'Trace changed. Reassess the patient.');
    }
  }
  if (p.atropineCheck != null && p.time >= p.atropineCheck) {
    p.atropineCheck = undefined;
    if (atropineResponse(p)) recover(p, MODEL.shockResponse);
    else if (!p.pacing && p.recoveredAt == null) say(p, 'No sustained response. Reassess perfusion.');
  }
  if (p.infusionEnd != null && p.time >= p.infusionEnd) {
    p.infusionEnd = undefined;
    if (infusionResponse(p)) recover(p, MODEL.shockResponse);
  }
  if (p.reassessAt != null && p.time >= p.reassessAt) {
    p.reassessAt = undefined;
    say(p, 'Recheck pulse and cuff pressure during pacing.');
  }
  if (p.cycleAt != null && p.time >= p.cycleAt) {
    p.postShockCycle = false;
    if (cycleResponse(p)) recover(p, MODEL.shockResponse);
    else {
      p.cycleAt = undefined;
      say(p, 'Cycle complete. Check rhythm. Minimize interruptions.');
    }
  }
  if (p.calciumAt != null && p.time >= p.calciumAt + MODEL.calciumDelay && p.recoveredAt == null &&
      p.rhythm.startsWith('electrolyte.hyperk')) recover(p, MODEL.calciumResponse);
  project(p);
  if (p.bpAt && p.time >= p.bpAt) {
    p.bpAt = 0;
    p.nibp = physiology(p).pressure;
    if (p.nibp !== 'Failed') p.pressureAt = p.time;
    say(p, 'NIBP ' + p.nibp);
  }
  if (p.twelveAt && p.time >= p.twelveAt) {
    p.twelveAt = 0;
    p.twelve = true;
    p.twelveDone = p.time;
    say(p, '12-lead ready.');
  }
  if (p.scenario && p.outcome === 'playing') {
    if (physiology(p).perfusing && ['pace','block'].includes(p.scenario.goal)) p.treatmentAt ??= p.time;
    if (completion(p)) {
      p.outcome = 'won';
      p.reason = 'Care objective reached.';
    } else if (p.time >= p.scenario.deadline) {
      p.outcome = 'lost';
      p.reason = 'Exercise ended before the care objective was met.';
    }
    if (p.outcome !== 'playing') note(p, p.reason);
  }
}

// Integrate to each event boundary, not one tick per video frame. A skipped
// cycle or a replay cannot consume the end of an effect or miss a cuff reading.
export function advance(previous: Patient, dt: number): Patient {
  if (!Number.isFinite(dt) || dt <= 0 || previous.outcome !== 'playing') return previous;
  const p = { ...previous };
  const end = p.time + dt;
  while (p.time < end && p.outcome === 'playing') {
    let next = end;
    for (const at of [p.chargeAt, p.standbyAt, p.bpAt, p.twelveAt, p.effect?.trigger, p.effect?.end,
      p.atropineCheck, p.infusionEnd, p.reassessAt, MODEL.untreatedChange,
      p.cycleAt, p.scenario?.deadline, p.calciumAt != null ? p.calciumAt + MODEL.calciumDelay : undefined,
      p.infusionAt != null ? p.infusionAt + MODEL.infusionCheck : undefined,
    ]) {
      if (at != null && at > p.time && at < next) next = at;
    }
    const elapsed = next - p.time;
    if (p.cpr) p.compressed += elapsed;
    else if ((p.firstCpr != null || p.shockAt != null) && arrest(p.rhythm)) p.interruption += elapsed;
    p.time = next;
    settle(p);
  }
  return p;
}

/** The optional walkthrough names controls and observations only. */
export function guide(p: Patient) {
  if (!p.assessed) return 'Open Patient and tap Assess. Look for normal breathing.';
  if (p.pulseAt == null && !p.cpr) return 'Check pulse. Take no more than ' + ALS.pulseCheckLimitSec + ' seconds.';
  if (p.recoveredAt != null) return p.cpr ? 'Stop CPR for the rhythm check.' : 'Trace organized? Check pulse now.';
  if (p.firstCpr == null) return 'Start CPR. Your partner assists ventilation.';
  if (!p.connected) return 'Connect monitor and pads. Keep compressions going.';
  if (p.cpr && !p.cycleAt) return 'Pause briefly for a rhythm check. Resume CPR if indicated.';
  if (p.postShockCycle) {
    if (!p.cpr) return 'Resume CPR immediately.';
    if (!p.oxygen) return 'Apply O₂ for assisted ventilation.';
    if (p.effect) return 'Continue compressions.';
    return 'Continue CPR or tap Finish CPR cycle to advance the clock.';
  }
  if (p.charge === 'pending') return 'Stand clear. If no reliable markers, disarm and reassess.';
  if (p.sync) return 'No consistent R waves. Turn sync off.';
  if (p.energy !== ALS.defibJ) return p.charge !== 'off'
    ? 'Disarm and check the energy setting.' : 'Select ' + ALS.defibJ + ' J on this simulated unit.';
  if (p.charge === 'ready') return p.cpr ? 'Pause CPR briefly to confirm the tracing. Clear everyone.' : 'Confirm shockable rhythm and clear everyone before shock.';
  if (!p.cpr) return 'Resume CPR during charging.';
  if (p.charge === 'charging') return 'Continue CPR during charging.';
  return 'Open Defib and charge to ' + ALS.defibJ + ' J. Continue CPR.';
}

/** Points represent practice performance, never survival odds or competency. */
export function debrief(p: Patient) {
  const good: string[] = [];
  const late: string[] = [];
  if (p.outcome === 'playing' || !p.scenario) {
    return { title: 'Exercise in progress', score: 0, good, late, why: '', events: [] as LogEntry[] };
  }
  const passed = p.outcome === 'won';
  let score = passed ? 40 : 0;
  function timed(time: number | undefined, target: number, label: string, points: number) {
    if (time == null) {
      late.push(label + ' not completed.');
      return;
    }
    const seconds = Math.round(time);
    const onTime = seconds <= target;
    (onTime ? good : late).push(label + ' at ' + seconds + ' s' + (onTime ? '.' : '. Try to respond sooner.'));
    score += Math.round(points * Math.min(1, target / Math.max(1, seconds)));
  }
  timed(p.initialPulseAt, MODEL.goodPulse, 'First pulse assessment', 10);
  const expected = initialPriority(p.scenario);
  if (p.impression != null && IMPRESSIONS[p.impression] === expected) {
    timed(p.impressionAt, MODEL.goodRecognition, 'Recognized ' + expected.toLowerCase(), 10);
    if (p.revisions) {
      // Keep care and recognition independent. Revisions restart the clock
      // and affect only the recognition component.
      const credit = Math.round(10 * Math.min(1, MODEL.goodRecognition / Math.max(1, Math.round(p.impressionAt!))));
      score -= Math.min(credit, p.revisions * 2);
      late.push('Recognition timed from your final revision. Check the patient before choosing.');
    }
  } else {
    late.push((p.impression == null ? 'No initial impression recorded. ' : 'Reconsider the initial impression. ')
      + 'Initial findings fit “' + expected + '”.');
  }
  timed(p.treatmentAt, MODEL.goodTreatment, targetLabel(p.scenario), 20);
  if (p.firstCpr != null && ['defib','nonshock'].includes(p.scenario?.goal ?? '')) {
    if (p.firstCpr > MODEL.goodPulse) {
      score -= Math.min(10, Math.ceil(p.firstCpr - MODEL.goodPulse));
      late.push('First compressions at ' + Math.round(p.firstCpr) + ' s. Begin promptly when you find no pulse.');
    }
    const text = 'Compressions interrupted for ' + Math.ceil(p.interruption) + ' s total. Minimize hands-off time.';
    (p.interruption ? late : good).push(text);
    score -= Math.ceil(p.interruption);
  }
  if (p.scenario?.goal === 'pace' && !p.atropine) {
    score -= 5;
    late.push('Consider atropine when appropriate. Prepare pacing without delay.');
  }
  if (p.scenario?.goal === 'svt' && !p.vagal) {
    score -= 5;
    late.push('Consider a vagal maneuver first in a stable patient.');
  }
  if (p.scenario?.goal === 'pci' && p.twelveDone != null && p.twelveDone > ALS.twelveTargetSec) {
    score -= 5;
    late.push('The initial 12-lead was delayed. Early recognition speeds reperfusion.');
  }
  if (p.scenario?.goal === 'defib' && !p.oxygen) {
    score -= 5;
    late.push('Use oxygen with assisted ventilation during resuscitation.');
  }
  if (passed) {
    good.push(p.reason);
    if (p.assessed) score += 10;
    else late.push('Assess the patient, including mental status and breathing.');
    if (!p.unsafe.length) score += 10;
  } else late.push(p.reason || 'Care objective incomplete.');
  late.push(...p.unsafe);
  score -= p.unsafe.length * 15;
  return {
    title: p.scenario?.diagnosis ?? 'Free monitor',
    score: p.scenario ? Math.max(0, Math.min(100, score)) : 0,
    good, late, why: p.scenario?.why ?? '', events: p.events,
  };
}
