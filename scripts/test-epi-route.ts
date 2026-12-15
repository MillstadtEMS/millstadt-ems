// Local only. Run with node --import tsx --test scripts/test-epi-route.ts
import assert from "node:assert/strict";
import test from "node:test";
import { severityOf } from "../lib/epi-route/clinical";
import { ENGINE_VERSION, PASSED, SCORE, STREETS, TICKS_PER_SECOND } from "../lib/epi-route/config";
import { createPractice, createRun, send, step, totals, type Lane, type Run } from "../lib/epi-route/engine";
import { MAX_TAPE, replay, RUN_TICKS } from "../lib/epi-route/replay";
import { createRng } from "../lib/epi-route/rng";

const seeds = Array.from({ length: 64 }, (_, i) => Math.imul(i, 0x9e3779b9) >>> 0);
const lanes: Lane[] = [0, -1, 1];
type Driver = "expert" | "beginner" | "everyone";
type Move = { at: number; lane: Lane };

// Give every player the same steering. Find one lane around close pairs.
// A single lane change takes ten ticks. Allow enough time to cross two.
function directions(run: Run) {
  const roads = [...run.obstacles, ...run.kits].sort((a, b) => a.u - b.u);
  const moves: Move[] = [];
  for (let i = 0; i < roads.length; i++) {
    const group = [roads[i]];
    if (roads[i + 1] && roads[i + 1].u - roads[i].u < 270) group.push(roads[++i]);
    const free = lanes.filter(lane => !group.some(item => "kind" in item && item.lane === lane));
    assert.ok(free.length);
    assert.ok(group.length < 3);
    const kit = group.find(item => "takenAt" in item && free.includes(item.lane));
    moves.push({ at: group[0].u - 205, lane: kit?.lane ?? free[0] });
  }
  return moves;
}

function drive(seed: number, driver: Driver) {
  const run = createRun(seed);
  const random = createRng(seed ^ 0xf09c882d);
  const throws = new Map<number, number>();
  let moves: Move[] = [];
  while (run.phase !== "done") {
    if (run.tick >= RUN_TICKS) assert.fail("route exceeded its fixed duration");
    const move = moves[0];
    if (move && run.u >= move.at) {
      if (run.lane === move.lane) moves.shift();
      else send(run, "lane", Math.sign(move.lane - run.lane));
    }
    let readable = 0;
    for (const p of run.people) {
      // Count the full window even after a decision, as if nobody had been helped.
      if (p.revealed && p.u - run.u > PASSED) readable++;
      if (throws.get(p.id) === run.tick) send(run, "throw", p.id);
    }
    if (readable > 2) assert.fail("overlapping windows on street " + (run.street + 1) + ", seed " + seed);
    step(run);
    if (run.score < 0 || !Number.isInteger(run.score)) assert.fail("invalid score");
    for (const event of run.events) {
      if (event.type === "streetStart") {
        assert.equal(run.pens, 6);
        assert.equal(run.kits.length, STREETS[run.street].kits);
        assert.ok(run.people.every(p => Math.abs(p.w) > 100));
        assert.equal(new Set(run.people.map(p => Math.sign(p.w))).size, 2);
        const plan = STREETS[run.street];
        assert.equal(run.obstacles.length, plan.obstacles.length + plan.doubleGates);
        assert.equal(new Set(run.obstacles.map(o => o.u)).size, plan.obstacles.length);
        assert.equal(run.obstacles.some(o => o.pace > 0), run.street >= 3);
        const roster = STREETS[run.street].people.flat();
        assert.deepEqual(run.people.map(p => p.condition).sort(), roster.sort());
        moves = directions(run);
      }
      if (event.type === "revealed") {
        const p = event.person;
        const needed = severityOf(p.condition) !== 0;
        // A deliberately imperfect player, not measured human performance:
        // 80% sensitivity, 10% false positives, 1.2 to 2.1 seconds to respond.
        const willThrow = driver === "beginner" ? random() < (needed ? 0.8 : 0.1) : driver === "everyone" || needed;
        const delay = driver === "beginner" ? 72 + Math.floor(random() * 55) : 0;
        if (willThrow) throws.set(p.id, run.tick + delay);
      }
      if (event.type === "helped") {
        const base = SCORE.severity[event.severity];
        assert.ok(event.points >= base && event.points <= Math.round(base * 1.25 / 5) * 5 + 100);
      }
    }
  }
  assert.equal(run.tick, 222 * TICKS_PER_SECOND);
  const counts = totals(run);
  assert.equal(counts.bumps, 0, "no collision-free path demonstrated for seed " + seed);
  assert.equal(counts.needed, 44);
  assert.equal(counts.helped + counts.missed + counts.notNeeded + counts.goodCalls, 74);
  return run;
}

