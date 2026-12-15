import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { physiology } from "@/lib/lounge/games/lead-ii/clinical";
import {
  drugObservation, drugRounds, drugStrip, gradeDrugRound, measuredRate, sampleDrugRound as sample,
} from "@/lib/lounge/games/lead-ii/drugRounds";
import { simulateMonitorWindow } from "@/lib/lounge/games/lead-ii/ecg/monitorInterventions";
import { medicationStatus } from "@/lib/lounge/games/lead-ii/medications";
import { act, advance, ecgSettings, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

const [epi, lido, amio, atropine, adenosine, aspirin, calcium, oxygen] = drugRounds;
const systolic = (p: Patient) => Number(physiology(p).pressure.split("/")[0]);
const events = (p: Patient) => simulateMonitorWindow(ecgSettings(p), p.time - 5, p.time, p.script).signal!.events;

test("eight unranked comparisons have one defensible prediction, two histories and source links", () => {
  assert.deepEqual(drugRounds.map(c => c.id),
    ["epi", "lidocaine", "amiodarone", "atropine", "adenosine", "aspirin", "calcium", "oxygen"]);
  // An independent reading of the visible questions and histories, mapped
  // to the final order after rearranging choices to remove a repeating key.
  const selected = [2, 1, 3, 1, 2, 3, 2, 3];
  for (const [i, card] of drugRounds.entries()) {
    assert.ok(!isScoreLevel(card.id));
    assert.deepEqual(card.lanes.map(l => l.label), ["A", "B"]);
    for (const lane of card.lanes) assert.ok(lane.history && lane.meds && lane.plan && lane.explain);
    assert.equal(new Set(card.choices).size, 3);
    assert.ok(card.question && card.why && card.monitor && card.limit);
    assert.ok(card.sources.length >= 2);
    for (const link of card.sources) assert.ok(link.label && new URL(link.href).protocol === "https:");
    for (const answer of [-1, 0, 1, 2, 3, NaN, Infinity, 0.5]) {
      assert.equal(gradeDrugRound(card, answer), answer === selected[i] - 1);
    }
  }
  assert.throws(() => sample(epi, 2, 0), RangeError);
  assert.throws(() => sample(amio, 0, NaN), RangeError);
  assert.throws(() => sample(lido, 0, 30, -1), RangeError);
});

test("seeking replays patient actions and matches continuous progression through all 16 trajectories", () => {
  for (const c of drugRounds) for (const [i, lane] of c.lanes.entries()) {
    const before = sample(c, i, -1);
    assert.equal(before.rhythm, lane.rhythm);
    assert.equal(before.drugs.find(d => d.id === c.id), undefined);
    const end = sample(c, i, c.duration);
    let p = act(before, c.id);
    assert.deepEqual(p, sample(c, i, 0));
    for (let t = 1; t <= c.duration; t++) {
      p = advance(p, 1);
      if (t === lane.stopAt) p = act(p, "stopInfusion");
      assert.deepEqual(sample(c, i, t), p, c.id + " " + lane.label + " +" + t);
      assert.ok(!p.caseId && p.outcome === "playing");
      assert.ok(p.spo2 >= 0 && p.spo2 <= 100);
      if (p.pulse) {
        const [s, d] = physiology(p).pressure.split("/").map(Number);
        assert.ok(s > d && d > 0);
      } else {
        assert.equal(physiology(p).pressure, "Failed");
      }
    }
    assert.deepEqual(p, end);
    assert.deepEqual(sample(c, i, c.duration + 10), end);
    assert.deepEqual(sample(c, i, -1), before);
  }
});

test("epinephrine during PEA has no false VR or ROSC and the circulating error produces actual ectopy", () => {
  const arrest = sample(epi, 0, 90);
  assert.ok(arrest.cpr && arrest.oxygen && !arrest.pulse);
  assert.equal(arrest.drugs[0].expected, true);
  assert.equal(measuredRate(epi, 0, 90), null);
  const error = sample(epi, 1, 12);
  assert.ok(systolic(error) > systolic(sample(epi, 1, -1)) + 80);
  assert.ok(medicationStatus(error)[0].risk);
  const bigeminy = sample(epi, 1, 25);
  assert.ok(events(bigeminy).some(e => e.kind === "pvc"));
  assert.equal(measuredRate(epi, 1, 19), null); // one short interval is insufficient
  const times = [...new Set(events(bigeminy).filter(e => ["qrs-wide", "qrs-narrow", "pvc"].includes(e.kind))
    .map(e => e.tSec))].sort((a, b) => a - b).slice(-5);
  assert.equal(times.length, 5);
  assert.equal(measuredRate(epi, 1, 25), Math.round(240 / (times[4] - times[0])));
});

test("lidocaine continuation, error, early interruption and residual toxicity are distinct", () => {
  assert.ok(sample(lido, 0, -1).consulted);
  assert.equal(sample(lido, 0, 89).rhythm, "vent.vtach-stable");
  assert.equal(sample(lido, 0, 90).rhythm, "sinus.normal");
  assert.equal(sample(lido, 0, 160, 20).rhythm, "vent.vtach-stable");
  assert.equal(measuredRate(lido, 0, 90), null);
  assert.equal(measuredRate(lido, 0, 97), 80);
  const late = sample(lido, 1, 150);
  assert.equal(late.rhythm, "sinus.bradycardia");
  assert.match(medicationStatus(late)[0].observation, /speech/);
  assert.ok(systolic(late) < 80);
  const interrupted = sample(lido, 1, 150, 45);
  assert.ok(medicationStatus(interrupted)[0].stopped);
  assert.equal(interrupted.rhythm, "sinus.normal");
  assert.ok(Math.abs(sample(lido, 1, 45).spo2 - sample(lido, 1, 44).spo2) <= 2);
  assert.match(medicationStatus(sample(lido, 1, 180, 155))[0].observation, /speech/);
  assert.doesNotMatch(medicationStatus(sample(lido, 1, 180, 15))[0].observation, /speech/);
  assert.ok(systolic(interrupted) > systolic(late) + 30);
  assert.equal(systolic(sample(lido, 1, 45, 45)), systolic(sample(lido, 1, 45)));
  assert.ok(systolic(sample(lido, 1, 46, 45)) < 90);
  assert.ok(!medicationStatus(sample(lido, 1, 44.75, 45))[0].stopped);
  assert.equal(medicationStatus(sample(lido, 1, 10, 0))[0].elapsed, 0);
});

test("amiodarone hypotension can precede conversion, and stopping is an actual patient action", () => {
  assert.equal(sample(amio, 0, 599).rhythm, "vent.vtach-stable");
  assert.equal(sample(amio, 0, 600).rhythm, "sinus.normal");
  assert.equal(sample(amio, 0, 630, 50).rhythm, "vent.vtach-stable");
  const fallen = sample(amio, 1, 60);
  assert.ok(systolic(fallen) < 80 && medicationStatus(fallen)[0].stopped);
  assert.equal(measuredRate(amio, 1, 60), 150);
  const unbroken = sample(amio, 1, 150, null);
  assert.ok(medicationStatus(unbroken)[0].running);
  assert.ok(systolic(sample(amio, 1, 150)) > systolic(unbroken) + 25);
  assert.equal(sample(amio, 1, 630, null).rhythm, "vent.vtach-stable");
});

test("atropine changes perfusion and detected rate in one lane only", () => {
  for (const i of [0, 1]) assert.equal(measuredRate(atropine, i, -1), 45);
  assert.equal(measuredRate(atropine, 0, 15), null);
  assert.equal(measuredRate(atropine, 0, 21), 80);
  assert.equal(measuredRate(atropine, 1, 21), 45);
  assert.ok(systolic(sample(atropine, 0, 21)) > systolic(sample(atropine, 1, 21)) + 20);
});

test("both adenosine traces pause, wait for new detections and diverge after one trial", () => {
  for (const i of [0, 1]) {
    assert.ok(sample(adenosine, i, -1).vagal);
    assert.equal(measuredRate(adenosine, i, 0), 150);
    assert.equal(measuredRate(adenosine, i, 1.25), null);
    assert.equal(measuredRate(adenosine, i, 3.15), null);
    assert.equal(sample(adenosine, i, 12).adenosine, 1);
  }
  assert.equal(measuredRate(adenosine, 0, 12), 80);
  assert.equal(measuredRate(adenosine, 1, 12), 150);
});

test("the allergy screen intercepts aspirin without creating an exposure or erasing the injury pattern", () => {
  const given = sample(aspirin, 0, 90);
  const held = sample(aspirin, 1, 90);
  assert.ok(given.aspirin && !held.aspirin);
  assert.equal(given.rhythm, "ischemia.inferior-stemi");
  assert.equal(held.rhythm, given.rhythm);
  assert.equal(held.drugs.length, 0);
  assert.match(held.message, /facial swelling/);
  assert.equal(measuredRate(aspirin, 0, 90), measuredRate(aspirin, 0, -1));
});

test("calcium response and persistent hyperkalemic changes differ on the generated signal", () => {
  for (const i of [0, 1]) {
    const p = sample(calcium, i, 59);
    assert.ok(p.consulted && p.pulse);
    assert.ok(events(p).some(e => e.kind === "qrs-wide"));
  }
  const improved = sample(calcium, 0, 65);
  assert.equal(improved.rhythm, "electrolyte.hyperk-peaked-t");
  assert.ok(events(improved).some(e => e.kind === "qrs-narrow"));
  assert.ok(events(sample(calcium, 1, 65)).some(e => e.kind === "qrs-wide"));
});

test("oxygen improves hypoxemia without implying bradycardia or ACS resolution", () => {
  assert.ok(sample(oxygen, 0, -1).spo2 < 90);
  assert.ok(sample(oxygen, 0, 20).spo2 > 90);
  assert.equal(measuredRate(oxygen, 0, 20), 45);
  assert.ok(sample(oxygen, 1, -1).spo2 > 95);
  assert.equal(sample(oxygen, 1, 45).rhythm, "ischemia.inferior-stemi");
});

test("paired practice reveals explanations, status and evidence after a prediction", () => {
  const load = createRequire(import.meta.url), css = load.extensions[".css"];
  load.extensions[".css"] = m => { m.exports = {}; };
  try {
    const { default: Rounds, Compare } = load("../../components/lounge/games/lead-ii/DrugRounds.tsx") as
      typeof import("../../components/lounge/games/lead-ii/DrugRounds");
    const noop = () => {};
    const menu = renderToStaticMarkup(createElement(Rounds, { back: noop, playerKey: "test", paused: false }));
    for (const card of drugRounds) {
      assert.ok(menu.includes(card.title));
      assert.ok(!menu.includes(card.why));
      for (const selected of [card.answer, (card.answer + 1) % card.choices.length]) {
        const html = renderToStaticMarkup(createElement(Compare, { card, selected, paused: false, next: noop, retry: noop }));
        assert.ok(html.includes('data-grade="' + (selected === card.answer ? "pass" : "miss") + '"'));
        for (const source of card.sources) assert.ok(html.includes(source.href));
        assert.ok(html.includes(card.why) && html.includes(card.monitor) && html.includes(card.limit));
        for (const lane of card.lanes) assert.ok(html.includes(lane.explain));
        assert.ok(html.includes('aria-label="Simulation time"'));
        assert.equal(html.includes("Stop here"), card.id === "amiodarone" || card.id === "lidocaine");
      }
    }
  } finally {
    if (css) load.extensions[".css"] = css;
    else delete load.extensions[".css"];
  }
});

test("single-lead snapshots preserve time, voltage and the current electrical segment", () => {
  for (const c of drugRounds) for (const i of [0, 1]) {
    for (const t of [-1, 0, 5, c.duration]) {
      const p = sample(c, i, t);
      const { points, lead } = drugStrip(c, i, t);
      const strip = simulateMonitorWindow(ecgSettings(p), p.time - 3, p.time, p.script);
      assert.equal(lead, "II");
      assert.notEqual(drugObservation(c, i, t), "Reassess the tracing");
      assert.ok(points.length > 0 && points.length <= 750);
      const offset = strip.samples.length - points.length;
      for (const [j, point] of points.entries()) {
        assert.ok(point.t >= 0 && point.t < 3);
        assert.ok(Math.abs(point.t - ((j + offset) / 250)) < 1e-8);
        assert.ok(Number.isFinite(point.mv) && Math.abs(point.mv) < 2);
        if (c !== adenosine || t < 3 || t >= 7) assert.equal(point.mv, strip.samples[j + offset].mv);
      }
    }
  }
  assert.equal(drugStrip(epi, 1, 18).points.length, 0);
  assert.equal(drugStrip(epi, 1, 19).points.length, 250);
  assert.equal(drugStrip(epi, 1, 19).points[0].t, 2);
  assert.match(drugObservation(epi, 0, 0), /artifact/);
  assert.match(drugObservation(epi, 1, 20), /bigeminy/);
  assert.match(drugObservation(lido, 1, 150), /bradycardia/);
  assert.equal(drugObservation(lido, 1, 150, 20), "Sinus rhythm");
});

test("adenosine displays the scripted pause through recovery, including the pre-action boundary", () => {
  for (const i of [0, 1]) {
    assert.deepEqual(drugStrip(adenosine, i, -1), drugStrip(adenosine, i, 0));
    const first = sample(adenosine, i, 0);
    assert.ok(first.pulse && first.script);
    assert.notEqual(drugObservation(adenosine, i, 0), "Transient pause");
    assert.equal(drugObservation(adenosine, i, 1), "Transient pause");
    assert.notEqual(drugObservation(adenosine, i, 4), "Transient pause");
    const prior = simulateMonitorWindow(ecgSettings(first), first.time + 1, first.time + 4, first.script);
    assert.deepEqual(drugStrip(adenosine, i, 4).points.map(p => p.mv), prior.samples.map(p => p.mv));
  }
});

test("calcium strips never cycle, conduction can improve without rate change or loss of peaked T waves", () => {
  assert.doesNotMatch(JSON.stringify(calcium), /cycl(?:e|ing)|compressed stages/i);
  for (const i of [0, 1]) for (let t = -1; t <= calcium.duration; t++) {
    const narrow = i === 0 && t >= 60;
    assert.ok(drugObservation(calcium, i, t).startsWith(narrow ? "Narrower QRS" : "Broad QRS"));
    const { points } = drugStrip(calcium, i, t);
    if (i === 0 && t === 60) {
      assert.equal(points.length, 0); // avoid backdating the narrower complex
      continue;
    }
    const beat = points.slice(-250);
    assert.equal(beat.length, 250);
    const active = beat.slice(20, 78).filter(p => p.mv !== 0);
    const qrsMs = active.length * 4;
    assert.ok(Math.abs(qrsMs - (narrow ? 96 : 192)) <= 4);
    assert.ok(Math.abs(beat[105].mv - 1.1) < 1e-6);
    assert.equal(beat[6].mv > 0.1, narrow);
    if (i !== 0 || t !== 61) assert.equal(measuredRate(calcium, i, t), 60);
  }
});
