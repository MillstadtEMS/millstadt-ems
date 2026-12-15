import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { HZ, rng, type Tap } from "../lib/ems-arcade/sim/core";
import { createStand, difficulty, radius, inReach, MAX_STAND_STEPS, stepStand, type Stand } from "../lib/ems-arcade/sim/stand";

function advanceTo(s: Stand, step: number) {
  while (!s.done && s.step < step) stepStand(s);
}

function perfectRun(seed: number, until: number, expert = false) {
  const s = createStand(seed, expert);
  while (!s.done && s.step < until) {
    const m = s.targets[s.next];
    const press = !m.fine && s.step === m.at + 7;
    stepStand(s, press ? { step: s.step, side: m.side, input: "touch" } : undefined);
  }
  return s;
}

test("Stand Clear — recorded steps preserve side, score and exact stopping step", () => {
  // Negative marks the left side. No target positions are read to play these back.
  const fixtures = [
    { seed: 0, input: "key", signed: [], score: 0, stop: 621 },
    { seed: 1, input: "touch", signed: [247,404,573,-734,-882,-1031,1189,-1351,1522], score: 9, stop: 2253 },
    { seed: 987654, input: "key", signed: [
      242,391,539,-722,-872,-1042,1214,-1354,1501,-1658,2046,-2216,
      2349,-2491,-2638,-2803,-2932,3094,-3251,3390,-3752,-3884,-4021,-4172,
    ], score: 24, stop: 4577 },
  ] as const;
  for (const { seed, input, signed, score, stop } of fixtures) {
    const s = createStand(seed);
    for (const step of signed) {
      advanceTo(s, Math.abs(step));
      stepStand(s, { step: s.step, side: step < 0 ? -1 : 1, input });
    }
    advanceTo(s, MAX_STAND_STEPS);
    assert.deepEqual([s.score, s.streak, s.longest, s.misses, s.step, s.done], [score, 0, score, 3, stop, true]);
    stepStand(s, { step: s.step, side: 1, input });
    assert.equal(s.step, stop);
  }
});

test("Stand Clear — route structure, unobstructed lookahead, sunrise, variants and hard bound", () => {
  const start = perfectRun(12345, 100 * HZ);
  assert.deepEqual([start.x, start.speed], [3600, 48]);
  const s = perfectRun(12345, MAX_STAND_STEPS + 1);
  assert.deepEqual([s.done, s.step, s.score, s.longest, s.misses], [true, MAX_STAND_STEPS, 981, 981, 0]);
  const first = s.targets[0].side;
  assert.deepEqual(s.targets.slice(0, 10).map(m => m.side * first), [1,1,1,-1,-1,-1,1,-1,1,-1]);
  assert.ok(s.targets[s.targets.length - 1].at >= s.step + 4 * HZ);
  assert.equal(new Set(s.targets.slice(0, 12).map(m => m.variant)).size, 12);
  assert.ok(s.targets.some(m => m.result === "passed"));
  const sides = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) {
    const route = perfectRun(seed, 30 * HZ);
    sides.add(route.targets.slice(10, 20).map(m => m.side).join());
  }
  assert.ok(sides.size >= 10, "seeds should not only mirror a fixed side sequence");
  for (const m of s.targets) {
    if (m.fine) assert.ok(m.at >= 25 * HZ);
    if (m.id === 0) continue;
    const prev = s.targets[m.id - 1];
    if (m.at >= 50 * HZ) {
      const sixths = Math.round(m.at * 11 / 120);
      assert.equal(m.at, Math.round(sixths * 120 / 11));
      assert.ok(m.x - prev.x > radius(s, m) + radius(s, prev), "reach windows cannot overlap");
      continue;
    }
    const t = prev.at / HZ;
    const dt = (m.at - prev.at) / HZ - (m.id % 10 ? 0 : 1.9);
    const gap = t < 100 ? 1.4 - 0.0078 * t : Math.max(0.42, 0.62 - 0.001 * (t - 100));
    assert.ok(dt >= 0.88 * gap - 0.5 / HZ && dt <= 1.12 * gap + 0.5 / HZ);
    assert.ok(m.x - prev.x > 10, "reach windows cannot overlap");
  }
});

test("Stand Clear — the first 50 seconds still match the original routes and judgments", () => {
  const hash = createHash("sha256");
  for (let seed = 1; seed <= 32; seed++) {
    const s = perfectRun(seed, 50 * HZ);
    hash.update(JSON.stringify(s.targets.filter(m => m.at < 50 * HZ)));
  }
  assert.equal(hash.digest("hex"), "8364af4cc4d91717a88c9ccfa44576f832d65d19e41ac36c97987334c8636220");
});

