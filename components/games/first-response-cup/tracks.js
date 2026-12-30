// Each [x, z, radius, banking°] represents a corner. Join the circles
// with their common outer tangents, then scale to the advertised lap.
const venues = [
  [
    "Gateway Regional",
    "Madison, IL",
    "sunset",
    "arch",
    1.25,
    10.8,
    "Egg oval",
    [
      [0, -235, 126, 11],
      [0, 235, 201, 9],
    ],
  ],
  [
    "Millstadt Speedway",
    "Millstadt, IL",
    "noon",
    "tower",
    0.57,
    9,
    "Short track",
    [
      [0, -154, 85, 15],
      [0, 154, 85, 15],
    ],
  ],
  [
    "Riverbend Mile",
    "Alton, IL",
    "dusk",
    "bridge",
    1,
    10,
    "D-oval",
    [
      [0, -188, 106, 12],
      [-114, -48, 115, 8],
      [-111, 98, 112, 8],
      [0, 192, 102, 12],
    ],
  ],
  [
    "Ozark Highlands",
    "Potosi, MO",
    "morning",
    "hills",
    1.4,
    10.5,
    "Triangle",
    [
      [0, -300, 130, 10],
      [-282, 89, 112, 8],
      [0, 270, 105, 16],
    ],
  ],
  [
    "Steel City Oval",
    "Granite City, IL",
    "night",
    "mills",
    0.76,
    9.4,
    "High banks",
    [
      [0, -118, 139, 23],
      [0, 118, 139, 23],
    ],
  ],
  [
    "Prairie Star",
    "Mascoutah, IL",
    "sunset",
    "farm",
    1.8,
    12,
    "Quad oval",
    [
      [0, -265, 155, 17],
      [-137, -125, 160, 11],
      [-137, 125, 160, 11],
      [0, 265, 155, 17],
    ],
  ],
  [
    "Forest Park Run",
    "St. Louis, MO",
    "noon",
    "city",
    1.12,
    9.6,
    "Four corners",
    [
      [0, -215, 100, 9],
      [-139, -215, 93, 9],
      [-139, 215, 93, 9],
      [0, 215, 100, 9],
    ],
  ],
  [
    "Mississippi Lights",
    "East St. Louis, IL",
    "night",
    "bridge",
    1.54,
    11.6,
    "Tri-oval",
    [
      [0, -278, 175, 18],
      [-98, -28, 179, 11],
      [0, 278, 180, 17],
    ],
  ],
  [
    "Bluff Country",
    "Columbia, IL",
    "morning",
    "hills",
    0.88,
    9.8,
    "Reverse egg",
    [
      [0, -207, 170, 10],
      [0, 207, 93, 19],
    ],
  ],
  [
    "Twin Rivers 500",
    "St. Charles, MO",
    "dusk",
    "city",
    2,
    12.6,
    "Superspeedway",
    [
      [0, -300, 210, 21],
      [-110, -163, 210, 17],
      [-130, 115, 196, 10],
      [0, 300, 196, 21],
    ],
  ],
];

const tau = 2 * Math.PI;
export const wrap = (d, lap) => ((d % lap) + lap) % lap;
function makeTrack([name, place, mood, theme, miles, half, shape, corners], index) {
  const length = miles * 1609.344;
  const n = corners.length;
  const edges = corners.map(([x, z, r], i) => {
    const [px, pz, pr] = corners[(i + n - 1) % n],
      dx = x - px,
      dz = z - pz;
    const h = Math.hypot(dx, dz);
    // Project the centre displacement onto the future outward normal.
    return { yaw: Math.atan2(-dx, -dz) + Math.asin((pr - r) / h), len: Math.sqrt(h * h - (pr - r) ** 2) };
  });
  const spans = [];
  for (let i = 0; i < n; i++) {
    const [, , r, angle] = corners[i],
      e = edges[i];
    const sweep = wrap(edges[(i + 1) % n].yaw - e.yaw, tau);
    if (i) spans.push({ len: e.len, r: 0, bank: 0 });
    else spans.push({ len: e.len * 0.5, r: 0, bank: 0 });
    spans.push({ len: r * sweep, r, bank: (angle * Math.PI) / 180 });
  }
  spans.push({ ...spans[0] });
  const scale = length / spans.reduce((a, b) => a + b.len, 0);
  let x = 0,
    z = 0,
    yaw = 0,
    s = 0;
  function onPart(p, t) {
    if (!p.r) return { x: p.x - Math.sin(p.yaw) * t, z: p.z - Math.cos(p.yaw) * t, yaw: p.yaw };
    const a = p.yaw + t / p.r;
    return {
      x: p.x + p.r * (Math.cos(a) - Math.cos(p.yaw)),
      z: p.z - p.r * (Math.sin(a) - Math.sin(p.yaw)),
      yaw: a,
    };
  }
  for (const p of spans) {
    p.len *= scale;
    p.r *= scale;
    Object.assign(p, { x, z, yaw, s });
    ({ x, z, yaw } = onPart(p, p.len));
    s += p.len;
  }
  if (Math.hypot(x, z) > 0.001 || Math.abs(yaw - tau) > 0.001) throw Error("Invalid circuit: " + name);
  function at(distance) {
    const d = wrap(distance, length);
    let i = 0;
    while (i < spans.length - 1 && d >= spans[i + 1].s) i++;
    const p = spans[i],
      t = d - p.s;
    // Roll the road gradually onto the banking across each join.
    let bank = p.bank;
    for (const side of [-1, 1]) {
      const q = spans[i + side];
      if (!q) continue;
      const blend = Math.min(40, p.len * 0.48, q.len * 0.48);
      const u = Math.min(1, (side === 1 ? p.len - t : t) / blend);
      bank += (q.bank - p.bank) * 0.5 * (1 - u * (1.5 - 0.5 * u * u));
    }
    return { ...onPart(p, t), bank, curve: p.r ? 1 / p.r : 0 };
  }
  return { index, name, place, mood, theme, miles, length, half, shape, at, spans };
}
export const tracks = venues.map(makeTrack);
