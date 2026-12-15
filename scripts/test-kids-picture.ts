import assert from "node:assert/strict";
import { fixed, hint, move, newBoard, rounds } from "../components/kids/puzzles/PictureRounds";

for (const mode of ["swap", "turn"] as const) {
  for (const [level, scene] of rounds[mode].entries()) {
    const count = scene.across * scene.down;
    if (mode === "turn") assert.equal(scene.across / scene.down, scene.square ? 1 : 1.5);
    for (let run = 0; run < 100; run++) {
      let board = newBoard(mode, level);
      assert.equal(board.length, count);
      if (mode === "swap") {
        assert.deepEqual([...board].sort((a, b) => a - b), Array.from({ length: count }, (_, n) => n));
      } else {
        assert(board.every(value => [0, 1, 2, 3].includes(value)));
      }

      // A child following only the pointing hand can always finish. The first
      // piece of a swap may be any unlocked piece, even before hints are on.
      let steps = 0;
      for (;;) {
        const target = hint(mode, board, null);
        if (target < 0) break;
        const selected = mode === "swap" ? target : null;
        const pos = selected === null ? target : hint(mode, board, selected);
        assert(!fixed(mode, board[pos], pos));
        const next = move(mode, board, pos, selected);
        if (mode === "swap") assert.equal(next[pos], pos);
        else assert.equal(next[pos], board[pos] + 1);
        board.forEach((value, i) => {
          if (fixed(mode, value, i)) assert.equal(next[i], value);
        });
        board = next;
        assert(++steps <= count * 3);
      }

      assert(steps > 0);
      assert(board.every((value, i) => fixed(mode, value, i)));
      assert.equal(move(mode, board, 0, null), board);
    }
  }
}
console.log("Picture Puzzle and Twist & Fix passed 100 boards per round.");
