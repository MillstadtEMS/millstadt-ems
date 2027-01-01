import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const page = new URL("../../../public/games/crossword-to-the-rescue/index.html", import.meta.url);
const html = await readFile(page, "utf8");
const [, source] = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
const { entries } = runInNewContext(source + "\nPuzzle;");
const axes = { Across: [0, 1], Down: [1, 0] };

test("all 17 answers appear exactly once with their supplied clues", () => {
  assert.equal(entries.length, 17);
  assert.deepEqual(Object.fromEntries(entries.map(e => [e.word, e.clue])), {
    AMBULANCE: "Emergency room on the way to the emergency room",
    PARAMEDIC: "EMS professional with advanced training",
    DISPATCHER: "Sends the crew and may coach you by phone",
    STRETCHER: "Rolling bed used to move patients",
    TOURNIQUET: "Tight band that stops severe bleeding from an arm or leg",
    STETHOSCOPE: "Tool for listening to the heart and lungs",
    OXYGEN: "Gas your body needs from the air",
    SPLINT: "Keeps an injured arm or leg still",
    STROKE: "Sudden face drooping, arm weakness or speech trouble can be a sign",
    ADDRESS: "Key information to give a 911 call taker",
    HELMET: "Protects your head on a bike",
    SIREN: "Loud signal to make way",
    PULSE: "Heartbeat you can feel",
    GAUZE: "Material used to cover a wound",
    AED: "Device that can shock a heart back into rhythm (abbr.)",
    CPR: "Chest pushes that keep blood moving (abbr.)",
    EMT: "Ambulance crew member (abbr.)",
  });
});

// Reconstruct from coordinates alone, independently of the generator and UI.
function buildGrid() {
  const grid = new Map();
  for (const e of entries) {
    assert.ok([e.row, e.col].every(v => Number.isInteger(v) && v >= 0), e.word);
    assert.ok(Object.hasOwn(axes, e.dir), e.word);
    const [dr, dc] = axes[e.dir];
    for (const [i, letter] of [...e.word].entries()) {
      const row = e.row + dr * i, col = e.col + dc * i;
      const key = row + "," + col;
      const cell = grid.get(key) ?? { row, col, letter, words: [] };
      assert.equal(cell.letter, letter, "Conflicting letters at " + key);
      assert.ok(!cell.words.some(w => w.dir === e.dir), "Parallel overlap at " + key);
      cell.words.push(e);
      grid.set(key, cell);
    }
  }
  return grid;
}

test("every crossing agrees and all entries connect through shared letters", t => {
  const cells = [...buildGrid().values()];
  const crossings = cells.filter(cell => cell.words.length === 2);
  const reached = new Set([entries[0]]);
  for (const entry of reached) {
    for (const { words } of crossings) {
      if (words.includes(entry)) for (const other of words) reached.add(other);
    }
  }
  assert.equal(reached.size, entries.length, "Disconnected group of answers");
  t.diagnostic(reached.size + " connected answers, " + crossings.length + " crossings, " + cells.length + " letters");
});

test("all maximal runs match clues, with one row-major number per starting square", () => {
  const grid = buildGrid();
  const cells = [...grid.values()].sort((a, b) => a.row - b.row || a.col - b.col);
  const runs = [];
  let number = 0;
  for (const { row, col } of cells) {
    let numbered = false;
    for (const [dir, [dr, dc]] of Object.entries(axes)) {
      const at = i => grid.get((row + dr * i) + "," + (col + dc * i));
      if (at(-1) || !at(1)) continue;
      if (!numbered) number++;
      numbered = true;
      let word = "";
      for (let i = 0; at(i); i++) word += at(i).letter;
      runs.push({ row, col, dir, word, number });
    }
  }
  const listed = Array.from(entries, ({ row, col, dir, word, number }) => ({ row, col, dir, word, number }));
  listed.sort((a, b) => a.row - b.row || a.col - b.col || a.dir.localeCompare(b.dir));
  assert.deepEqual(runs, listed);
});
