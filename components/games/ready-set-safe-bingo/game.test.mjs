import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const page = new URL("../../../public/games/ready-set-safe-bingo/index.html", import.meta.url);
const html = await readFile(page, "utf8");
const [, source] = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
const { prompts, card, batch, wins } = runInNewContext(source + "\nBingo;");

test("the pool contains exactly the 30 supplied prompts", () => {
  const expected = [
    "I know my home address", "I know when to call 911",
    "Our house number is easy to see from the street", "I know where the nearest AED is at school or work",
    "I learned hands-only CPR", "I signed up for a first aid class",
    "We have a first aid kit", "We tested our smoke alarms",
    "We have a carbon monoxide alarm", "We saved Poison Control: 1-800-222-1222",
    "Medicines are locked up and out of reach", "Cleaning products are stored out of reach",
    "I wear a helmet when I ride", "Everyone buckles up, every ride",
    "We have a family meeting place", "We practiced a home fire drill",
    "We have a list of our medicines and allergies", "We set up emergency contacts on our phones",
    "I can name the signs of a stroke", "We cleared our stairs of clutter",
    "We have a working flashlight", "I waved to an ambulance crew",
    "I thanked a first responder", "I know to pull over safely for lights and sirens",
    "I learned how to help stop serious bleeding", "We checked in on a neighbor",
    "We have a water safety plan", "I know to stay on the line with 911",
    "I visited an EMS open house or event", "I shared a safety tip with a friend",
  ];
  assert.deepEqual([...prompts].sort(), expected.sort());
});

function seeded() {
  let seed = 39;
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

for (const count of [1, 4, 30]) {
  test("print " + count + " unique cards starting with the current layout", () => {
    const first = card(seeded());
    const original = [...first];
    // Restart the sequence to deliberately offer the current layout again.
    const cards = batch(count, first, seeded());
    assert.equal(cards.length, count);
    assert.deepEqual([...cards[0]], original);
    assert.deepEqual([...first], original);
    assert.equal(new Set(cards.map(c => c.join(","))).size, count);
    for (const c of cards) {
      assert.equal(c.length, 25);
      assert.equal(c[12], -1);
      assert.equal(new Set(c).size, 25);
      assert.ok(c.every((id, i) => i === 12 || (Number.isInteger(id) && id >= 0 && id < prompts.length)));
    }
    if (count === 30) assert.equal(new Set(cards.flat()).size, prompts.length + 1);
  });
}

const allLines = [
  [0,1,2,3,4], [5,6,7,8,9], [10,11,12,13,14], [15,16,17,18,19], [20,21,22,23,24],
  [0,5,10,15,20], [1,6,11,16,21], [2,7,12,17,22], [3,8,13,18,23], [4,9,14,19,24],
  [0,6,12,18,24], [4,8,12,16,20],
];
const marks = ids => Array.from({ length: 25 }, (_, i) => i === 12 || ids.includes(i));
const keys = lines => Array.from(lines, line => [...line].sort((a, b) => a - b).join(",")).sort();

test("all 12 lines win individually and unmarking any non-free square cancels the win", () => {
  for (const line of allLines) {
    const result = wins(marks(line));
    assert.deepEqual(keys(result.lines), keys([line]));
    assert.equal(result.blackout, false);
    for (const i of line) {
      if (i === 12) continue;
      const partial = wins(marks(line.filter(id => id !== i)));
      assert.equal(partial.lines.length, 0);
      assert.equal(partial.blackout, false);
    }
  }
});

test("the free center alone does not win, and two diagonals win together", () => {
  assert.equal(wins(marks([])).lines.length, 0);
  const diagonals = allLines.slice(-2);
  const result = wins(marks(diagonals.flat()));
  assert.deepEqual(keys(result.lines), keys(diagonals));
  assert.equal(result.blackout, false);
});

test("Blackout requires every square even if several lines are already complete", () => {
  const full = wins(Array(25).fill(true));
  assert.equal(full.blackout, true);
  assert.deepEqual(keys(full.lines), keys(allLines));
  for (let i = 0; i < 25; i++) {
    if (i === 12) continue;
    const partial = Array(25).fill(true);
    partial[i] = false;
    const result = wins(partial);
    assert.equal(result.blackout, false);
    assert.deepEqual(keys(result.lines), keys(allLines.filter(line => !line.includes(i))));
  }
});
