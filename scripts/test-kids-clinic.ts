import { strict as assert } from "node:assert";
import { clinicGames } from "../lib/kids/clinic";
import {
  alignHint, bubbleSets, findTwin, hunt, joinTwins, kitSizes, makeSheet,
  newNote, notes, offsets, storyOrder,
} from "../components/kids/town/clinic/levels";

assert.equal(new Set(clinicGames.map(g => g.id)).size, 8);
for (const levels of [kitSizes, bubbleSets, hunt, notes, offsets]) assert.equal(levels.length, 4);

// Every choice of twins, in either order, must lead to a winnable board.
const visited = new Set<string>();
function checkBubbles(board: number[]) {
  const key = board.join(",");
  if (visited.has(key)) return;
  visited.add(key);
  const hint = findTwin(board);
  if (board.length === 1) {
    assert.equal(hint, undefined);
    return;
  }
  assert.ok(board.filter(value => value === hint).length >= 2, key);
  const sum = (values: number[]) => values.reduce((a,b) => a+b, 0);
  for (const [i,a] of board.entries()) {
    for (const [j,b] of board.entries()) {
      const joined = joinTwins(board,i,j);
      if (i === j || a !== b) {
        assert.equal(joined, board);
      } else {
        assert.equal(joined.length, board.length-1);
        assert.equal(sum(joined),sum(board));
        checkBubbles(joined);
      }
    }
  }
}
bubbleSets.forEach(checkBubbles);

for (let stage=0; stage<4; stage++) {
  const goal = notes[stage];
  assert.notDeepEqual(newNote(stage), goal);
  for (let value=0; value<27; value++) {
    const board = [value%3, Math.floor(value/3)%3, Math.floor(value/9)];
    for (let i=0; i<6; i++) {
      const wrong = board.findIndex((v,j) => v !== goal[j]);
      if (wrong < 0) break;
      board[wrong] = (board[wrong]+1)%3;
    }
    assert.deepEqual(board,goal);
  }
  for (let run=0; run<100; run++) {
    const order = storyOrder();
    assert.notEqual(order[0],0);
    assert.deepEqual([...order].sort(),[0,1,2]);
    const board = makeSheet(stage);
    assert.equal(board.length,12);
    assert.equal(board.filter(n => n === hunt[stage].target).length,hunt[stage].total);
  }
}
for (let a=-2; a<=2; a++) for (let b=-2; b<=2; b++) {
  let x=a, y=b;
  for (let step=0; step<4 && (x || y); step++) {
    const move = alignHint(x,y);
    x += Number(move === "Right") - Number(move === "Left");
    y += Number(move === "Down") - Number(move === "Up");
    assert.ok(Math.abs(x)<=2 && Math.abs(y)<=2);
  }
  assert.equal(x,0);
  assert.equal(y,0);
}
console.log(`Clinic checks passed for ${visited.size} bubble boards, 400 sticker sheets and story orders, all handoff notes and all X-ray positions.`);
