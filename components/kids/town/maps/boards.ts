export const coordinates = [
  [2, 2, 1],
  [3, 2, 3],
  [3, 3, 7],
  [4, 3, 6],
];

export const patterns = [
  [[1, 2]],
  [
    [2, 1],
    [1, 2],
  ],
  [
    [2, 0, 1],
    [1, 2, 0],
  ],
  [
    [0, 1, 2, 1],
    [2, 0, 1, 2],
    [1, 2, 0, 1],
  ],
];

export const roads = ["EEEE", "ENEESE", "NEESSEEN", "NESSEENNES"];
export const trips = [
  [6, 4],
  [6, 8],
  [8, 6, 4],
  [10, 6, 8],
];
export const stops = [
  ["School", "Hospital"],
  ["Firehouse", "School", "Hospital"],
  ["Hospital", "Police", "Firehouse"],
  ["Police", "Hospital", "School", "Firehouse"],
] as const;

export const bridges = [
  { size: 3, pieces: [1, 2] },
  { size: 4, pieces: [2, 3, 1] },
  { size: 5, pieces: [2, 4, 2, 1] },
  { size: 6, pieces: [3, 2, 2, 4] },
];

// When a choice leaves an impossible gap,
// find the last point where a useful piece can still fit.
export function bridgeHint(size: number, pieces: number[], chosen: number[]) {
  for (let n = chosen.length; n >= 0; n--) {
    const keep = chosen.slice(0, n);
    const left = size - keep.reduce((sum, i) => sum + pieces[i], 0);
    for (let mask = 1; mask < 2 ** pieces.length; mask++) {
      const take = pieces.map((_, i) => i).filter((i) => mask & (1 << i));
      if (take.some((i) => keep.includes(i))) continue;
      if (take.reduce((sum, i) => sum + pieces[i], 0) === left) return { undo: chosen.length - n, next: take[0] };
    }
  }
  throw new Error("No planks fit the gap");
}

export const lots = [
  [".#", "#."],
  ["#..", ".##", "#.."],
  ["..#", "#..", ".##"],
  ["..##", "#..#", "##..", ".#.#"],
];

export function coneHint(lot: string[], placed: number[]) {
  const n = lot.length;
  function complete(cells: number[]): number[] | null {
    if (cells.length === n) return cells;
    const row = lot.findIndex((_, r) => !cells.some((i) => Math.floor(i / n) === r));
    for (let c = 0; c < n; c++) {
      if (lot[row][c] === "#" || cells.some((i) => i % n === c)) continue;
      const answer = complete([...cells, row * n + c]);
      if (answer) return answer;
    }
    return null;
  }
  for (let i = placed.length; i >= 0; i--) {
    const solution = complete(placed.slice(0, i));
    if (solution)
      return { remove: i < placed.length, next: i < placed.length ? placed[placed.length - 1] : solution[i] };
  }
  throw new Error("Parking lot cannot be completed");
}

// Two-square cars slide along one axis on a five-column parking grid.
// The ambulance occupies the first two squares in the second row.
type Car = { name: string; color: string; vertical: boolean; start: number };
const blue = (start: number): Car => ({ name: "Blue", color: "#4ba8ff", vertical: true, start });
const red = (start: number): Car => ({ name: "Red", color: "#ff655c", vertical: true, start });
const mint = (start: number): Car => ({ name: "Green", color: "#45cf9d", vertical: false, start });
const pink = (start: number): Car => ({ name: "Pink", color: "#ff82ca", vertical: false, start });
export const garages = [[blue(8)], [red(2), blue(9)], [mint(18), blue(4)], [blue(2), red(4), mint(17), pink(13)]];
export const garageClear = (cars: Car[], at: number[]) => cars.every((car, i) => !car.vertical || at[i] >= 10);
export function slide(cars: Car[], at: number[], i: number, sign: number) {
  const vertical = cars[i].vertical;
  const delta = vertical ? 5 : 1;
  const next = at[i] + sign * delta;
  if (
    next < 0 ||
    next + delta >= 20 ||
    (!vertical && (next % 5 === 4 || Math.floor(at[i] / 5) !== Math.floor(next / 5)))
  )
    return null;
  const occupied = [5, 6];
  cars.forEach((car, j) => {
    if (i !== j) occupied.push(at[j], at[j] + (car.vertical ? 5 : 1));
  });
  if (occupied.includes(next) || occupied.includes(next + delta)) return null;
  return at.map((pos, j) => (j === i ? next : pos));
}

export function garageHint(cars: Car[], positions: number[]) {
  type Move = { index: number; sign: number };
  const search: { state: number[]; first?: Move }[] = [{ state: positions }];
  const seen = new Set([positions.join(",")]);
  for (const { state, first } of search) {
    if (garageClear(cars, state)) return first;
    for (let index = 0; index < cars.length; index++) {
      for (const sign of [-1, 1]) {
        const next = slide(cars, state, index, sign);
        if (!next || seen.has(next.join(","))) continue;
        seen.add(next.join(","));
        search.push({ state: next, first: first ?? { index, sign } });
      }
    }
  }
  throw new Error("Blocked garage");
}
