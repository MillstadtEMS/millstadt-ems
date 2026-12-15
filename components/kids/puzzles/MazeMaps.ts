export const mazes = [
  [".##.", "S..G", "##.#"],
  ["S.#G", "#.#.", "...."],
  ["S..#G", ".#.#.", ".#...", "..##."],
  ["S.#..G", "#.#.#.", "..#.#.", "#...#."],
  ["S...#G", ".##.#.", ".#..#.", "..#.#.", "#.#..."],
];

export const courses = [
  ["S.G", ".#."],
  [".#G", "S..", "..#"],
  ["S#..", "...G", ".#.."],
  ["..#.G", ".#..#", "S..##"],
  ["S.#.G", "#.#..", "..##.", "#...."],
];

export const directions = ["up", "left", "down", "right"] as const;
export type Direction = (typeof directions)[number];
export type Board = ReturnType<typeof makeBoard>;

export function makeBoard(rows: string[], flip = false) {
  const cells = (flip ? [...rows].reverse() : rows).join("");
  return { cells, cols: rows[0].length, rows: rows.length, start: cells.indexOf("S"), goal: cells.indexOf("G") };
}

export function step(board: Board, pos: number, direction: Direction) {
  const { cols, cells } = board;
  if (direction === "left" && pos % cols === 0) return null;
  if (direction === "right" && pos % cols === cols - 1) return null;
  const next = pos + { left: -1, right: 1, down: cols, up: -cols }[direction];
  return cells[next] && cells[next] !== "#" ? next : null;
}

// Breadth first search keeps hints valid even if a child takes a detour.
export function shortest(board: Board, from: number): Direction[] {
  const queue: { at: number; route: Direction[] }[] = [{ at: from, route: [] }];
  const seen = new Set([from]);
  for (const { at, route } of queue) {
    if (at === board.goal) return route;
    for (const direction of directions) {
      const dest = step(board, at, direction);
      if (dest === null || seen.has(dest)) continue;
      seen.add(dest);
      queue.push({ at: dest, route: [...route, direction] });
    }
  }
  throw new Error("The path to the goal is blocked");
}

// When the plan has a detour, work backwards to the first useful undo.
export function routeHint(board: Board, positions: number[], slots: number) {
  let i = positions.length - 1;
  let path = shortest(board, positions[i]);
  while (i > 0 && i + path.length > slots) {
    i--;
    path = shortest(board, positions[i]);
  }
  return { undo: positions.length - 1 - i, next: path[0] };
}
