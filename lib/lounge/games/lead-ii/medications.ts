/**
 * Reproducible administration and reassessment for fictional adults.
 * An allowed order, an administered error and an intercepted dose have
 * distinct records. No event is scheduled against the real-world clock.
 */
import type { Action, Patient } from './patient';
import type { RhythmId } from './ecg/types';
import { adenosineResponse, ALS, drugAllowed, physiology } from './clinical';
import {
  aspirinAllergy, CALCIUM_EXAMPLE, calciumResponseDelay, deltaAt, DRUG_SIM, DRUG_STORIES, MEDICATION_LABEL, responseVariant,
  type DrugExposure, type DrugStep, type MedicationId, type Profile,
} from './medicationClinical';

type Plan = { profile:Profile; expected:boolean; caution?:string } | { held:string };
const intended=(profile:Profile):Plan=>({profile,expected:true});
const error=(profile:Profile,caution:string):Plan=>({profile,expected:false,caution});
const hold=(held:string):Plan=>({held});
const infusion=(id:MedicationId)=>id==='amiodarone' || id==='lidocaine';
const sinus=(id:RhythmId)=>id==='sinus.normal' || id==='sinus.bradycardia' || id==='sinus.tachycardia';

export function runningInfusion(p:Patient) {
  return p.drugs.find(d=>d.stoppedAt==null && infusion(d.id));
}

// Offer the same request to every scored case. Only a returned report
// supplies evidence. A request must never reveal a hidden diagnosis.
export function calciumOrderAvailable(p:Patient):boolean {
  return !p.consulted && p.calciumAt==null && (!!p.scenario || p.rhythm.startsWith('electrolyte.hyperk'));
}

export function calciumOrderText(p:Patient):string {
  if (!p.consulted || (p.scenario ? p.scenario.goal!=='calcium' : !p.rhythm.startsWith('electrolyte.hyperk'))) return '';
  return 'Lab confirms critically high potassium. ' + (p.calciumAt==null
    ? 'IV calcium ordered with ECG monitoring. Verify pulse and IV access. Expedite transport.'
    : 'Ordered IV calcium given. Reassess ECG and circulation. Urgent potassium treatment is still needed.');
}

