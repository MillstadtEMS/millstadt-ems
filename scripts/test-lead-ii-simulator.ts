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

test("guest practice stays in All games and the staff gate still protects all lounge scores", () => {
  const homepage = readFileSync("app/page.tsx","utf8");
  const games = readFileSync("app/games/page.tsx","utf8");
  assert.match(homepage,/href="\/games" prefetch=\{false\}/);
  assert.doesNotMatch(homepage,/href="\/games\/lead-ii"/);
  assert.match(games,/href="\/games\/lead-ii" prefetch=\{false\}/);
  assert.doesNotMatch(homepage,/href="\/lounge\/games"/);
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

test("the hosted preview keeps the lounge gate and stops before any score storage", () => {
  const page = readFileSync("app/lounge/games/lead-ii/page.tsx","utf8");
  assert.ok(page.includes('if (!session) redirect("/lounge/login?next=/lounge/games/lead-ii")'));
  assert.ok(page.includes('access={process.env.VERCEL_ENV === "preview" ? "preview" : "staff"}'));
  for (const [file, operation] of [["leaderboard","topScores("],["score","recordScore("]]) {
    const source = readFileSync("app/api/lounge/games/lead-ii/"+file+"/route.ts","utf8");
    const gate = source.indexOf('if (process.env.VERCEL_ENV === "preview")');
    assert.ok(gate > source.indexOf("if (!me)"));
    assert.ok(gate < source.indexOf(operation));
    assert.match(source.slice(gate, source.indexOf(operation)),/return NextResponse.json/);
  }
  const art = readFileSync("public/lounge/games/lead-ii-pads.png");
  assert.deepEqual([art.readUInt32BE(16),art.readUInt32BE(20)],[1536,1024]);
});

test("public practice cannot opt in to staff identity, boards or submissions", () => {
  const page = readFileSync("app/games/lead-ii/page.tsx","utf8");
  assert.match(page,/playerKey="public-practice" access="public"/);
  assert.doesNotMatch(page,/currentEmployee|searchParams|cookies\(|LoungeShell|fetch\(|\/api\//);
  const ui = readFileSync("components/lounge/games/lead-ii/LeadIIApp.tsx","utf8");
  assert.ok(ui.includes('const localOnly = access !== "staff"'));
  assert.ok(ui.includes('!localOnly && screen === "scores"'));
  assert.ok(ui.includes('<Quiz localOnly={localOnly}'));
  assert.match(ui,/if \(localOnly && submission\)[^}]+\} else if \(submission\) \{[^}]+void fetch/);
  const timed = readFileSync("components/lounge/games/lead-ii/Quiz.tsx","utf8");
  assert.match(timed,/if \(localOnly\) \{[^}]+return; \}\s+void fetch/);
});
import "./lead-ii/guest";

import "./lead-ii/device";
import "./lead-ii/clinicalAudit";

import "./lead-ii/measurement";
import "./lead-ii/conference";
import "./lead-ii/desk";
import "./lead-ii/field";
import "./lead-ii/axis";
import "./lead-ii/inventory";
import "./lead-ii/vessels";
import "./lead-ii/feedback";
import "./lead-ii/shockResponse";
import "./lead-ii/medications";
import "./lead-ii/drugRounds";
import "./lead-ii/hyperkalemia";
import "./lead-ii/chronology";
import "./lead-ii/simLab";
import "./lead-ii/simLabUI";
import "./lead-ii/drugRoundsView";
import "./lead-ii/support";
import "./lead-ii/handoffReliability";
import "./lead-ii/skills";
