import assert from "node:assert/strict";
import test from "node:test";

import { HZ, rng, type Tap } from "../lib/ems-arcade/sim/core";
import {
  createScene, FLIGHT_LIMIT, isStopper, MAX_AIM, MIN_AIM,
  SCENE_WIDTHS, stepScene, type Scene, type SceneKind,
} from "../lib/ems-arcade/sim/scene";

function press(s: Scene): Tap {
  return { step: s.step, side: 1, input: "touch" };
}

test("a tap locks the power visible at its step even after a long idle", () => {
  const s = createScene(7);
  assert.equal(s.aim, 40);
  assert.equal(s.y, 12);
  assert.equal(createScene(7, -1).aim, MIN_AIM);
  assert.equal(createScene(7, 89).aim, MAX_AIM);
  for (const target of [0, 48, 96, 144, 192, 72000]) {
    while (s.step < target) stepScene(s);
    const phase = target % 192;
    assert.equal(s.power, Math.min(phase, 192 - phase) / 96);
    const skipped = createScene(7);
    skipped.step = target;
    const live = structuredClone(s);
    stepScene(skipped, press(skipped));
    stepScene(live, press(live));
    assert.deepEqual(skipped, live);
    assert.equal(live.launchStep, target);
  }
});

test("recorded flights keep their distance, stopping point and ending", () => {
  for (const [seed, aim, taps, distance, step, ending] of [
    [7919, 37, [17, 188, 1274], 1295, 1656, "pool"],
    [15838, 29, [34, 191], 592, 949, "mud"],
    [23757, 21, [51, 179], 474, 563, "stairs"],
    [31676, 38, [68, 327, 1126], 1731, 1914, "paperwork"],
    [87109, 32, [87, 335], 558, 592, "dog"],
    [102947, 41, [21, 215, 931, 1839, 2883, 3682, 4748], 4228, 5005, "stairs"],
  ] as const) {
    const s = createScene(seed, aim);
    for (let i = 0; i < step; i++) stepScene(s, taps.some(t => t === i) ? press(s) : undefined);
    assert.deepEqual([s.score, s.step, s.ending, s.done], [distance, step, ending, true]);
    const stopped = structuredClone(s);
    stepScene(s, press(s));
    assert.deepEqual(s, stopped);
  }
});

test("gaps, width, launch buffer and stopper limit hold across road batches", () => {
  const kinds = new Set<SceneKind>();
  for (let seed = 1; seed <= 150; seed++) {
    const s = createScene(seed * 7919);
    for (let i = 0; i < 6; i++) {
      s.x = s.objects[s.objects.length - 1].x - 200;
      stepScene(s, press(s));
    }
    let prior = 150;
    let consecutive = 0;
    for (const o of s.objects) {
      const start = o.x - o.width / 2;
      const gap = start - prior;
      assert.ok(gap >= 18 && gap <= 36);
      assert.equal(o.width, SCENE_WIDTHS[o.kind]);
      if (isStopper(o.kind)) {
        assert.ok(start >= 320);
        assert.ok(++consecutive <= 2);
      } else consecutive = 0;
      kinds.add(o.kind);
      prior = start + o.width;
    }
  }
  assert.deepEqual(kinds, new Set(Object.keys(SCENE_WIDTHS)));
});

// Arrange a contact at the next step. Horizontal speed is one foot per step.
function land(kind: SceneKind, offset = 0, bounces = 0) {
  const s = createScene(1);
  s.objects[0] = { kind, x: 150, width: SCENE_WIDTHS[kind] };
  Object.assign(s, { launched: true, x: 149 + offset, y: 0.1, vx: HZ, vy: -49.4, coffee: false, bounces });
  stepScene(s);
  return s;
}

test("the 3 ft margin is inclusive on each side and each booster does its own job", () => {
  for (const side of [-1, 1]) {
    assert.equal(land("mud", side * 16).ending, "mud");
    assert.equal(land("mud", side * 16.01).lastHit, "ground");
  }
  assert.equal(land("trampoline").vy, 84.5);
  assert.equal(land("house").vy, 85);
  for (const [kind, duration, lift] of [["skate", 96, 40], ["cot", 144, 52], ["meal", 36, 90]] as const) {
    const s = land(kind);
    assert.equal(s.ride, kind);
    assert.equal(s.rideLeft, duration);
    for (let i = 0; i < duration; i++) stepScene(s);
    assert.equal(s.ride, null);
    assert.equal(s.vy, lift);
    assert.equal(s.x === 150, kind === "meal");
  }
});