test("six timed streets, two-sided roster and strictly separated tiers", () => {
  assert.deepEqual(STREETS.map(s => {
    const roster = s.people.flat();
    return [s.seconds, s.speed, roster.length, roster.filter(p => severityOf(p) !== 0).length];
  }), [[26,150,5,3], [30,168,7,4], [34,186,10,6], [38,210,13,8], [44,240,17,10], [50,270,22,13]]);
  assert.deepEqual(STREETS[0].people.flat().map(severityOf).sort(), [0,0,1,2,3]);
  for (const tier of [1,2] as const) {
    const highest = Math.round(SCORE.severity[tier] * (1 + SCORE.sooner) / 5) * 5 + SCORE.streakMax;
    assert.ok(highest < SCORE.severity[tier === 1 ? 2 : 3]);
  }
  const practice = createPractice();
  assert.equal(practice.streetTicks, 15 * TICKS_PER_SECOND);
  assert.deepEqual(practice.people.map(p => severityOf(p.condition) > 0), [true, false]);
  assert.deepEqual(practice.obstacles.map(o => [o.kind, o.lane]), [["can", 0]]);
});

test("malformed tapes, nonnumeric actions and events past the finish cannot score", () => {
  for (const tape of [[0], [0, 0, 2], [0, 1, -1], [0, 2, 1], [-1, 0, 1],
    [0, "0", 1], [0, 0, 0.3], [RUN_TICKS, 0, 1], Array(MAX_TAPE + 3).fill(0)]) {
    assert.equal(replay(1, tape as number[]), null);
  }
  assert.equal(replay(-1, []), null);
});

function maximumScore() {
  let total = 0, streak = 0;
  for (const street of STREETS) {
    for (const id of street.people.flat()) {
      const tier = severityOf(id);
      if (!tier) { total += 50; continue; }
      const base = SCORE.severity[tier];
      total += base + Math.round(base / 20) * 5 + Math.min(100, 10 * streak++);
    }
    total += 500;
  }
  return total;
}

test("every sampled street is passable, replays are exact and careful beginners beat indiscriminate throws", t => {
  const beginners: number[] = [];
  const everyone: number[] = [];
  let wins = 0;
  for (const seed of seeds) {
    const expert = drive(seed, "expert");
    assert.equal(totals(expert).cleanStreets, 6);
    assert.equal(expert.score, maximumScore(), "check the pinned ceiling and review threshold for version " + ENGINE_VERSION);
    const beginner = drive(seed, "beginner");
    const all = drive(seed, "everyone");
    const repeated = replay(seed, beginner.tape);
    assert.ok(repeated);
    assert.deepEqual(totals(repeated), totals(beginner));
    assert.deepEqual(repeated.reports, beginner.reports);
    assert.deepEqual(repeated.tape, beginner.tape);
    beginners.push(beginner.score);
    everyone.push(all.score);
    if (beginner.score > all.score) wins++;
  }
  const mean = (scores: number[]) => scores.reduce((sum, n) => sum + n, 0) / scores.length;
  t.diagnostic(`${seeds.length} seeds, ${seeds.length * 6} distinct street samples, zero bumps, 100% replay agreement`);
  t.diagnostic(`Average points: beginner ${mean(beginners).toFixed(1)}, everyone ${mean(everyone).toFixed(1)}. Beginner won ${wins}/${seeds.length}.`);
  assert.ok(mean(beginners) > 2 * mean(everyone));
  assert.ok(wins >= seeds.length * 0.85);
});

test("Downtown practice goes directly to the last two streets", () => {
  const r = createRun(43, true);
  assert.equal(r.street, 4);
  while (r.phase !== "done") step(r);
  assert.deepEqual(r.reports.map(a=>a.name), STREETS.slice(-2).map(a=>a.name));
  assert.equal(totals(r).seconds,94);
  assert.equal(totals(r).missed,23);
});


test("extra throws cost more within a street, with a fresh start on the next", () => {
  const r = createRun(7);
  let extras = 0;
  while (r.phase !== "done") {
    step(r);
    for (const event of r.events) {
      if (event.type === "streetStart") extras = 0;
      if (event.type === "revealed") send(r, "throw", event.person.id);
      if (event.type === "notNeeded") {
        assert.equal(event.points, -200 - 100 * extras++);
        assert.equal(event.person.points, event.points);
      }
    }
  }
});
