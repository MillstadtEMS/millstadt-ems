import assert from "node:assert/strict";
import { buildGames } from "../lib/kids/build";
import {
  canStack,
  caseParts,
  cases,
  findSpot,
  insert,
  packable,
  stations,
} from "../components/kids/town/build/mechanics";

assert.equal(new Set(buildGames.map((game) => game.id)).size, 8);
let trays = 0;
let towers = 0;

for (const level of cases.keys()) {
  const { width, empty, parts } = caseParts(level);
  const seen = new Set<string>();
  function check(grid: number[]) {
    if (seen.has(grid.join())) return;
    seen.add(grid.join());
    trays++;
    assert(packable(grid, width, parts));
    for (const [id, part] of parts.entries()) {
      if (grid.includes(id)) continue;
      const hint = findSpot(grid, width, parts, id);
      assert(hint >= 0, "Every unplaced piece must have a playable spot");
      for (const pos of grid.keys()) {
        const next = insert(grid, width, part, id, pos);
        if (hint === pos) assert(next && packable(next, width, parts));
        if (!next) continue;
        assert.equal(next.filter((n) => n === -1).length, grid.filter((n) => n === -1).length - part.length);
        if (packable(next, width, parts)) check(next);
      }
    }
  }
  check(empty);
  assert(seen.size >= 2 ** parts.length);
}
assert.equal(
  insert(
    [-1, -1, -1, -1],
    2,
    [
      [0, 0],
      [1, 0],
    ],
    1,
    1,
  ),
  null,
  "Cannot wrap across a row",
);

for (const { heights, blocks } of stations) {
  function check(space: number[], pieces: number[]) {
    towers++;
    assert(canStack(space, pieces));
    if (!pieces.length) return assert(space.every((v) => v === 0));
    let legal = 0;
    for (const [i, remaining] of space.entries()) {
      if (remaining < pieces[0]) continue;
      const next = space.map((v, j) => (i === j ? v - pieces[0] : v));
      if (!canStack(next, pieces.slice(1))) continue;
      legal++;
      check(next, pieces.slice(1));
    }
    assert(legal > 0);
  }
  check(heights, blocks);
}
console.log(`Validated ${trays} case layouts and ${towers} tower states. Every legal move leaves a solution.`);
