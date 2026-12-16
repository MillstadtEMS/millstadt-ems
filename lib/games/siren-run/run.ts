import { spawn, step } from "./physics";
import { moonMultiplier, moonRoute, routes, terrain } from "./routes";

export const parts = [
  ["Engine", "Faster acceleration and top speed"],
  ["Tires", "More grip on steep grades"],
  ["Shocks", "Settle faster after a hard landing"],
  ["Fuel tank", "Drive farther between cans"],
] as const;
export const prices = [30, 80, 160, 280];
export const styles = {
  tires: ["Stock", "Mud", "Lunar"],
  rims: ["Chrome", "Blackout", "Gold"],
  accent: ["Classic", "Ice", "Fire"],
} as const;
export type Style = keyof typeof styles;
export type Profile = {
  tires: number;
  rims: number;
  accent: number;
  stars: number;
  levels: number[];
  best: number[];
  route: number;
  muted: boolean;
  lights: boolean;
};
export function profile(raw?: string | null): Profile {
  let source: (Partial<Profile> & { coins?: number }) | null = null;
  try {
    source = JSON.parse(raw || "{}");
  } catch {
    /* Ignore an interrupted save. */
  }
  const safe = (n: unknown, max = 1e9) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= max ? n : 0;
  return {
    stars: safe(source?.stars ?? source?.coins),
    levels: parts.map((_, i) => safe(source?.levels?.[i], prices.length)),
    best: routes.map((_, i) => safe(source?.best?.[i])),
    route: safe(source?.route, routes.length - 1),
    tires: safe(source?.tires, styles.tires.length - 1),
    rims: safe(source?.rims, styles.rims.length - 1),
    accent: safe(source?.accent, styles.accent.length - 1),
    muted: source?.muted === true,
    lights: source?.lights !== false,
  };
}

export function purchase(p: Profile, i: number) {
  const price = prices[p.levels[i]];
  if (!price || p.stars < price) return false;
  p.stars -= price;
  p.levels[i]++;
  return true;
}

export type Item = { x: number; y: number; fuel: boolean; taken: boolean };
export type Cue = "jump" | "land" | "star" | "fuel" | "low" | "bonus" | "flip" | "crash" | "empty" | "best";
export const starsPerFlip = 15;
const dt = 1 / 120;
const turn = 2 * Math.PI;
export class Run {
  readonly height;
  readonly rig;
  readonly items: Item[] = [];
  readonly previous: number;
  readonly moon: boolean;
  readonly multiplier: number;
  private lastGround = 0;
  private nextJump = 0;
  private jumpRequested = false;
  private nextGroup = 0;
  private landedTurn = 0;
  private settled = 0;
  private flipUntil = 0;
  private air = 0;
  private milestone = 250;
  private lastBonus = -10;
  private messageUntil = 0;
  private nextCan = 0;
  private low = false;
  started = false;
  end: "Rolled over" | "Out of fuel" | null = null;
  distance = 0;
  fuel = 1;
  time = 0;
  earned = 0;
  flips = 0;
  flipMessage = "";
  peak = 0;
  longest = 0;
  message = "";

  constructor(
    readonly player: Profile,
    readonly event: (cue: Cue, item?: Item) => void,
  ) {
    this.moon = player.route === moonRoute;
    this.multiplier = this.moon ? moonMultiplier : 1;
    this.height = terrain(player.route);
    this.rig = spawn(this.height);
    this.previous = player.best[player.route];
    this.populate();
  }

  private populate() {
    // Leave a clear zone around every fuel can. Keep only nearby objects in
    // memory, and never respawn collected items when the player backs up.
    const ahead = this.rig.x + 90;
    while (this.nextGroup * 20 < ahead) {
      const n = this.nextGroup++;
      if (n === this.nextCan) this.nextCan += Math.min(8, 5 + Math.floor(n / 18));
      if (n + 1 === this.nextCan) {
        // Prefer a nearby crest so a good jump does not skip a whole refill.
        const center = (n + 1) * 20 - 6;
        let x = center;
        for (let i = center - 5; i <= center + 4; i++) {
          if (this.height(i) > this.height(x)) x = i;
        }
        this.items.push({ x, y: this.height(x) + 1.7, fuel: true, taken: false });
        continue;
      }
      if (this.moon) {
        // Two arcs through the same crater for low rides and big jumps.
        for (let i = 0; i < 7; i++) {
          const x = n * 20 + 5 + i * 2.05;
          const base = this.height(x) + 1.5;
          this.items.push({ x, y: base, fuel: false, taken: false });
          // Leave room for the starting instructions and the top controls.
          if (n === 0 && i < 2) continue;
          const arc = Math.sin((i * Math.PI) / 6);
          this.items.push({
            x,
            y: base + (n === 0 ? 1.65 + 0.6 * arc : 2.1 + 3.4 * arc),
            fuel: false,
            taken: false,
          });
        }
        continue;
      }
      for (let i = 0; i < 5; i++) {
        const x = n * 20 + 6 + i * 1.67;
        const lift = Math.sin(i * 0.785) * (n % 3 === 1 ? 1.8 : 0.52);
        this.items.push({ x, y: this.height(x) + 1.38 + lift, fuel: false, taken: false });
      }
    }
    while (this.items.length && this.items[0].x < this.rig.x - 50) this.items.shift();
  }

