import { DIRECTIONS } from "./angles";
import { HZ, rng, type Tap } from "./core";

export const MIN_AIM = 5;
export const MAX_AIM = 75;
// Physics stay in feet and seconds at 120 Hz. Even at the upper bound
// the flyer moves only 7 ft per tick, well inside the narrowest pickup.
export const GRAVITY = 480;
export const MAX_SPEED = 840;
export const FLIGHT_LIMIT = 180 * HZ;

export const SCENE_WIDTHS = {
  trampoline: 22, house: 30, skate: 13, cot: 20, meal: 16,
  mud: 26, pool: 34, paperwork: 18, stairs: 20, dog: 13,
} as const;

export type SceneKind = keyof typeof SCENE_WIDTHS;
export type Stopper = "mud" | "pool" | "paperwork" | "stairs" | "dog";
export type SceneObject = { kind: SceneKind; x: number; width: number };
export type Scene = {
  seed: number;
  step: number;
  launched: boolean;
  launchStep: number;
  done: boolean;
  score: number;
  ending: Stopper | "";
  aim: number;
  power: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  coffee: boolean;
  peakSpeed: number;
  peakHeight: number;
  bounces: number;
  ride: "skate" | "cot" | "meal" | null;
  rideLeft: number;
  lastHit: SceneKind | "ground" | "coffee" | "dive" | "launch" | null;
  hitStep: number;
  hitX: number;
  objects: SceneObject[];
  next: number;
  consecutive: number;
};

export function isStopper(kind: SceneKind): kind is Stopper {
  return kind === "mud" || kind === "pool" || kind === "paperwork" || kind === "stairs" || kind === "dog";
}

// Place objects from their edges. The next batch depends only on the seed and
// count, so extending the road never depends on the size of a screen.
function layRoad(s: Scene) {
  const objects = s.objects;
  const previous = objects[objects.length - 1];
  let edge = previous ? previous.x + previous.width / 2 : 150;
  const roll = rng(s.seed + Math.imul(objects.length, 0x9e3779b9));
  // Carry the cooldown across batches without consuming random numbers.
  let springCooldown = 0;
  for (let back = 1; back <= Math.min(5, objects.length); back++) {
    if (objects[objects.length - back].kind === "trampoline") {
      springCooldown = 6 - back;
      break;
    }
  }
  for (let i = 0; i < 24; i++) {
    edge += 45 + 45 * roll();
    const stops = edge >= 1550 && s.consecutive < 2 && roll() < 0.15 + 0.24 * Math.min(1, edge / 8500);
    s.consecutive = stops ? s.consecutive + 1 : 0;
    const n = roll();
    const kind = stops
      ? n < 0.3 ? "mud" : n < 0.48 ? "pool" : n < 0.68 ? "paperwork" : n < 0.86 ? "stairs" : "dog"
      : n < 0.12 && !springCooldown ? "trampoline" : n < 0.32 ? "house" : n < 0.58 ? "skate" : n < 0.8 ? "cot" : "meal";
    springCooldown = kind === "trampoline" ? 5 : Math.max(0, springCooldown - 1);
    const width = SCENE_WIDTHS[kind];
    objects.push({ kind, x: edge + width / 2, width });
    edge += width;
  }
}

export function createScene(seed: number, aim = 40): Scene {
  const s: Scene = {
    seed, step: 0, launched: false, launchStep: -1, done: false, score: 0, ending: "",
    aim: Math.max(MIN_AIM, Math.min(MAX_AIM, Math.round(aim))), power: 0,
    x: 0, y: 12, vx: 0, vy: 0, coffee: true, bounces: 0, peakSpeed: 0, peakHeight: 12,
    ride: null, rideLeft: 0, lastHit: null, hitStep: -1, hitX: 0,
    objects: [], next: 0, consecutive: 0,
  };
  layRoad(s);
  return s;
}

function hit(s: Scene, kind: Scene["lastHit"], x = s.x) {
  s.lastHit = kind;
  s.hitStep = s.step;
  s.hitX = x;
}

