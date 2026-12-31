import { clearAir, airStep, points } from './tricks.js';
// SI units. The centreline is a closed Catmull-Rom spline resampled by arc length.
// The road mesh, lap timing, airborne and tire contact calculations use this one surface.
const { abs, atan, atan2, cos, sin, min, max, exp, hypot } = Math;
export const dt = 1 / 120,
  clip = (v, lo, hi) => max(lo, min(hi, v)),
  unit = (v) => clip(v, 0, 1);
const ease = (v, t, k) => v + (t - v) * (1 - exp(-dt * k));
const knots = [
  [-145, -145],
  [0, -145],
  [150, -145],
  [225, -105],
  [222, -25],
  [130, 22],
  [160, 108],
  [68, 152],
  [-30, 81],
  [-150, 153],
  [-247, 90],
  [-220, 0],
  [-245, -87],
];
export const jumps = [
  [92, 17, 2.9, 11, 19],
  [223, 28, 6.7, 2, 38],
  [485, 15, 2.2, 4, 15],
  [710, 21, 3.2, 14, 21],
  [914, 17, 2.35, 1, 18],
  [957, 14, 2, 1, 16],
  [1090, 18, 2.45, 7, 18],
];
const path = [],
  n = knots.length;
for (let i = 0; i <= n * 384; i++) {
  const j = Math.floor(i / 384),
    t = (i % 384) / 384;
  function coord(k) {
    const a = knots[(j + n - 1) % n][k],
      b = knots[j % n][k],
      c = knots[(j + 1) % n][k],
      d = knots[(j + 2) % n][k];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - 3 * c + d - a)));
  }
  const x = coord(0),
    y = coord(1),
    prev = path[i - 1];
  path.push({ x, y, s: prev ? prev.s + hypot(x - prev.x, y - prev.y) : 0 });
}
export const length = path[path.length - 1].s;
function sample(s) {
  s = ((s % length) + length) % length;
  let lo = 0,
    hi = path.length - 1;
  while (hi - lo > 1) {
    let m = (lo + hi) >> 1;
    if (path[m].s <= s) lo = m;
    else hi = m;
  }
  const a = path[lo],
    b = path[hi],
    t = (s - a.s) / (b.s - a.s);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s };
}
export function ground(x, y) {
  return (
    1.8 * sin(x * 0.022 + y * 0.013) +
    1.35 * cos(y * 0.032 - x * 0.011) +
    0.38 * sin(x * 0.055 - y * 0.036) +
    0.16 * cos(y * 0.082 + x * 0.073)
  );
}
function lift(s) {
  for (const [lip, run, h, top, down] of jumps) {
    const u = s - lip;
    if (u < -run || u > top + down) continue;
    if (u < 0) return h * (1 + u / run) ** 2;
    if (u < top) return h;
    const t = (u - top) / down;
    return h * (1 - t) ** 2 * (1 + 2 * t);
  }
  return 0;
}
export function at(s, d = 0) {
  const a = sample(s - 0.45),
    b = sample(s + 0.45),
    p = sample(s),
    l = hypot(b.x - a.x, b.y - a.y);
  const fx = (b.x - a.x) / l,
    fy = (b.y - a.y) / l,
    x = p.x - d * fy,
    y = p.y + d * fx;
  const e = unit((abs(d) - 6.7) / 2.3),
    berm = 0.17 * unit((abs(d) - 4.3) / 2.4) ** 2;
  const z = ground(x, y) + 0.04 + (1 - e * e * (3 - 2 * e)) * (0.04 + lift(p.s) + berm);
  return { x, y, z, fx, fy };
}
const slope = (s, d) => (at(s + 0.32, d).z - at(s - 0.32, d).z) / 0.64;
export function curvature(s) {
  const a = at(s - 2),
    b = at(s + 2);
  return (a.fx * b.fy - a.fy * b.fx) * 0.25;
}
const gears = [0, 11.8, 16.8, 22, 27, 32.5, 39.5];
export class Ride {
  constructor(best = 0) {
    this.best = best;
    this.reset();
  }
  reset() {
    clearAir(this);
    Object.assign(this, {
      s: 0,
      d: 0,
      z: at(0).z,
      speed: 0,
      vz: 0,
      yaw: 0,
      travel: 0,
      steer: 0,
      pitch: atan(slope(0, 0)),
      roll: 0,
      rpm: 1600,
      wheel: 0,
      compression: 0,
      springV: 0,
      preload: 0,
      release: 0,
      stored: 0,
      boost: 0,
      air: 0,
      airDist: 0,
      high: 0,
      flight: 0,
      distance: 0,
      peak: 0,
      trick: 0,
      trickHeld: 0,
      result: 0,
      impact: 0,
      timer: 0,
      last: 0,
      lapNotice: 0,
      gear: 1,
      laps: 0,
      jumps: 0,
      landed: 0,
      scrapes: 0,
      grounded: true,
      charging: false,
      boosting: false,
      clean: false,
      awarded: false,
      dirty: false,
      chain: 0,
      score: 0,
      bonus: 0,
    });
  }
  turnRate() {
    return min(2.22, 1.06 + 0.96 / (1 + this.speed * 0.085)) * unit(this.speed / 4.2);
  }
  step(u) {
    this.impact = 0;
    this.result = max(0, this.result - dt);
    this.lapNotice = max(0, this.lapNotice - dt);
    this.timer += dt;
    this.steer = ease(this.steer, clip(u.steer, -1, 1), 10.5);
    let grad = slope(this.s, this.d);
    const { speed: scale = 1, acceleration = 1, weight = 1, grip = 1, suspension = 1 } = this.profile || {};
    const speed = this.speed / scale,
      mass = Math.sqrt(weight);
    if (speed > gears[this.gear] && this.gear < 6) this.gear++;
    else if (this.gear > 1 && speed < gears[this.gear - 1] * 0.82) this.gear--;
    const band = unit((this.rpm - 6200) / 1300);
    this.boosting = !!(u.boost && this.boost > 0 && u.gas > 0.2 && this.grounded);
    if (this.boosting) this.boost = max(0, this.boost - 0.42 * dt);
    const revs = this.grounded
      ? max(1600 + u.gas * 2380, (10400 * speed) / gears[this.gear])
      : 2500 + u.gas * 8550;
    this.rpm = ease(this.rpm, clip(revs, 1600, 11200), 13);
    if (this.grounded) {
      const force = (((6.9 + 4.9 * band) * u.gas * acceleration) / mass) * (1 - 0.22 * unit(speed / 39));
      const drag =
        0.66 +
        0.0058 * speed * speed +
        8.5 * grad +
        18.4 * u.brake +
        (u.drift ? 4 : 0) +
        abs(this.travel - this.yaw) * 3.8 +
        unit((abs(this.d) - 5.4) / 1.3) * 5.2;
      this.speed = clip(
        this.speed + dt * (force + (this.boosting ? 8.8 : 0) - drag),
        0,
        39 * scale + (this.boosting ? 5 : 0),
      );
      if (!u.gas && this.speed < 0.1) this.speed = 0;
      this.yaw += ((this.steer * this.turnRate()) / mass) * (u.drift ? 1.34 : 1) * dt;
      this.travel = ease(
        this.travel,
        this.yaw,
        (u.drift ? 3.2 : 10.5 - 3.2 * band * unit(this.speed / 39)) * (u.wet || this.wet ? 0.81 : 1) * grip,
      );
      this.pitch = ease(this.pitch, atan(grad) + 0.028 * u.gas - 0.105 * u.brake, 17);
      this.roll = ease(this.roll, this.steer * unit(this.speed / 16) * 0.115, 10);
      if (u.tuck) {
        this.preload = min(1, this.preload + dt * 1.9);
        this.release = 0;
      } else if (this.charging) {
        this.stored = this.preload;
        this.release = 0.25;
        this.preload = 0;
      }
      this.charging = !!u.tuck;
    } else {
      this.yaw = ease(this.yaw, this.travel + 0.4 * this.steer, 4);
      this.travel += this.steer * dt * 0.23;
      this.roll = ease(this.roll, this.steer * 0.46, 4);
      this.pitch = ease(this.pitch, atan2(this.vz, max(6, this.speed)) * 0.64 + 0.78 * u.pitch, 4.1);
      airStep(this, u, dt);
    }
    if (this.grounded) {
      this.trick = Math.max(0, this.trick - dt * 8);
      this.spinAngle = 0;
      this.spin = '';
    }
    this.release = max(0, this.release - dt);
    this.yaw = clip(this.yaw, -1.28, 1.28);
    this.travel = clip(this.travel, -1.28, 1.28);
    const k = curvature(this.s),
      old = this.s,
      ds = (this.speed * cos(this.travel) * dt) / max(0.55, 1 - this.d * k);
    this.yaw -= ds * k;
    this.travel -= ds * k;
    this.d += this.speed * sin(this.travel) * dt;
    this.s += ds;
    if (abs(this.d) > 7.05) {
      let side = Math.sign(this.d);
      this.d = side * 7.04;
      if (side * this.travel > 0) {
        this.speed *= 1 - 0.47 * max(0.05, abs(sin(this.travel)));
        this.travel = -side * 0.16;
        this.yaw = -side * 0.19;
        this.scrapes++;
        this.chain = 0;
      }
    }
    const floor = at(this.s, this.d).z;
    if (this.grounded) {
      this.z = floor;
      for (const [lip] of jumps)
        if (old < lip && this.s >= lip && this.speed > 6.5 && abs(this.d) < 6.95) {
          const kick = this.release > 0 ? this.stored * 2.85 : this.preload * 0.88,
            angle = slope(lip - 0.4, this.d);
          this.vz = clip(this.speed * angle * 0.92 + kick * Math.sqrt(suspension / weight), 1.6, 18.5);
          this.speed *= 1 - 0.12 * angle;
          clearAir(this);
          this.grounded = false;
          this.air = this.airDist = this.high = this.trickHeld = 0;
          this.charging = false;
          this.preload = this.release = 0;
          this.springV = -4;
          this.jumps++;
          break;
        }
    } else {
      this.air += dt;
      this.airDist += ds;
      this.vz -= 15.4 * dt;
      this.z += this.vz * dt;
      this.high = max(this.high, this.z - floor);
      if (this.z <= floor) {
        this.grounded = true;
        this.z = floor;
        let miss = abs(this.pitch - atan(grad)) + 0.38 * abs(this.roll);
        this.dirty = miss > 0.64 || this.trick > 0.5 || !!this.spin;
        this.clean = !this.dirty && miss < 0.37;
        this.impact = unit((this.speed * grad - this.vz) / 17);
        this.springV = 7 + this.impact * 16;
        this.vz = 0;
        this.distance = this.airDist;
        this.flight = this.air;
        this.peak = this.high;
        this.awarded = this.combo.length > 0 && !this.dirty;
        if (this.awarded) {
          this.landed++;
          this.boost = unit(this.boost + 0.26 + 0.11 * this.combo.length + this.air * 0.095);
          this.chain = min(5, this.chain + 1);
        } else this.chain = 0;
        this.bonus = this.dirty ? 0 : Math.round((this.distance + points(this)) * max(1, this.chain));
        this.score += this.bonus;
        if (this.dirty) this.speed *= 0.6;
        else if (!this.clean) this.speed *= 0.92;
        this.result = 1.7;
      }
    }
    this.springV +=
      (((360 * suspension) / weight) * (this.preload * 0.62 - this.compression) - 24 * this.springV) * dt;
    this.compression = unit(this.compression + this.springV * dt);
    this.wheel = (this.wheel + this.speed * dt * 225.57) % 360;
    if (this.s >= length) {
      this.s -= length;
      this.laps++;
      this.last = this.timer;
      this.best = this.best > 0 ? min(this.timer, this.best) : this.timer;
      this.lapNotice = 3;
      this.timer = 0;
    }
  }
}
// A variable-strength line assist damps overcorrection on a touch screen.
// Steering and braking stay with the player. Zero disables all steering assistance.
export function assist(r, steer, amount) {
  const feed = curvature(r.s + r.speed * 0.21) * r.speed;
  const heading = clip(-r.d * 0.055, -0.23, 0.23);
  const rate = max(0.3, r.turnRate());
  return clip(
    steer +
      amount *
        clip((feed + 2.2 * (heading - r.travel) - 0.8 * (r.yaw - r.travel)) / rate, -1, 1) *
        (1 - 0.5 * abs(steer)),
    -1,
    1,
  );
}
