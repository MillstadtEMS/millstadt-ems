import assert from "node:assert/strict";
import test from "node:test";
import { disarmOnPause, onInterruption } from "@/components/lounge/games/lead-ii/interruption";
import { Screen } from "@/components/lounge/games/lead-ii/Sweep";
import { DX, HZ, scale } from "@/components/lounge/games/lead-ii/monitorSignal";
import { act, advance, createPatient, SETTINGS } from "@/lib/lounge/games/lead-ii/patient";

test("background, interruption, tab loss and page freeze only suspend and clean up on unmount", () => {
  const host = new EventTarget();
  const page = Object.assign(new EventTarget(), { hidden: false });
  let stops = 0;
  const release = onInterruption(() => { stops++; }, host, page);
  for (const type of ["blur", "pagehide", "lead-ii-audio-interruption"]) host.dispatchEvent(new Event(type));
  page.dispatchEvent(new Event("freeze"));
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(stops, 5);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  host.dispatchEvent(new Event("pageshow"));
  host.dispatchEvent(new Event("focus"));
  release();
  host.dispatchEvent(new Event("blur"));
  page.dispatchEvent(new Event("freeze"));
  assert.equal(stops, 5);
});

test("pausing while charging, armed or waiting for a synchronized trigger disarms before another frame", () => {
  const normal = createPatient(3);
  const charging = act(act(normal, "sync"), "charge");
  const armed = advance(charging, SETTINGS.chargeSec);
  const waiting = act(armed, "shock");
  assert.equal(charging.charge, "charging");
  assert.equal(armed.charge, "ready");
  assert.equal(waiting.charge, "pending");
  assert.ok(waiting.effect && waiting.effect.trigger > waiting.time);
  const noMarker = act(advance(act(act(createPatient(3, undefined, "vent.vfib"), "sync"), "charge"), SETTINGS.chargeSec), "shock");
  assert.equal(noMarker.charge, "pending");
  assert.equal(noMarker.effect, undefined);
  for (const before of [charging, armed, waiting, noMarker]) {
    const held = disarmOnPause(before);
    assert.equal(held.time, before.time);
    assert.equal(held.charge, "off");
    assert.equal(held.effect, undefined);
    assert.equal(held.script, undefined);
    assert.equal(disarmOnPause(held), held);
    const resumed = advance(held, 60);
    assert.equal(resumed.charge, "off");
    assert.equal(resumed.shockAt, undefined);
    assert.equal(resumed.rhythm, before.rhythm);
    assert.ok(resumed.events.every(event => !/J delivered/.test(event.label)));
  }
});

test("interruption preserves CPR, pacing, recorded treatments and measured time", () => {
  const start = advance(createPatient(9), 12);
  const pacing = act(act(start, "pace"), "current", 75);
  const cpr = act(start, "cpr");
  const delivered = act(advance(act(start, "charge"), SETTINGS.chargeSec), "shock");
  assert.equal(delivered.charge, "off");
  assert.ok(delivered.effect);
  for (const p of [start, pacing, cpr, delivered]) assert.equal(disarmOnPause(p), p);
  assert.equal(advance(disarmOnPause(cpr), 2).compressed, 2);
  assert.equal(advance(disarmOnPause(pacing), 2).current, pacing.current);
});

test("the canvas redraws a held snapshot at new widths and pixel densities without ticking or stretching the strip", t => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  const viewport = { devicePixelRatio: 1 };
  Object.defineProperty(globalThis, "window", { configurable: true, value: viewport });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  });
  const samples: [number,number][] = [];
  const ctx = {
    canvas: { width: 0, height: 0, getContext: () => ctx },
    beginPath() {}, clearRect() { samples.length = 0; }, stroke() {}, setTransform() {},
    lineTo(x:number,y:number) { samples.push([x,y]); },
  };
  const warnings: boolean[] = [];
  const screen = new Screen(ctx.canvas as unknown as HTMLCanvasElement, true, on => warnings.push(on));
  screen.resize(390,190);
  const settings = { frozen:true, gain:10, lead:"II" as const };
  screen.frame(advance(createPatient(7),12),settings);
  const kept = screen.strip();
  const original = samples.slice();
  const head = screen.ring.head;
  assert.ok(kept.points.length && original.length);
  assert.equal(HZ * DX, 100);
  assert.equal(scale(10), 40);
  for (const [width,height,density] of [[844,180,2], [320,150,3], [820,256,1.25], [390,190,1]]) {
    viewport.devicePixelRatio = density;
    screen.resize(width,height);
    assert.equal(ctx.canvas.width, Math.round(width*density));
    assert.equal(ctx.canvas.height, Math.round(height*density));
    assert.equal(screen.ring.head, head);
    assert.equal(samples.length, Math.floor(width / DX) - Math.ceil(25 / DX));
    assert.ok(samples.every(([x,y]) => x>=0 && x<width && y>=0 && y<height));
    assert.deepEqual(screen.strip(), kept);
  }
  assert.deepEqual(samples, original);
  screen.frame(advance(createPatient(7),16),settings);
  assert.notEqual(screen.ring.head, head);
  screen.resize(768,240);
  assert.deepEqual(screen.strip(), kept);
  assert.notDeepEqual(screen.strip(6,true), kept);
  screen.resize(320,80);
  assert.equal(warnings.at(-1), true);
  assert.deepEqual(screen.strip(), kept);
  screen.resize(320,300);
  assert.equal(warnings.at(-1), false);
  assert.deepEqual(screen.strip(), kept);
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EcgGrid } from "@/components/lounge/games/lead-ii/Sweep";
import { createRequire } from "node:module";
import { SignalRing } from "@/components/lounge/games/lead-ii/monitorSignal";
import { acquireStrip } from "@/components/lounge/games/lead-ii/paperData";
function rateComponents(){
  const load = createRequire(import.meta.url);
  const prev = load.extensions[".css"];
  load.extensions[".css"] = m=>{m.exports={};};
  try {
    return {
      intervalsForRate:(load("../../components/lounge/games/lead-ii/RateLesson.tsx") as typeof import("@/components/lounge/games/lead-ii/RateLesson")).intervalsForRate,
      Paper:(load("../../components/lounge/games/lead-ii/Paper.tsx") as typeof import("@/components/lounge/games/lead-ii/Paper")).default,
    };
  } finally { if(prev) load.extensions[".css"]=prev; else delete load.extensions[".css"]; }
}
import { readFileSync } from "node:fs";

