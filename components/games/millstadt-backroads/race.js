import { Ride, at, clip, curvature, dt, jumps, length, unit } from './ride.js';
import { pilot } from './pilot.js';

export const raceLaps = 2;
const finish = raceLaps * length;
const grid = [
  { name: 'You', number: 39 },
  { name: 'Knox', number: 35, s: 1, d: -3, delay: 0.11, pace: 0.8, apex: 1.25, move: 'superman' },
  { name: 'Reed', number: 26, s: 3, d: 3, delay: 0.21, pace: 0.46, apex: 0.85, move: 'heel' },
  { name: 'Vale', number: 77, s: 7, d: 0, delay: 0.29, pace: 0.64, apex: 1, move: 'can' },
];
const distance = (r) => length * r.laps + r.s;
// Timing uses unwrapped distance, but traffic can also be a lap ahead or behind.
const gap = (a, b) => {
  const ds = b.s - a.s;
  return ds - Math.round(ds / length) * length;
};
function entry(id, ride) {
  const spec = grid[id];
  if (id) {
    ride.s = spec.s;
    ride.d = spec.d;
    ride.z = at(ride.s, ride.d).z;
  }
  return {
    id,
    ride,
    name: spec.name,
    number: spec.number,
    isPlayer: !id,
    progress: distance(ride),
    place: 0,
    time: null,
    finished: false,
    line: ride.d,
    view: Object.create(ride),
    input: null,
  };
}

function order(a, b) {
  if (a.finished !== b.finished) return a.finished ? -1 : 1;
  return (a.finished ? a.time - b.time : b.progress - a.progress) || a.id - b.id;
}

// Look for daylight before a pass. Score candidate lines for clearance from
// each nearby quad, with a cost for changing sides in the middle of a pass.
function chooseLine(driver, racers) {
  const { id, ride: r, line } = driver;
  const spec = grid[id];
  const bend = clip(curvature(r.s + 9) * 62, -1, 1);
  // The long tabletop bends right in midair. Set up inside before the lip.
  const launch = unit(1 - Math.abs(r.s - (jumps[3][0] - 5)) / 28) * 2;
  const bias = spec.d * (0.35 + 0.65 * unit(1 - driver.progress / 96));
  const aim = bias + bend * spec.apex + launch + 0.6 * Math.sin(driver.progress / 48 + id * 2);
  let best = 0,
    cost = Infinity;
  for (let d = -4; d <= 4; d += 0.5) {
    let score = (d - aim) ** 2 + 0.55 * (d - line) ** 2;
    if (score >= cost) continue;
    for (const other of racers) {
      if (other === driver || other.finished) continue;
      const b = other.ride,
        ds = gap(r, b);
      const range = 9 + clip((r.speed - b.speed) * 1.05, 0, 25);
      if (ds < -4 || ds > range) continue;
      const risk = unit((range - ds) / (range - 2)) * unit((ds + 4) / 3);
      score += risk * (12 * Math.max(0, 2.55 - Math.abs(d - b.d)) ** 2 + 1.2 * (d - r.d) ** 2);
    }
    if (score < cost) {
      best = d;
      cost = score;
    }
  }
  return best;
}

function drive(driver, racers) {
  const { id, ride: r, view } = driver,
    spec = grid[id];
  const target = chooseLine(driver, racers);
  driver.line += clip(target - driver.line, -0.28, 0.28);
  // Reuse the solo pilot in coordinates relative to the chosen racing line.
  view.d = r.d - driver.line;
  const u = pilot(view);
  const deficit = racers[0].progress - driver.progress;
  // Spend more throttle in bends when chasing, with no instant speed or free boost.
  const pace = clip(
    spec.pace + clip(deficit / 105, -0.23, 0.22) + 0.07 * Math.sin(driver.progress / 90 + id * 2),
    0.31,
    0.96,
  );
  const attack = deficit > 7 && Math.abs(r.travel) < 0.17 && Math.abs(curvature(r.s + 16)) < 0.014;
  u.boost ||= attack || (u.gas > 0.9 && r.speed < 37 && (deficit > 0 || r.speed > 23));
  u.gas = Math.max(u.gas, pace);
  u.brake *= 0.3 * (1 - pace);
  if (attack && r.boost > 0) {
    u.gas = 1;
    u.brake = 0;
  }
  if (u.trick) u.move = spec.move;
  // Ease off if still directly behind the other rider after changing line.
  for (const other of racers) {
    if (other === driver || other.finished) continue;
    const b = other.ride,
      ds = gap(r, b),
      closing = r.speed - b.speed;
    if (ds <= 0 || ds > 3 + closing * 0.38 || Math.abs(b.d - r.d) > 1.45 || closing < 0.6) continue;
    u.boost = false;
    u.gas = Math.min(u.gas, 0.36);
    u.brake = Math.max(u.brake, unit(closing * 0.06));
  }
  return u;
}

