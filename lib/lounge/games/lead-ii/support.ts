import type { Action, Control, Patient } from './patient';
import { SUPPORT_MODEL as M, pumpEffect, supportProfile, type SupportState } from './supportClinical';

export type SupportAction='iv'|'io'|'checkLine'|'fluid'|'stopFluid'|'norepi'|'increaseNorepi'|'weanNorepi'|'stopNorepi';
type Delivery={say:(p:Patient,message:string)=>void};

export function needsAccess(action:Action) {
  return ['epi','atropine','adenosine','amiodarone','calcium','lidocaine','fluid','norepi','increaseNorepi'].includes(action);
}

export function readyAccess(p:Patient,action?:Action) {
  const s=p.support;
  return s.patent && !s.siteRisk && (s.access==='iv' || (s.access==='io' && (action==null || action==='epi')));
}

export function accessFailure(p:Patient,action:Action):string|undefined {
  if (!needsAccess(action) || readyAccess(p,action)) return;
  if (p.support.access==='io' && action!=='epi') return 'This simulated order requires a verified peripheral IV.';
  return p.support.access==='none'?'No verified vascular access. Establish access and check patency.':
    'Check line patency and the site before administration. Replace a compromised line.';
}

function lowPressure(p:Patient) {
  if (p.nibpAt==null || p.nibpStale || p.time-p.nibpAt>M.pressureReviewSec) return false;
  const [sys,dia]=p.nibp.split('/').map(Number);
  return sys<M.orderSystolic || (sys+2*dia)/3<M.orderMean;
}

export function orderAvailable(p:Patient) {
  return p.connected && p.assessed && p.pulse && !p.cpr && p.pulseAt!=null && !p.support.order && lowPressure(p);
}

export function requestSupportOrder(p:Patient):string|undefined {
  if (!orderAvailable(p)) return;
  p.support={...p.support,order:true};
  return 'Medical control authorizes a monitored norepinephrine trial for persistent hypotension. Assess volume and treat the cause. Recheck the IV site and pressure.';
}

export function supportControls(p:Patient):Control[] {
  const s=p.support,blocked=p.outcome!=='playing';
  const controls:Control[]=[];
  const add=(id:SupportAction,label:string,disabled=false)=>controls.push({id,label,group:'support',disabled:disabled||blocked});
  add('iv',s.access==='iv'?'Replace IV':'Peripheral IV',s.patent && s.access==='iv');
  add('io','Emergency IO',p.pulse || s.patent || s.ivAttempts<1 || (s.access!=='none' && !s.siteRisk));
  add('checkLine','Check patency',s.access==='none');
  if (s.fluidAt!=null) add('stopFluid','Stop fluid');
  else add('fluid','Crystalloid · '+M.trialMl+' mL',s.fluidMl>=M.trialMl || s.fluidWarning || !p.pulse || p.cpr);
  if (s.norepiLevel===0) add('norepi','Start norepinephrine',!p.pulse || p.cpr);
  else {
    add('increaseNorepi','Titrate up',s.norepiLevel>=M.maxLevel);
    add('weanNorepi','Wean one step');
    add('stopNorepi','Stop norepinephrine');
  }
  return controls;
}

export function supportWarning(p:Patient,action:Action):string|undefined {
  const line=accessFailure(p,action);
  if (line) return line;
  switch (action) {
    case 'fluid': return 'Limited isotonic crystalloid trial. Playback is compressed to 60 seconds. Check volume tolerance and lungs. Stop for worsening breathing.';
    case 'norepi':
    case 'increaseNorepi': return !p.support.order
      ? 'A medical-control order is required. Record a pulse, examination and low cuff pressure, then consult.'
      : 'Check volume status, blood pressure and IV site. Use a dedicated monitored line. Excess vasoconstriction can compromise tissue flow.';
    case 'stopNorepi': return 'Abrupt withdrawal can drop pressure. Wean under monitoring when feasible. Stop promptly for a compromised line.';
  }
}

// The cuff and IV site are independent observations. Measuring one must
// never extend the other one's lifetime in the training record.
export function supportReview(p:Patient) {
  const s=p.support;
  const responseAt=s.norepiAt==null ? 0 : s.norepiAt+M.pumpResponseSec;
  const since=Math.max(s.changedAt??0, responseAt);
  const current=(at?:number)=>at!=null && at>=since && p.time-at<M.pressureReviewSec;
  return {
    responseAt,
    siteCurrent:readyAccess(p) && current(s.checkedAt),
    pressureCurrent:!p.nibpStale && current(p.nibpAt),
  };
}