  private announce(text: string, duration = 1.15) {
    this.message = text;
    this.messageUntil = this.time + duration;
  }

  private award(base: number) {
    const amount = base * this.multiplier;
    this.earned += amount;
    this.player.stars += amount;
    return amount;
  }

  get recharge() {
    return Math.max(0, this.nextJump - this.time);
  }

  get jumpReady() {
    return !this.end && !this.recharge && !this.rig.recovering && this.time - this.lastGround < 0.12;
  }

  jump() {
    if (this.jumpReady) this.jumpRequested = true;
  }

  private scoreLanding() {
    const r = this.rig;
    // Ignore brief tire grazes. A corner bounce can still finish the trick
    // when the wheels come down, but a roof strike earns nothing.
    if (!r.grounded || r.recovering || Math.abs(r.omega) > 3.5) {
      this.settled = 0;
      return;
    }
    this.settled += dt;
    if (this.settled < 0.05) return;
    // Pitch is continuous through ±π. Compare successive wheels-down
    // orientations so landing on a different grade never costs a rotation.
    const landed = Math.round(r.angle / turn);
    const flips = Math.abs(landed - this.landedTurn);
    if (!flips) return;
    const name = landed > this.landedTurn ? "Backflip" : "Front flip";
    this.landedTurn = landed;
    this.flips += flips;
    const reward = this.award(starsPerFlip * flips);
    this.flipMessage = (flips > 1 ? flips + "× " : "") + name + "  +" + reward;
    this.flipUntil = this.time + 1.6;
    this.event("flip");
  }

  tick(gas: number, brake: number) {
    if (this.end || (!this.started && gas <= 0 && !this.jumpRequested)) return;
    this.started = true;
    this.time += dt;
    if (this.time > this.messageUntil) this.message = "";
    if (this.time > this.flipUntil) this.flipMessage = "";
    const { rig: r, player: p } = this;
    const [motor, grip, shocks, tank] = p.levels;
    if (this.jumpRequested) {
      // One impulse at takeoff, with a short grace period over the lip.
      this.jumpRequested = false;
      this.nextJump = this.time + (p.tires === 2 ? 3 : 4);
      r.vy = (this.moon ? 6.5 : 8.25) + Math.min(1.5, Math.max(-1, r.vy * 0.5));
      this.event("jump");
    }
    step(r, this.height, gas, brake, motor, grip, shocks, this.moon, p.tires === 1);
    if (r.grounded) this.lastGround = this.time;
    this.distance = Math.max(this.distance, Math.floor(r.x));
    this.peak = Math.max(this.peak, Math.abs(r.vx));
    const burn = (0.021 + 0.044 * gas + 0.016 * brake) * (this.moon ? 0.55 : 1);
    this.fuel = Math.max(0, this.fuel - (dt * burn) / (1 + 0.12 * tank));
    if (r.crashed) {
      this.end = "Rolled over";
      this.event("crash");
      return;
    }
    if (!r.grounded) {
      if (!r.recovering) this.air += dt;
    } else if (this.air > 0) {
      this.longest = Math.max(this.longest, this.air);
      if (this.air > 0.32) this.event("land");
      if (this.air > 0.59 && r.x > this.lastBonus + 4) {
        const reward = this.award(Math.floor(this.air * 4));
        this.lastBonus = r.x;
        this.announce("Air time  +" + reward);
        this.event("bonus");
      }
      this.air = 0;
    }
    this.scoreLanding();
    if (this.distance >= this.milestone) {
      const reward = this.award(25);
      this.announce(this.milestone + " m   +" + reward, 1.6);
      this.milestone += 250;
      this.event("best");
    }
    this.populate();
    const c = Math.cos(r.angle),
      s = Math.sin(r.angle);
    for (const item of this.items) {
      if (item.taken || Math.abs(item.x - r.x) > 3.5) continue;
      const dx = item.x - r.x,
        dy = item.y - r.y;
      if (Math.abs(dx * c + dy * s) > 2.95 || Math.abs(dy * c - dx * s) > (item.fuel ? 2.45 : 1.83)) continue;
      item.taken = true;
      if (item.fuel) {
        this.fuel = 1;
        this.low = false;
        this.announce("Full tank!");
        this.event("fuel", item);
      } else {
        this.award(1);
        this.event("star", item);
      }
    }
    if (this.fuel === 0) {
      this.end = "Out of fuel";
      this.event("empty");
    } else if (this.fuel < 0.21 && !this.low) {
      this.low = true;
      this.announce("Low fuel");
      this.event("low");
    }
  }
}
