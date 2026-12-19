import test from "node:test";
import assert from "node:assert/strict";
import {
  CASES,
  createCase,
  inputCase,
  advanceCase,
  caseVitals,
} from "../../public/games/district39-rescue/airway-cases.mjs";
import { CASE_REPLAYS, buildCaseTimeline } from "../../public/games/district39-rescue/watch-cases.mjs";
test("20 adults with two oral techniques, recovery, missed and clean crics", () => {
  assert.equal(CASES.length, 20);
  assert.equal(new Set(CASE_REPLAYS.map((r) => r.id)).size, 160);
  for (const { id } of CASE_REPLAYS) {
    const { frames, sounds } = buildCaseTimeline(id);
    assert.equal(frames.at(-1).case.round.stage, "complete", id);
    assert.equal(
      frames.some((f) => f.case.round.stage === "crisis"),
      id.endsWith("failure"),
    );
    if (id.endsWith("failure")) {
      const all = frames.filter((f) => f.case.round.stage === "crisis");
      const a = caseVitals(all[0].case),
        b = caseVitals(all.at(-1).case);
      assert.ok(b.sys < a.sys && b.dia < a.dia && b.hr > a.hr && b.spo2 < a.spo2 && b.co2 > a.co2);
      assert.ok(sounds.some((s) => s.alarm));
      assert.equal(frames.at(-1).case.round.route, "cric");
    }
    if (id.endsWith("recovery")) assert.ok(frames.some((f) => f.case.rescued));
  }
});
test("Replaying a pattern removes the previous attempt's wobble", () => {
  const c = createCase(20, "bougie");
  inputCase(c, "start");
  advanceCase(c, 10000);
  inputCase(c, c.round.pattern[0] === "B" ? "A" : "B");
  assert.equal(c.wobble, 1);
  inputCase(c, "replay");
  assert.equal(c.wobble, 0);
});
