import { shuffle } from "../../../../lib/kids/play";

export const kitSizes = [2,3,3,4];

export const bubbleSets = [
  [1,1,2], [1,2,1,4], [2,1,1,2,2], [4,1,2,4,2,2,1],
];

// A legal move replaces exactly one pair. Each board adds up to a power
// of two, so any sequence of legal moves ends in a single bubble.
export function joinTwins(board: number[], first: number, second: number) {
  if (first === second || board[first] !== board[second] || !board[first]) return board;
  return board.map((value,i) => i === second ? 2*value : value).filter((_,i) => i !== first);
}

export function findTwin(board: number[]) {
  return board.find((value, i) => board.indexOf(value) !== i);
}

const stickers = ["heart", "star", "rainbow", "flower", "spotted star", "spotted heart"] as const;
export type Sticker = (typeof stickers)[number];

export const hunt = [
  { target: "rainbow", total: 2 }, { target: "flower", total: 3 },
  { target: "spotted heart", total: 3 }, { target: "spotted star", total: 4 },
] as const;

export function makeSheet(stage: number) {
  const { target, total } = hunt[stage];
  const other = stickers.filter(name => name !== target);
  return shuffle([...Array<Sticker>(total).fill(target), ...shuffle([...other, ...other]).slice(0, 12-total)]);
}

export function storyOrder() {
  const order = shuffle([0,1,2]);
  if (order[0] === 0) order.reverse();
  return order;
}

export const notes = [[1,0,2],[2,1,1],[0,2,0],[1,1,2]];

export function newNote(stage: number) {
  return notes[stage].map((v,i) => i <= stage ? (v + i%2 + 1)%3 : v);
}

export const offsets = [[-2,0],[0,2],[1,-2],[2,2]];

export function alignHint(x: number, y: number) {
  return x < 0 ? "Right" : x > 0 ? "Left" : y < 0 ? "Down" : "Up";
}
