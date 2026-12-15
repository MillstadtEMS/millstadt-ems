import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { deck, presentDrill } from "@/lib/lounge/games/lead-ii/advanced";
import {
  EP_NAMES, INSUFFICIENT_EP, LAB_TIMINGS, MONITOR_RULES, QUIZ_REPORTS, SENSING_DEMO, classifyNodalReport,
} from "@/lib/lounge/games/lead-ii/clinical";
import { getRateControl } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { WAVEFORM_GENERATORS } from "@/lib/lounge/games/lead-ii/ecg/waveform";
import { act, createPatient, ecgSettings } from "@/lib/lounge/games/lead-ii/patient";
import { displayNameFor } from "@/lib/lounge/games/lead-ii/levels/rhythmDisplay";
import { rhythmsForLevel } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { selectAnswer, startRound } from "@/lib/lounge/games/lead-ii/quiz/round";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import { HZ, SignalRing } from "@/components/lounge/games/lead-ii/monitorSignal";
import { liveMonitorLeadForRhythm } from "@/lib/lounge/games/lead-ii/ecg/generators/twelveLeadPatternLiveGenerator";
import { isBeepableQrsEvent } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import EpLadder from "@/components/lounge/games/lead-ii/EpLadder";

function loadComponents() {
  const load = createRequire(import.meta.url);
  const original = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const { Timed } = load("../../components/lounge/games/lead-ii/Quiz.tsx") as typeof import("@/components/lounge/games/lead-ii/Quiz");
    const { Study } = load("../../components/lounge/games/lead-ii/RhythmLab.tsx") as typeof import("@/components/lounge/games/lead-ii/RhythmLab");
    return {Timed, Study};
  } finally {
    if (original) load.extensions[".css"] = original;
    else delete load.extensions[".css"];
  }
}
const {Timed, Study} = loadComponents();

