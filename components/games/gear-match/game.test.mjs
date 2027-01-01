import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const page = new URL("../../../public/games/gear-match/index.html", import.meta.url);
const html = await readFile(page, "utf8");
const [, source] = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
const { gear, deck, delay } = runInNewContext(source + "\nGear;");

test("all 12 supplied gear names and jobs have distinct image references", () => {
  assert.deepEqual(Array.from(gear, ([name, job]) => [name, job]), [
    ["AED", "Shocks the heart if needed"],
    ["Stethoscope", "Listens to the heart and lungs"],
    ["Blood pressure cuff", "Measures blood pressure"],
    ["Pulse oximeter", "Checks oxygen level with a sensor"],
    ["Oxygen mask", "Delivers extra oxygen"],
    ["Tourniquet", "Stops severe bleeding from an arm or leg"],
    ["Splint", "Keeps an injured limb still"],
    ["Stretcher", "Moves patients safely"],
    ["Thermometer", "Checks body temperature"],
    ["Cold pack", "Helps with pain and swelling"],
    ["Glucometer", "Checks blood sugar"],
    ["Gloves", "Protect patients and crews"],
  ]);
  const images = Array.from(gear, ([,, image]) => image);
  for (const image of images) assert.match(image, /\S/);
  assert.equal(new Set(images).size, 12);
});

function seeded() {
  let seed = 39;
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

for (const [mode, count] of [["Easy", 6], ["Medium", 8], ["Hard", 12]]) {
  test(mode + " deals exactly " + count + " complete pairs with the correct faces", () => {
    const random = seeded();
    for (let i = 0; i < 40; i++) {
      const cards = deck(count, random);
      assert.equal(cards.length, count * 2);
      const pairs = new Map();
      for (const { id, face } of cards) {
        assert.ok(Number.isInteger(id) && id >= 0 && id < gear.length);
        if (!pairs.has(id)) pairs.set(id, []);
        pairs.get(id).push(face);
      }
      assert.equal(pairs.size, count);
      for (const faces of pairs.values()) {
        assert.deepEqual(faces.sort(), count === 6 ? ["picture", "picture"] : ["job", "picture"]);
      }
    }
  });

  test(mode + " shuffles both positions of each pair", () => {
    const random = seeded();
    const layouts = new Set();
    const partners = Array.from({ length: count * 2 }, () => new Set());
    for (let i = 0; i < 400; i++) {
      const cards = deck(count, random);
      layouts.add(cards.map(c => c.id + "-" + c.face).join(","));
      cards.forEach((card, pos) => {
        const other = cards.findIndex((c, j) => c.id === card.id && j !== pos);
        assert.notEqual(other, -1);
        partners[pos].add(other);
      });
    }
    // A shuffle of whole pairs or two fixed halves would fail this check.
    assert.ok(layouts.size > 390);
    for (const positions of partners) assert.equal(positions.size, count * 2 - 1);
  });
}

test("misses stay visible for about 1.5 seconds and More time extends the delay", () => {
  const normal = delay(false), extended = delay(true);
  assert.ok(normal >= 1400 && normal <= 1600);
  assert.ok(Number.isFinite(extended) && extended > normal);
});
