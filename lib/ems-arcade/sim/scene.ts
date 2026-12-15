import { DIRECTIONS } from "./angles";
import { HZ, rng, type Tap } from "./core";

export const MIN_AIM = 5;
export const MAX_AIM = 75;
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
  bounces: number;
  ride: "skate" | "cot" | "meal" | null;
  rideLeft: number;
  lastHit: SceneKind | "ground" | "coffee" | "launch" | null;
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
  for (let i = 0; i < 24; i++) {
    edge += 18 + 18 * roll();
    const stops = edge >= 320 && s.consecutive < 2 && roll() < 0.28 + 0.10 * Math.min(1, edge / 5280);
    s.consecutive = stops ? s.consecutive + 1 : 0;
    const n = roll();
    const kind = stops
      ? n < 0.3 ? "mud" : n < 0.48 ? "pool" : n < 0.68 ? "paperwork" : n < 0.86 ? "stairs" : "dog"
      : n < 0.3 ? "trampoline" : n < 0.48 ? "house" : n < 0.72 ? "skate" : n < 0.88 ? "cot" : "meal";
    const width = SCENE_WIDTHS[kind];
    objects.push({ kind, x: edge + width / 2, width });
    edge += width;
  }
}

export function createScene(seed: number, aim = 40): Scene {
  const s: Scene = {
    seed, step: 0, launched: false, launchStep: -1, done: false, score: 0, ending: "",
    aim: Math.max(MIN_AIM, Math.min(MAX_AIM, Math.round(aim))), power: 0,
    x: 0, y: 12, vx: 0, vy: 0, coffee: true, bounces: 0,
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
      // A shallow strike sheds more speed than landing feet first.
      s.vx *= 0.27 + 0.63 * Math.min(1, -s.vy / (1.85 * s.vx));
      s.vy *= -0.45;
      if (s.vy < 12) s.vy = 0;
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
  switch (kind) {
    case "trampoline":
      s.vy = Math.min(260, 42 - 0.85 * s.vy);
      s.vx += 4;
      break;
    case "house":
      s.vy = 50 - 0.70 * s.vy;
      break;
    case "skate":
      s.ride = kind;
      s.rideLeft = 96;
      s.vx = 1.1 * s.vx + 22;
      s.vy = 0;
      break;
    case "cot":
      s.ride = kind;
      s.rideLeft = 144;
      s.vx += 15;
      s.vy = 0;
      break;
    case "meal":
      s.ride = kind;
      s.rideLeft = 36;
      s.vx *= 0.92;
      s.vy = 0;
      break;
  }
  s.vx = Math.min(260, s.vx);
}

function advance(s: Scene) {
  const sliding = !s.ride && s.y === 0 && s.vy === 0;
  if (s.ride !== "meal") s.x += s.vx / HZ;
  s.score = Math.floor(s.x);
  if (s.x + 700 > s.objects[s.objects.length - 1].x) layRoad(s);
  while (s.x > s.objects[s.next].x + s.objects[s.next].width / 2 + 3) s.next++;
  if (s.ride) {
    if (--s.rideLeft === 0) {
      s.vy = s.ride === "skate" ? 40 : s.ride === "cot" ? 52 : 90;
      s.ride = null;
    }
    return;
  }
  if (sliding) {
    s.vx = Math.max(0, s.vx - 70 / HZ);
  } else {
    s.y += (s.vy - 36 / HZ) / HZ;
    s.vy -= 72 / HZ;
    s.vx *= 1 - 0.03 / HZ;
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
    const speed = 75 + s.power * 75;
    s.vx = forward * speed;
    s.vy = up * speed;
  } else if (tap && s.coffee && !s.ride) {
    hit(s, "coffee");
    s.coffee = false;
    s.vy = 70 + 0.3 * Math.max(0, s.vy);
    s.vx = Math.min(260, s.vx + 38);
  }
  advance(s);
  if (++s.step - s.launchStep >= FLIGHT_LIMIT && !s.done) finish(s);
}
