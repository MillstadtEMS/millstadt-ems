import { strict as assert } from "node:assert";
import { makeMap, mapCount, roadState, type Point } from "../lib/kids/roads";

function distance(a: Point, b: Point) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function side(a: Point, b: Point) {
  return a.x < b.x ? "right" : a.x > b.x ? "left" : a.y > b.y ? "top" : "bottom";
}

const difficulty: number[][] = Array.from({ length: mapCount }, () => []);
for (let replay = 0; replay < 4; replay++) {
  for (let i = 0; i < mapCount; i++) {
    const map = makeMap(i, replay);
    const path = [map.origin, ...map.tiles, map.flag];
    const clicks = map.tiles.map(() => 0);
    assert(map.tiles.every(tile => tile.turns < tile.period));
    difficulty[i].push(map.tiles.reduce((sum, tile) => sum + tile.turns, 0));
    for (const [j, point] of path.entries()) {
      assert(point.x >= 0 && point.x < map.cols && point.y >= 0 && point.y < map.rows);
      for (let k = j + 1; k < path.length; k++) {
        if (k === j + 1) assert.equal(distance(point, path[k]), 1);
        else assert(distance(point, path[k]) > 1, `Shortcut in ${map.name} at ${j} and ${k}`);
      }
    }
    // Check every rotation of every road against its visible neighbors.
    for (let turn = 0; turn < 4; turn++) {
      roadState(map, clicks.map(() => turn)).forEach((tile, j) => {
        const correct = [side(tile, path[j]), side(tile, path[j + 2])].sort();
        assert.equal(tile.ends.split(" to ").sort().join() === correct.join(), tile.remaining === 0);
      });
    }
    // Solve as a child using only the next hint.
    for (;;) {
      const hint = roadState(map, clicks).findIndex(tile => tile.remaining !== 0);
      if (hint < 0) break;
      assert(++clicks[hint] <= 3);
    }
    assert.deepEqual(clicks, map.tiles.map(tile => tile.turns));
  }
}
assert.equal(Math.max(...difficulty[0]), 1);
difficulty.slice(1).forEach((taps, i) => assert(Math.min(...taps) > Math.max(...difficulty[i])));
console.log("Rescue Roads maps, hints, rotations and repeat play passed.");