test("coffee refills on alternate objects, holds one cup and cannot stack", () => {
  for (let i = 0; i < 6; i++) {
    const s = land("trampoline", 0, i);
    assert.equal(s.coffee, i % 2 === 1);
    const vy = s.vy;
    const vx = s.vx;
    stepScene(s, press(s));
    assert.equal(s.coffee, false);
    if (i % 2 === 1) {
      assert.equal(s.vy, 70 + 0.3 * vy - 72 / HZ);
      assert.equal(s.vx, (vx + 38) * (1 - 0.03 / HZ));
    }
    const spent = structuredClone(s);
    stepScene(s, press(s));
    stepScene(spent);
    assert.deepEqual(s, spent);
  }
});

test("a slow slide stops on paperwork, and a flight cannot run indefinitely", () => {
  const s = createScene(93);
  Object.assign(s, { launched: true, x: 5, y: 0, vx: 15, vy: 0 });
  for (let i = 0; i < 20; i++) stepScene(s);
  assert.equal(s.ending, "paperwork");
  assert.equal(s.score, Math.floor(s.x));
  const long = createScene(5);
  stepScene(long, press(long));
  long.step = FLIGHT_LIMIT - 1;
  stepScene(long);
  assert.equal(long.ending, "paperwork");
});

type Pilot = "first" | "regular" | "practiced";

function simulate(pilot: Pilot, roll: () => number) {
  const aim = pilot === "practiced" ? 27 + Math.floor(19 * roll()) : 40;
  const s = createScene(1 + Math.floor(0x100000000 * roll()), aim);
  const minPower = pilot === "first" ? 0 : pilot === "regular" ? 0.5 : 0.85;
  s.step = Math.round(96 * (minPower + (1 - minPower) * roll()));
  stepScene(s, press(s));
  let nextSip = 8 + roll() * 120;
  const height = 12 + roll() * 16;
  for (let i = 1; i < FLIGHT_LIMIT && !s.done; i++) {
    let drink = false;
    if (s.coffee && !s.ride) {
      if (pilot === "first") {
        // Sip shortly after launch, then at intervals regardless of terrain.
        drink = i >= nextSip;
        if (drink) nextSip = i + 120 + roll() * 360;
      } else if (pilot === "regular" && s.vy <= 0 && s.y < height) {
        // Hold off if a nearby booster looks promising.
        const o = s.objects[s.next];
        drink = isStopper(o.kind) || o.x - s.x >= 22 || s.y === 0;
      } else if (pilot === "practiced" && s.vy <= 0 && s.y < height / 2) {
        // Approximate touchdown ignoring drag. Wait for the last few feet.
        const landing = s.x + s.vx * (s.vy + Math.sqrt(s.vy * s.vy + 144 * s.y)) / 72;
        let index = s.next;
        while (landing > s.objects[index].x + s.objects[index].width / 2 + 3) index++;
        const o = s.objects[index];
        drink = landing < o.x - o.width / 2 - 7 || isStopper(o.kind);
      }
    }
    stepScene(s, drink ? press(s) : undefined);
  }
  assert.ok(s.done && s.ending && s.step - s.launchStep < FLIGHT_LIMIT);
  assert.equal(s.score, Math.floor(s.x));
  return s;
}

test("seeded cohorts approach the launch, tower, streetlight and mile targets", t => {
  const count = 20000;
  const median = (values: number[]) => values.sort((a, b) => a - b)[count / 2];
  for (const [pilot, feet, seconds, tower, streetlight, mile] of [
    ["first", 798, 9.5, 39, 100 / 19, 100 / 800],
    ["regular", 1070, 12.5, 54, 100 / 12, 100 / 190],
    ["practiced", 1392, 14.2, 69, 100 / 6, 100 / 86],
  ] as const) {
    const roll = rng(987654);
    const scores: number[] = [];
    const durations: number[] = [];
    for (let i = 0; i < count; i++) {
      const s = simulate(pilot, roll);
      scores.push(s.score);
      durations.push((s.step - s.launchStep) / HZ);
    }
    const reach = (x: number) => 100 * scores.filter(v => v >= x).length / count;
    const distance = median(scores);
    const elapsed = median(durations);
    t.diagnostic(`${count} ${pilot}: ${distance} ft in ${elapsed.toFixed(1)}s, ${reach(1000)}% / ${reach(2640)}% / ${reach(5280)}%`);
    assert.ok(Math.abs(distance - feet) <= 0.12 * feet);
    assert.ok(Math.abs(elapsed - seconds) <= 2);
    assert.ok(Math.abs(reach(1000) - tower) < 7);
    assert.ok(Math.abs(reach(2640) - streetlight) < 3.5);
    assert.ok(Math.abs(reach(5280) - mile) < Math.max(0.15, mile * 0.8));
  }
});
