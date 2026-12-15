import assert from "node:assert/strict";
import { test } from "node:test";
import { Heat, idealMin, idealMax, redline } from "./engine";

const eighth = 201.168;
const quarter = 402.336;
const stock = [0, 0, 0];
const max = [3, 3, 3];

function race({
  distance = quarter,
  difficulty = 0,
  upgrades = stock,
  gearing = 0,
  auto = false,
  seed = 42,
  delay = 0.2,
  shift = 5300,
  boost = true,
  fps = 60,
} = {}) {
  const heat = new Heat(distance, difficulty, upgrades, gearing, auto, seed);
  heat.step(3 + delay);
  heat.press();
  for (let frame = 0; !heat.done && frame <= fps * 29; frame++) {
    if (shift && heat.me.rpm >= shift) heat.press();
    if (boost && !heat.usedBoost && heat.me.gear >= 2) heat.boost();
    heat.step(1 / fps);
  }
  assert(heat.done && heat.me.finish && heat.rival.finish);
  return heat;
}

test("countdown emits three amber lights then green even across long frames", () => {
  const heat = new Heat(quarter, 2, stock, 0, false, 4);
  heat.step(-1);
  heat.step(NaN);
  heat.step(Infinity);
  assert.equal(heat.time, -3);
  heat.step(0.6);
  assert.deepEqual(heat.cues.splice(0), ["amber"]);
  heat.step(2.4);
  assert.equal(heat.time, 0);
  assert.deepEqual(heat.cues.splice(0), ["amber", "amber", "green"]);
  heat.press();
  assert.equal(heat.reaction, 0);
  assert.equal(heat.me.gear, 1);
  assert.equal(heat.message, "PERFECT LAUNCH");
  heat.step(1);
  assert.equal(heat.message, "");
});

test("jumping never lets the player move before green or skip the penalty", () => {
  const heat = new Heat(quarter, 0, stock, 0, false, 5);
  heat.step(2.99);
  heat.press();
  assert(heat.falseStart);
  heat.step(0.76);
  heat.press();
  assert.equal(heat.me.gear, 0);
  assert.equal(heat.me.x, 0);
  heat.step(0.15);
  assert.equal(heat.me.gear, 1);
  assert.equal(heat.reaction, 0.85);
  assert(heat.me.x > 0);
  assert.equal(heat.cues.filter((c) => c === "launch").length, 1);
});

test("double launch taps are rejected and boost only fires once from second gear", () => {
  const heat = new Heat(quarter, 1, stock, 0, false, 4);
  heat.step(3);
  heat.press();
  heat.press();
  heat.boost();
  assert(!heat.usedBoost);
  assert.equal(heat.me.gear, 1);
  heat.step(1.7);
  assert(heat.me.rpm >= idealMin && heat.me.rpm <= idealMax);
  heat.press();
  assert.equal(heat.me.gear, 2);
  assert.equal(heat.perfects, 1);
  heat.boost();
  assert(heat.usedBoost);
  assert(heat.me.boosting > 0);
  heat.step(2);
  heat.boost();
  assert.equal(heat.me.boosting, 0);
  assert.equal(heat.cues.filter((c) => c === "boost").length, 1);
});

test("early, late and missed shifts cost time but all players can still finish", () => {
  const clean = race();
  assert.equal(clean.perfects, clean.me.gear - 1);
  assert(clean.perfects >= 4);
  for (const shift of [4200, 6200, 0]) {
    const rough = race({ shift });
    assert(rough.cues.includes("miss"));
    assert(rough.me.finish! > clean.me.finish!);
    assert(rough.me.rpm <= redline);
  }
  assert(race({ boost: false }).me.finish! > clean.me.finish!);
});

test("no launch times out as DNF, even in auto mode; completed races cannot change", () => {
  const heat = new Heat(eighth, 8, stock, 0, true, 19);
  heat.step(60);
  assert(heat.done && !heat.won);
  assert.equal(heat.time, 28);
  assert.equal(heat.me.finish, null);
  assert(heat.rival.finish);
  for (const result of [heat, race()]) {
    const frozen = JSON.stringify(result);
    result.press();
    result.boost();
    result.step(3);
    assert.equal(JSON.stringify(result), frozen);
  }
});

test("fixed-step physics reproduces identical results at 30, 60 and 144 Hz", () => {
  const baseline = race({ auto: true, boost: false, fps: 30 });
  for (const fps of [60, 144]) {
    const other = race({ auto: true, boost: false, fps });
    assert.deepEqual(other.me, baseline.me);
    assert.deepEqual(other.rival, baseline.rival);
    assert.equal(other.me.x, quarter);
    assert.equal(other.rival.x, quarter);
    assert(!Number.isInteger(other.me.finish! * 120));
  }
});

test("each upgrade improves the run and the shorter course favors short gearing", () => {
  for (const distance of [eighth, quarter]) {
    const base = race({ distance }).me.finish!;
    for (const upgrades of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]) {
      assert(race({ distance, upgrades }).me.finish! < base);
    }
    const short = race({ distance, gearing: -1 }).me.finish!;
    const tall = race({ distance, gearing: 1 }).me.finish!;
    assert(distance === eighth ? short < tall : tall < short);
  }
});

test("both distances let beginners win, reward upgrades, and allow a manual or auto championship", () => {
  for (const distance of [eighth, quarter]) {
    const gearing = distance === eighth ? -1 : 1;
    for (let i = 0; i < 24; i++) {
      const seed = Math.imul(1973582491, i);
      assert(race({ distance, seed, delay: 0.7, auto: true, boost: false }).won);
      assert(!race({ distance, seed, delay: 0.1, difficulty: 8, gearing }).won);
      for (const auto of [true, false]) {
        const heat = race({ distance, seed, difficulty: 8, upgrades: max, auto, gearing, delay: 0.15 });
        assert(heat.won);
        if (auto) assert.equal(heat.perfects, 0);
      }
    }
  }
});
