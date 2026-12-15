import { strict as assert } from "node:assert";
import { mapsGames } from "../lib/kids/maps";
import {
  bridgeHint,
  bridges,
  coneHint,
  coordinates,
  garageClear,
  garageHint,
  garages,
  lots,
  patterns,
  roads,
  slide,
  stops,
  trips,
} from "../components/kids/town/maps/boards";

assert.equal(new Set(mapsGames.map((g) => g.id)).size, 8);
for (const group of [coordinates, garages, patterns, trips, stops, bridges, lots]) assert.equal(group.length, 4);

for (const [cols, rows, target] of coordinates) assert(target >= 0 && target < cols * rows);
for (const model of patterns) {
  assert(model.every((row) => row.length === model[0].length));
  assert(model.flat().every((value) => [0, 1, 2].includes(value)));
  assert(model.flat().some((value) => value > 0));
}
for (const visits of stops) assert.equal(new Set(visits).size, visits.length);
for (const options of trips) {
  assert.equal(new Set(options).size, options.length);
  for (const blocks of options) {
    const road = roads[(blocks - 4) / 2];
    let x = 0,
      y = 1;
    const visited = new Set(["0:1"]);
    for (const step of road) {
      if (step === "E") x++;
      else y += step === "N" ? -1 : 1;
      assert(y >= 0 && y <= 2);
      assert(!visited.has(`${x}:${y}`));
      visited.add(`${x}:${y}`);
    }
    assert.deepEqual([road.length, x, y], [blocks, 4, 1]);
  }
}

// Explore every position reachable by sliding the cars. From each state,
// following hints must release the ambulance without overlap or a loop.
let tested = 0;
for (const cars of garages) {
  const queue = [cars.map((c) => c.start)];
  const seen = new Set<string>();
  for (const at of queue) {
    if (seen.has(at.join())) continue;
    seen.add(at.join());
    const cells = [5, 6, ...at.flatMap((p, i) => [p, p + (cars[i].vertical ? 5 : 1)])];
    assert.equal(new Set(cells).size, cells.length);
    assert(cells.every((pos) => pos >= 0 && pos < 20));
    for (const [index] of cars.entries())
      for (const sign of [-1, 1]) {
        const moved = slide(cars, at, index, sign);
        if (moved) queue.push(moved);
      }
    let state = at;
    const history = new Set<string>();
    while (!garageClear(cars, state)) {
      assert(!history.has(state.join()));
      history.add(state.join());
      const hint = garageHint(cars, state)!;
      state = slide(cars, state, hint.index, hint.sign)!;
    }
    tested++;
  }
}
for (const { pieces, size } of bridges) {
  const queue: number[][] = [[]];
  for (const state of queue) {
    const left = size - state.reduce((sum, i) => sum + pieces[i], 0);
    if (left === 0) continue;
    for (const [index, length] of pieces.entries()) {
      if (!state.includes(index) && length <= left) queue.push([...state, index]);
    }
    const { next, undo } = bridgeHint(size, pieces, state);
    assert(!state.slice(0, state.length - undo).includes(next));
    assert(pieces[next] <= left + state.slice(state.length - undo).reduce((sum, i) => sum + pieces[i], 0));
  }
}
for (const base of lots)
  for (const lot of [base, [...base].reverse()]) {
    const n = lot.length;
    const queue: number[][] = [[]];
    for (const placed of queue) {
      if (placed.length === n) continue;
      function valid(i: number) {
        return (
          lot[Math.floor(i / n)][i % n] === "." &&
          placed.every((j) => Math.floor(i / n) !== Math.floor(j / n) && i % n !== j % n)
        );
      }
      for (let i = 0; i < n * n; i++) if (valid(i)) queue.push([...placed, i]);
      const hint = coneHint(lot, placed);
      assert(hint.remove ? placed.includes(hint.next) : valid(hint.next));
    }
  }
console.log(`Checked ${tested} garage positions, all cone and bridge choices, and town board geometry.`);