test("Stand Clear — gradual doubles and triplets, practice lead-in and a consistent beat", () => {
  for (const [second, level] of [[49, 0], [50, 1], [74, 1], [75, 2], [104, 2], [105, 3]]) {
    assert.equal(difficulty(perfectRun(1, second * HZ)), level);
  }
  for (const expert of [false, true]) {
    const s = perfectRun(12345, MAX_STAND_STEPS, expert);
    assert.ok(s.done && s.misses === 0 && s.targets.length < 1800);
    if (expert) {
      assert.equal(difficulty(createStand(1, true)), 3);
      assert.deepEqual(s.targets.slice(0, 4).map(m => m.at * m.side), [-262, 327, -393, 458]);
      assert.equal(s.targets[4].at, 524);
    }
    let doubles = 0, triplets = 0, rests = 0;
    for (let i = 1; i < s.targets.length; i++) {
      const m = s.targets[i], prev = s.targets[i - 1];
      if (!expert && m.at < 50 * HZ) continue;
      const delta = m.at - prev.at;
      assert.equal(m.at, Math.round(Math.round(m.at * 11 / 120) * 120 / 11));
      assert.ok(delta >= (prev.side === m.side ? 32 : 21));
      const recent = s.targets.slice(Math.max(0, i - 6), i + 1);
      assert.ok(recent.filter(n => n.side === m.side && m.at - n.at < HZ).length <= 3);
      if (delta <= 22) {
        assert.ok(expert || m.at >= 105 * HZ);
        triplets++;
      } else if (delta <= 33) doubles++;
      if (delta >= 1.9 * HZ) rests++;
    }
    assert.ok(doubles > 100 && triplets > 100 && rests > 100);
  }
});

test("Stand Clear — every playable note remains reachable through both ramps, even after a non-perfect hit", () => {
  for (const expert of [false, true]) {
    for (let seed = 1; seed <= 64; seed++) {
      for (const mode of ["touch", "key", "direct", "edges"]) {
        const s = createStand(seed, expert);
        const end = 125 * HZ;
        while (!s.done && s.step < end) {
          const m = s.targets[s.next];
          const input = mode === "key" || (mode === "edges" && m.id % 2) ? "key" : "touch";
          const lag = input === "key" ? 2 : 7;
          // Alternate late touches with early keys, including directly after
          // waving neighbors. Also exercise raw on-beat taps without any lag.
          const t = m.at / HZ;
          const speed = expert ? 48 + t * 0.1 : t <= 100 ? 24 + t * 0.24 : 48 + (t - 100) * 0.1;
          const edge = Math.floor(radius(s, m) * HZ / speed) - 1;
          const offset = mode === "direct" ? 0 : lag + (mode === "edges" ? (input === "key" ? -edge : edge) : 0);
          const tap = !m.fine && s.step === m.at + offset;
          if (tap) assert.ok(s.readyStep <= s.step, "recharge must not block the next playable note");
          stepStand(s, tap ? { step: s.step, side: m.side, input } : undefined);
          if (tap) assert.ok(m.result === "perfect" || m.result === "hit");
        }
        assert.equal(s.misses, 0, [seed, mode, expert, s.targets.find(m => m.result === "miss")?.id].join(" / "));
        assert.equal(s.step, end);
        assert.ok(s.targets.slice(0, s.next).every(m => !m.fine || m.result === "passed"));
        assert.equal(s.score, s.targets.slice(0, s.next).filter(m => !m.fine).length);
        if (mode === "direct") assert.ok(s.targets.some(m => m.result === "hit"));
      }
    }
  }
});

test("Stand Clear — touch, keyboard and visual windows, including the last legal late touch", () => {
  function hit(offset: number, input: Tap["input"]) {
    const s = createStand(1);
    const m = s.targets[0];
    advanceTo(s, m.at + offset);
    stepStand(s, { step: s.step, side: m.side, input });
    return s;
  }
  const s = createStand(1);
  const m = s.targets[0];
  advanceTo(s, m.at - 25);
  assert.ok(!inReach(s, m));
  stepStand(s);
  assert.ok(inReach(s, m));
  advanceTo(s, m.at + 24);
  assert.ok(inReach(s, m));
  stepStand(s);
  assert.ok(!inReach(s, m));
  assert.equal(hit(-18, "touch").lastAction, "empty");
  assert.equal(hit(-17, "touch").lastAction, "hit");
  assert.equal(hit(16, "touch").lastAction, "perfect");
  assert.equal(hit(17, "touch").lastAction, "hit");
  assert.equal(hit(31, "touch").score, 1);
  assert.equal(hit(32, "touch").misses, 1);
  assert.equal(hit(26, "key").score, 1);
  assert.equal(hit(27, "key").score, 0);
  assert.equal(hit(31, "key").score, 0);
  assert.equal(hit(11, "key").lastAction, "perfect");
  assert.equal(hit(12, "key").lastAction, "hit");
});