function plan(p:Patient,id:MedicationId):Plan {
  const variation=responseVariant(p);
  const vulnerable=variation==='susceptible'||variation==='severe';
  const free=!p.scenario;
  if (id==='oxygen') {
    if (!p.pulse) return intended('oxygenSupport');
    return intended(p.spo2<ALS.oxygenBelow ? 'oxygenLow' : 'oxygenNormal');
  }
  if (infusion(id) && runningInfusion(p)) return hold('An infusion is already running. Reassess it before starting another.');
  if (id==='epi' && drugAllowed(p,id)) return intended('arrest');
  if (!p.pulse || p.cpr) return hold('Dose held. Reassess circulation, resuscitation priority and timing.');
  if (!p.connected || p.motion || (!free && p.pulseAt==null)) return hold('Dose held. Verify the patient, pulse and monitoring first.');
  if (p.pacing && id!=='atropine') return hold('Dose held in this paced example. Verify capture, pulse and orders.');
  switch (id) {
    case 'epi':
      return error(variation==='severe'?'epiCollapse':variation==='susceptible'?'epiEctopy':'epiPressure',
        'Arrest bolus with a pulse. Severe hypertension and life-threatening arrhythmias can follow. This is a simulated error.');
    case 'lidocaine':
      if (!free) return hold('This infusion is available in Free Monitor only.');
      if (p.rhythm==='vent.vtach-stable' && p.consulted) {
        return intended(variation==='severe'?'lidocaineSevere':vulnerable?'lidocaineLow':
          variation==='resistant'?'lidocainePersistent':'lidocaine');
      }
      return error(variation==='severe'?'lidocaineSevere':vulnerable?'lidocaineLow':'lidocainePersistent',
        'No confirmed maintenance order after loading. This error can depress circulation, conduction and breathing.');
    case 'amiodarone':
      if (drugAllowed(p,id)) return intended(vulnerable?'amioLow':variation==='resistant'?'amioPersistent':'amio');
      if (p.scenario?.goal==='infuse') return hold('Dose held. Reassess pressure, pulse and indication.');
      return error(variation==='resistant'?'amioPersistent':'amioLow',
        'No supported indication for this infusion here. Hypotension or slowed conduction may follow.');
    case 'atropine':
      if (drugAllowed(p,id)) return intended(free && variation!=='resistant'?'atropineResponse':'atropineResistant');
      if (p.rhythm.startsWith('av-block.')) return error('atropineResistant',
        'Do not rely on a response in advanced conduction disease. Do not delay indicated pacing.');
      return error('atropineExcess','No supported indication here. Acceleration can increase oxygen demand and worsen ischemia.');
    case 'adenosine': {
      if (p.drugs.some(d=>d.profile==='adenosineBronchospasm')) return hold('Dose held after respiratory distress.');
      const response=adenosineResponse(p);
      if (response.diagnosticTrial) return intended('adenosineTrial');
      if (response.allowed) return intended(variation==='severe'?'adenosineBronchospasm':'adenosine');
      if (sinus(p.rhythm)) return error(vulnerable?'adenosineBronchospasm':'adenosine',
        'No supported indication here. A transient pause, chest discomfort or bronchospasm can occur.');
      return hold('Dose held. Verify regularity, QRS width, stability and contraindications.');
    }
    case 'aspirin':
      if (aspirinAllergy(p)) return hold('Screen positive for prior facial swelling with aspirin. No oral dose given.');
      if (!free && p.scenario?.goal!=='pci') return hold('No verified indication and safe swallow. Oral dose held.');
      if (p.perfusion<0.6) return hold('Oral dose held. A safe swallow has not been established.');
      if (drugAllowed(p,id)) return intended(variation==='severe'?'aspirinReaction':'aspirin');
      return error(variation==='severe'?'aspirinReaction':'aspirinUnnecessary',
        'No indication established. Bleeding and allergic reactions remain possible even without an immediate ECG change.');
    case 'calcium':
      if (!drugAllowed(p,id)) return hold('Order and compatible clinical findings required. Dose held. Contact medical control.');
      // Ordinary Free Monitor selections are responders. Only the two
      // dedicated comparison examples explicitly vary that trajectory.
      if (!p.scenario && p.seed===DRUG_SIM.severe) return intended('calciumLeak');
      if (!p.scenario && p.seed===DRUG_SIM.resistant) return intended('calciumResistant');
      return intended(p.rhythm===CALCIUM_EXAMPLE.narrow?'calciumNarrow':'calcium');
  }
}

const warning = 'Review indication, contraindications, dose, route and monitoring. This action gives a simulated medication.';
export function medicationWarning(p:Patient,action:Action):string|undefined {
  if (!Object.hasOwn(MEDICATION_LABEL,action) || action==='oxygen' && p.oxygen) return;
  if (action==='calcium' && calciumOrderText(p)) return calciumOrderText(p);
  if (p.scenario) return action==='oxygen' ? undefined : warning;
  const decision=plan(p,action as MedicationId);
  if ('held' in decision) return decision.held;
  if (decision.caution) return decision.caution;
  if (action==='oxygen') return decision.profile==='oxygenNormal'
    ? 'Saturation is adequate. Supplemental oxygen may provide no benefit. Avoid unnecessary exposure.' : undefined;
  if (action==='lidocaine') return 'Maintenance only after a simulated loading dose and expert order. Monitor ECG, breathing and pressure continuously.';
  return warning;
}

/** Mutations below are only to a fresh copy of the patient. Array entries
 * are replaced on transition so paused snapshots and replays stay intact. */
