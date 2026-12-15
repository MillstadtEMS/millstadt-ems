// Fictional closed-course performance. Both lanes use the same drivetrain,
// independent of frame rate and of how far ahead the other driver is.
export const idealMin = 5000;
export const idealMax = 5900;
export const redline = 6500;
const hz = 120;
const dt = 1 / hz;
const speeds = [0, 13, 20.5, 29, 38, 49, 64]; // m/s at the limiter
type Cue = "amber" | "green" | "launch" | "shift" | "perfect" | "miss" | "boost";
type Shift = "perfect" | "early" | "late" | "auto" | "limiter";

class Truck {
  x = 0;
  v = 0;
  gear = 0;
  rpm = 1000;
  boosting = 0;
  finish: number | null = null;
  private clutch = 0;
  private limiter = 0;
  private kick = 0;

  constructor(
    private torque: number,
    private gearbox: number,
    private turbo: number,
    private gearing: number,
  ) {}

  private limit() {
    return speeds[this.gear] * (1 + this.gearing * 0.08);
  }

  launch(clean: boolean) {
    this.gear = 1;
    this.rpm = 2700;
    this.kick = clean ? 0.72 : 0;
  }

  boost() {
    this.boosting = 1.5 + this.turbo * 0.26;
  }

  shift(quality: Shift) {
    const delay = { perfect: 0, early: 0.24, late: 0.16, auto: 0.04, limiter: 0.3 };
    this.clutch = 0.21 - this.gearbox * 0.045 + delay[quality];
    this.kick = quality === "perfect" ? 0.4 : quality === "auto" ? 0.26 : 0;
    this.limiter = 0;
    this.gear++;
    this.rpm = Math.max(1100, (this.v / this.limit()) * redline);
  }

  needsShift() {
    return this.gear > 0 && this.gear < 6 && this.clutch <= 0;
  }

  missedShift() {
    return this.limiter > 0.32;
  }

  advance(time: number, distance: number) {
    if (this.finish !== null) return;
    if (!this.gear) {
      this.rpm = 1450 + 450 * Math.sin(8 * time) + 850 * Math.max(0, 1 - Math.abs(time));
      return;
    }
    const drag = 0.13 + this.v * this.v * 0.00077;
    const ratio = this.v / this.limit();
    // The short final drive gets out of the hole quickly but runs out of pull.
    const leverage = 1 + this.gearing * Math.min(0.18, 0.008 * this.v - 0.17);
    const curve = 1 - Math.max(0, 0.66 - ratio) * 0.84 - Math.max(0, ratio - 0.85) * 2;
    const pull = (6.3 - 0.49 * (this.gear - 1)) * (1 + 0.064 * this.torque) * leverage;
    let acceleration = 0;
    if (this.clutch > 0) {
      this.clutch -= dt;
    } else {
      acceleration = pull * (this.gear === 1 ? Math.max(0.94, curve) : curve);
      if (this.boosting > 0) {
        acceleration += 2.45 + this.turbo * 0.39;
        this.boosting = Math.max(0, this.boosting - dt);
      }
      if (this.kick > 0) {
        acceleration += 1.15;
        this.kick -= dt;
      }
    }
    const next = Math.min(this.limit(), this.v + (acceleration - drag) * dt);
    const delta = ((this.v + next) / 2) * dt;
    this.v = next;
    this.rpm = Math.max(this.gear === 1 ? 2700 : 1100, (next / this.limit()) * redline);
    this.limiter = this.rpm >= redline ? this.limiter + dt : 0;
    if (this.x + delta >= distance) {
      // Resolve both lanes inside a tick so a photo finish never depends on update order.
      this.finish = time - dt + ((distance - this.x) / delta) * dt;
      this.x = distance;
      this.boosting = 0;
    } else {
      this.x += delta;
    }
  }
}

export class Heat {
  time = -3;
  me: Truck;
  rival: Truck;
  cues: Cue[] = [];
  usedBoost = false;
  perfects = 0;
  reaction: number | null = null;
  falseStart = false;
  message = "";
  done = false;
  won = false;

  private ticks = -3 * hz;
  private remainder = 0;
  private clearAt = -3;
  private rivalStart: number;
  private rivalShifts: number[];
  private rivalBoost: number;

