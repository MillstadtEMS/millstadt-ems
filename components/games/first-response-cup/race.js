import { wrap } from "./tracks.js";

export const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
export const mph = (v) => Math.round(v * 2.236936);
export const gap = (a, b, len) => wrap(a - b + len / 2, len) - len / 2;
export const points = [25, 20, 16, 13, 11, 9, 7, 5, 4, 3, 2, 1];

export function grid(ids, driver, seed) {
  const pool = ids.filter((id) => id !== driver);
  let state = seed >>> 0;
  for (let i = pool.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [driver, ...pool.slice(0, 11)];
}

// A race advances in fixed 1/120 s steps. Longitudinal distance is measured
// along the centre line. An inside pass costs fewer actual metres per turn.
export class Race {
  constructor(track, ids, laps, level = 1) {
    this.track = track;
    this.level = level;
    this.laps = laps;
    this.time = 0;
    this.finish = laps * track.length;
    this.limit = track.half - 1.65;
    this.hit = 0;
    this.cars = ids.map((id, i) => {
      const pos = ids.length === 1 ? 0 : i === 0 ? 7 : i <= 7 ? i - 1 : i;
      const d = (pos % 2 ? 1 : -1) * 2.15,
        s = -Math.floor(pos / 2) * 11.3;
      return {
        id,
        i,
        s,
        d,
        gridS: s,
        v: 20,
        side: 0,
        target: d,
        cruise: 0,
        draft: 0,
        following: false,
        decision: 0.3 + 0.075 * i,
        brake: false,
        contact: 0,
        slip: 0,
        done: 0,
        lapStart: s < 0 ? null : 0,
        lap: 0,
        times: [],
      };
    });
    this.player = this.cars[0];
    this.order = [...this.cars];
    this.sort();
  }
  roll(secondsToGreen) {
    // Match the wheel speed as the double-file field rolls to the stripe.
    for (const c of this.cars) c.s = c.gridS - 20 * secondsToGreen;
  }
  sort() {
    this.order.sort((a, b) => (a.done || Infinity) - (b.done || Infinity) || b.s - a.s || a.d - b.d);
    this.position = 1 + this.order.indexOf(this.player);
  }
  // Draft grows in a narrow wake, then falls off slowly enough to slingshot.
  scan(c, dt) {
    let wake = 0,
      near = null,
      distance = Infinity;
    for (const o of this.cars) {
      if (o === c || o.done) continue;
      const ds = gap(o.s, c.s, this.track.length),
        dd = Math.abs(o.d - c.d);
      if (ds <= 0 || ds > 52) continue;
      if (dd < 2.8 && ds < distance) {
        near = o;
        distance = ds;
      }
      wake = Math.max(wake, clamp((52 - ds) / 31, 0, 1) * clamp(1 - dd / 3.5, 0, 1));
    }
    c.following = wake > 0.25 && c.v > 20;
    c.draft = clamp(c.draft + dt * (c.following ? wake * 0.95 : -0.43), 0, 1);
    return { near, distance };
  }
  driveAI(c, near, distance, dt) {
    c.decision -= dt;
    if (c.decision <= 0) {
      c.decision = 0.28 + 0.04 * (c.i % 7);
      const bend = this.track.at(c.s + 55).curve > 0;
      const lanes = [-6, -2, 2, 6].map((l) => (l * this.limit) / 7.8);
      let score = -Infinity;
      for (const lane of lanes) {
        let value =
          -0.2 * Math.abs(c.d - lane) -
          0.13 * Math.abs(lane - c.target) -
          0.17 * Math.abs(lane - (bend ? -3 : 0)) +
          0.34 * Math.sin(this.time * 0.6 + c.i + lane);
        for (const o of this.cars) {
          if (o === c || o.done) continue;
          const ds = gap(o.s, c.s, this.track.length);
          if (ds < -15 || ds > 50) continue;
          if (ds < 10 && ds > -10 && Math.abs(o.d - clamp(o.d, Math.min(lane, c.d), Math.max(lane, c.d))) < 2.86)
            value -= 14;
          if (Math.abs(o.d - lane) < 3) {
            if (ds > 0 && ds < 24) value -= (24 - ds) * 0.53 + Math.max(0, c.v - o.v);
            else if (ds > 24) value += 1.45;
            else value -= 4;
          }
        }
        if (value > score) {
          c.target = lane;
          score = value;
        }
      }
    }
    const road = this.track.at(c.s + Math.max(10, c.v * 0.91));
    const scale = [0.85, 0.955, 1.027][this.level];
    const skill = 1 - 0.006 * c.i + 0.025 * Math.sin(c.i * 4 + this.time * 0.31);
    const vmax = (61.8 + c.draft * 3.2) * scale * skill;
    let target = Math.min(
      vmax,
      road.curve ? Math.sqrt((19.2 + road.bank * 26) / road.curve) * scale * skill : 100,
    );
    if (near && distance < 17 && Math.abs(c.d - near.d) < 2.8)
      target = Math.min(target, near.v + (distance - 11) * 1.8);
    c.brake = c.v > target + 1;
    c.v += clamp(target - c.v, -16 * dt, dt * (8.75 - 0.064 * c.v) * scale * skill);
    c.side += clamp((c.target - c.d) * 2.7 - c.side, -18 * dt, 18 * dt);
    c.side = clamp(c.side, -5.7, 5.7);
  }
  drivePlayer(c, road, input, dt) {
    const gas = clamp(input.gas, 0, 1),
      steer = clamp(input.steer, -1, 1),
      brake = clamp(input.brake, 0, 1);
    const max = 62.5 + c.draft * 6.7;
    const grip = 19.6 + road.bank * 26;
    const lateral = c.v * c.v * road.curve;
    c.slip = clamp((lateral - grip) / 11, 0, 1);
    c.brake = brake > 0.08;
    const traction = clamp(1 - (c.v - max + 3) * 0.285, 0, 1);
    const power = (10.7 - c.v * 0.063 + c.draft * 2.6) * traction;
    c.v += dt * (gas * power - 1.7 - c.v * 0.016 - brake * 19 - c.slip * 6.8 - 1.4 * Math.abs(steer));
    if (c.v > max) c.v = Math.max(max, c.v - 3.1 * dt);
    // Lane keeping assists the driver, with outward wash at speed. Ease off
    // on entry or countersteer to take the shorter, tighter racing line.
    const push = Math.min(6.2, lateral * 0.047 + c.slip * 4.25);
    const velocity = (steer * (8.65 - 1.8 * c.slip) + push) * clamp(c.v / 14, 0, 1);
    c.side += (velocity - c.side) * (1 - Math.exp(-dt * 7.3));
  }
  collide(a, b) {
    const dx = a.d - b.d,
      ds = gap(a.s, b.s, this.track.length);
    const overlap = 2.65 - Math.abs(dx),
      end = 7.54 - Math.abs(ds);
    if (overlap <= 0 || end <= 0) return;
    const side = overlap * 0.85 < end;
    const impact = side ? Math.abs(a.side - b.side) : Math.abs(a.v - b.v);
    if (side) {
      const l = dx < 0 ? a : b,
        r = l === a ? b : a;
      l.d = clamp((l.d + r.d - 2.66) * 0.5, -this.limit, this.limit - 2.66);
      r.d = l.d + 2.66;
      l.side = Math.min(l.side, -0.35);
      r.side = Math.max(r.side, 0.35);
      if (!l.contact && !r.contact) {
        l.v *= 0.989;
        r.v *= 0.989;
      }
    } else {
      const back = ds > 0 ? b : a,
        front = back === a ? b : a;
      back.s -= end;
      if (back.v > front.v) {
        const diff = back.v - front.v;
        front.v += Math.min(2, diff * 0.22);
        back.v = Math.max(0, front.v - Math.min(4, diff * 0.35));
      }
    }
    if (!a.i && !a.contact) this.hit = clamp(impact * 0.13, 0.2, 1);
    a.contact = b.contact = 0.24;
  }
  step(dt, input) {
    if (this.player.done) return;
    this.hit = Math.max(0, this.hit - dt * 3.7);
    const t = this.time;
    this.time += dt;
    for (const c of this.cars) {
      if (c.done) continue;
      const road = this.track.at(c.s);
      const { near, distance } = this.scan(c, dt);
      c.contact = Math.max(0, c.contact - dt);
      if (c.i) this.driveAI(c, near, distance, dt);
      else this.drivePlayer(c, road, input, dt);
      c.v = Math.max(0, c.v);
      c.d += c.side * dt;
      if (Math.abs(c.d) > this.limit) {
        const sign = Math.sign(c.d);
        if (!c.contact && c.v > 4) {
          c.v *= 0.88;
          if (!c.i) this.hit = 0.87;
        }
        c.contact = 0.25;
        c.d = sign * (this.limit - 0.015);
        c.v = Math.max(0, c.v - dt * 9);
        c.side = -sign * 1.8;
      }
      c.prev = c.s;
      c.s += (c.v * dt) / (1 + c.d * road.curve);
    }
    for (let i = 0; i < this.cars.length; i++)
      for (let j = i + 1; j < this.cars.length; j++) {
        const a = this.cars[i],
          b = this.cars[j];
        if (!a.done && !b.done) this.collide(a, b);
      }
    for (const c of this.cars) {
      if (c.done) continue;
      const line = c.lapStart === null ? 0 : (c.lap + 1) * this.track.length;
      if (c.s >= line && c.s > c.prev) {
        const crossed = t + dt * clamp((line - c.prev) / (c.s - c.prev), 0, 1);
        if (c.lapStart !== null) {
          c.times.push(crossed - c.lapStart);
          c.lap++;
          if (c.lap === this.laps) c.done = crossed;
        }
        c.lapStart = crossed;
      }
    }
    this.sort();
  }
}