test("No AVNRT classification from an isolated strip or unconfirmed circuit, even with intact generator ID", () => {
  const cards = deck("ep", 84).filter(c => c.nodalStudy);
  assert.equal(cards.length, 4);
  for (const card of cards) {
    const html = renderToStaticMarkup(createElement(Study, {card, paused:false, quit(){}, back(){}}));
    assert.match(html, /Lead II only/);
    assert.match(html, /Insufficient evidence/);
    assert.doesNotMatch(html, /Illustrative activation times|confirms AV nodal|data-answer|atrial\.avnrt/);
    const noReport = presentDrill(card, false);
    const unconfirmed = presentDrill({...card, confirmed:false}, true);
    const missing = presentDrill({...card, timing:undefined}, true);
    const conflict = presentDrill({...card, timing:{...card.timing!, cycle:401}}, true);
    for (const degraded of [noReport, unconfirmed, missing, conflict]) {
      assert.equal(degraded.choices[degraded.answer], INSUFFICIENT_EP);
    }
    const complete = presentDrill({...card, answer:-1}, true);
    assert.equal(complete.choices[complete.answer], card.choices[card.answer]);
    assert.match(complete.observation, /confirms AV nodal/);
    const timing = complete.timing!;
    const ladder = renderToStaticMarkup(createElement(EpLadder, {timing}));
    assert.match(ladder, /aria-label="Illustrative activation times/);
    assert.ok(ladder.includes("His at " + timing.ah + " and " + (timing.ah + timing.cycle)));
    assert.ok(ladder.includes("Ventricle at " + (timing.ah + timing.hv)));
    assert.ok(!ladder.includes(complete.choices[complete.answer]));
  }
});

test("ESC Table 12 inclusive and strict boundaries, contradictory intervals and alternate cycle lengths", () => {
  const classify = (ah:number,ha:number,hv:number) => classifyNodalReport({confirmed:true,timing:{ah,ha,hv,cycle:ah+ha}});
  assert.equal(classify(250,70,40), EP_NAMES[0]);
  assert.equal(classify(250,71,40), INSUFFICIENT_EP);
  assert.equal(classify(250,105,45), INSUFFICIENT_EP);
  assert.equal(classify(250,106,45), EP_NAMES[2]);
  assert.equal(classify(199,220,45), EP_NAMES[1]);
  assert.equal(classify(200,160,45), EP_NAMES[3]);
  assert.equal(classify(201,160,45), EP_NAMES[2]);
  assert.equal(classify(180,180,45), EP_NAMES[3]);
  assert.equal(classify(0,130,45), INSUFFICIENT_EP);
  assert.equal(classify(160,235,NaN), INSUFFICIENT_EP);
  assert.equal(classifyNodalReport(), INSUFFICIENT_EP);
  assert.deepEqual(LAB_TIMINGS.map(timing=>classifyNodalReport({timing,confirmed:true})), EP_NAMES);
});

test("All 29 inherited question types present supporting evidence and reject scoring without it", () => {
  const seen = new Set<RhythmId>();
  const expert = rhythmsForLevel("expert");
  assert.deepEqual(new Set(Object.keys(QUIZ_REPORTS)), new Set(expert));
  for (let seed=1; seed<=1000 && seen.size<expert.length; seed++) {
    const r = startRound("expert",seed);
    if (seen.has(r.current)) continue;
    seen.add(r.current);
    const html = renderToStaticMarkup(createElement(Timed, {
      level:"expert",seed,paused:false,storageKey:"test",localOnly:true,publicPlay:false,back(){},replay(){},
    }));
    assert.ok(html.includes(r.observation), r.current);
    assert.match(html, /role="status"/);
    assert.match(html, /<canvas/);
    assert.ok(!html.includes(r.current));
    assert.doesNotMatch(html, /data-(?:answer|correct|diagnosis)|aria-pressed="true"/);
    const wrong = r.choices.find(c => c.rhythmId !== r.current)!;
    const missed = selectAnswer(r,800,wrong.rhythmId);
    assert.equal(missed.wrong,1);
    assert.equal(missed.observation,r.observation);
    assert.match(missed.feedback,/Try again/);
    const result = selectAnswer(missed,1200,r.current);
    assert.equal(result.correct,1);
    assert.match(result.feedback,/Correct/);
    for (const observation of ["", QUIZ_REPORTS[wrong.rhythmId]!]) {
      const invalid = {...r,observation};
      assert.equal(selectAnswer(invalid,400,r.current),invalid);
    }
  }
  assert.deepEqual(seen,new Set(expert));
  assert.doesNotMatch(displayNameFor("atrial.svt"),/AVNRT|AVRT/);
  assert.doesNotMatch(displayNameFor("vent.vtach-stable"),/stable/i);
  assert.doesNotMatch(displayNameFor("sinus.arrest"),/arrest/i);
  assert.match(QUIZ_REPORTS["vent.torsades"]!,/long QTc/);
  assert.match(QUIZ_REPORTS["vent.asystole"]!,/two leads/);
});

function minute(id:RhythmId, seed=1) {
  const patient = createPatient(seed,undefined,id);
  return WAVEFORM_GENERATORS[id]!(ecgSettings(patient),0,60);
}

test("Preset audit checks selection limits, distinct atrial contours and ventricular timing", () => {
  for (const r of listLiveMonitorRhythms()) {
    const c = getRateControl(r.id)!;
    if (c.kind === "adjustable") assert.ok(c.minBpm <= c.defaultBpm && c.defaultBpm <= c.maxBpm);
    assert.ok(r.description.trim() && r.displayName.trim());
    assert.doesNotMatch(r.description,/imminent VF|earliest hyperkalemia|proven AVNRT|terminal hyperkalemia/);
    assert.doesNotMatch(r.learningNotes,/disable device with magnet|to coarsen|Calcium NOW/i);
  }
  for (const [id, rate] of [
    ["sinus.normal",80],["sinus.tachycardia",120],["sinus.bradycardia",45],
    ["junctional.rhythm",42],["junctional.accelerated",65],["vent.aivr",55],
    ["vent.idioventricular",30],["vent.vtach-stable",150],["atrial.svt",150],
  ] as const) {
    assert.equal(minute(id).events.filter(e=>e.kind.startsWith("qrs-")).length,rate,id);
  }
  for (const id of ["atrial.mat","atrial.wandering-pacemaker"] as const) {
    const signal = minute(id);
    const atria = signal.events.filter(e => e.kind==="p-wave");
    assert.equal(atria.length > 100,id==="atrial.mat");
    const peaks = atria.map(e => signal.points[Math.round(e.tSec*signal.sampleRateHz)]?.mv);
    assert.ok(peaks.some(v => v < -0.02) && peaks.some(v => v > 0.15) && peaks.some(v => v > 0 && v < 0.14),id);
  }
});

test("Competing stimuli remain visible without simultaneous overlapping ventricular depolarizations", () => {
  for (const id of ["pacer.undersensing","pacer.failure-to-sense"] as const) {
    const {events} = minute(id);
    const spikes = events.filter(e=>e.kind==="paced-spike");
    const qrs = events.filter(e=>e.kind.startsWith("qrs-")).map(e=>e.tSec).sort((a,b)=>a-b);
    assert.equal(spikes.length,SENSING_DEMO.deviceBpm);
    assert.equal(events.filter(e=>e.kind==="p-wave").length,SENSING_DEMO.sinusBpm);
    assert.ok(spikes.some(e=>e.meta?.captured===false));
    assert.ok(spikes.some(e=>e.meta?.captured===true));
    assert.ok(qrs.every((t,i)=>i===0 || t-qrs[i-1] > 0.26));
  }
});

test("Free Monitor never grants blanket medication permission, even with a convincing electrical trace", () => {
  for (const id of ["sinus.normal","vent.pea","vent.vfib","vent.torsades","vent.polymorphic-vt","atrial.fib","atrial.flutter-atypical"] as const) {
    const p = createPatient(1,undefined,id);
    for (const action of ["adenosine","atropine","aspirin","amiodarone","calcium","epi"] as const) {
      assert.equal(act(p,action).unsafe.length,1,id+" "+action);
    }
  }
  const renal = createPatient(1,undefined,"electrolyte.hyperk-progression");
  assert.equal(act(renal,"calcium").calciumAt,undefined);
  const reviewed = act(renal,"consult");
  assert.match(reviewed.message,/critically high potassium/);
  assert.equal(act(reviewed,"calcium").calciumAt,0);
  const unassessed = act(createPatient(1,"07"),"connect");
  assert.equal(act(unassessed,"amiodarone").infusionAt,undefined);
});

test("Competing junctional rhythms and AV dissociation cannot be exclusive choices", () => {
  let seen = 0;
  for (let seed=1; seed<=650; seed++) {
    const r = startRound("expert",seed);
    const conflicting = ["av-block.third-degree","junctional.accelerated","junctional.rhythm"];
    if (r.current==="av-block.dissociation") {
      seen++;
      assert.ok(!r.choices.some(c=>conflicting.includes(c.rhythmId)));
    } else if (conflicting.includes(r.current)) {
      assert.ok(!r.choices.some(c=>c.rhythmId==="av-block.dissociation"));
    }
  }
  assert.ok(seen>5);
});

test("Repolarization continues through the T tail, independently of retrograde P waves", () => {
  for (const [id, tail] of [["pacer.av",0.56], ["av-block.dissociation",0.40]] as const) {
    const {points,sampleRateHz} = minute(id);
    const n = Math.round(tail*sampleRateHz);
    assert.ok(Math.abs(points[n].mv) > 0.15);
    assert.ok(Math.abs(points[n].mv - points[n+1].mv) < 0.025);
  }
  for (const id of ["atrial.avnrt","atrial.avrt"] as const) {
    const {points,events,sampleRateHz} = minute(id);
    const t = events.find(e=>e.kind==="t-wave")!;
    const p = events.find(e=>e.kind==="p-wave")!;
    const qrs = events.find(e=>e.kind==="qrs-narrow")!;
    assert.ok(qrs.tSec < p.tSec && p.tSec < t.tSec);
    assert.ok(points[Math.round(t.tSec*sampleRateHz)].mv > 0.10);
  }
});

test("The proportional discordance exercise identifies the displayed lead and the separate measured lead", () => {
  const card = deck("ep",471).find(c=>c.id==="proportional-shift")!;
  const html = renderToStaticMarkup(createElement(Study, {card,paused:false,quit(){},back(){}}));
  assert.match(html,/Lead V1/);
  assert.match(html,/separate diagnostic tracing, V2/);
  assert.match(card.limit,/displayed V1/);
});

// These controls denote an underlying rate, schedule mean, or device
// setting. Only measured RR intervals determine the monitor reading.
const variableSchedule = new Set([
  "sinus.arrhythmia", "sinus.arrest", "atrial.fib", "atrial.fib-rvr",
  "atrial.flutter-atypical", "atrial.pac", "atrial.wandering-pacemaker",
  "atrial.mat", "junctional.pjc", "vent.pvc", "vent.pvc-multifocal",
  "vent.pvc-couplet", "vent.pvc-triplet", "vent.bigeminy", "vent.trigeminy",
  "vent.quadrigeminy", "vent.r-on-t", "vent.nsvt", "vent.polymorphic-vt",
  "av-block.second-mobitz-i", "av-block.second-mobitz-ii", "pacer.failure-to-pace",
  "pacer.failure-to-capture", "pacer.failure-to-sense", "pacer.oversensing",
  "pacer.undersensing",
]);

test("All 81 Learn rates and control limits match independently measured electrical intervals across seeds", () => {
  const rhythms = listLiveMonitorRhythms();
  assert.equal(rhythms.length,81);
  for (const {id} of rhythms) {
    const c = getRateControl(id)!;
    const limits = c.kind==="adjustable" ? [c.minBpm,c.maxBpm] : [];
    for (const [seed,end] of [[1,23],[31,1813]] as const) {
      const base = createPatient(seed,undefined,id);
      for (const rate of new Set([base.rate,...limits])) {
        const tag = id+" at "+rate+" seed "+seed;
        const patient = {...base,rate,time:end};
        const strip = WAVEFORM_GENERATORS[id]!(ecgSettings(patient),end-12,end+1/HZ);
        // Count coincident PVC + wide QRS markers only once. Use the
        // independent full-window generator, rather than monitor flags.
        const times = [...new Set(strip.events.filter(isBeepableQrsEvent).map(e=>e.tSec))].sort((a,b)=>a-b);
        const ring = new SignalRing();
        const measured = ring.update(patient,liveMonitorLeadForRhythm(id));
        if (c.kind==="locked-zero") {
          assert.equal(times.length,0,tag);
          assert.ok(!measured,tag);
          continue;
        }
        assert.ok(times.length>=2,tag);
        const last = times.at(-1)!;
        const recent = times.slice(-MONITOR_RULES.rrIntervals-1);
        const rr = (last-recent[0])/(recent.length-1);
        // A monitor restart follows a long pause. Avoid averaging across it.
        const gap = recent.some((t,i)=>i>0 && t-recent[i-1]>MONITOR_RULES.qrsTimeoutSec);
        if (!gap && end-last < MONITOR_RULES.qrsTimeoutSec) {
          assert.ok(measured && Math.abs(measured-60/rr) <= 1.6,tag+" expected "+60/rr+" measured "+measured);
        }
        if (variableSchedule.has(id)) continue;
        for (let i=1;i<times.length;i++) {
          const seconds = times[i]-times[i-1];
          assert.ok(Math.abs(25*seconds-1500/rate)<1e-6,tag+" small squares");
          assert.ok(Math.abs(5*seconds-300/rate)<1e-6,tag+" large squares");
        }
        // Verify the actual rendered lead samples independently of markers
        // on repeating complexes. Alternating morphologies need the event
        // clock above since their local extrema shift.
        if (["vent.torsades","vent.bidirectional-vt","av-block.dissociation","av-block.third-degree"].includes(id)) continue;
        const points = ring.strip(10,12).points;
        const peaks = times.slice(1,-1).map(time=>{
          const index = Math.round((time-points[0].t)*HZ);
          const section = points.slice(index-13,index+14);
          return section.reduce((a,b)=>Math.abs(a.mv)>Math.abs(b.mv)?a:b).t;
        });
        for (let i=1;i<peaks.length;i++) {
          assert.ok(Math.abs(peaks[i]-peaks[i-1]-60/rate)<=2/HZ+1e-8, tag+" sampled peak spacing");
        }
      }
    }
  }
});

test("AF, MAT and wandering pacemaker preserve the modeled mean over the full irregular schedule", () => {
  for (const id of ["atrial.fib","atrial.fib-rvr","atrial.mat","atrial.wandering-pacemaker"] as const) {
    const settings = ecgSettings(createPatient(1,undefined,id));
    const cycle = 512*60/settings.heartRate;
    // Seek to corresponding complexes instead of generating a very long strip.
    const first = (at:number) => WAVEFORM_GENERATORS[id]!(settings,at,at+2).events.find(isBeepableQrsEvent)!.tSec;
    assert.ok(Math.abs(first(cycle)-first(0)-cycle)<1e-6,id);
  }
});

test("Repeated single PVCs retain the sinus clock, and R-on-T coupling uses ventricular landmarks", () => {
  for (const id of ["vent.bigeminy","vent.trigeminy","vent.quadrigeminy","vent.pvc","vent.pvc-multifocal"] as const) {
    const signal = minute(id);
    const qrs = signal.events.filter(e=>e.kind.startsWith("qrs-"));
    // A premature beat may enter the window just before the next minute.
    assert.ok(qrs.length===80 || qrs.length===81,id);
    qrs.forEach((e,i)=>{
      if (e.kind==="qrs-narrow") assert.ok(Math.abs(e.tSec-qrs[0].tSec-0.75*i)<1e-6,id);
    });
    const index = qrs.findIndex(e=>e.kind==="qrs-wide");
    assert.ok(index>0);
    assert.ok(Math.abs(qrs[index+1].tSec-qrs[index-1].tSec-1.5)<1e-6,id);
  }
  const {events} = minute("vent.r-on-t");
  const pvc = events.find(e=>e.kind==="qrs-wide")!;
  const sinus = events.filter(e=>e.kind==="qrs-narrow" && e.tSec<pvc.tSec).at(-1)!;
  assert.ok(Math.abs(pvc.tSec-sinus.tSec-Number(pvc.meta?.couplingSec))<1e-6);
  assert.ok(events.some(e=>e.kind==="t-wave" && Math.abs(e.tSec-pvc.tSec)<1e-6));
});