function rub(a, b) {
  if (a.finished || b.finished) return;
  const r = a.ride,
    t = b.ride;
  const ds = gap(r, t),
    dd = t.d - r.d;
  if (Math.abs(ds) >= 2.2 || Math.abs(dd) >= 1.5 || Math.abs(t.z - r.z) >= 1.15) return;
  const overlap = 1 - (ds / 2.2) ** 2 - (dd / 1.5) ** 2 - ((t.z - r.z) / 1.15) ** 2;
  if (overlap <= 0) return;
  // Give a little on contact. The challenger takes most of the correction
  // against a human, especially when the human has stopped or is airborne.
  const share = a.isPlayer ? (r.grounded && r.speed > 1 ? 0.15 : 0) : 0.5;
  const side = Math.sign(dd) || (r.d > 0 ? -1 : 1);
  const push = side * overlap * (11 + 18 * unit(2 * overlap - 1)) * dt;
  // At the bale barrier only the inside rider has space to yield. Redirect
  // the blocked displacement there so the two quads cannot pin each other.
  const outer = t.d + push * (1 - share);
  t.d = clip(outer, -7.04, 7.04);
  const inner = r.d - push * share - (share ? outer - t.d : 0);
  r.d = clip(inner, -7.04, 7.04);
  t.d = clip(t.d + r.d - inner, -7.04, 7.04);
  // Absorb converging lateral velocity instead of steering the human off line.
  const lateral = side * (r.speed * Math.sin(r.travel) - t.speed * Math.sin(t.travel));
  if (lateral > 0) {
    const impulse = side * Math.min(0.035, lateral * 0.012) * Math.sqrt(overlap);
    if (!a.isPlayer) r.travel -= impulse * 0.5;
    t.travel += impulse * (a.isPlayer ? 1 : 0.5);
  }
  if (r.grounded) r.z = at(r.s, r.d).z;
  if (t.grounded) t.z = at(t.s, t.d).z;
  const rear = ds > 0 ? r : t,
    front = ds > 0 ? t : r;
  const closing = Math.max(0, rear.speed - front.speed);
  rear.speed = Math.max(
    0,
    rear.speed - overlap * dt * Math.min(rear === r && a.isPlayer ? 3 : 13, 1 + closing * 4),
  );
}

export class Race {
  constructor(playerRide) {
    this.bots = grid.slice(1).map(() => Object.assign(new Ride(), { profile: playerRide.profile }));
    this.racers = [playerRide, ...this.bots].map((ride, id) => entry(id, ride));
    this.standings = this.racers.slice();
    this.frame = 0;
    this.elapsed = 0;
    this.finished = false;
    this.rank();
  }
  rank() {
    this.standings.sort(order);
    for (let i = 0; i < this.standings.length; i++) this.standings[i].place = i + 1;
    this.place = this.racers[0].place;
  }
  // Call once immediately after each 120 Hz player physics tick.
  step() {
    if (this.finished) return;
    this.frame++;
    this.elapsed = this.frame * dt;
    for (const racer of this.racers) {
      if (!racer.id || this.elapsed < grid[racer.id].delay || racer.ride.retired) continue;
      if (racer.finished && distance(racer.ride) > finish + 180) {
        racer.ride.retired = true;
        continue;
      }
      // Stagger 30 Hz decisions across frames. Physics still runs at 120 Hz.
      if (!racer.input || (this.frame + racer.id) % 4 === 0) racer.input = drive(racer, this.racers);
      racer.ride.step(racer.input);
    }
    for (let i = 0; i < this.racers.length; i++) {
      const a = this.racers[i];
      for (let j = i + 1; j < this.racers.length; j++) rub(a, this.racers[j]);
      if (a.finished) continue;
      const previous = a.progress;
      a.progress = distance(a.ride);
      if (a.progress >= finish) {
        a.finished = true;
        a.time =
          previous < finish
            ? this.elapsed - (dt * (a.progress - finish)) / (a.progress - previous)
            : this.elapsed;
        a.progress = finish;
      }
    }
    this.rank();
    const player = this.racers[0];
    this.finished = player.finished;
    if (this.finished) this.elapsed = player.time;
  }
}