function finish(s: Scene, kind: Stopper = "paperwork", x = s.x) {
  hit(s, kind, x);
  s.done = true;
  s.ending = kind;
  s.ride = null;
  s.rideLeft = s.vx = s.vy = s.y = 0;
}

function floorContact(s: Scene, sliding: boolean) {
  s.y = 0;
  const object = s.objects[s.next];
  if (s.x < object.x - object.width / 2 - 3) {
    if (!sliding) {
      hit(s, "ground");
      // Skip along the asphalt. A gap between two pads shouldn't
      // erase the speed earned on the previous bounce.
      s.vx *= 0.975;
      s.vy *= -0.32;
      if (s.vy < 42) s.vy = 0;
    }
    if (s.vx < 6) finish(s);
    return;
  }
  s.next++;
  const { kind, x } = object;
  if (isStopper(kind)) return finish(s, kind, x);
  hit(s, kind, x);
  s.bounces++;
  if (s.bounces % 2 === 0) s.coffee = true;
  // All five pickups accelerate. The spring and roof make high arcs,
  // wheels skim low, and the meal sends the rider straight back up.
  const kick = kind === "skate" ? 70 : kind === "cot" ? 65 : 48;
  s.vx = Math.min(MAX_SPEED, s.vx + kick + 7 * Math.min(6, s.bounces - 1));
  switch (kind) {
    case "trampoline":
      s.vy = Math.min(352, 277 - 0.26 * s.vy);
      break;
    case "house":
      s.vy = Math.min(310, 227 - 0.25 * s.vy);
      break;
    case "skate":
    case "cot":
    case "meal":
      s.ride = kind;
      s.rideLeft = kind === "skate" ? 30 : kind === "cot" ? 40 : 22;
      s.vy = 0;
      break;
  }
}

export function canDive(s: Scene) {
  return !s.coffee && !s.ride && !s.done && s.y >= 12 && s.lastHit !== "dive" && s.step - s.hitStep >= 26;
}

function advance(s: Scene) {
  const sliding = !s.ride && s.y === 0 && s.vy === 0;
  s.x += s.vx / HZ;
  s.score = Math.floor(s.x);
  if (s.x + 700 > s.objects[s.objects.length - 1].x) layRoad(s);
  while (s.x > s.objects[s.next].x + s.objects[s.next].width / 2 + 3) s.next++;
  if (s.ride) {
    if (--s.rideLeft === 0) {
      s.vy = s.ride === "skate" ? 151 : s.ride === "cot" ? 193 : 317;
      s.ride = null;
    }
    return;
  }
  if (sliding) {
    s.vx = Math.max(0, s.vx - 92 / HZ);
  } else {
    s.y += (s.vy - 0.5 * GRAVITY / HZ) / HZ;
    s.vy -= GRAVITY / HZ;
  }
  if (s.y <= 0) floorContact(s, sliding);
}

// s.step is the next input slot. Power is the value a tap in that slot locks.
export function stepScene(s: Scene, tap?: Tap): void {
  if (s.done) return;
  if (!s.launched) {
    if (!tap) ++s.step;
    const phase = s.step % 192;
    s.power = Math.min(phase, 192 - phase) / 96;
    if (!tap) return;
    s.launched = true;
    s.launchStep = s.step;
    hit(s, "launch");
    const [forward, up] = DIRECTIONS[s.aim];
    const speed = 300 + s.power * 180;
    // Keep the vertical arc but leave room for a chain of pickups to build speed.
    s.vx = Math.max(145, forward * speed * 0.8);
    s.vy = up * speed;
  } else if (tap && s.coffee && !s.ride) {
    hit(s, "coffee");
    s.coffee = false;
    s.vy = Math.min(390, Math.max(283, s.vy + 68));
    s.vx = Math.min(MAX_SPEED, s.vx + 85);
  } else if (tap && canDive(s)) {
    hit(s, "dive");
    s.vy = Math.min(-340, s.vy - 100);
  }
  s.peakSpeed = Math.max(s.peakSpeed, s.vx);
  advance(s);
  s.peakHeight = Math.max(s.peakHeight, s.y);
  if (++s.step - s.launchStep >= FLIGHT_LIMIT && !s.done) finish(s);
}
