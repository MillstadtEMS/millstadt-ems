import { strict as assert } from "node:assert";
import { pictureRounds } from "../components/kids/puzzles/ShadowRounds";

for (const mode of ["missing", "shadow"] as const) {
  for (let run = 0; run < 500; run++) {
    const rounds = pictureRounds(mode);
    assert.equal(rounds.length, 5);
    assert.equal(new Set(rounds.map(r => r.answer.id)).size, rounds.length);
    assert.equal(new Set(rounds.map(r => r.choices.indexOf(r.answer))).size, 3);
    for (const [index, { answer, choices, tray, angle }] of rounds.entries()) {
      assert.equal(choices.length, 3);
      assert.equal(new Set(choices.map(item => item.id)).size, 3);
      assert.ok(choices.includes(answer));
      if (mode === "missing") {
        assert.equal(tray.length, index + 2);
        assert.equal(new Set(tray.map(item => item.id)).size, tray.length);
        assert.deepEqual(choices.filter(item => tray.includes(item)), [answer]);
      } else {
        assert.equal(tray.length, 0);
        assert.ok(index < 2 ? !angle : angle !== 0);
      }
    }
  }
}
console.log("Shadow Match and What’s Missing? deal unique, solvable rounds with balanced answer positions.");
