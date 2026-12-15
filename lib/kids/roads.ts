// Each map is a single chain with no adjacent shortcuts. Every road must
// connect, so the first broken link is always a useful place for a hint.
// Each digit is the number of clockwise turns a tile needs. Two scrambles
// and their reflections keep the same difficulty curve every time.
const maps = [
  { name: "Main Street", rows: 3, start: 1, route: "EEEE", taps: ["010", "010"] },
  { name: "Duck Pond", rows: 3, start: 0, route: "ESEEE", taps: ["1101", "2010"] },
  { name: "Apple Orchard", rows: 3, start: 1, route: "ENEESSE", taps: ["101201", "021011"] },
  { name: "Tower Park", rows: 4, start: 1, route: "ESSEENNEE", taps: ["21101101", "10212110"] },
  { name: "The Big Bend", rows: 5, start: 0, route: "EEESSWWSSEEEE", taps: ["112101210011", "011121212101"] },
];

export type Point = { x: number; y: number };
const directions = "ESWN";
const side = ["right", "bottom", "left", "top"];

export function makeMap(index: number, variant: number) {
  const { name, rows, start, route, taps } = maps[index];
  const mirror = variant % 2 === 1;
  const scramble = taps[variant < 2 ? 0 : 1];
  const points: Point[] = [{ x: 0, y: mirror ? rows - 1 - start : start }];
  const steps = Array.from(route, (letter) => {
    const dir = directions.indexOf(letter);
    return mirror ? (4 - dir) % 4 : dir;
  });
  for (const dir of steps) {
    const { x, y } = points[points.length - 1];
    points.push({ x: x + [1, 0, -1, 0][dir], y: y + [0, 1, 0, -1][dir] });
  }

  const tiles = points.slice(1, -1).map((point, i) => {
    const from = (steps[i] + 2) % 4;
    const to = steps[i + 1];
    const straight = steps[i] === to;
    // The unturned drawings run left-right or left-top.
    const period = straight ? 2 : 4;
    const first = (from + 1) % 4 === to ? from : to;
    const angle = (first + 2) % period;
    return { ...point, period, angle, turns: Number(scramble[i]) };
  });

  const origin = points[0];
  const flag = points[points.length - 1];
  // Round the corners with the same quadratic curves drawn on the tiles.
  const center = (n: number) => n * 100 + 50;
  const drivePath = points.reduce((path, p, i) => {
    if (i === 0) return `M${center(p.x)} ${center(p.y)}`;
    const prev = points[i - 1];
    const midX = center((prev.x + p.x) / 2);
    const midY = center((prev.y + p.y) / 2);
    return path + (i === 1 ? ` L${midX} ${midY}` : ` Q${center(prev.x)} ${center(prev.y)} ${midX} ${midY}`);
  }, "") + ` L${center(flag.x)} ${center(flag.y)}`;

  return { name, cols: flag.x + 1, rows, origin, flag, tiles, drivePath };
}

export const mapCount = maps.length;

export function roadState(map: ReturnType<typeof makeMap>, clicks: number[]) {
  return map.tiles.map((tile, i) => {
    const rotation = tile.angle + tile.period - tile.turns + clicks[i];
    const remaining = (tile.turns + tile.period - clicks[i] % tile.period) % tile.period;
    const ends = `${side[(rotation + 2) % 4]} to ${side[(rotation + (tile.period === 2 ? 0 : 3)) % 4]}`;
    return { ...tile, rotation, remaining, ends };
  });
}
