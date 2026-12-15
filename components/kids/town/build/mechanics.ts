// A number marks each cell of one connected tray piece in a known solution.
// Use only the relative offsets to play. Any packing of the right shape fits.
export const cases = [
  [
    [0, 0, 1],
    [0, 1, 1],
  ],
  [
    [0, 0, 0],
    [1, 1, 2],
    [1, 2, 2],
  ],
  [
    [0, 0, 1, 1],
    [0, 2, 2, 1],
    [3, 3, 2, 2],
  ],
  [
    [0, 0, 1, 1],
    [0, 2, 1, 1],
    [0, 2, 2, 3],
    [4, 4, 3, 3],
  ],
];

export function caseParts(level: number) {
  const plan = cases[level];
  const width = plan[0].length;
  const cells = plan.flat();
  const parts = Array.from(new Set(cells)).map((id) => {
    const start = cells.indexOf(id);
    return cells.flatMap((n, i) =>
      n === id ? [[(i % width) - (start % width), Math.floor(i / width) - Math.floor(start / width)]] : [],
    );
  });
  return { width, parts, empty: cells.map(() => -1) };
}

export function insert(grid: number[], width: number, part: number[][], id: number, start: number) {
  const next = grid.slice();
  for (const [dx, dy] of part) {
    const col = (start % width) + dx;
    const index = start + dx + dy * width;
    if (col < 0 || col >= width || next[index] !== -1) return null;
    next[index] = id;
  }
  return next;
}

// Search the tiny board before accepting a placement, so a child can never
// get stuck with an impossible last piece. Hints use the same solver.
export function findSpot(grid: number[], width: number, parts: number[][][], id: number): number {
  return grid.findIndex((_, start) => {
    const next = insert(grid, width, parts[id], id, start);
    return next && packable(next, width, parts);
  });
}

export function packable(grid: number[], width: number, parts: number[][][]): boolean {
  const id = parts.findIndex((_, i) => !grid.includes(i));
  return id < 0 ? !grid.includes(-1) : findSpot(grid, width, parts, id) >= 0;
}

export const stations = [
  { heights: [1, 2], blocks: [1, 2] },
  { heights: [3, 2, 1], blocks: [2, 1, 2, 1] },
  { heights: [4, 3, 2], blocks: [2, 3, 2, 1, 1] },
  { heights: [4, 3, 2, 4], blocks: [1, 3, 2, 3, 3, 1] },
];

export function canStack(space: number[], blocks: number[]): boolean {
  if (!blocks.length) return space.every((n) => n === 0);
  return space.some(
    (room, i) =>
      room >= blocks[0] &&
      canStack(
        space.map((v, j) => (j === i ? v - blocks[0] : v)),
        blocks.slice(1),
      ),
  );
}