  constructor(
    readonly distance: number,
    difficulty: number,
    upgrades: readonly number[],
    gearing: number,
    readonly auto: boolean,
    seed: number,
  ) {
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const level = Math.min(8, Math.max(0, Math.floor(difficulty)));
    this.me = new Truck(upgrades[0], upgrades[1], upgrades[2], gearing);
    const tune = [-2.6, -1.3, -0.6, 0, 0.45, 1, 1.55, 2.05, 2.55][level];
    this.rival = new Truck(tune, Math.max(0, tune), Math.max(0, tune), 0);
    this.rivalStart = 0.64 - level * 0.057 + random() * 0.13;
    this.rivalBoost = level < 2 ? 0 : level < 5 ? 3 : 2;
    this.rivalShifts = speeds.map(() => 4700 + 98 * level + (random() - 0.5) * 720);
  }

  private note(message: string, cue: Cue, duration = 0.85) {
    this.cues.push(cue);
    this.message = message;
    this.clearAt = this.time + duration;
  }

  private launch() {
    this.reaction = this.time;
    const clean = this.time <= 0.22;
    this.me.launch(clean);
    this.note(this.falseStart ? "DELAYED START" : clean ? "PERFECT LAUNCH" : "GO!", "launch");
  }

  press() {
    if (this.done || this.me.finish !== null) return;
    if (!this.me.gear) {
      if (this.falseStart) return;
      if (this.time < 0) {
        this.falseStart = true;
        this.note("FALSE START +0.85s", "miss", 0.85 - this.time);
      } else this.launch();
      return;
    }
    if (this.auto || !this.me.needsShift()) return;
    const rpm = this.me.rpm;
    if (rpm < 3900) {
      if (this.message !== "WAIT FOR GREEN") this.note("WAIT FOR GREEN", "miss", 0.55);
      return;
    }
    const quality = rpm < idealMin ? "early" : rpm > idealMax ? "late" : "perfect";
    this.me.shift(quality);
    if (quality === "perfect") {
      this.perfects++;
      this.note("PERFECT SHIFT", "perfect");
    } else this.note(quality === "early" ? "EARLY SHIFT" : "LATE SHIFT", "miss");
  }

  boost() {
    if (this.usedBoost || this.done || this.me.finish !== null) return;
    if (this.me.gear < 2) {
      if (this.me.gear === 1) this.note("BOOST IN 2ND", "miss");
      return;
    }
    this.usedBoost = true;
    this.me.boost();
    this.note("BOOST!", "boost", 0.6);
  }

  step(seconds: number) {
    if (this.done || !Number.isFinite(seconds) || seconds <= 0) return;
    this.remainder += seconds * hz;
    while (this.remainder >= 1 - 1e-9 && !this.done) {
      this.remainder--;
      this.tick();
    }
  }

  private tick() {
    this.ticks++;
    this.time = this.ticks / hz;
    if (this.message && this.time >= this.clearAt) this.message = "";
    if (this.ticks < 0 && this.ticks % (0.8 * hz) === 0) this.cues.push("amber");
    if (this.ticks === 0) this.cues.push("green");

    const { me, rival, time } = this;
    if (me.finish === null && me.needsShift()) {
      if (this.auto && me.rpm >= 5350) {
        me.shift("auto");
        this.cues.push("shift");
      } else if (me.missedShift()) {
        me.shift("limiter");
        this.note("MISSED SHIFT", "miss");
      }
    }

    if (rival.finish === null && rival.needsShift() && rival.rpm >= this.rivalShifts[rival.gear]) {
      rival.shift(rival.rpm < idealMin ? "early" : "perfect");
      if (rival.gear === this.rivalBoost) rival.boost();
    }

    me.advance(time, this.distance);
    rival.advance(time, this.distance);
    // Inputs take effect at the end of this tick, just like a manual press.
    if (this.falseStart && !me.gear && time >= 0.85) this.launch();
    if (!rival.gear && time >= this.rivalStart) rival.launch(time <= 0.22);
    this.done = time >= 28 || (me.finish !== null && rival.finish !== null);
    this.won = this.done && me.finish !== null && (rival.finish === null || me.finish < rival.finish);
  }
}
