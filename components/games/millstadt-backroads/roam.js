import { Ride, clip, dt, unit } from './ride.js';
import { airStep, clearAir, points } from './tricks.js';
import * as range from './range.js';

const { sin, cos, atan, atan2, abs, exp, min, max, hypot, sqrt } = Math;
const ease = (now, target, rate) => now + (target - now) * (1 - exp(-rate * dt));
const gears = [0, 11.8, 16.8, 22, 27, 32.5, 39.5];
// Lateral traction, rolling resistance and additional quadratic drag.
const tires = {
  dirt: [1, 0.66, 0],
  gravel: [0.88, 0.52, -0.0006],
  grass: [0.8, 1.22, 0.001],
  mud: [0.52, 2.4, 0.011],
  creek: [0.58, 2.9, 0.018],
};

// Index expanded footprints once. Even a long angled fence can intersect
// several cells. Only the current 24 m cell needs narrow-phase checks.
const cell = (x) => Math.floor(x / 24);
const key = (i, j) => i + 65536 * j;
function indexProps(obstacles, height, margin) {
  const grid = new Map();
  for (const obj of obstacles) {
    const { x, y, r, hx, hy, angle = 0 } = obj;
    const c = cos(angle),
      s = sin(angle);
    const top = obj.top ?? (obj.h == null ? Infinity : (obj.z ?? height(x, y)) + obj.h);
    const body = { x, y, r, hx, hy, c, s, top };
    const dx = margin + (r ?? abs(c) * hx + abs(s) * hy);
    const dy = margin + (r ?? abs(s) * hx + abs(c) * hy);
    for (let i = cell(x - dx); i <= cell(x + dx); i++) {
      for (let j = cell(y - dy); j <= cell(y + dy); j++) {
        const bucket = key(i, j);
        if (!grid.has(bucket)) grid.set(bucket, []);
        grid.get(bucket).push(body);
      }
    }
  }
  return grid;
}

// Local X is the long axis of a fence. Angle increases from +X towards +Y.
// Keep rounded corners by finding the nearest point on the actual box.
function contact(ride, body, px, py) {
  const { x, y, r, hx, hy, c, s } = body;
  const dx = px - x,
    dy = py - y;
  if (r != null) {
    const reach = ride.radius + r;
    if (dx * dx + dy * dy >= reach * reach) return;
    const distance = hypot(dx, dy);
    if (distance > 0) ride.hit(dx / distance, dy / distance, reach - distance);
    else ride.hit(-cos(ride.angle), -sin(ride.angle), reach);
    return;
  }
  const a = dx * c + dy * s,
    b = dy * c - dx * s;
  if (abs(a) >= hx + ride.radius || abs(b) >= hy + ride.radius) return;
  let ax = a - clip(a, -hx, hx),
    ay = b - clip(b, -hy, hy);
  const distance = hypot(ax, ay);
  if (distance >= ride.radius) return;
  let depth = ride.radius - distance;
  if (distance > 0) {
    ax /= distance;
    ay /= distance;
  } else if (hx - abs(a) < hy - abs(b)) {
    ax = a < 0 ? -1 : 1;
    depth += hx - abs(a);
  } else {
    ay = b < 0 ? -1 : 1;
    depth += hy - abs(b);
  }
  ride.hit(ax * c - ay * s, ax * s + ay * c, depth);
}

// The rider's axes live entirely in world space. The Ride base supplies the
// same controls, trick state and suspension fields used by the cockpit/HUD.
export class Roam extends Ride {
  constructor({
    height = range.height,
    surface = range.surface,
    spawn = range.spawn,
    bounds = range.bounds,
    obstacles = [],
    profile = {},
    best = 0,
  } = {}) {
    super(best);
    this.roam = true;
    this.height = height;
    this.surfaceAt = surface;
    this.bounds = bounds;
    this.spawn = spawn;
    this.profile = { speed: 1, acceleration: 1, weight: 1, grip: 1, suspension: 1, ...profile };
    this.radius = profile.radius ?? 0.65;
    this.axle = profile.axle ?? 0.36;
    this.props = indexProps(obstacles, height, this.radius + this.axle);
    this.place(spawn);
  }

  reset(spawn = this.spawn) {
    super.reset();
    // Ride initializes its shared fields via reset() before the map is assigned.
    if (this.roam) this.place(spawn);
  }

