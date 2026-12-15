import test from "node:test";
import assert from "node:assert/strict";
import { QUIZ_REPORTS } from "@/lib/lounge/games/lead-ii/clinical";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { rhythmsForLevel } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";
import { recognition } from "@/lib/lounge/games/lead-ii/quiz/recognition";
import { practiceItem, quizSummary, selectAnswer, startRound, tickRound } from "@/lib/lounge/games/lead-ii/quiz/round";

test("Skill checks use the timed report and correct choice for every rhythm in each level", () => {
  for (const level of ["beginner", "intermediate", "expert"] as const) {
    const pool = rhythmsForLevel(level);
    assert.equal(pool.length, { beginner: 9, intermediate: 19, expert: 29 }[level]);
    let timed = startRound(level, 419);
    const seen = new Set<string>();
    for (let i = 0; i < pool.length; i++) {
      const id = timed.current;
      seen.add(id);
      const item = practiceItem(level, id, 73 + i);
      assert.ok(item, id);
      assert.equal(item.current, id);
      assert.equal(item.observation, QUIZ_REPORTS[id]);
      assert.equal(item.observation, timed.observation);
      assert.equal(item.choices.length, 4);
      assert.equal(new Set(item.choices.map(c => c.rhythmId)).size, 4);
      assert.equal(new Set(item.choices.map(c => c.label)).size, 4);
      for (const choice of item.choices) {
        assert.ok(pool.includes(choice.rhythmId), level + " " + choice.rhythmId);
        assert.deepEqual(Object.keys(choice).sort(), ["label", "rhythmId"]);
      }
      const answer = timed.choices.find(c => c.rhythmId === id);
      assert.ok(answer, id);
      assert.deepEqual(item.choices.filter(c => c.rhythmId === id), [answer]);
      const right = selectAnswer(timed, timed.questionAt + 200, id);
      timed = tickRound(right, right.advanceAt);
    }
    assert.deepEqual(seen, new Set(pool));
    assert.deepEqual(timed.review, []);
    for (const { id } of listLiveMonitorRhythms()) {
      if (!pool.includes(id)) assert.throws(() => practiceItem(level, id, 37), level + " " + id);
    }
  }
});

test("All 29 timed rhythms have a recognition clue and a distinct playable comparison", () => {
  const live = new Set(listLiveMonitorRhythms().map(r => r.id));
  const timed = new Set(rhythmsForLevel("expert"));
  assert.equal(timed.size, 29);
  for (const id of timed) {
    const card = recognition[id];
    assert.ok(card, id);
    assert.ok(card.look.trim() && card.contrast.trim(), id);
    assert.notEqual(card.look.trim(), card.contrast.trim(), id);
    assert.notEqual(card.compare, id);
    assert.ok(live.has(card.compare), id);
  }
});

test("Review keeps the first missed choice across retries and new decks, outside the score summary", () => {
  let round = startRound("beginner", 87);
  const expected: typeof round.review = [];
  assert.deepEqual(round.review, []);
  const count = rhythmsForLevel(round.level).length;
  for (let i = 0; i < 2 * count; i++) {
    const { current: target, observation, questionAt } = round;
    const first = expected.find(item => item.target === target);
    const alternatives = round.choices.filter(c => c.rhythmId !== target && c.rhythmId !== first?.picked);
    const picked = alternatives[0].rhythmId;
    if (!first) expected.push({ target, picked, observation });
    round = selectAnswer(round, questionAt + 100, picked);
    assert.deepEqual(round.review, expected);
    round = selectAnswer(round, questionAt + 200, alternatives[1].rhythmId);
    assert.deepEqual(round.review, expected);
    const right = selectAnswer(round, questionAt + 300, target);
    round = tickRound(right, right.advanceAt);
  }
  const finished = tickRound(round, 120_000);
  assert.equal(finished.review.length, count);
  assert.deepEqual(finished.review, expected);
  assert.deepEqual(quizSummary(finished), {
    level: "beginner", score: finished.score, correct: 2 * count, wrong: 4 * count,
    questionsAnswered: 6 * count, durationMs: 120_000,
  });
  assert.deepEqual(startRound("beginner", 87).review, []);
});