export function supportStatus(p:Patient):string[] {
  const s=p.support;
  const lines=[s.access==='none'?'No vascular access':(s.access==='iv'?'Peripheral IV':'Emergency IO')+
    (s.siteRisk?' · site compromised':s.patent?' · patent':' · patency unverified')];
  if (s.checkedAt!=null) lines.push('Site checked '+Math.floor(p.time-s.checkedAt)+' s ago');
  if (s.fluidAt!=null || s.fluidMl>0) lines.push('Crystalloid '+Math.floor(s.fluidMl)+' / '+M.trialMl+' mL · '+
    (s.fluidAt!=null?'running · compressed time':'stopped'));
  if (s.fluidWarning) lines.push('Worsening breathing. Reassess volume tolerance.');
  if (s.order || s.norepiAt!=null) lines.push('Norepinephrine · '+(s.norepiLevel?'pump step '+s.norepiLevel+' / '+M.maxLevel:s.order?'ordered':'off'));
  if (s.norepiLevel) {
    const {responseAt,siteCurrent,pressureCurrent}=supportReview(p);
    if (p.time<responseAt) lines.push('Pump response pending. Repeat pressure and recheck the site after the change.');
    else if (!pressureCurrent && !siteCurrent) lines.push('Repeat pressure and check the IV site now.');
    else if (!pressureCurrent) lines.push('Repeat pressure now.');
    else if (!siteCurrent) lines.push('Check the IV site now.');
  }
  if (s.siteRisk) lines.push('Site concern. Stop using this line and obtain urgent review.');
  return lines;
}

function changePump(p:Patient,level:number,abrupt=false) {
  const current=pumpEffect(p);
  p.support={...p.support,norepiFrom:current,norepiAt:p.time,changedAt:p.time,norepiLevel:level,
    abruptAt:abrupt?p.time:undefined,order:level>0,pressorCheck:p.time+M.pumpResponseSec,
    repeatDue:level?p.time+M.pressureReviewSec:undefined};
  if (p.nibpAt!=null) p.nibpStale=true;
}

function stopFluid(p:Patient) {
  p.support={...p.support,fluidAt:undefined,fluidEndedAt:p.time,changedAt:p.time,
    stoppedForWarning:!!p.support.fluidWarning && p.support.fluidAt!=null};
  if (p.nibpAt!=null) p.nibpStale=true;
}

export function performSupport(p:Patient,action:SupportAction,delivery:Delivery) {
  const s=p.support;
  const {say}=delivery;
  const held=accessFailure(p,action);
  if (held) return say(p,held);
  switch (action) {
    case 'iv':
    case 'io': {
      const failed=action==='iv' && !p.pulse && p.seed===M.missedFirstIVSeed && !s.ivAttempts;
      p.support={...s,required:true,accessAt:p.time,access:failed?'none':action,patent:false,siteRisk:false,checkedAt:undefined,
        changedAt:p.time,ivAttempts:s.ivAttempts+Number(action==='iv')};
      return say(p,failed?'IV attempt unsuccessful. Emergency IO now available. Do not interrupt CPR.':
        (action==='iv'?'Peripheral IV':'Emergency IO')+' established. Verify patency and site before use.');
    }
    case 'checkLine':
      if (s.siteRisk) return say(p,'Blanching and swelling. Do not use this site. Urgent assessment needed.');
      p.support={...s,patent:true,checkedAt:p.time,changedAt:s.patent?s.changedAt:p.time};
      return say(p,'Site secure. No swelling or resistance in this simulation. Continue checking during use.');
    case 'fluid':
      if (!p.pulse || p.cpr) return say(p,'No routine volume trial during arrest in this simulation.');
      p.support={...s,fluidAt:p.time,changedAt:p.time,fluidStartMl:s.fluidMl};
      if (p.nibpAt!=null) p.nibpStale=true;
      return say(p,'Isotonic crystalloid trial running. Compressed playback. Check pressure, breathing and lungs.');
    case 'stopFluid':
      stopFluid(p);
      return say(p,'Fluid stopped. Reassess lungs, pressure and perfusion.');
    case 'norepi':
    case 'increaseNorepi':
      if (!p.connected || !s.order || !p.pulse || p.cpr) return say(p,'Held. Confirm pulse, pressure, volume status and medical-control order.');
      if (p.nibpAt==null || p.nibpStale || p.time-p.nibpAt>M.pressureReviewSec || (s.norepiAt!=null && p.nibpAt<s.norepiAt+M.pumpResponseSec)) {
        return say(p,'Repeat cuff pressure before starting or increasing support.');
      }
      if (action==='norepi' && !lowPressure(p)) return say(p,'Pressure has changed. Reassess the need for support.');
      changePump(p,s.norepiLevel+1);
      if (action==='increaseNorepi' && !lowPressure({...p,nibpStale:false})) return say(p,'Escalated after pressure improved. Monitor for excessive vasoconstriction.');
      return say(p,'Norepinephrine running. Monitor pressure, rhythm, extremity perfusion and the infusion site.');
    case 'weanNorepi':
      changePump(p,Math.max(0,s.norepiLevel-1));
      return say(p,'Pump stepped down. Recheck pressure, mental status and perfusion.');
    case 'stopNorepi':
      changePump(p,0,true);
      return say(p,'Pump stopped. Pressure can fall abruptly. Reassess immediately.');
  }
}