test("IV/IO keyboard shortcuts follow the visible panels in calls and Free Monitor", () => {
  const load = createRequire(import.meta.url);
  const previous = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const {default: Monitor, callPanels} = load("../../components/lounge/games/lead-ii/Console.tsx") as typeof import("@/components/lounge/games/lead-ii/Console");
    const common = ["Patient", "Defib", "Pacer", "Drugs", "Monitor"];
    assert.deepEqual(callPanels, [...common, "IV/IO"]);
    for (const initial of [createPatient(1, "02"), createPatient(1)]) {
      const html = renderToStaticMarkup(createElement(Monitor, {
        initial, guided:false, paused:false, finish:()=>{}, quit:()=>{},
      }));
      const panels = initial.caseId ? callPanels : [...common, "Source", "IV/IO"];
      // Check the printed key, the accessible shortcut and the panel name together.
      const shortcuts = Array.from(html.matchAll(/aria-keyshortcuts="(\d+)"[^>]*><svg\b[^>]*aria-hidden="true"[^>]*>.*?<\/svg>([^<]+)<kbd aria-hidden="true">(\d+)<\/kbd><\/button>/g),
        match => [match[1], match[2], match[3]]);
      assert.deepEqual(shortcuts, panels.map((panel,i) => [String(i+1), panel, String(i+1)]));
    }
  } finally {
    if (previous) load.extensions[".css"] = previous;
    else delete load.extensions[".css"];
  }
});

test("both live plots share the calibrated 25 mm/s time base and 5-by-5 grid at 10 mm/mV", () => {
  const unit = DX * HZ * 0.04;
  assert.equal(unit, 4);
  assert.equal(unit * 10, scale());
  for (const paper of [true,false]) {
    const svg = renderToStaticMarkup(createElement(EcgGrid,{paper}));
    assert.match(svg, /data-ecg-grid="live"/);
    assert.match(svg, /width="20" height="20" patternUnits="userSpaceOnUse"/);
    assert.doesNotMatch(svg,/viewBox/);
    for (const n of [0,1,2,3,4,5]) {
      assert.ok(svg.includes("M"+unit*n+" 0V20"));
      assert.ok(svg.includes("M0 "+unit*n+"H20"));
    }
  }
});

test("Check rate opens a full ten-second capture, ties each caliper to the recorded clock and distinguishes rolling rate", () => {
  const {Paper,intervalsForRate}=rateComponents();
  for(const rhythm of ["sinus.normal","atrial.fib","vent.pea","vent.asystole","vent.vfib"] as const) {
    const ring = new SignalRing();
    const p = {...createPatient(1,undefined,rhythm),time:15.128};
    const rate = ring.update(p,"II");
    const strip = ring.strip(10,10+1/HZ);
    const sheet = acquireStrip(strip);
    assert.equal(sheet.duration,10);
    const times = ring.recentQrs().map(t=>Math.round((t-strip.points[0].t)*1000));
    const calc = intervalsForRate(times);
    assert.equal(calc?.rate ?? 0,rate);
    if (rhythm === "vent.vfib" || rhythm === "vent.asystole") {
      assert.equal(calc,null);
      continue;
    }
    assert.ok(calc && times[0]>=0);
    if (rhythm === "sinus.normal") assert.equal(calc.rate,80);
    if (rhythm === "vent.pea") assert.equal(p.pulse,false);
    if (rhythm === "atrial.fib") assert.ok(new Set(calc.intervals).size>1);
    const marks = times.slice(-2);
    const html = renderToStaticMarkup(createElement(Paper,{sheet,initialMarks:marks}));
    assert.ok(html.includes("Caliper A, "+marks[0]+" milliseconds") && html.includes("Caliper B, "+marks[1]+" milliseconds"));
    assert.ok(html.includes(calc.intervals.at(-1)+" ms"));
    assert.equal(ring.head, Math.floor(p.time*HZ));
  }
  assert.equal(intervalsForRate([300,300]),null);
  assert.equal(intervalsForRate([]),null);
  assert.equal(intervalsForRate([120,920])?.rate,75);
});

test("the simulator uses Ten Eight artwork independently of its host site", () => {
  for (const file of ["Crest.tsx","TitleSequence.tsx","LeadIIApp.tsx","Scores.tsx","Paper.tsx","AnswerFeedback.tsx"]) {
    const text = readFileSync("components/lounge/games/lead-ii/"+file,"utf8");
    assert.doesNotMatch(text,/millstadt|lead-ii-pads|kelari/i);
    if (file==="Crest.tsx" || file==="TitleSequence.tsx") assert.ok(text.includes("/lounge/games/lead-ii/app-512.png"));
    if (file==="LeadIIApp.tsx" || file==="TitleSequence.tsx") assert.ok(text.includes("/lounge/games/lead-ii/ten-eight-header-night.png"));
  }
  for (const [file,w,h] of [["app-512.png",512,512],["ten-eight-header-night.png",750,120]] as const) {
    const image = readFileSync("public/lounge/games/lead-ii/"+file);
    assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[w,h]);
  }
});
