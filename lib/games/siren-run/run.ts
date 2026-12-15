import { spawn, step } from "./physics";
import { terrain } from "./routes";

export const parts = [
  ["Engine", "Faster acceleration and top speed"],
  ["Tires", "More grip on steep grades"],
  ["Shocks", "Settle faster after a hard landing"],
  ["Fuel tank", "Drive farther between cans"],
] as const;
export const prices = [30, 80, 160, 280];
export type Profile = {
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
    best: [0, 1, 2].map((i) => safe(source?.best?.[i])),
    route: safe(source?.route, 2),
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
export type Cue = "land" | "star" | "fuel" | "low" | "bonus" | "crash" | "empty" | "best";
const dt = 1 / 120;
const turn = 2 * Math.PI;
export class Run {
  readonly height;
  readonly rig;
  readonly items: Item[] = [];
  readonly previous: number;
  private nextGroup = 0;
  private jumpedAt = 0;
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
  peak = 0;
  longest = 0;
  message = "";

  constructor(
    readonly player: Profile,
    readonly event: (cue: Cue, item?: Item) => void,
  ) {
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

  private award(amount: number) {
    this.earned += amount;
    this.player.stars += amount;
  }

  tick(gas: number, brake: number) {
    if (this.end || (!this.started && gas <= 0)) return;
    this.started = true;
    this.time += dt;
    if (this.time > this.messageUntil) this.message = "";
    const { rig: r, player: p } = this;
    const [motor, grip, shocks, tank] = p.levels;
    const wasGrounded = r.grounded;
    step(r, this.height, gas, brake, motor, grip, shocks);
    this.distance = Math.max(this.distance, Math.floor(r.x));
    this.peak = Math.max(this.peak, Math.abs(r.vx));
    this.fuel = Math.max(0, this.fuel - (dt * (0.021 + 0.044 * gas + 0.016 * brake)) / (1 + 0.12 * tank));
    if (r.crashed) {
      this.end = "Rolled over";
      this.event("crash");
      return;
    }
    if (!r.grounded) {
      if (wasGrounded) this.jumpedAt = r.angle;
      this.air += dt;
    } else if (!wasGrounded) {
      this.longest = Math.max(this.longest, this.air);
      if (this.air > 0.32) this.event("land");
      if (this.air > 0.59 && r.x > this.lastBonus + 4) {
        const flips = Math.floor(Math.abs(r.angle - this.jumpedAt) / turn + 0.22);
        const reward = flips ? 15 * flips : Math.floor(this.air * 4);
        this.award(reward);
        this.lastBonus = r.x;
        const trick = flips ? (r.angle > this.jumpedAt ? "Backflip" : "Front flip") : "Air time";
        this.announce(trick + "  +" + reward);
        this.event("bonus");
      }
      this.air = 0;
    }
    if (this.distance >= this.milestone) {
      this.award(25);
      this.announce(this.milestone + " m   +25", 1.6);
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
