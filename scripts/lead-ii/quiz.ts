import test from "node:test";
import assert from "node:assert/strict";
import { rhythmsForLevel } from "../../lib/lounge/games/lead-ii/levels/levelRhythms";
import { startRound, tickRound, selectAnswer, quizSummary, ROUND_SECONDS } from "../../lib/lounge/games/lead-ii/quiz/round";
import { scoreCorrect } from "../../lib/lounge/games/lead-ii/scoring/scoringRules";
import { buildBasicsQuiz, isBasicsAnswerCorrect } from "../../lib/lounge/games/lead-ii/quiz/basicsQuiz";
import { BASICS_CONCEPT_BY_ID } from "../../lib/lounge/games/lead-ii/ecg/basics";
import { BASICS_TOPICS } from "../../lib/lounge/games/lead-ii/ecg/basicsTypes";

test("Timed quiz keeps 9/19/29 pools and score rules, with no answer flag in choice data", () => {
  for (const level of ["beginner", "intermediate", "expert"] as const) {
    const pool = rhythmsForLevel(level);
    assert.equal(pool.length, { beginner: 9, intermediate: 19, expert: 29 }[level]);
    assert.equal(ROUND_SECONDS[level], level === "beginner" ? 120 : 90);
    let round = startRound(level, 71);
    let previous = "";
    for (let bag = 0; bag < 2; bag++) {
      const seen = new Set<string>();
      for (let i = 0; i < pool.length; i++) {
        assert.notEqual(round.current, previous);
        previous = round.current;
        seen.add(previous);
        assert.equal(round.choices.length, 4);
        assert.equal(new Set(round.choices.map(c => c.label)).size, 4);
        for (const c of round.choices) {
          assert.deepEqual(Object.keys(c).sort(), ["label", "rhythmId"]);
          assert.ok(pool.includes(c.rhythmId));
        }
        assert.equal(round.choices.filter(c => c.rhythmId === previous).length, 1);
        const earned = scoreCorrect(round.current, {
          timeToAnswerSec: 0.4, currentStreak: round.streak, wrongAttemptsOnThisQuestion: 0,
        });
        const result = selectAnswer(round, round.questionAt + 400, round.current);
        assert.equal(result.score, round.score + earned.total);
        assert.equal(selectAnswer(result, result.questionAt + 450, result.current), result);
        round = tickRound(result, result.advanceAt);
      }
      assert.deepEqual(seen, new Set(pool));
    }
  }
});

test("Timed quiz uses only active time, locks duplicates and shares summary fields only", () => {
  const first = startRound("beginner", 29);
  const correct = selectAnswer(first, 5_000, first.current);
  assert.equal(correct.score, 15);
  const paused = tickRound(correct, 5_000);
  assert.equal(tickRound(paused, 5_000), paused);
  assert.equal(paused.secondsLeft, 115);
  let round = tickRound(correct, 5_800);
  const wrong = round.choices.filter(c => c.rhythmId !== round.current);
  round = selectAnswer(round, 6_000, wrong[0].rhythmId);
  assert.equal(round.score, 10);
  assert.equal(round.streak, 0);
  assert.equal(selectAnswer(round, 6_200, wrong[0].rhythmId), round);
  const retry = selectAnswer(round, 6_300, round.current);
  assert.equal(retry.score, 15);
  round = selectAnswer(round, 6_400, wrong[1].rhythmId);
  round = selectAnswer(round, 6_500, wrong[2].rhythmId);
  assert.equal(round.score, 0);
  assert.equal(selectAnswer(round, 6_600, round.current), round);
  assert.equal(tickRound(round, 7_399).current, round.current);
  const final = tickRound(round, 120_000);
  assert.equal(final.secondsLeft, 0);
  assert.equal(selectAnswer(final, 120_001, final.current), final);
  assert.deepEqual(quizSummary(final), {
    score: 0, level: "beginner", correct: 1, wrong: 3, questionsAnswered: 4, durationMs: 120_000,
  });
});

test("Basics covers all 18 questions with real lesson links and exactly one keyed choice", () => {
  const all = buildBasicsQuiz({ seed: 81 });
  assert.equal(all.questions.length, 18);
  assert.deepEqual(all, buildBasicsQuiz({ seed: 81 }));
  const filtered = BASICS_TOPICS.flatMap(topic => buildBasicsQuiz({ topic, seed: 81 }).questions);
  assert.equal(filtered.length, all.questions.length);
  assert.equal(new Set(filtered.map(item => item.question.id)).size, 18);
  for (const { question, presentedChoices } of all.questions) {
    assert.ok(BASICS_CONCEPT_BY_ID.has(question.conceptId));
    assert.equal(presentedChoices.filter(c => isBasicsAnswerCorrect(question.id, c.id)).length, 1);
    if (question.id === "q.axis.lad") assert.match(question.prompt, /II and aVF/);
  }
});
