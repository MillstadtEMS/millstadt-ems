import { strict as assert } from "node:assert";
import { mathGames } from "../lib/kids/math";
import { levels, numberChoices, sum, weightHint, weights } from "../components/kids/town/math/levels";

assert.equal(new Set(mathGames.map(g => g.id)).size, 8);
for (const series of Object.values(levels)) assert.equal(series.length, 5);
for (const target of levels.weights) {
  for (let bits = 0; bits < 16; bits++) {
    let loaded = weights.filter((_, i) => bits & (1 << i));
    for (let i = 0; i < weights.length && sum(loaded) !== target; i++) {
      const w = weightHint(loaded, target);
      assert.ok(w && weights.includes(w));
      loaded = loaded.includes(w) ? loaded.filter(x => x !== w) : [...loaded, w];
    }
    assert.equal(sum(loaded), target);
  }
}
for (const [start, end] of levels.pets) assert.notEqual(start, end);
for (const [total, send] of levels.bays) assert.ok(send > 0 && send <= total);
for (const [base, from, goal] of levels.hops) {
  assert.ok(from !== goal && Math.min(from, goal) >= base && Math.max(from, goal) <= base + 5);
}
for (const n of levels.lengths) assert.ok(n > 0 && n <= 6);
const answers = [...levels.baskets.map(sum), ...levels.stars.map(n => 10 - n), ...levels.bays.map(([n, leave]) => n-leave)];
for (const answer of answers) {
  const choices = numberChoices(answer);
  assert.ok(choices.includes(answer) && Math.min(...choices) >= 0);
  assert.equal(new Set(choices).size, 3);
}
console.log("All 40 early math levels and scale hints from every possible position passed.");