test("Stand Clear — a shared charge cannot be spent twice; refusal counts once, walking past is fine", () => {
  for (const correct of [true, false]) {
    const s = createStand(1);
    advanceTo(s, 247);
    const left = { step: s.step, side: -1, input: "touch" } as const;
    const right = { ...left, side: 1 } as const;
    stepStand(s, correct ? [right, left] : [left, right]);
    assert.equal(s.score, correct ? 1 : 0);
    assert.equal(s.readyStep, 247 + (correct ? 27 : 58));
    stepStand(s, { ...right, step: s.step });
    assert.equal(s.score, correct ? 1 : 0);
  }
  const s = perfectRun(12345, 4297);
  const m = s.targets[s.next];
  assert.ok(m.fine);
  const waiting = structuredClone(s);
  stepStand(s, { step: s.step, side: m.side, input: "touch" });
  assert.equal(s.lastAction, "refused");
  advanceTo(s, m.at + HZ / 2);
  advanceTo(waiting, m.at + HZ / 2);
  assert.deepEqual([s.misses, s.streak, s.score, s.longest], [1, 0, 24, 24]);
  assert.deepEqual([waiting.misses, waiting.streak, waiting.score, waiting.longest], [0, 24, 24, 24]);
  assert.equal(waiting.targets[m.id].result, "passed");
});

// Synthetic timing distributions for regression checks, not measured demographics.
// A sum of twelve uniforms approximates normal timing error without transcendentals.
function simulated(seed: number, jitterMs: number, wrongSide: number, wavesAt: number, lagMs = 80) {
  const s = createStand(seed);
  const random = rng(seed ^ 0xf137943d);
  let queued: Tap | undefined;
  let index = -1;
  while (!s.done && s.step < MAX_STAND_STEPS) {
    if (jitterMs === 0) {
      // Hammer the correct side ten times per second after the first center cue.
      const press = s.step >= 247 && (s.step - 247) % 12 === 0;
      stepStand(s, press ? { step: s.step, side: s.targets[s.next].side, input: "touch" } : undefined);
      continue;
    }
    if (index !== s.next) {
      index = s.next;
      const m = s.targets[index];
      let z = -6;
      for (let i = 0; i < 12; i++) z += random();
      const side = random() < wrongSide ? m.side === 1 ? -1 : 1 : m.side;
      const step = m.at + Math.round((lagMs + jitterMs * z) * HZ / 1000);
      queued = m.fine && random() >= wavesAt ? undefined : { step, side, input: "touch" };
    }
    stepStand(s, queued?.step === s.step ? queued : undefined);
  }
  assert.ok(s.done && s.misses === 3);
  return s;
}

test("Stand Clear — 12,000 simulated runs track early cohorts, the rhythm ramp and latency cost", () => {
  const n = 2000;
  for (const [jitter, sideError, waveError, expectedScore, expectedSeconds, lag] of [
    [86, 0.004, 0.04, 34, 54, 80],
    [65, 0.004, 0.04, 56, 83, 80],
    [45, 0.003, 0.03, 83, 106, 80],
    [32, 0.001, 0.01, 105, 119, 80],
    [0, 0, 0, 13, 25, 80],
    [65, 0.004, 0.04, 26, 43, 140], // +60 ms cancels the touch adjustment
  ]) {
    let score = 0, seconds = 0, dawn = 0;
    for (let i = 0; i < n; i++) {
      const s = simulated(Math.imul(i + 1, 0x5373842f), jitter, sideError, waveError, lag);
      score += s.score;
      seconds += s.step / HZ;
      if (s.step >= 100 * HZ) dawn++;
    }
    assert.ok(Math.abs(score / n - expectedScore) < 5, "mean score " + score / n);
    assert.ok(Math.abs(seconds / n - expectedSeconds) < 6, "mean time " + seconds / n);
    if (jitter === 65 && lag === 80) assert.ok(dawn / n > 0.10 && dawn / n < 0.18);
  }
});
