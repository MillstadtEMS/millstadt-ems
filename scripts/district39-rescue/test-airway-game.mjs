import { strict as assert } from "node:assert";
import {
  newRound,
  play,
  advance,
  ROUTES,
  LANDMARKS,
} from "../../public/games/district39-rescue/airway-game.mjs";
function echo(s, miss) {
  play(s, "start");
  advance(s, 420);
  assert.equal(s.lit, 0);
  play(s, "A");
  assert.equal(s.answers.length, 0);
  advance(s, s.beat * s.pattern.length);
  assert.equal(s.stage, "echo");
  s.pattern.forEach((k, i) => {
    advance(s, s.beat);
    play(s, i < miss ? (k === "A" ? "X" : "A") : k);
  });
}
for (const route of Object.keys(ROUTES)) {
  for (const miss of [0, 1, 2]) {
    for (const choice of ["stop", "accept", "timeout"]) {
      const s = newRound(route);
      echo(s, miss);
      if (s.quiz) {
        play(
          s,
          LANDMARKS.find((id) => id !== s.quiz),
        );
        assert.equal(s.stage, "quiz");
        play(s, s.quiz);
      }
      assert.equal(s.stage, "insert");
      advance(s, 2000);
      assert.equal(s.stage, "verify");
      play(s, "fastener");
      assert.equal(s.stage, "verify");
      if (choice === "timeout") advance(s, 20100);
      else play(s, choice);
      if (miss) {
        assert.equal(s.stage, "review");
        assert.equal(s.complication, !!(s.variant === "esophageal" && choice !== "stop"));
        continue;
      }
      assert.equal(s.quality, 100);
      if (s.stage === "verify") play(s, "accept");
      assert.equal(s.stage, "secure");
      play(s, "lock");
      assert.equal(s.secureStep, 0);
      play(s, "fastener");
      play(s, "lock");
      advance(s, 1210);
      assert.equal(s.stage, "recheck");
      play(s, "recheck");
      assert.equal(s.stage, "complete");
    }
  }
}
const s = newRound("nasal", Math.random, true);
echo(s, 1);
play(s, s.quiz);
advance(s, 2100);
assert.ok(s.confirmed);
assert.equal(s.variant, "partial");
const r = newRound("oral", Math.random, true);
echo(r, 3);
play(r, r.quiz);
advance(r, 50000);
advance(r, 50000);
assert.equal(r.stage, "verify");
console.log("38 airway cases passed");
