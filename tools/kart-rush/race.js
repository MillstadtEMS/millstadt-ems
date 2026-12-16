import { routes } from './routes.js';
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const mod = (n, l) => ((n % l) + l) % l;
export const lerp = (a, b, w) => a + (b - a) * w;
export const xy = (lon, lat) => ({ x: (lon + 90.089) * 87285, z: (38.457 - lat) * 111004 });
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const data = [
  ['Kenny', 'M3935', '#ffd82d', 3, 4, 2],
  ['Jen', 'M3926', '#ff5879', 4, 2, 3],
  ['McGarry', 'PD 250', '#47b6ff', 2, 3, 4],
  ['Aspen', 'PD 250', '#ba88ff', 3, 2, 4],
  ['Brad', 'PD 250', '#ff9247', 4, 3, 2],
  ['Mylie', 'M3925', '#49e8c7', 3, 3, 3],
  ['Gabby', 'M3935', '#fe679c', 2, 4, 3],
  ['Braeden', 'M3926', '#fe942f', 4, 2, 3],
  ['Dylan', 'M3925', '#4bd8ff', 2, 3, 4],
  ['Kalista', 'M3935', '#cfa0ff', 3, 4, 2],
  ['Dr. Hsu', 'M3926', '#9ab2ff', 2, 4, 3],
  ['Audrey', 'M3925', '#ff885e', 3, 3, 3],
  ['Debbie', 'M3935', '#ffc237', 3, 2, 4],
];
export const crew = data.map(([name, unit, color, speed, grip, power], i) => ({
  name,
  unit,
  color,
  speed,
  grip,
  power,
  id: i === 10 ? 'hsu' : name.toLowerCase(),
  police: unit.startsWith('PD'),
}));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function resample(vertices, step) {
  const seg = vertices.map((v, i) => dist(v, vertices[(i + 1) % vertices.length])),
    length = seg.reduce((a, b) => a + b, 0);
  const n = Math.round(length / step),
    out = [];
  let j = 0,
    start = 0;
  for (let i = 0; i < n; i++) {
    const s = (i * length) / n;
    while (s > start + seg[j] && j < seg.length - 1) start += seg[j++];
    const a = vertices[j],
      b = vertices[(j + 1) % vertices.length],
      t = (s - start) / seg[j];
    out.push({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), road: a.road });
  }
  return { out, length, step: length / n };
}
// Preserve the street network, rounding junctions on evenly spaced samples.
// Reparameterize by traveled distance after smoothing, so speed stays physical.
export function course(index) {
  const route = routes[index],
    raw = route.points.map((p, i) => ({ ...xy(...p), road: route.roads[i] }));
  const { out: base } = resample(raw, 2);
  const smoothed = base.map(({ road }, i) => {
    let x = 0,
      z = 0,
      sum = 0;
    for (let j = -26; j <= 26; j++) {
      const p = base[mod(i + j, base.length)],
        w = Math.exp((-j * j) / 160);
      sum += w;
      x += w * p.x;
      z += w * p.z;
    }
    return { x: x / sum, z: z / sum, road };
  });
  const { out: points, length, step } = resample(smoothed, 1),
    n = points.length,
    pt = (i) => points[mod(i, n)];
  points.forEach((p, i) => {
    const a = pt(i - 2),
      b = pt(i + 2),
      d = dist(a, b);
    p.dx = (b.x - a.x) / d;
    p.dz = (b.z - a.z) / d;
  });
  points.forEach((p, i) => {
    let a = pt(i - 4),
      b = pt(i + 4);
    p.k = (a.dx * b.dz - a.dz * b.dx) / (8 * step);
  });
  function at(s, l = 0) {
    const u = mod(s, length) / step,
      i = Math.floor(u),
      a = pt(i),
      b = pt(i + 1),
      f = u - i,
      dx = lerp(a.dx, b.dx, f),
      dz = lerp(a.dz, b.dz, f);
    return {
      x: lerp(a.x, b.x, f) - dz * l,
      z: lerp(a.z, b.z, f) + dx * l,
      dx,
      dz,
      yaw: Math.atan2(-dx, -dz),
      k: lerp(a.k, b.k, f),
      road: a.road,
    };
  }
  const turns = [];
  points.forEach((p, i) => {
    if (Math.abs(p.k) > 0.011 && Math.abs(p.k) > Math.abs(pt(i - 1).k) && Math.abs(p.k) >= Math.abs(pt(i + 1).k))
      turns.push({ s: i * step, dir: Math.sign(p.k), peak: Math.abs(p.k) });
  });
  const items = [],
    rng = random(41 + index);
  for (let i = 0, s = 45; s < length - 45; i++, s += 65 + Math.round(rng() * 16)) {
    const type = ['box', 'pad', 'cone', 'box', 'ramp', 'cone', 'pad'][i % 7];
    let l = (rng() > 0.5 ? -1 : 1) * (2 + rng() * 2.1);
    if (type === 'box') for (let j = -1; j <= 1; j++) items.push({ s, l: 4 * j, kind: type, cool: 0 });
    else items.push({ s, l, kind: type === 'ramp' && Math.abs(at(s).k) > 0.007 ? 'pad' : type, cool: 0 });
  }
  return { ...route, index, length, points, turnsList: turns, items, at };
}
export const courses = routes.map((_, i) => course(i));
export const powerNames = { boost: 'Turbo', shield: 'Shield', pulse: 'Siren wave', magnet: 'Slipstream' };
export const points = [15, 12, 10, 8, 6, 4, 2, 1];
const racer = (id, grid, i) => ({
  id,
  driver: crew[id],
  s: -3.4 - grid * 2.5,
  l: (grid % 2 ? 1 : -1) * 2.55,
  v: 0,
  side: 0,
  steer: 0,
  boost: 0,
  drift: 0,
  charge: 0,
  shield: 0,
  stun: 0,
  immune: 0,
  item: null,
  jump: 0,
  pulse: 0,
  magnet: 0,
  wall: 0,
  lap: 0,
  split: 0,
  laps: [],
  done: 0,
  i,
  place: grid + 1,
  skill: 1,
  delay: 0,
  draft: 0,
  drifting: false,
});
export function start(track, driver, mode, level, field) {
  const road = courses[track],
    rng = random(track * 706 + driver * 23 + 813),
    solo = mode === 'trial';
  const pool = crew.map((_, i) => i).filter((i) => i !== driver);
  const ids = field || [driver];
  if (!field && !solo) {
    const pd = pool.filter((i) => crew[i].police);
    ids.push(...pd);
    const rest = pool.filter((i) => !crew[i].police);
    while (ids.length < 8) ids.push(...rest.splice(Math.floor(rng() * rest.length), 1));
  }
  const cars = ids.map((id, i) => {
    const car = racer(id, solo ? 0 : i === 0 ? 7 : i - 1, i);
    if (i) {
      car.skill = 0.95 + rng() * 0.076;
      car.delay = rng() * 0.4;
    }
    return car;
  });
  return {
    road,
    cars,
    driver,
    mode,
    level,
    solo,
    laps: mode === 'cup' ? 1 : 2,
    time: 0,
    items: road.items.map((x) => ({ ...x })),
    rng,
    events: [],
    particles: [],
    finish: false,
    order: [...cars].sort((a, b) => a.place - b.place),
    used: false,
  };
}
function event(g, c, id, label = '', sound = id) {
  if (!c.i) g.events.push({ id, label, sound });
}
function turbo(g, c, time, label) {
  c.boost = Math.min(3.8, Math.max(c.boost, time) + 0.18);
  event(g, c, 'boost', label);
}
function hit(g, c, reason) {
  if (c.immune > 0 || c.jump > 0.08) return;
  if (c.shield > 0) {
    c.shield = 0;
    c.immune = 1;
    event(g, c, 'shield', 'Saved by shield');
    return;
  }
  c.stun = 0.52;
  c.immune = 1.55;
  c.v *= 0.61;
  c.boost = 0;
  c.drift = c.charge = 0;
  event(g, c, 'hit', reason);
}
function activate(g, c) {
  const effect = c.item;
  c.item = null;
  if (effect === 'boost') turbo(g, c, 2.1, 'Turbo!');
  if (effect === 'magnet') {
    c.magnet = 4;
    event(g, c, 'pickup', 'Slipstream!', 'boost');
  }
  if (effect === 'shield') {
    c.shield = 6;
    event(g, c, 'shield', 'Shield up');
  }
  if (effect === 'pulse') {
    c.pulse = 0.58;
    let hits = 0;
    for (const b of g.cars) {
      if (c !== b && !b.done && Math.abs(b.s - c.s) < 29) {
        hit(g, b, 'Siren wave');
        hits++;
      }
    }
    event(g, c, 'pulse', hits ? 'Siren wave ×' + hits : 'Siren wave');
  }
}
function ai(g, c) {
  const k = g.road.at(c.s + 12).k;
  let aim = 2.7 * Math.sin(c.s * 0.022 + c.i * 12.2) + 1.6 * Math.cos(c.s * 0.036 + c.i) + clamp(k * 120, -2, 2);
  const diff = g.level;
  for (const a of g.items) {
    const d = mod(a.s - c.s, g.road.length);
    if (d < 4 || d > 31 || a.cool > 0) continue;
    if (a.kind === 'cone' && Math.abs(c.l - a.l) < 2.5) aim = a.l > 0 ? -1.5 : 1.5;
    if (a.kind === 'pad' && diff > 0) aim = a.l;
  }
  for (const b of g.cars)
    if (b !== c && b.s > c.s && b.s < c.s + 8 && Math.abs(b.l - c.l) < 2.15)
      aim = b.l <= 0 ? b.l + 2.8 : b.l - 2.8;
  let steer = clamp((aim - c.l) * 0.46 + k * 19 - c.side * 0.075, -1, 1);
  let use =
    c.item &&
    c.delay <= 0 &&
    (c.item !== 'pulse' || g.cars.some((b) => b !== c && b.s > c.s - 5 && b.s < c.s + 28));
  return { steer, use, drift: diff > 0 && Math.abs(k) > 0.009, brake: false, gas: g.time > c.delay || c.v > 0 };
}
const timers = ['boost', 'shield', 'stun', 'immune', 'jump', 'pulse', 'magnet', 'wall', 'delay'];
function move(g, c, inpt, dt) {
  const { road, level, solo } = g,
    p = road.at(c.s),
    k = p.k,
    driver = c.driver;
  for (const key of timers) c[key] = Math.max(0, c[key] - dt);
  if (inpt.use && c.item && !c.stun) activate(g, c);
  const steering = c.stun ? 0 : inpt.steer;
  c.steer = lerp(c.steer, steering, 1 - Math.exp(-dt * 10));
  const drifting =
    inpt.drift && c.v > 12 && !c.stun && !c.jump && Math.abs(k) > 0.0035 && c.steer * Math.sign(k) > 0.15;
  if (drifting) {
    const was = c.charge;
    c.charge = clamp(c.charge + dt * (0.43 + Math.abs(k) * 35) * (0.7 + Math.abs(c.steer) * 0.55), 0, 2);
    c.drift = lerp(c.drift, Math.sign(c.steer || k), dt * 6);
    if (Math.floor(was * 2) < Math.floor(c.charge * 2)) event(g, c, 'drift');
  } else {
    if (c.charge > 0.46 && !c.stun)
      turbo(g, c, 0.36 + c.charge * 0.6, c.charge > 1.35 ? 'Super drift!' : 'Drift boost!');
    c.charge = 0;
    c.drift = lerp(c.drift, 0, dt * 8);
  }
  c.drifting = drifting;
  const draft =
    !solo &&
    g.cars.some((b) => b !== c && !b.done && b.s > c.s + 2 && b.s < c.s + 14 && Math.abs(b.l - c.l) < 1.6);
  c.draft = clamp(c.draft + dt * (draft ? 2 : -2), 0, 1);
  const boost = !!c.boost,
    aiRate = c.i ? [0.84, 0.942, 1.006][level] * c.skill + clamp((g.cars[0].s - c.s) * 0.0006, -0.046, 0.055) : 1;
  const top =
    ((33.5 + driver.speed * 0.82) * aiRate + (boost ? 13 : 0) + (c.magnet ? 7 : 0) + c.draft * 3.1) *
    (1 - Math.min(0.35, Math.abs(k) * (drifting ? 2.9 : 6.4)));
  const gas = inpt.gas || boost;
  const accel = boost ? 36 : 10.6 + driver.power * 1.6;
  if (inpt.brake) c.v -= dt * 26;
  else if (c.stun) c.v -= dt * 6;
  else if (!gas) c.v -= dt * 9;
  else c.v += clamp(top - c.v, -dt * (drifting ? 12 : 21), dt * accel);
  c.v = clamp(c.v, 0, 56);
  // Lateral tire force, slide from curvature, and limited steering assistance at low difficulty.
  const force = k * c.v * c.v * (drifting ? 0.38 : c.i ? 0.49 : [0.31, 0.57, 0.72][level]);
  const grip = (drifting ? 2.75 : 4.7) + driver.grip * 0.35;
  const traction = Math.min(1, c.v * 0.09);
  // Bends push the kart outward. Only assist near the rails, with enough
  // resistance to prevent a lingering tilt from pinning it there.
  const edge = c.l - clamp(c.l, -3.7, 3.7);
  const outward = Math.max(0, c.steer * Math.sign(edge));
  const recovery = c.i ? 0 : edge * (1.55 + 4.1 * outward);
  const targetSide = (c.steer * (drifting ? 9.75 : 10.35) - recovery) * traction;
  c.side += dt * ((targetSide - c.side) * grip - force);
  c.l += dt * c.side;
  if (Math.abs(c.l) > 6.18) {
    const rail = Math.sign(c.l);
    c.l = rail * 6.16;
    // Even a shallow scrape or a shove from a rival must kick inward.
    c.side = -rail * Math.max(Math.abs(c.side) * 0.54, c.i ? 0 : 3 * traction);
    if (!c.wall && !c.shield) {
      c.v *= 0.68;
      c.boost = 0;
      c.charge = 0;
      c.wall = 0.57;
      event(g, c, 'hit', 'Guardrail');
    }
  }
  const prev = c.s;
  c.s += dt * c.v * clamp(1 / (1 - c.l * k), 0.77, 1.24) * (1 - (0.055 * Math.abs(c.side)) / 12);
  for (const a of g.items) {
    if (
      a.cool > 0 ||
      mod(a.s - prev, road.length) > c.s - prev ||
      Math.abs(a.l - c.l) > (a.kind === 'cone' ? 1.27 : 1.86) ||
      c.jump > 0.1
    )
      continue;
    if (a.kind === 'pad') turbo(g, c, 1.02, 'Express lane!');
    if (a.kind === 'ramp') {
      c.jump = 0.84;
      turbo(g, c, 0.86, 'Air time!');
    }
    if (a.kind === 'cone') {
      a.cool = 2;
      hit(g, c, 'Traffic cone');
    }
    if (a.kind === 'box' && !c.item) {
      a.cool = 2.35;
      const choices = solo
        ? ['boost', 'shield', 'magnet']
        : c.place > 3
          ? ['boost', 'magnet', 'boost', 'pulse', 'shield']
          : ['pulse', 'shield', 'boost', 'shield'];
      c.item = choices[Math.floor(g.rng() * choices.length)];
      if (c.i) c.delay = 0.6 + g.rng() * 1.7;
      event(g, c, 'pickup', powerNames[c.item] + ' ready');
    }
  }
  if (c.s >= (c.lap + 1) * road.length) {
    c.lap++;
    c.laps.push(g.time - c.split);
    c.split = g.time;
    if (c.lap === g.laps) {
      c.done = g.time;
      c.s = road.length * g.laps;
      event(g, c, 'finish');
    } else event(g, c, 'lap', 'Final lap!');
  }
}
export function tick(g, input, dt) {
  if (g.finish) return;
  g.time += dt;
  for (const a of g.items) if (a.cool > 0) a.cool -= dt;
  for (const c of g.cars) if (!c.done) move(g, c, c.i ? ai(g, c) : input, dt);
  for (let i = 0; i < g.cars.length; i++)
    for (let j = 0; j < i; j++) {
      const a = g.cars[i],
        b = g.cars[j],
        ds = a.s - b.s,
        dl = a.l - b.l;
      if (a.done || b.done || a.jump > 0.06 || b.jump > 0.06 || Math.abs(ds) > 2.84 || Math.abs(dl) > 2.0)
        continue;
      const front = ds >= 0 ? a : b,
        back = ds >= 0 ? b : a;
      if (Math.abs(ds) > 2.05 && Math.abs(dl) < 1.5) {
        const dv = Math.max(0, back.v - front.v);
        back.v -= dv * 0.6;
        front.v += dv * 0.4;
        back.s -= Math.max(0, 2.84 - Math.abs(ds)) * 0.36;
      }
      const impulse = (Math.sign(dl) || 1) * (2.08 - Math.abs(dl)) * 0.31;
      a.l = clamp(a.l + impulse, -6.2, 6.2);
      b.l = clamp(b.l - impulse, -6.2, 6.2);
      a.side += impulse * 1.5;
      b.side -= impulse * 1.5;
    }
  g.order.sort((a, b) => (a.done && b.done ? a.done - b.done : b.s - a.s));
  g.order.forEach((c, i) => (c.place = i + 1));
  if (g.cars[0].done) g.finish = true;
}
