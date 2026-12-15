/**
 * Draft: awaiting clinical review • fictional adult cases • 2026-12-14
 * References and scope: docs/LEAD_II_SUPPORT.md
 *
 * AHA adult ALS 2025 §9. Peripheral IV first during arrest. IO if the
 * initial IV attempt fails or IV access is infeasible in these examples.
 * https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support
 * NICE NG253 §1.8 (2025) 250 mL isotonic crystalloid and reassessment for
 * suspected sepsis, ideally over 10–15 minutes. This single limited trial
 * is not a complete resuscitation regimen or appropriate for every adult.
 * https://www.nice.org.uk/guidance/ng253/chapter/Managing-suspected-sepsis
 * Surviving Sepsis Campaign 2026, hemodynamic management. Frequent
 * reassessment, individual fluid decisions, norepinephrine for septic shock.
 * https://sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026
 * DailyMed norepinephrine bitartrate IV, sections 2 and 5. Assess volume,
 * monitor pressure and site, avoid abrupt withdrawal.
 * https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dfed53ef-2060-44b8-a62e-9f8ee10a05a5
 */
import type { Patient } from './patient';

export type SupportProfile = 'depleted' | 'distributive' | 'congested' | 'cardiogenic' | 'neutral';
export type SupportState = {
  access:'none'|'iv'|'io';
  required:boolean;
  patent:boolean;
  ivAttempts:number;
  accessAt?:number;
  checkedAt?:number;
  changedAt?:number;
  fluidAt?:number;
  fluidMl:number;
  fluidStartMl:number;
  fluidEndedAt?:number;
  fluidWarning?:boolean;
  stoppedForWarning?:boolean;
  order:boolean;
  norepiLevel:number;
  norepiAt?:number;
  norepiFrom:number;
  abruptAt?:number;
  pressorCheck?:number;
  siteRisk?:boolean;
  repeatDue?:number;
};

// Everything except the 250 mL example is a simulation choice. Playback
// compression and pump levels carry no prescribed time, dose or flow rate.
// MAP 65 is the SSC initial reference for adult septic shock. The separate
// order gate below models fictional medical control, never a universal rule.
export const SUPPORT_MODEL = {
  trialMl:250, trialPlaybackSec:60, halfTrialSec:30,
  maxLevel:3, pumpResponseSec:12, taperSec:24, abruptDipSec:45,
  pressureReviewSec:120, orderSystolic:90, orderMean:65,
  // Structured interruptions for vascular access practice, not odds.
  missedFirstIVSeed:1002, extravasationSeed:1004, siteCheckSec:45,
  stepSystolic:14, stepDiastolic:7, abruptDip:8,
  // Fictional offsets after a complete trial: SBP/DBP/SpO2/EtCO2/RR.
  response:{
    depleted:[18,10,1,4,-4], distributive:[10,6,0,2,-2],
    congested:[1,0,-8,-2,9], cardiogenic:[3,1,-5,-1,6], neutral:[2,1,0,0,0],
  },
} as const;

export function supportProfile(p:Patient):SupportProfile {
  if (p.scenario?.supportProfile) return p.scenario.supportProfile;
  if (p.baselineRhythm.startsWith('electrolyte.hyperk')) return 'congested';
  if (p.scenario?.goal==='sync' || p.scenario?.goal==='block') return 'cardiogenic';
  return 'neutral';
}

export function initialSupport(required:boolean,reportedIV=false):SupportState {
  return {required,access:reportedIV?'iv':'none',patent:false,ivAttempts:0,
    fluidMl:0,fluidStartMl:0,norepiLevel:0,norepiFrom:0,order:false};
}

const scale=(elapsed:number,span:number)=>Math.min(1,Math.max(0,elapsed/span));
export function pumpEffect(p:Patient) {
  const s=p.support;
  if (s.norepiAt==null) return 0;
  const seconds=s.norepiLevel<s.norepiFrom?SUPPORT_MODEL.taperSec:SUPPORT_MODEL.pumpResponseSec;
  return s.norepiFrom+(s.norepiLevel-s.norepiFrom)*scale(p.time-s.norepiAt,seconds);
}

export function supportDelta(p:Patient) {
  const m=SUPPORT_MODEL,s=p.support;
  const [sys,dia,oxygen,co2,rr]=m.response[supportProfile(p)];
  const volume=s.fluidMl/m.trialMl;
  const pump=pumpEffect(p);
  // Inadequate circulating volume can limit the benefit of a higher
  // arterial pressure. Never equate a normal cuff with organ perfusion.
  const factor=supportProfile(p)==='depleted'?0.6:1;
  const rebound=s.abruptAt==null?0:m.abruptDip*Math.sin(Math.PI*scale(p.time-s.abruptAt,m.abruptDipSec));
  return {sys:volume*sys+factor*pump*m.stepSystolic-rebound,
    dia:volume*dia+factor*pump*m.stepDiastolic-rebound/2,
    oxygen:volume*oxygen,co2:volume*co2,rr:volume*rr,
    // Cap the pleth improvement with marked vasoconstriction.
    flowLimit:pump>2 || (pump>0 && factor<1)?0.52:1};
}

export function supportExam(p:Patient):string|undefined {
  if (p.support.siteRisk) return 'The IV site is blanched and swollen. Urgent line and tissue assessment needed.';
  if (p.support.fluidWarning) return 'Increasing breathlessness and worsening crackles. Reassess lungs, oxygenation and volume tolerance.';
  if (pumpEffect(p)>2) return 'Hands cold and mottled. Check distal perfusion and pressure despite the cuff response.';
  if (p.support.abruptAt!=null && p.time-p.support.abruptAt<SUPPORT_MODEL.abruptDipSec) return 'Paler after abrupt withdrawal. Check pressure and perfusion immediately.';
  if (p.support.norepiLevel>0 || p.support.fluidMl>0) return p.perfusion<0.6
    ? 'Extremities cool. Pulse is still weak. Reassess circulation, lungs and mental status.'
    : 'Pulse palpable. Recheck mental status, peripheral perfusion, lungs and blood pressure.';
}
