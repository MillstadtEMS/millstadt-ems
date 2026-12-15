import assert from "node:assert/strict";
import { test } from "node:test";
import { parseScore, isScoreLevel } from "../lib/lounge/games/lead-ii/scoring/submission";

test("leaderboards stay separate and reject invalid levels and details", () => {
  const quiz = { level: "beginner", score: 41, durationMs: 120000, correct: 2, wrong: 3, questionsAnswered: 5 };
  assert.equal(parseScore(quiz)?.score, 41);
  for (const level of ["intermediate", "expert"]) {
    assert.equal(parseScore({ ...quiz, level, durationMs: 90000 })?.level, level);
  }
  for (const level of ["free", "unknown", "toString", null, undefined, {}, ""]) {
    assert.equal(parseScore({ ...quiz, level }), null);
    assert.equal(isScoreLevel(level), false);
  }
  const call = { level: "call", score: 81, won: true, durationMs: 23000, calls: 1, difficulty: 2 };
  assert.ok(parseScore(call));
  assert.ok(parseScore({ ...call, level: "shift", calls: 2, won: false }));
  for (const bad of [null, [], { ...quiz, score: 20000 },
    { ...quiz, questionsAnswered: 0, correct: 0, wrong: 0, score: 0 },
    { ...quiz, questionsAnswered: 500, correct: 500, wrong: 0 }, { ...quiz, score: NaN }, { ...quiz, wrong: 7 }, { ...quiz, correct: -1 },
    { ...call, score: 101 }, { ...call, details: {} }, { ...call, calls: 3 }, { ...call, name: "X" },
    { ...call, level: "shift", won: true }, { ...call, durationMs: "100" }]) assert.equal(parseScore(bad), null);
});

import "./lead-ii/generators";
import "./lead-ii/effects";
import "./lead-ii/sweep";
import "./lead-ii/paper";
import "./lead-ii/patient";
import "./lead-ii/quiz";
import "./lead-ii/runs";
import "./lead-ii/scoredView";

import { readFileSync } from "node:fs";

test("homepage Games is a link to the staff gate only, with no public simulator or score calls", () => {
  const homepage = readFileSync("app/page.tsx","utf8");
  assert.match(homepage,/href="\/lounge\/games" prefetch=\{false\}/);
  assert.doesNotMatch(homepage,/LeadIIApp|\/api\/lounge\/games/);
  const gate = readFileSync("app/lounge/games/page.tsx","utf8");
  assert.ok(gate.includes('if (!session) redirect("/lounge/login?next=/lounge/games")'));
  for (const file of ["score","leaderboard"]) {
    const route = readFileSync("app/api/lounge/games/lead-ii/"+file+"/route.ts","utf8");
    assert.match(route,/await currentEmployee\(\)/);
    assert.match(route,/status: 401/);
  }
});
import "./lead-ii/lab";
