// Original Illinois farm playground in metres. +Y on this map is the renderer’s +Z.
// Every tire contact, mesh vertex, ramp marker and route line samples the same land.
const { sin, cos, abs, max, hypot, PI } = Math;
export const extent = 900;
export const bounds = { minX: -extent + 3, maxX: extent - 3, minY: -extent + 3, maxY: extent - 3 };
export const spawn = { x: -115, y: 0, angle: 0 };
export const water = -1.3;
export const creek = (x) => 238 + 36 * sin(x * 0.012) + 19 * sin(x * 0.025);
export const northLane = (y) => -280 + 49 * sin(y / 92) + 21 * cos(y / 43);
export const farmLane = (x) => -322 + 55 * sin(x / 150) - 42 * sin(x / 64);
export const farLane = (y) => 491 + 47 * cos(y * 0.011) + 81 * sin(y / 95);
export const lowerLane = (x) => 526 + 63 * sin(x / 116);
const t = (n) => (n < 0 ? 0 : n >= 1 ? 1 : n * n * (3 - 2 * n));
function ramp(x, y, deg, h, run, top, down, width, type) {
  const angle = (deg * PI) / 180;
  return { x, y, h, angle, run, top, down, width, type, fx: cos(angle), fy: sin(angle) };
}
export const ramps = [
  ramp(-29, 0, 0, 3.65, 18, 10, 22, 22, 'Tabletop'),
  ramp(115, 0, 0, 8.55, 32, 3, 43, 29, 'The grain elevator'),
  ramp(286, 0, 0, 3.9, 18, 2, 18, 22, 'Kicker'),
  ramp(-78, -88, -90, 2.85, 15, 3, 18, 17, 'Double'),
  ramp(-78, -133, -90, 3.8, 18, 4, 22, 17, 'Double'),
  ramp(18, 80, 90, 3.5, 19, 8, 22, 20, 'South table'),
  ramp(28, creek(28) - 31, 90, 5.05, 23, 2, 15, 21, 'Creek gap'),
  ramp(-400, -149, 180, 4.4, 21, 2, 20, 20, 'Hay loft'),
  ramp(-480, -149, 180, 2.65, 14, 3, 14, 19, 'Triple'),
  ramp(-523, -149, 180, 3, 15, 3, 16, 19, 'Triple'),
  ramp(-571, -149, 180, 3.85, 18, 3, 18, 19, 'Triple'),
  ramp(-515, 338, 30, 5, 24, 6, 26, 19, 'Wood lot'),
  ramp(-398, 405, 30, 4.2, 19, 11, 21, 23, 'Pasture'),
  ramp(307, 456, -39, 4, 22, 5, 19, 21, 'Shale pit'),
  ramp(541, 243, -90, 6, 26, 3, 24, 24, 'Bluff'),
  ramp(570, -290, -136, 4.7, 23, 6, 27, 20, 'North bank'),
  ramp(257, -346, 180, 4.45, 21, 6, 19, 21, 'Ridgeline'),
  ramp(106, -346, 180, 3.2, 16, 2, 16, 22, 'Orchard'),
  ramp(-118, -600, 40, 6, 25, 7, 31, 26, 'Storm cellar'),
  ramp(441, -594, 0, 5.2, 22, 4, 28, 23, 'East silo'),
  ramp(-573, -572, -90, 4.1, 19, 3, 21, 21, 'Windmill'),
  ramp(116, 690, 180, 7, 28, 4, 32, 27, 'South ridge'),
];
export const pits = [
  [-200, 89, 54, 23],
  [245, -139, 78, 40],
  [340, 321, 47, 41],
  [-417, -307, 72, 24],
  [95, 417, 39, 57],
];
const lookup = new Map();
const hash = (x, y) => Math.floor(x / 100) + 64 * Math.floor(y / 100);
for (const r of ramps) {
  const reach = Math.ceil((max(r.run, r.top + r.down) + r.width + 128) / 100);
  for (let i = -reach; i <= reach; i++)
    for (let j = -reach; j <= reach; j++) {
      const key = hash(r.x, r.y) + i + 64 * j;
      if (!lookup.has(key)) lookup.set(key, []);
      lookup.get(key).push(r);
    }
}
function lift(x, y) {
  const nearby = lookup.get(hash(x, y));
  if (!nearby) return 0;
  for (const r of nearby) {
    const dx = x - r.x,
      dy = y - r.y;
    const u = dx * r.fx + dy * r.fy;
    if (u < -r.run || u > r.top + r.down) continue;
    const d = abs(dy * r.fx - dx * r.fy);
    if (d >= r.width * 0.5) continue;
    const side = 1 - t((d - r.width * 0.275) / (r.width * 0.225));
    return r.h * side * (u < 0 ? (1 + u / r.run) ** 2 : 1 - t((u - r.top) / r.down));
  }
  return 0;
}
export function height(x, y) {
  const v = abs(y - creek(x));
  const land =
    3.8 +
    5.3 * sin(x * 0.009 + y * 0.006) +
    3.75 * cos(y * 0.018 - x * 0.004) +
    1.6 * sin(0.023 * x + 0.03 * y) +
    0.55 * cos(0.048 * x - 0.017 * y) +
    0.21 * sin(x * 0.079 + y * 0.072);
  const channel = -1.93 + 0.13 * cos(x * 0.038) + 0.71 * t((v - 2.5) / 7);
  const blend = t((v - 9) / 51);
  const rim = t((max(abs(x), abs(y)) - 788) / 117);
  return channel + (land - channel) * blend + rim * (29 + 9 * sin(x * 0.047) * cos(y * 0.029)) + lift(x, y);
}
export function surface(x, y) {
  const gap = abs(y - creek(x));
  if (gap < 8.5 && lift(x, y) < 0.6) return 'creek';
  if (gap < 14 && lift(x, y) < 0.9) return 'mud';
  if (
    abs(y - farmLane(x)) < 4.8 ||
    abs(x - northLane(y)) < 4.5 ||
    abs(x - farLane(y)) < 4.3 ||
    abs(y - lowerLane(x)) < 4.6
  )
    return 'gravel';
  for (const [cx, cy, w, d] of pits)
    if (((x - cx) / w) ** 2 + ((y - cy) / d) ** 2 < 1 + 0.09 * sin(x * 0.37 + y * 0.3)) return 'mud';
  if (abs(y) < 10 && x > -241 && x < 409) return 'dirt';
  if (abs(hypot(x * 0.96, y * 1.41) - 208 + 14 * cos(y * 0.034)) < 5.4) return 'dirt';
  const nearby = lookup.get(hash(x, y));
  if (nearby)
    for (const r of nearby) {
      const dx = x - r.x,
        dy = y - r.y,
        u = dx * r.fx + dy * r.fy;
      if (u < -r.run - 76 || u > r.top + r.down + 78) continue;
      const d = abs(dy * r.fx - dx * r.fy);
      if (d < 5.2 + (r.width / 2 - 4.3) * t((82 - abs(u)) / 57)) return 'dirt';
    }
  return 'grass';
}