  place({ x, y, angle = 0 }) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.z = this.height(x, y);
    this.surface = this.surfaceAt(x, y);
    this.reverse = false;
    this.reverseHold = 0;
    this.cooldown = 0;
    this.odometer = 0;
    this.grade = 0;
    this.airHit = false;
    this.pitch = atan(this.slope(cos(angle), sin(angle)));
    this.roll = -atan(this.slope(-sin(angle), cos(angle)));
  }

  get heading() {
    return this.angle + this.travel;
  }

  slope(dx, dy) {
    return (
      (this.height(this.x + dx * 0.65, this.y + dy * 0.65) -
        this.height(this.x - dx * 0.65, this.y - dy * 0.65)) /
      1.3
    );
  }

  hit(nx, ny, depth) {
    this.x += nx * depth;
    this.y += ny * depth;
    const sign = this.reverse ? -1 : 1;
    const vx = sign * cos(this.heading),
      vy = sign * sin(this.heading);
    const normal = unit(-(vx * nx + vy * ny));
    if (normal === 0) return;
    const strike = this.speed * normal;
    this.impact = max(this.impact, unit(strike / 19));
    if (strike > 2 && !this.cooldown) {
      this.scrapes++;
      this.chain = 0;
      this.cooldown = 0.28;
      if (!this.grounded) this.airHit = true;
    }
    // Cancel inward motion, retain the component sliding along the wall.
    const tangent = vx * ny - vy * nx;
    this.speed *= abs(tangent);
    if (abs(tangent) > 0.1) {
      const deflection = Math.sign(tangent) * Math.asin(normal);
      this.angle += clip(deflection * 0.22, -0.16, 0.16);
      this.travel = clip(this.travel + deflection * 0.78, -1.16, 1.16);
    } else this.speed = 0;
  }

  collide() {
    const bodies = this.props.get(key(cell(this.x), cell(this.y)));
    if (bodies) {
      const dx = this.axle * cos(this.angle),
        dy = this.axle * sin(this.angle);
      for (const body of bodies) {
        if (!this.grounded && this.z > body.top + 0.04) continue;
        contact(this, body, this.x + dx, this.y + dy);
        contact(this, body, this.x - dx, this.y - dy);
      }
    }
    const { minX, maxX, minY, maxY } = this.bounds;
    if (this.x < minX) this.hit(1, 0, minX - this.x);
    if (this.x > maxX) this.hit(-1, 0, this.x - maxX);
    if (this.y < minY) this.hit(0, 1, minY - this.y);
    if (this.y > maxY) this.hit(0, -1, this.y - maxY);
  }

  drive(u, gas, brake) {
    const p = this.profile;
    const [grip, rolling, drag] = tires[this.surface] || tires.dirt;
    const traction = grip * p.grip * (u.wet || this.wet ? 0.81 : 1);
    const weight = sqrt(p.weight);
    // Braking to a halt doesn't immediately throw the gearbox in reverse.
    this.reverseHold = brake > 0.12 && !gas && this.speed < 0.22 ? this.reverseHold + dt : 0;
    if (this.reverseHold >= 0.2) this.reverse = true;
    if (this.reverse && this.speed < 0.16 && gas > 0.05) this.reverse = false;
    const throttle = this.reverse ? brake : gas;
    const pedal = this.reverse ? gas : brake;
    const power = unit((this.rpm - 6200) / 1300);
    const limit = 39 * p.speed;
    const drift = u.drift && this.speed > 8 && !this.reverse;
    this.boosting = !!(u.boost && this.boost > 0 && gas > 0.2 && !this.reverse && brake < 0.1);
    if (this.boosting) this.boost = max(0, this.boost - dt * 0.42);
    const motor = this.reverse ? 5.8 : (6.9 + 4.9 * power) * (1 - 0.22 * unit(this.speed / limit));
    const thrust = (motor * throttle * p.acceleration) / weight + (this.boosting ? 8.8 : 0);
    const resistance =
      rolling +
      (0.0058 / (p.speed * p.speed) + drag) * this.speed ** 2 +
      8.5 * clip(this.grade, -0.65, 0.65) +
      20 * pedal +
      (drift ? 3.2 : 0) +
      3.6 * abs(this.travel) +
      (this.reverse && !throttle ? 2.8 : 0);
    const cap = this.reverse ? 8.5 : limit + (this.boosting ? 5 : 0);
    this.speed = clip(this.speed + (thrust - resistance) * dt, 0, cap);
    if (!throttle && this.speed < 0.12) this.speed = 0;
    const turn =
      (this.steer * this.turnRate() * (drift ? 1.38 : 1) * clip(0.7 + 0.3 * traction, 0.68, 1.2)) / weight;
    const yawStep = (this.reverse ? -turn : turn) * dt;
    this.angle += yawStep;
    const recovery = (drift ? 3.05 : 10.5 - 3.2 * power * unit(this.speed / limit)) * traction;
    this.travel = clip((this.travel - yawStep) * exp(-dt * recovery), -1.07, 1.07);

    if (u.tuck) {
      this.preload = min(1, this.preload + 1.9 * dt);
      this.release = 0;
    } else if (this.charging) {
      this.stored = this.preload;
      this.release = 0.25;
      this.preload = 0;
    }
    this.charging = !!u.tuck;
    this.trick = max(0, this.trick - dt * 8);
    this.spinAngle = 0;
    this.spin = '';
  }

  launch() {
    const kick = this.release > 0 ? this.stored * 2.85 : this.preload * 0.88;
    const vz = clip(
      this.speed * this.grade + kick * sqrt(this.profile.suspension / this.profile.weight),
      1.6,
      20,
    );
    // Let the suspension follow ripples. Only leave contact if the ballistic
    // path actually clears the next wheelbase or two, including on creek banks.
    const vx = (this.reverse ? -1 : 1) * this.speed * cos(this.heading);
    const vy = (this.reverse ? -1 : 1) * this.speed * sin(this.heading);
    const next = this.height(this.x + vx * dt, this.y + vy * dt);
    if (this.z + (vz - 15.4 * dt) * dt <= next) return false;
    const t = 0.15;
    const road = this.height(this.x + vx * t, this.y + vy * t);
    if (this.z + vz * t - 7.7 * t * t < road + 0.055) return false;
    this.vz = vz;
    this.speed *= 1 - 0.12 * min(1, this.grade);
    this.grounded = false;
    this.airHit = false;
    this.air = this.airDist = this.high = 0;
    this.preload = this.release = 0;
    this.springV = -4;
    this.charging = false;
    clearAir(this);
    this.jumps++;
    return true;
  }

  fly(u) {
    this.boosting = false;
    const heading = this.heading + this.steer * 0.23 * dt;
    this.travel = ease(this.travel, -this.steer * 0.42, 4);
    this.angle = heading - this.travel;
    const facing = this.reverse ? -1 : 1;
    this.pitch = ease(
      this.pitch,
      facing * atan2(this.vz, max(6, this.speed)) * 0.64 + 0.78 * (u.pitch || 0),
      4.1,
    );
    this.roll = ease(this.roll, this.steer * 0.46, 4);
    airStep(this, u, dt);
    this.air += dt;
    this.vz -= 15.4 * dt;
    this.z += this.vz * dt;
  }

  land(floor) {
    const c = cos(this.angle),
      s = sin(this.angle);
    const grade = this.slope(c, s);
    const miss = abs(this.pitch - atan(grade)) + 0.38 * abs(this.roll + atan(this.slope(-s, c)));
    this.dirty = this.airHit || miss > 0.64 || this.trick > 0.5 || !!this.spin;
    this.clean = !this.dirty && miss < 0.37;
    this.grounded = true;
    this.z = floor;
    this.grade = this.slope(cos(this.heading), sin(this.heading)) * (this.reverse ? -1 : 1);
    this.impact = max(this.impact, unit((this.speed * this.grade - this.vz) / 17));
    this.springV = (7 + 16 * this.impact) * sqrt(this.profile.weight);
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

  step(u) {
    const gas = unit(u.gas || 0),
      brake = unit(u.brake || 0);
    this.timer += dt;
    this.impact = 0;
    this.result = max(0, this.result - dt);
    this.cooldown = max(0, this.cooldown - dt);
    this.steer = ease(this.steer, clip(u.steer || 0, -1, 1), 10.5);
    if (this.grounded) this.drive(u, gas, brake);
    else this.fly(u);
    const direction = this.reverse ? -1 : 1;
    const ds = this.speed * dt;
    const oldX = this.x,
      oldY = this.y;
    this.x += direction * cos(this.heading) * ds;
    this.y += direction * sin(this.heading) * ds;
    this.collide();
    const traveled = hypot(this.x - oldX, this.y - oldY);
    this.odometer += traveled;
    this.surface = this.surfaceAt(this.x, this.y);
    const floor = this.height(this.x, this.y);
    if (this.grounded) {
      // A tire leaves any convex lip when the downhill change in slope
      // would require a downward acceleration larger than gravity.
      const grade = ds > 0.002 && !this.impact ? (floor - this.z) / ds : 0;
      const drop = (this.grade - grade) * this.speed;
      this.z = floor;
      const c = cos(this.angle),
        s = sin(this.angle);
      this.pitch = ease(this.pitch, atan(this.slope(c, s)) + 0.028 * gas - 0.105 * brake, 17);
      this.roll = ease(this.roll, -atan(this.slope(-s, c)) + this.steer * unit(this.speed / 16) * 0.115, 10);
      const lip = this.speed > 6.5 && this.grade * this.speed > 2 && drop > 17 * dt && !this.cooldown;
      if (!lip || !this.launch()) {
        this.springV += clip(-drop, -1.5, 1.5);
        this.grade = grade;
      }
    } else {
      this.airDist += traveled;
      this.high = max(this.high, this.z - floor);
      if (this.z <= floor) this.land(floor);
    }

    const scale = this.profile.speed,
      rpmSpeed = this.speed / scale;
    if (this.reverse) this.gear = 1;
    else if (this.gear < 6 && rpmSpeed > gears[this.gear]) this.gear++;
    else if (this.gear > 1 && rpmSpeed < gears[this.gear - 1] * 0.82) this.gear--;
    const revs = this.grounded
      ? max(1600 + (this.reverse ? brake : gas) * 2380, (10400 * rpmSpeed) / gears[this.gear])
      : 2500 + gas * 8550;
    this.rpm = ease(this.rpm, clip(revs, 1600, 11200), 13);
    this.wheel = (this.wheel + direction * ds * 225.57) % 360;
    this.release = max(0, this.release - dt);
    const spring = this.profile.suspension / this.profile.weight;
    this.springV +=
      (360 * spring * (this.preload * 0.62 - this.compression) - 24 * sqrt(spring) * this.springV) * dt;
    this.compression = unit(this.compression + this.springV * dt);
  }
}
