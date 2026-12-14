import assert from "node:assert/strict";
import test from "node:test";
import { initialRound, nextRoundDelay, roundReducer, wave, PRACTICE_HITS, ROUND_MS } from "../lib/seasonal/snowballRound";

const start = (mode: "round" | "practice" = "round") =>
  roundReducer(initialRound, { type: "start", now: 0, mode, roll: 0 });
const tick = (game: typeof initialRound, now: number, roll = 0) =>
  roundReducer(game, { type: "tick", now, roll });
const toss = (game: typeof initialRound, now: number, index: number) =>
  roundReducer(game, { type: "throw", now, index });

test("one score per pop-up, bonus only in the windup, no late hits", () => {
  const round = start();
  const { windupAt, throwAt } = round.lanes[0]!;
  const hit = toss(round, windupAt - 1, 0);
  assert.equal(hit.score, 10);
  assert.equal(toss(hit, windupAt, 0).score, 10);
  assert.equal(toss(round, windupAt, 0).score, 20);
  assert.equal(toss(round, throwAt - 1, 0).score, 20);
  assert.equal(toss(round, throwAt, 0).score, 0);
  assert.equal(toss(round, 500, 1).score, 0);
});

test("an unanswered throw ends the streak but leaves the score and longest streak", () => {
  const game = tick(toss(start(), 400, 0), 1300);
  const reset = tick(game, game.lanes[1]!.throwAt);
  assert.equal(reset.streak, 0);
  assert.equal(reset.longest, 1);
  assert.equal(reset.score, 10);
});

test("pause freezes the timer, shots and pop-ups even across a long background tab suspension", () => {
  const paused = roundReducer(toss(start(), 80, 0), { type: "pause", now: 100 });
  assert.equal(tick(paused, 70_000), paused);
  assert.equal(toss(paused, 75_000, 0), paused);
  const resumed = roundReducer(paused, { type: "resume", now: 90_000 });
  assert.equal(tick(resumed, 90_050).elapsed, 150);
  const lateEvent = toss(tick(resumed, 90_050), 90_010, 0);
  assert.equal(tick(lateEvent, 90_100).elapsed, 200);
  assert.equal(tick(resumed, 90_050).score, 10);
});

test("three waves progress with unique crew and a strict round deadline, then reset on replay", () => {
  let round = start();
  const populations = [0, 0, 0];
  for (let t = 50; t <= ROUND_MS; t += 50) {
    const previous = round.lanes;
    round = tick(round, t, ((t * 13) % 997) / 997);
    const crew = round.lanes.flatMap(lane => lane?.person ?? []);
    assert.equal(new Set(crew).size, crew.length);
    populations[wave(t) - 1] += round.lanes.filter((lane, i) => lane && lane !== previous[i]).length;
  }
  assert.ok(populations[0] < populations[1] && populations[1] < populations[2]);
  assert.equal(round.phase, "finished");
  assert.equal(toss(round, ROUND_MS + 1, 1), round);
  assert.deepEqual(roundReducer(round, { type: "start", now: 0, mode: "round", roll: 0 }), start());
});

test("practice waits indefinitely, limits the multiplier to 3× and ends after ten returns", () => {
  let game = start("practice");
  for (let i = 1; i <= PRACTICE_HITS; i++) {
    const now = i * 120_000;
    const index = game.lanes.findIndex(Boolean);
    assert.notEqual(index, -1);
    game = toss(game, now, index);
    assert.equal(game.lanes[index]!.hit?.points, Math.min(3, i) * 10);
    game = tick(game, now + 900);
  }
  assert.equal(game.hits, PRACTICE_HITS);
  assert.equal(game.phase, "finished");
  assert.equal(game.score, 270);
});

test("the clock sleeps in practice and wakes at phase boundaries through a complete timed round", () => {
  const practice = start("practice");
  assert.equal(nextRoundDelay(practice), Infinity);
  assert.equal(nextRoundDelay(toss(practice, 10, 0)), 250);
  let game = start(), changes = 0;
  while (game.phase === "playing" && changes++ < 200) {
    const wait = nextRoundDelay(game);
    assert.ok(wait > 0 && wait <= 1000);
    game = tick(game, game.lastTick + wait);
  }
  assert.equal(game.phase, "finished");
  assert.equal(game.elapsed, ROUND_MS);
  assert.equal(nextRoundDelay(game), Infinity);
});
