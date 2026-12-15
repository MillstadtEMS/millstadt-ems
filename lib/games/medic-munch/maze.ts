// Floor plan. Spaces are open, but the ambulance bay, ER and start lanes are kept clear.
export const MAZE = [
  "##############",
  "#......##.....",
  "#.####.##.####",
  "#o####.##.####",
  "#.##.........#",
  "#.##.#######.#",
  "#....##...##.#",
  "###.###.#.##.#",
  "###.....#.....",
  "###.#####.####",
  "#.........####",
  "#.####.## ####",
  "#.##...##     ",
  "#.##.#### ####",
  "#.##.#### ####",
  "          ####",
  "####.#### ####",
  "####.#### ####",
  "#......       ",
  "#.####.## ####",
  "#.####.## ####",
  "#...##.## ####",
  "###.##....    ",
  "###.##.#####.#",
  "#......##....#",
  "#.##.####.##.#",
  "#o##......##.#",
  "#.####.##.##.#",
  "#.####.##.##.#",
  "#......##.....",
  "##############",
].map(half => half + half.split("").reverse().join(""));

export const WIDTH = 28;
export const HEIGHT = MAZE.length;
export const START = 22 * WIDTH + 13;
export const DOOR = 12 * WIDTH + 13;
export const BONUS = 18 * WIDTH + 13;
export const PICKUPS = MAZE.join("").split("").map(c => c === "." ? 1 : c === "o" ? 2 : 0);
export const TOTAL = PICKUPS.filter(Boolean).length;

export type Dir = "up" | "right" | "down" | "left";
export const DIRS: Dir[] = ["up","right","down","left"];
export const opposite: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const cells = MAZE.join("");
const graph = Array.from(cells, (c, i) => {
  const open = (n: number) => c !== "#" && cells[n] && cells[n] !== "#" ? n : -1;
  return {
    up: open(i - WIDTH), down: open(i + WIDTH),
    left: open(i % WIDTH ? i - 1 : i + WIDTH - 1),
    right: open((i + 1) % WIDTH ? i + 1 : i - WIDTH + 1),
  };
});
const moves = graph.map(row => DIRS.filter(d => row[d] !== -1));
export function nextTile(i: number, d: Dir): number {
  return graph[i]?.[d] ?? -1;
}
export function exits(i: number): Dir[] {
  return moves[i] ?? [];
}

// Memoized breadth-first distances include the pass-through bay. Only walkable
// targets ever allocate a row. The memo is pure geometry, not part of a run.
const paths: Uint16Array[] = [];
export function distance(from: number, to: number): number {
  if (!moves[from]?.length || !moves[to]?.length) return Infinity;
  if (!paths[to]) {
    const row = paths[to] = new Uint16Array(cells.length).fill(65535);
    const fifo = [to];
    row[to] = 0;
    for (let n = 0; n < fifo.length; n++) {
      const i = fifo[n];
      for (const d of moves[i]) {
        const j = graph[i][d];
        if (row[j] !== 65535) continue;
        row[j] = row[i] + 1;
        fifo.push(j);
      }
    }
  }
  return paths[to][from];
}