export function recordMedication(p:Patient,id:MedicationId) {
  const decision=plan(p,id);
  if ('held' in decision) return decision;
  const {profile,expected}=decision;
  const stages:readonly DrugStep[]=DRUG_STORIES[profile];
  const exposure:DrugExposure={
    id,profile,expected,steps:stages,started:p.time,before:p.rhythm,rate:p.rate,reached:0,
  };
  if (p.nibpAt!=null) p.nibpStale=true;
  if (profile==='calcium') {
    exposure.steps=stages.map(s=>s.after===CALCIUM_EXAMPLE.responseSec
      ? {...s,after:calciumResponseDelay(p.time,p.rate)} : s);
  }
  // Oxygen is a toggle. Replacing its prior course avoids stacking a new
  // saturation gain on top of the residual effect from the last exposure.
  let existing=p.drugs;
  if (id==='oxygen') {
    const previous=p.drugs.find(d=>d.id==='oxygen');
    if (previous) {
      const initial=deltaAt(previous,p.time);
      if (initial[2]>0 && p.pulse) {
        exposure.steps=[{...stages[0],delta:initial},
          {...stages[1],delta:stages[1].delta[2] ? stages[1].delta : initial}];
      }
      existing=p.drugs.filter(d=>d.id!=='oxygen');
    }
  }
  p.drugs=[exposure,...existing.slice(0,DRUG_SIM.maxRecords-1)];
  return {exposure, warning:decision.caution};
}

export function stopMedication(p:Patient,exposure:DrugExposure) {
  if (exposure.stoppedAt!=null) return;
  if (p.nibpAt!=null) p.nibpStale=true;
  p.drugs=p.drugs.map(d=>d!==exposure?d:{...d,stoppedAt:p.time,stopDelta:deltaAt(d,p.time)});
}

export function medicationStatus(p:Patient) {
  return p.drugs.map(d=>{
    const elapsed=Math.max(0,Math.floor((d.stoppedAt??p.time)-d.started));
    const stopped=d.stoppedAt!=null;
    const running=!stopped && (infusion(d.id)||d.id==='oxygen');
    const current=d.steps[d.reached];
    const phase=d.neurologicConcern?'Urgent':d.interrupted?'Reassess':stopped?'Stopped':running?'Running':
      d.reached===0?'Given':'Recheck';
    const observation=d.neurologicConcern
      ? 'New speech difficulty after prolonged low pressure. Emergency neurologic assessment needed even if pressure improves.'
      : d.interrupted?(running?'Infusion still running after an electrical intervention. Reassess pressure, ECG and indication.':'Clinical course changed. Reassess the patient.'):
      stopped && current.risk?'Exposure stopped. Effects can persist. Continue emergency assessment.':
      stopped?'Exposure ended. Reassess the patient.':current.observation;
    return {id:d.id,label:MEDICATION_LABEL[d.id],phase,observation,
      risk:!!current.risk || !d.expected,elapsed,stopped,running};
  });
}

export function nextMedicationEvent(p:Patient) {
  let next=Infinity;
  for (const d of p.drugs) {
    if (d.interrupted && d.id!=='lidocaine') continue;
    if (d.stoppedAt!=null) {
      if (d.changedTo && !d.interrupted) next=Math.min(next,d.stoppedAt+DRUG_SIM.infusionFadeSeconds);
      continue;
    }
    const stage=d.steps[d.reached+1];
    if (stage && !d.interrupted) next=Math.min(next,d.started+stage.after);
    if (d.id==='lidocaine') next=Math.min(next,d.started+DRUG_SIM.lidocaineObservationSeconds);
  }
  return next;
}

