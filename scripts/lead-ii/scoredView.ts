import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acquire12, acquireStrip } from "../../components/lounge/games/lead-ii/paperData";
import { SignalRing } from "../../components/lounge/games/lead-ii/monitorSignal";
import { CASES, SETTINGS } from "../../lib/lounge/games/lead-ii/clinical";
import { act, advance, createPatient, type Patient } from "../../lib/lounge/games/lead-ii/patient";
import { displayNameFor } from "../../lib/lounge/games/lead-ii/levels/rhythmDisplay";

// Load the actual UI under tsx. Only CSS Modules need a Node adapter.
// Preserve authored class names so hidden elements are checked as well.
function components() {
  const load = createRequire(import.meta.url);
  const original = load.extensions[".css"];
  load.extensions[".css"] = (module, path) => {
    const names = readFileSync(path, "utf8").matchAll(/\.([A-Za-z][\w-]*)/g);
    module.exports = Object.fromEntries(Array.from(names, ([, name]) => [name, name]));
  };
  try {
    const { default: Console } = load("../../components/lounge/games/lead-ii/Console.tsx") as
      typeof import("../../components/lounge/games/lead-ii/Console");
    const { default: Paper } = load("../../components/lounge/games/lead-ii/Paper.tsx") as
      typeof import("../../components/lounge/games/lead-ii/Paper");
    const { default: Debrief } = load("../../components/lounge/games/lead-ii/Debrief.tsx") as
      typeof import("../../components/lounge/games/lead-ii/Debrief");
    return { Console, Paper, Debrief };
  } finally {
    if (original) load.extensions[".css"] = original;
    else delete load.extensions[".css"];
  }
}

const { Console, Paper, Debrief } = components();
const forbidden = /\b(?:vf|vfib|vt|pea|svt|avnrt|af|afib|rvr|stemi|chb)\b|fibrillation|tachycardia|bradycardia|torsades|heart block|asystole|hyperkalemia|sinus rhythm|pulseless electrical activity|lead motion artifact|interpretationHints|data-(?:answer|diagnosis|rhythm|correct)=/i;
function checkMarkup(html: string, patient: Patient, surface: string) {
  const scenario = patient.scenario!;
  const lower = html.toLowerCase();
  const found = [scenario.diagnosis, scenario.rhythm, patient.rhythm, displayNameFor(patient.rhythm)]
    .find(term => lower.includes(term.toLowerCase())) ?? forbidden.exec(html)?.[0];
  assert.equal(found, undefined, "Call " + scenario.id + " exposed " + found + " in " + surface);
}

function monitor(initial: Patient, guided = false) {
  return renderToStaticMarkup(createElement(Console, {
    initial, guided, paused: false, quit() {}, finish() {},
  }));
}

test("actual scored monitor markup, including hidden text, titles and ARIA, withholds every case answer", () => {
  assert.ok(CASES.length >= 13);
  for (const scenario of CASES) {
    const onScene = createPatient(97, scenario.id);
    const connected = act(onScene, "connect");
    const assessed = act(connected, "assess");
    const pulse = act(assessed, "pulse");
    for (const p of [onScene, connected, assessed, pulse, act(pulse, "impression", 0)]) {
      assert.equal(p.outcome, "playing");
      const html = monitor(p);
      assert.match(html, /<canvas\b/);
      assert.match(html, /role="status"/);
      assert.ok(!html.includes('aria-label="Rhythm"'), "Free Monitor selector must stay unmounted");
      checkMarkup(html, p, "monitor");
      if (scenario.id === "01") checkMarkup(monitor(p, true), p, "walkthrough");
    }
    // A real finished call is a positive control for the diagnostic text.
    const ended = advance(onScene, scenario.deadline);
    const review = renderToStaticMarkup(createElement(Debrief, {
      result: { patient: ended, sheets: [] }, quit() {}, again() {}, nextLabel: "Run again",
    }));
    assert.ok(review.includes(scenario.diagnosis), "Missing debrief diagnosis for " + scenario.id);
  }
});

test("actual strip and 12-lead paper render lead labels but no answer across all scored patients", () => {
  for (const scenario of CASES) {
    const connected = act(createPatient(51, scenario.id), "connect");
    const stable = connected.motion ? act(connected, "leads") : connected;
    const p = advance(act(stable, "twelve"), SETTINGS.twelveSec);
    assert.equal(p.outcome, "playing");
    assert.ok(p.twelve);
    const ring = new SignalRing();
    ring.update(p, "II");
    for (const sheet of [acquireStrip(ring.strip(10)), acquire12(p)]) {
      const html = renderToStaticMarkup(createElement(Paper, { sheet }));
      assert.match(html, /<svg\b/);
      assert.ok(html.includes(">II</text>"));
      if (sheet.kind === "12-lead") assert.ok(html.includes(">V6</text>"));
      checkMarkup(html, p, sheet.kind);
    }
  }
});

test("monitor separates missing measurements, cuff acquisition and stale pressure", () => {
  const disconnected = monitor(createPatient(23, "01"));
  assert.match(disconnected, /Leads off/);
  assert.equal((disconnected.match(/<b>—<\/b>/g) ?? []).length, 5);
  const connected = advance(createPatient(23), 12);
  const acquiring = act(connected, "bp");
  const starting = monitor(acquiring);
  assert.match(starting, /Live measurements/);
  assert.match(starting, /Measuring/);
  assert.match(starting, /<b>12s<\/b>/);
  const done = advance(acquiring, SETTINGS.bpSec);
  assert.ok(done.nibpAt != null);
  assert.ok(monitor(done).includes("<b>" + done.nibp + "</b>"));
  assert.match(monitor({...done,nibpStale:true}), /NIBP\*.*Repeat 00:00/);
});
