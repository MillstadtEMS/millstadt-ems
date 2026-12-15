import assert from "node:assert/strict";
import test from "node:test";
import { act, advance, controls, createPatient, debrief, requireVascularAccess, type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { assessment, CASES, physiology, SETTINGS } from "@/lib/lounge/games/lead-ii/clinical";
import { calciumOrderText } from "@/lib/lounge/games/lead-ii/medications";
import { SIM_LAB } from "@/lib/lounge/games/lead-ii/simLabClinical";
import { accessFailure, needsAccess, orderAvailable, readyAccess, supportStatus, supportWarning } from "@/lib/lounge/games/lead-ii/support";
import { SUPPORT_MODEL as M, pumpEffect } from "@/lib/lounge/games/lead-ii/supportClinical";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";

function run(p:Patient,...steps:(Action|number)[]) {
  for (const step of steps) p=typeof step==="number"?advance(p,step):act(p,step);
  return p;
}
const free=(rhythm:RhythmId="sinus.normal",seed=1001)=>requireVascularAccess(createPatient(seed,undefined,rhythm));
const line=(p:Patient)=>run(p,"iv","checkLine");
const assess=(p:Patient)=>run(p,"connect","assess","pulse","bp",SETTINGS.bpSec);
const pressure=(p:Patient)=>Number(physiology(p).pressure.split("/")[0]);
const hypotension=(seed=1001)=>line(assess(free("sinus.bradycardia",seed)));
const pressor=(seed=1001)=>run(hypotension(seed),"consult","norepi");

test("Every live call, Sim Lab and free monitor exposes access, fluid and pressure support without giving points",()=>{
  for (const id of [undefined,...CASES.map(c=>c.id),...SIM_LAB.map(c=>c.id)]) {
    const initial=createPatient(1,id);
    const p=requireVascularAccess(initial);
    if (p.simLab) assert.ok(initial.support.required);
    assert.equal(requireVascularAccess(p),p);
    const actions=controls(p).filter(c=>c.group==="support").map(c=>c.id);
    for (const action of ["iv","io","checkLine","fluid","norepi"] as const) assert.ok(actions.includes(action),id);
    assert.ok(!p.support.patent);
    assert.equal(debrief(line(p)).score,0);
    assert.equal(p.events.length,1);
  }
  const reported=requireVascularAccess(createPatient(1,"02"));
  assert.equal(reported.support.access,"iv");
  assert.ok(!readyAccess(reported));
  assert.ok(readyAccess(act(reported,"checkLine")));
});

test("Pending access holds every parenteral action and survives rhythm changes. Oral therapy and oxygen are independent",()=>{
  const p=free();
  for (const action of ["calcium","epi","adenosine","amiodarone","atropine","lidocaine","fluid","norepi","increaseNorepi"] as const) {
    assert.ok(needsAccess(action));
    assert.ok(accessFailure(p,action));
    assert.equal(act(p,action).drugs.length,0);
    assert.ok(accessFailure(act(p,"iv"),action));
    assert.equal(accessFailure(line(p),action),undefined);
  }
  for (const action of ["aspirin","oxygen"] as const) {
    assert.ok(!needsAccess(action));
    assert.equal(act(p,action).drugs.length,1);
  }
  const connected=line(p);
  const rechecked=run(connected,3,"checkLine");
  assert.equal(rechecked.support.checkedAt,3);
  assert.equal(rechecked.support.changedAt,0);
  assert.ok(act(connected,"epi").drugs.length);
  const reset=act(connected,"rhythm","sinus.bradycardia");
  assert.ok(reset.support.required);
  assert.equal(reset.support.access,"none");
  assert.ok(!act(reset,"epi").drugs.length);
});

test("Failed arrest IV permits verified emergency IO, without interrupting CPR or granting a pulse",()=>{
  const initial=run(free("vent.pea",M.missedFirstIVSeed),"assess","pulse","cpr","oxygen");
  assert.equal(act(initial,"io"),initial);
  const failed=run(initial,5,"iv");
  assert.equal(failed.support.access,"none");
  assert.ok(failed.cpr);
  const io=act(failed,"io");
  assert.equal(act(io,"epi").lastEpi,undefined);
  const patent=act(io,"checkLine");
  assert.ok(readyAccess(patent,"epi"));
  assert.ok(!readyAccess(patent,"calcium"));
  const dosed=run(patent,"epi",10);
  assert.equal(dosed.lastEpi,5);
  assert.equal(dosed.compressed,15);
  assert.ok(!dosed.pulse);
  assert.equal(physiology(dosed).pressure,"Failed");
  assert.equal(act(dosed,"fluid"),dosed);
  assert.equal(act(dosed,"norepi"),dosed);
});

test("Crystalloid is a bounded, interruptible volume. It does not move while stopped or rewrite the last cuff",()=>{
  const p=line(assess(createPatient(1,"lab-6")));
  const running=act(p,"fluid");
  assert.match(supportWarning(p,"fluid")!,/compressed/);
  assert.equal(advance(running,0),running);
  assert.ok(running.nibpStale);
  const partial=run(running,12,"stopFluid");
  assert.equal(partial.support.fluidMl,50);
  assert.equal(advance(partial,20).support.fluidMl,50);
  const completed=run(partial,20,"fluid",48);
  assert.equal(completed.support.fluidMl,M.trialMl);
  assert.equal(completed.support.fluidAt,undefined);
  assert.equal(completed.nibp,p.nibp);
  assert.ok(pressure(completed)>=pressure(advance(p,80))+9);
  assert.equal(act(completed,"fluid"),completed);
  const repeated=run(completed,"bp",SETTINGS.bpSec);
  assert.equal(repeated.nibp,physiology(repeated).pressure);
  assert.ok(!repeated.nibpStale);
  assert.equal(running.support.fluidMl,0);
  assert.equal(completed.treatmentAt,undefined);
});

test("Congestion can worsen respiration despite a cuff reading. Site and patient findings change with delivered volume",()=>{
  const p=line(assess(createPatient(1,"lab-4")));
  const half=run(p,"fluid",12,"stopFluid",5,"fluid",18);
  assert.equal(half.support.fluidMl,125);
  assert.ok(half.support.fluidWarning);
  assert.match(assessment(half),/crackles/);
  assert.ok(half.rr>p.rr && half.spo2<p.spo2);
  const stopped=act(half,"stopFluid");
  assert.equal(act(stopped,"fluid"),stopped);
  assert.ok(advance(stopped,30).spo2>advance(half,30).spo2);
  assert.ok(supportStatus(stopped).join(" ").includes("125 / 250"));
});

test("Consultation after a fresh low cuff can open a monitored trial even after an earlier consultation",()=>{
  const healthy=line(assess(free()));
  assert.ok(!orderAvailable(healthy));
  assert.equal(run(healthy,"consult","norepi").support.norepiLevel,0);
  const early=act(line(free("sinus.bradycardia")),"consult");
  const p=assess(early);
  assert.ok(orderAvailable(p));
  assert.match(supportWarning(p,"norepi")!,/order/);
  assert.equal(act(p,"norepi").support.norepiLevel,0);
  const authorized=act(p,"consult");
  assert.ok(authorized.support.order);
  assert.equal(run(authorized,M.pressureReviewSec+1,"norepi").support.norepiLevel,0);
  const pump=act(authorized,"norepi");
  assert.equal(pump.support.norepiLevel,1);
  assert.equal(pumpEffect(pump),0);
  assert.ok(pump.nibpStale);
  assert.equal(act(pump,"increaseNorepi").support.norepiLevel,1);
  const steady=advance(pump,M.pumpResponseSec);
  assert.equal(pumpEffect(steady),1);
  assert.equal(pressure(steady)-pressure(advance(p,M.pumpResponseSec)),M.stepSystolic);
  assert.equal(act(steady,"increaseNorepi").support.norepiLevel,1);
  const monitored=run(steady,"bp",SETTINGS.bpSec,"increaseNorepi");
  assert.equal(monitored.support.norepiLevel,2);
  const high=run(monitored,M.pumpResponseSec,"bp",SETTINGS.bpSec,"increaseNorepi",M.pumpResponseSec);
  assert.equal(high.support.norepiLevel,M.maxLevel);
  assert.equal(act(high,"increaseNorepi"),high);
  assert.match(assessment(high),/mottled/);
  assert.ok(high.perfusion<steady.perfusion);
  assert.equal(act(high,"weanNorepi").support.norepiLevel,M.maxLevel-1);
  assert.equal(high.unsafe.length,0);
});

test("Weaning and abrupt withdrawal leave different trajectories. Monitoring prompts and site changes persist across long frames",()=>{
  const p=advance(pressor(),M.pumpResponseSec);
  const abrupt=act(p,"stopNorepi");
  const weaned=act(p,"weanNorepi");
  assert.equal(weaned.support.norepiLevel,0);
  assert.equal(abrupt.support.norepiLevel,0);
  assert.equal(act(abrupt,"stopNorepi"),abrupt);
  assert.match(supportWarning(p,"stopNorepi")!,/withdrawal/);
  assert.ok(pressure(advance(abrupt,M.taperSec))<pressure(advance(weaned,M.taperSec)));
  assert.equal(pumpEffect(advance(weaned,M.taperSec)),0);
  const interruption=pressor(M.extravasationSeed);
  const site=advance(interruption,M.siteCheckSec);
  assert.ok(site.support.siteRisk);
  assert.equal(site.support.norepiLevel,0);
  assert.ok(!readyAccess(act(site,"checkLine")));
  assert.ok(readyAccess(line(site)));
  assert.match(assessment(site),/blanched/);
  assert.equal(advance(p,M.pressureReviewSec).support.repeatDue,undefined);
  const concurrent=run(line(assess(createPatient(1,"lab-6"))),"consult","norepi","fluid");
  assert.deepEqual(advance(concurrent,180),run(concurrent,5,8,20,50,22,75));
});

test("Calcium and pressure orders coexist. Old site injuries do not compromise a replacement IV",()=>{
  const hyper=line(assess(free("electrolyte.hyperk-sine-wave")));
  const low=advance(hyper,180);
  const consulted=run(low,"bp",SETTINGS.bpSec,"consult");
  assert.match(calciumOrderText(consulted),/calcium ordered/);
  assert.ok(consulted.support.order);
  assert.match(consulted.message,/norepinephrine/);
  assert.equal(run(consulted,"calcium",61).rhythm,"electrolyte.hyperk-peaked-t");
  const leak=run(line(free("electrolyte.hyperk-progression",1004)),"consult","calcium",5,"checkLine",7);
  assert.ok(leak.support.siteRisk);
  assert.ok(!readyAccess(leak));
  assert.ok(readyAccess(advance(line(leak),30)));
  assert.equal(advance(leak,100).rhythm,"electrolyte.hyperk-progression");
});

test("Transient monitor blanking is distinct from sustained circulatory collapse. Site compromise interrupts delivery",()=>{
  const svt=line(assess(free("atrial.svt")));
  const before=run(svt,"fluid","vagal","adenosine");
  assert.ok(before.effect);
  assert.equal(advance(before,10).support.fluidMl,10*M.trialMl/M.trialPlaybackSec);
  const vf=run(pressor(M.extravasationSeed),"fluid","epi",36);
  assert.ok(!vf.pulse);
  assert.equal(vf.support.fluidAt,undefined);
  assert.equal(vf.support.norepiLevel,0);
  assert.equal(vf.nibpAt,undefined);
  const unsafe=run(line(free("electrolyte.hyperk-progression",1004)),"consult","calcium","amiodarone");
  assert.ok(unsafe.infusionEnd);
  const interrupted=advance(unsafe,15);
  assert.ok(interrupted.support.siteRisk);
  assert.equal(interrupted.infusionEnd,undefined);
  assert.equal(interrupted.drugs.find(d=>d.id==="amiodarone")?.stoppedAt,12);
  const pending=act(free("vent.pea"),"iv");
  assert.equal(act(pending,"io"),pending);
});
