import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

// Load the engine from the playable page so a stale test copy cannot pass.
const page = new URL("../../../public/games/code-word/index.html", import.meta.url);
const html = await readFile(page, "utf8");
const [, source] = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
const { words, mark, day, answer, streak } = runInNewContext(source + "\nCode;");

test("all 24 supplied words have five letters and a clue", () => {
  const expected = "MEDIC PULSE SIREN RADIO GLOVE SCENE CHEST HEART BLOOD BRAIN GAUZE LIGHT ALERT TRUCK FIRST SPINE WOUND FEVER SHIFT FLUID STRAP TRAIN ROUTE VITAL".split(" ");
  assert.deepEqual(Array.from(words, ([word]) => word).sort(), expected.sort());
  for (const [word, clue] of words) {
    assert.match(word, /^[A-Z]{5}$/);
    assert.match(clue, /\S/);
    assert.equal(mark(word, word), "22222");
  }
});

test("exact positions take priority and each repeated letter is used only once", () => {
  assert.equal(mark("EEEXX", "SCENE"), "10200");
  assert.equal(mark("EEEEE", "FEVER"), "02020");
  assert.equal(mark("OODBO", "BLOOD"), "11110");
  assert.equal(mark("EERIE", "MEDIC"), "02020");
  assert.equal(mark("PUPPY", "PULSE"), "22000");
  assert.equal(mark("ZZZZZ", "MEDIC"), "00000");
});

test("all word combinations credit exactly the available letters", () => {
  for (const [target] of words) for (const [guess] of words) {
    const result = mark(guess, target);
    assert.match(result, /^[012]{5}$/);
    for (let i = 0; i < 5; i++) assert.equal(result[i] === "2", guess[i] === target[i]);
    for (const letter of new Set(guess)) {
      const count = text => [...text].filter(c => c === letter).length;
      const marked = [...guess].filter((c, i) => c === letter && result[i] !== "0");
      assert.equal(marked.length, Math.min(count(guess), count(target)), guess + " vs " + target);
    }
  }
});

test("the daily answer and clue repeat only after the full list", () => {
  const first = day(new Date(2026, 11, 31));
  const cycle = Array.from({ length: words.length }, (_, i) => answer(first + i));
  assert.equal(new Set(cycle.map(([word]) => word)).size, words.length);
  for (const [i, pair] of cycle.entries()) {
    assert.deepEqual(pair, words.find(([word]) => word === pair[0]));
    assert.deepEqual(answer(first + i + words.length), pair);
  }
});

test("local midnight controls the day across leap day, DST and the new year", () => {
  const previous = process.env.TZ;
  try {
    const ordinals = [];
    for (const tz of ["America/Chicago", "Asia/Tokyo"]) {
      process.env.TZ = tz;
      for (const [year, month, date] of [[2024, 1, 28], [2024, 1, 29], [2024, 2, 10], [2024, 10, 3], [2026, 11, 31]]) {
        const start = day(new Date(year, month, date));
        assert.ok(Number.isInteger(start));
        assert.equal(day(new Date(year, month, date, 23, 59, 59, 999)), start);
        assert.equal(day(new Date(year, month, date + 1)), start + 1);
        if (tz === "America/Chicago") ordinals.push(start);
        else assert.equal(start, ordinals.shift());
      }
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test("a win extends a streak once per day and a missed day resets it", () => {
  const today = day(new Date(2026, 11, 31));
  assert.equal(streak(0, null, today), 1);
  assert.equal(streak(4, today - 1, today), 5);
  assert.equal(streak(4, today, today), 4);
  assert.equal(streak(4, today - 2, today), 1);
});
