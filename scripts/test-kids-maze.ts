import { strict as assert } from "node:assert";
import { courses, directions, makeBoard, mazes, routeHint, shortest, step } from "../components/kids/puzzles/MazeMaps";

for (const maps of [mazes, courses]) {
  for (const flip of [false, true]) {
    let previous = 0;
    for (const rows of maps) {
      const board = makeBoard(rows, flip);
      const slots = shortest(board, board.start).length;
      assert(slots > previous);
      previous = slots;
      assert(rows.every(row => row.length === board.cols));
      assert.equal(board.cells.match(/S/g)?.length, 1);
      assert.equal(board.cells.match(/G/g)?.length, 1);
      for (const [index, cell] of Array.from(board.cells).entries()) {
        if (cell === "#") continue;
        let at = index;
        for (const arrow of shortest(board, at)) {
          const next = step(board, at, arrow);
          assert(next !== null && board.cells[next] !== "#");
          assert.equal(Math.abs(next % board.cols - at % board.cols) +
            Math.abs(Math.floor(next / board.cols) - Math.floor(at / board.cols)), 1);
          at = next;
        }
        assert.equal(at, board.goal);
        if (index % board.cols === 0) assert.equal(step(board, index, "left"), null);
        if (index % board.cols === board.cols - 1) assert.equal(step(board, index, "right"), null);
      }
      // Every wrong turn can recover, even when all the arrow slots are full.
      const plan = [board.start];
      for (let i = 0; i < slots; i++) {
        for (const arrow of directions) {
          const dest = step(board, plan[i], arrow);
          if (dest === null) continue;
          const test = [...plan, dest];
          const hint = routeHint(board, test, slots);
          assert.equal(hint.undo, shortest(board, dest).length + i + 1 > slots ? 1 : 0);
        }
        plan.push(step(board, plan[i], routeHint(board, plan, slots).next)!);
      }
      assert.equal(plan[slots], board.goal);
    }
  }
}
console.log("Puppy Maze and Route Builder maps, obstacles, hints, detours and reflected boards passed.");
