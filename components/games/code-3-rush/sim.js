// Metres, seconds, vehicle centre. All sessions run fixed steps, including Wi-Fi races.
export const LENGTH = 2012,
  STEP = 1 / 90,
  LANE = 4.1;
export const rigs = {
  ems: {
    label: 'Medic 3935',
    dept: 'Millstadt EMS',
    speed: 31,
    accel: 4.2,
    steer: 9.4,
    armor: 1,
    length: 7.05,
    width: 2.5,
  },
  fire: {
    label: 'Engine 3910',
    dept: 'Millstadt Fire',
    speed: 29,
    accel: 3.6,
    steer: 8.3,
    armor: 0.7,
    length: 9.73,
    width: 2.54,
  },
  police: {
    label: 'Interceptor',
    dept: 'Millstadt PD',
    speed: 34,
    accel: 5.5,
    steer: 11,
    armor: 1.24,
    length: 5.21,
    width: 2,
  },
};
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export const section = (d) => (d < 685 ? 0 : d < 1330 ? 1 : 2);
export const streets = ['Washington Street', 'Route 158', 'Rocket Park'];
export const specs = {
  barrier: [3.08, 0.8, 32, 'Barricade'],
  drums: [2.55, 0.9, 23, 'Work zone'],
  tire: [1.03, 1, 19, 'Loose tire'],
  truck: [2.13, 4.8, 41, 'Traffic'],
  car: [1.95, 4.65, 36, 'Traffic'],
  kit: [1.24, 1.24, 0, 'Repair kit'],
};
function obstacle(type, d, lane, props = {}) {
  return { type, d, x: lane * LANE, origin: lane * LANE, lane, start: d, ...props };
}
// With one known open lane per wave, no two rows require crossing the
// entire road at once. Moving cars occupy dedicated stretches of road.
export function course(seed) {
  const rng = random(seed),
    pick = (arr) => arr[Math.floor(rng() * arr.length)],
    rows = [];
  let gap = 0;
  for (let n = 0, d = 97; d < LENGTH - 40; n++, d += Math.round(69 - section(d) * 11 + rng() * 8)) {
    const free = pick([-1, 0, 1].filter((j) => j !== gap && Math.abs(j - gap) <= 1));
    const other = -(gap + free);
    const traffic = n % 6 === 3;
    const kind = traffic ? pick(['car', 'truck']) : n % 5 === 2 ? 'tire' : pick(['barrier', 'drums']);
    rows.push(obstacle(kind, d, gap, { dir: gap === 0 ? other : -gap }));
    if (!traffic && n > 1 && (n % 3 !== 1 || d > 1330) && kind !== 'tire')
      rows.push(obstacle(pick(['barrier', 'drums']), d, other));
    if (n % 5 === 4) rows.push(obstacle('kit', d, free));
    gap = free;
  }
  return rows;
}
export function run(id, seed) {
  return {
    id,
    seed,
    items: course(seed),
    x: 0,
    vx: 0,
    lane: 0,
    speed: 0,
    d: 0,
    health: 100,
    elapsed: 0,
    score: 0,
    combo: 0,
    passes: 0,
    hits: 0,
    kits: 0,
    cool: 0,
    pulse: 0,
    impact: 0,
    level: 0,
    done: false,
    finished: false,
  };
}
export function steer(s, dir) {
  if (!s.done) s.lane = clamp(s.lane + Math.sign(dir), -1, 1);
}
export function horn(s, notify = () => {}) {
  if (s.done || s.cool > 0) return;
  s.cool = 4;
  s.pulse = 0.95;
  let clear = false;
  for (const item of s.items) {
    if (
      (item.type === 'car' || item.type === 'truck') &&
      item.d > s.d &&
      item.d - s.d < 100 &&
      !item.cleared
    ) {
      item.cleared = true;
      clear = true;
    }
  }
  notify('siren', clear ? 'Traffic yielding' : 'Air horn');
}
export function tick(s, controls, notify = () => {}) {
  if (s.done) return;
  const rig = rigs[s.id];
  s.elapsed += STEP;
  for (const k of ['impact', 'cool', 'pulse']) s[k] = Math.max(0, s[k] - STEP);
  const target = (controls.brake ? 0.36 : controls.gas ? 1 : 0.78) * rig.speed;
  s.speed += clamp(target - s.speed, -(controls.brake ? 10 : 5) * STEP, rig.accel * STEP);
  const err = s.lane * LANE - s.x;
  s.vx += clamp(err * rig.steer * rig.steer - 2 * rig.steer * s.vx, -75, 75) * STEP;
  s.x += s.vx * STEP;
  s.d = Math.min(LENGTH, s.d + s.speed * STEP);
  const zone = section(s.d);
  if (zone !== s.level) {
    s.level = zone;
    notify('zone', streets[zone]);
  }
  for (const o of s.items) {
    if (o.done || o.d - s.d > 175) continue;
    const [w, l, damage, name] = specs[o.type];
    if (o.type === 'tire') {
      // Rolls across an adjacent lane and back before it reaches the player.
      o.x = o.origin + o.dir * LANE * (0.5 + 0.5 * Math.cos((o.start - s.d) * 0.082));
    }
    if (o.type === 'car' || o.type === 'truck') {
      // A short, bounded rolling approach keeps the next gap unobstructed.
      o.d = Math.min(o.start + 12, o.d + STEP * 4.5);
      if (o.cleared) o.x += clamp((o.lane || o.dir) * 7.4 - o.x, -6 * STEP, 6 * STEP);
    }
    const dz = o.d - s.d,
      margin = Math.abs(o.x - s.x) - (rig.width + w) * 0.46;
    if (Math.abs(dz) < (rig.length + l) * 0.43 && margin < 0) {
      o.done = true;
      o.hidden = true;
      if (!damage) {
        s.health = Math.min(100, s.health + 20);
        s.kits++;
        s.score += 175;
        notify('kit', 'Repair kit  +175');
      } else if (s.impact < 0.1) {
        const loss = Math.ceil(damage * rig.armor * (0.43 + (0.57 * s.speed) / rig.speed));
        s.health = Math.max(0, s.health - loss);
        s.combo = 0;
        s.hits++;
        s.impact = 1;
        s.speed *= 0.48;
        notify('hit', name + '  −' + loss + '%');
        if (s.health === 0) {
          s.done = true;
          return;
        }
      }
    } else if (dz < -(rig.length + l) * 0.48) {
      o.done = true;
      if (damage) {
        s.combo++;
        s.passes++;
        const points = 50 + 10 * Math.min(10, s.combo) + (o.cleared ? 100 : 0);
        s.score += points;
        if (o.cleared) notify('clear', 'Traffic cleared  +' + points);
        else if (s.combo % 5 === 0) notify('streak', s.combo + ' clean passes');
      }
    }
  }
  if (s.d === LENGTH) {
    s.finished = s.done = true;
    s.score += 1000 + Math.floor(s.health * 10) + Math.max(0, Math.round((140 - s.elapsed) * 30));
  }
}
export function compare(a, b) {
  return Number(b.finished) - Number(a.finished) || b.d - a.d || b.score - a.score || a.elapsed - b.elapsed;
}
export function snapshot(s) {
  const { id, x, d, speed, elapsed, score, finished, done, health } = s;
  return { id, x, d, speed, elapsed, score, finished, done, health };
}
export function validState(s) {
  return (
    !!s &&
    typeof s.id === 'string' &&
    Object.hasOwn(rigs, s.id) &&
    typeof s.finished === 'boolean' &&
    typeof s.done === 'boolean' &&
    [s.x, s.d, s.speed, s.elapsed, s.score, s.health].every(Number.isFinite) &&
    Math.abs(s.x) < 6 &&
    s.d >= 0 &&
    s.d <= LENGTH &&
    s.speed >= 0 &&
    s.speed <= 36 &&
    s.elapsed >= 0 &&
    s.elapsed <= 300 &&
    s.score >= 0 &&
    s.score <= 50000 &&
    s.health >= 0 &&
    s.health <= 100 &&
    s.done === (s.health === 0 || s.d === LENGTH) &&
    s.finished === (s.d === LENGTH && s.health > 0)
  );
}
