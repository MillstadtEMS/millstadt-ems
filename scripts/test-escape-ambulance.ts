import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hint,
  medals,
  newCase,
  paws,
  pictures,
  spots,
  trails,
  type Collected,
  type Spot,
} from "../components/games/escape-ambulance/adventure";
import { isGameStage } from "../lib/ems-arcade/rules";

test("Every intermediate state has a reachable next clue, regardless of the order the player explores", () => {
  const lengths = trails.map(({ steps }) => steps.length + 1);
  const cases = lengths.reduce((n, a) => n * a, 1);
  for (let n = 0; n < cases; n++) {
    for (const order of [true, false]) {
      let rest = n;
      const got: Collected = order ? { order: true } : {};
      const reachable: Spot[] = [];
      for (const { steps } of trails) {
        const count = rest % (steps.length + 1);
        rest = Math.floor(rest / (steps.length + 1));
        steps.slice(0, count).forEach(([id]) => (got[id] = true));
        if (count < steps.length) reachable.push(steps[count][1]);
      }
      const [next, text] = hint(got);
      assert.ok(text.length);
      if (reachable.length) assert.ok(reachable.includes(next));
      else assert.equal(next, order ? "door" : "monitor");
    }
  }
  assert.equal(
    hint({
      heart: true,
      music: true,
      compass: true,
      order: true,
      gold: true,
    })[0],
    "door",
  );
});

test("Both difficulties deal complete pairs and enterable picture and badge codes", () => {
  for (const hard of [true, false]) {
    for (let n = 0; n < 100; n++) {
      const { cards, code, order } = newCase(hard);
      const available = pictures.slice(0, hard ? 6 : 4);
      assert.deepEqual(cards.sort(), [...available, ...available].sort());
      assert.equal(code.length, hard ? 5 : 3);
      assert.equal(new Set(code).size, code.length);
      assert.ok(code.every((name) => available.includes(name)));
      assert.deepEqual(order.sort(), [...medals].sort());
    }
  }
});

test("The standalone stage has two explorable rooms, each with three bonus paws and reachable targets", () => {
  assert.ok(isGameStage("/games/escape-the-ambulance"));
  for (const room of ["bay", "cab"])
    assert.equal(paws.filter(([where]) => where === room).length, 3);
  for (const [, name, x, y, w, h] of Object.values(spots)) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 100 && y + h <= 100, name);
  }
});