export function nextSupportEvent(p:Patient) {
  const s=p.support;
  const times=[s.pressorCheck,s.repeatDue];
  if (s.fluidAt!=null) {
    times.push(s.fluidAt+M.trialPlaybackSec*(1-s.fluidStartMl/M.trialMl));
    if (!s.fluidWarning) times.push(s.fluidAt+M.halfTrialSec-s.fluidStartMl*M.trialPlaybackSec/M.trialMl);
  }
  if (s.norepiLevel && s.norepiAt!=null && p.seed===M.extravasationSeed && !p.scenario) times.push(s.norepiAt+M.siteCheckSec);
  return Math.min(...times.filter((t):t is number=>t!=null && t>p.time),Infinity);
}

export function settleSupport(p:Patient,delivery:Delivery) {
  const {say}=delivery;
  // The pleth is blanked during shock and adenosine effects. An empty
  // display alone must not turn off therapy. Reassess after the pause.
  const circulationLost=!p.pulse && !p.effect;
  let s:SupportState={...p.support};
  if (s.fluidAt!=null) {
    s.fluidMl=Math.min(M.trialMl,s.fluidStartMl+(p.time-s.fluidAt)*M.trialMl/M.trialPlaybackSec);
    if (s.fluidMl>=M.trialMl-1e-7 || circulationLost) {
      if (s.fluidMl>=M.trialMl-1e-7) s.fluidMl=M.trialMl;
      s={...s,fluidAt:undefined,fluidEndedAt:p.time,changedAt:p.time};
      if (p.nibpAt!=null) p.nibpStale=true;
      say(p,'Fluid trial ended. Reassess breathing, pressure, circulation and further needs.');
    } else if (s.fluidMl>=M.trialMl/2-1e-7 && !s.fluidWarning && ['cardiogenic','congested'].includes(supportProfile(p))) {
      s.fluidWarning=true;
      say(p,'More short of breath with worsening crackles. Reassess the infusion immediately.');
    }
  }
  const siteEvent=p.drugs.some(d=>d.profile==='calciumLeak' && d.reached>0 && d.started>=(s.accessAt??0))
    || (!p.scenario && p.seed===M.extravasationSeed && s.norepiLevel && s.norepiAt!=null && p.time>=s.norepiAt+M.siteCheckSec);
  if (siteEvent && !s.siteRisk && s.access!=='none') {
    s={...s,patent:false,siteRisk:true,fluidAt:undefined,fluidEndedAt:s.fluidAt!=null?p.time:s.fluidEndedAt,changedAt:p.time};
    if (p.nibpAt!=null) p.nibpStale=true;
    say(p,'Swelling and blanching at the IV site. Stop use and seek urgent tissue assessment.');
  }
  if (s.norepiLevel && (circulationLost || s.siteRisk)) {
    p.support=s;
    changePump(p,0,true);
    say(p,'Pressor infusion interrupted. Reassess access and circulation now.');
    return;
  }
  if (s.pressorCheck!=null && p.time>=s.pressorCheck) {
    s.pressorCheck=undefined;
    say(p,'Repeat the pressure and assess perfusion and the IV site.');
  }
  if (s.repeatDue!=null && p.time>=s.repeatDue) {
    s.repeatDue=undefined;
    say(p,'Repeat pressure and inspect the site during support.');
  }
  p.support=s;
}