type Delivery = {
  change:(p:Patient,id:RhythmId,rate?:number)=>void;
  say:(p:Patient,message:string)=>void;
  interruptRecording:(p:Patient)=>void;
};
function adjust(p:Patient,d:DrugExposure,s:DrugStep,delivery:Delivery):DrugExposure {
  // The exposure clock and systemic effects continue even when a competing
  // intervention or the underlying rhythm prevents an electrical change.
  // Keep the timeline, assessment and medication panel on the same evidence.
  function unchanged() {
    const observation=s.ifSuppressed;
    if (!observation) return d;
    return {...d,steps:d.steps.map(step=>step===s?{...step,observation}:step)};
  }
  if (!s.electrical || p.effect || p.charge==='pending' || p.pacing || p.cpr || !p.pulse
    || (p.recoveredAt!=null && p.recoveredAt>d.started)
    || p.rhythm!==(d.changedTo??d.before)) return unchanged();
  let next:RhythmId=p.rhythm;
  let rate=s.rate;
  // Do not spontaneously turn AF, block, a pre-excited pattern or paced
  // beats into sinus tachycardia. Only synthetic sinus contexts can use
  // the sinus sequence. Pressure and symptoms can change independently.
  switch (s.electrical) {
    case 'restore':
      if (!d.changedTo) return unchanged();
      next=d.before;
      rate=d.rate;
      break;
    case 'accelerate':
      if (sinus(d.before)) next='sinus.tachycardia';
      else if (d.before.startsWith('ischemia.')) next=d.before;
      else if (d.before==='atrial.fib') next='atrial.fib-rvr';
      else return unchanged();
      break;
    case 'slow':
      if (!sinus(d.before)) return unchanged();
      next='sinus.bradycardia';
      break;
    case 'ectopy':
      if (!sinus(d.before)) return unchanged();
      next='vent.bigeminy';
      break;
    case 'ventricularRun': next='vent.vtach-stable'; break;
    case 'collapse':
      next='vent.vfib';
      p.recoveredAt=undefined;
      p.pulseAt=undefined;
      p.pressureAt=undefined;
      p.nibp='—';
      break;
    case 'suppress':
      if (p.rhythm!=='vent.vtach-stable' || p.scenario) return unchanged();
      next='sinus.normal';
      break;
  }
  if (p.twelveAt) delivery.interruptRecording(p);
  delivery.change(p,next,rate);
  return {...d,changedTo:s.electrical==='restore' || s.electrical==='suppress'?undefined:next};
}

/** Apply every crossed stage once, even on a long advance or a replay.
 * A delivered shock supersedes pending medication rhythm changes.
 * A stopped infusion cannot later trigger conversion or a new injury. */
export function settleMedication(p:Patient,delivery:Delivery) {
  if (!p.drugs.length) return;
  p.drugs=p.drugs.map(d=>{
    if (d.interrupted || (d.id!=='oxygen' && p.lastShockAt!=null && p.lastShockAt>=d.started)) {
      // A shock changes the trajectory but is not a drug antidote.
      // Leave the infusion and systemic effects visible until stopped.
      if (d.id==='lidocaine' && d.stoppedAt==null && p.time>=d.started+DRUG_SIM.lidocaineObservationSeconds) {
        return {...d,interrupted:true,stoppedAt:p.time,stopDelta:deltaAt(d,p.time)};
      }
      return d.interrupted?d:{...d,interrupted:true};
    }
    if (d.stoppedAt!=null) {
      if (d.changedTo && p.time>=d.stoppedAt+DRUG_SIM.infusionFadeSeconds) {
        const restored=adjust(p,d,stepRestore,delivery);
        return {...restored,changedTo:undefined};
      }
      return d;
    }
    const next=d.steps[d.reached+1];
    let record=d;
    if (next && p.time>=d.started+next.after) {
      if (p.nibpAt!=null) p.nibpStale=true;
      record=adjust(p,{...d,reached:d.reached+1},next,delivery);
      if (d.id==='lidocaine' && next.risk && next.after>=DRUG_SIM.lowFlowFirstCheck) {
        const low=physiology(p).perfusion<DRUG_SIM.lowFlowPerfusion;
        record.lowFlowAt=low?d.lowFlowAt??p.time:undefined;
        if (next.after===DRUG_SIM.neuroCheck) {
          const sustained=record.lowFlowAt!=null && p.time-record.lowFlowAt>=DRUG_SIM.lowFlowInterval;
          if (sustained && p.pulse) record.neurologicConcern=true;
          else record.steps=d.steps.map(s=>s===next?{...s,observation:'Persistent toxicity risk. Recheck breathing, circulation and neurologic status.'}:s);
        }
      }
      delivery.say(p,record.steps[record.reached].observation);
    }
    if (d.id==='lidocaine' && p.time>=d.started+DRUG_SIM.lidocaineObservationSeconds) {
      delivery.say(p,'End of the simulated infusion segment. Reassess rhythm, symptoms and perfusion.');
      return {...record,stoppedAt:p.time,stopDelta:deltaAt(record,p.time)};
    }
    return record;
  });
}
const stepRestore:DrugStep={after:0,observation:'',delta:[0,0,0,0,0],electrical:'restore'};
