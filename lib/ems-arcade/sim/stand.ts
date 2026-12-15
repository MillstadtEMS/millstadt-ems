import { HZ, rng, type Tap } from "./core";

export const MAX_STAND_STEPS = 10 * 60 * HZ;
export const REACH = 5;
export const PERFECT = 1.8;
const TOUCH_LAG = HZ * 60 / 1000;
const KEY_LAG = HZ * 20 / 1000;
const CHARGE = Math.ceil(HZ * 0.48);
const SHORT_CHARGE = Math.ceil(HZ * 0.22);

type Side = Tap["side"];
type Outcome = "hit" | "perfect" | "miss" | "refused";

export type Snowman = {
  id: number;
  side: Side;
  x: number; // fixed position on the road, in feet
  at: number; // step at the center of the pad window
  fine: boolean;
  result: Outcome | "passed" | null;
  resolvedStep: number;
  variant: number;
};

export type Stand = {
  seed: number;
  expert: boolean;
  step: number;
  x: number;
  speed: number;
  score: number;
  misses: number;
  streak: number;
  longest: number;
  done: boolean;
  targets: Snowman[];
  next: number;
  readyStep: number;
  lastAction: Outcome | "empty" | null;
  actionStep: number;
  actionSide: Side;
};

// Exact integral of the two constant accelerations. Also evaluates fractional
// steps so 60 ms and 20 ms do not have to round to multiples of 1/120 second.
function distance(step: number, expert: boolean) {
  const t = step / HZ;
  if (expert) return t * (48 + 0.05 * t);
  const dawn = t - 100;
  return t <= 100 ? t * (24 + 0.12 * t) : 3600 + dawn * (48 + 0.05 * dawn);
}

const RAMP = HZ * 50;

function tier(step: number) {
  return step < RAMP ? 0 : step < 75 * HZ ? 1 : step < 105 * HZ ? 2 : 3;
}

export function difficulty(s: Stand): 0 | 1 | 2 | 3 {
  return s.expert ? 3 : tier(s.step);
}

// Offsets in sixths of a beat. At 110 BPM a sixth lasts exactly 120/11
// simulation steps. Round each absolute onset once so the beat never drifts.
const phrases = [
  [0, 12, 24, 36, 48, 54, 60, 72, 84, 96],
  [0, 12, 24, 30, 42, 54, 66, 78, 84, 96],
  [0, 6, 12, 24, 30, 36, 48, 54, 66, 72],
  [0, 6, 12, 24, 30, 36, 42, 48, 51, 60],
  [0, 6, 9, 12, 18, 21, 24, 30, 33, 36],
  [0, 2, 4, 6, 9, 12, 15, 18, 21, 24],
  [0, 2, 4, 6, 12, 14, 16, 18, 21, 24],
  [0, 2, 4, 9, 12, 15, 18, 20, 22, 24],
];

function add(s: Stand, at: number, side: Side, fine: boolean) {
  const id = s.targets.length;
  s.targets.push({
    id, at, side, x: distance(at, s.expert), fine, result: null, resolvedStep: -1,
    variant: ((s.seed >>> 0) + id) % 12,
  });
}

function rhythm(s: Stand, prev: number, random: () => number) {
  // Practice counts in with four quarter notes. Each full phrase gives
  // players a 1.9 s breather, then starts on the next whole beat.
  const first = s.expert && s.targets.length === 4;
  const earliest = Math.max(s.expert ? 0 : RAMP, prev + 1.9 * HZ);
  const start = first ? 8 : Math.ceil(earliest * 11 / 720);
  const second = start * 60 / 110;
  const index = s.expert || second >= 105 ? 5 + Math.floor(random() * 3)
    : second < 60 ? 0 : second < 75 ? 1 : second < 90 ? 2 : second < 100 ? 3 : 4;
  const pattern = phrases[index];
  let side: Side = random() < 0.5 ? -1 : 1;
  for (let i = 0; i < pattern.length; i++) {
    const at = Math.round((start * 6 + pattern[i]) * 120 / 11);
    // Triplets alternate hands. After each opening triplet, leave a few
    // same-hand doubles and waving neighbors for the player to read.
    if (i && (pattern[i] - pattern[i - 1] === 2 || random() < 0.68)) side = side === 1 ? -1 : 1;
    // Never light the same lane more than three times in a rolling second.
    let recent = 0;
    for (let j = s.targets.length - 1; j >= 0 && s.targets[j].at > at - HZ; j--) {
      if (s.targets[j].side === side) recent++;
    }
    const last = s.targets.length - 1;
    const triple = i >= 2 && s.targets[last].side === side && s.targets[last - 1].side === side;
    if (recent >= 3 || triple) side = side === 1 ? -1 : 1;
    const risk = index >= 5 ? (i < 3 ? 0 : 2 / 7) : Math.min(0.2, (at / HZ - 25) / 200);
    add(s, at, side, random() < risk);
  }
}

// Keep the route at least four seconds ahead, independent of viewport and input.
function plan(s: Stand) {
  const id = s.targets.length;
  // Mix before xorshift so changing a seed reshuffles individual sides
  // instead of mirroring a fixed left/right sequence.
  const bits = s.seed + Math.imul(id + 1, 0x9e3779b9);
  const mixed = Math.imul(bits ^ (bits >>> 16), 0x85ebca6b);
  const random = rng(mixed ^ (mixed >>> 13));
  const prev = id ? s.targets[id - 1].at : 0;
  const t = prev / HZ;
  const interval = t < 100 ? 1.4 - 0.0078 * t : Math.max(0.42, 0.62 - 0.001 * (t - 100));
  const rest = id % 10 === 0 ? 1.9 : 0;
  // First two close pairs contrast short and long gaps within the same ±12% range.
  let jitter = 0.88 + random() * 0.24;
  if (id === 11 || id === 15) jitter = 1.12;
  if (id === 12 || id === 16) jitter = 0.88;
  const at = id ? prev + Math.floor(HZ * (rest + interval * jitter) + 0.5) : 2 * HZ;
  if (s.expert || at >= RAMP) return rhythm(s, prev, random);
  let side: Side = random() < 0.5 ? -1 : 1;
  if (id > 0 && id < 10) {
    const first = s.targets[0].side;
    side = id < 3 || id === 6 || id === 8 ? first : first === 1 ? -1 : 1;
  }
  const fine = random() < Math.min(0.2, Math.max(0, (at / HZ - 25) / 200));
  add(s, at, side, fine);
}

export function createStand(seed: number, expert = false): Stand {
  const s: Stand = {
    seed, expert, step: 0, x: 0, speed: expert ? 48 : 24, score: 0, misses: 0, streak: 0, longest: 0,
    done: false, targets: [], next: 0, readyStep: 0, lastAction: null,
    actionStep: -1, actionSide: 1,
  };
  if (expert) {
    for (let beat = 4; beat < 8; beat++) add(s, Math.round(beat * 720 / 11), beat % 2 ? 1 : -1, false);
  }
  do { plan(s); } while (s.targets[s.targets.length - 1].at < 4 * HZ);
  return s;
}

// Leave space between adjacent notes even when a late touchscreen report
// is followed immediately by an early keyboard press. At very high speed,
// keep the center cue hittable on a zero-latency screen too.
export function radius(s: Stand, m: Snowman) {
  if (!s.expert && m.at < RAMP) return REACH;
  const prev = s.targets[m.id - 1], next = s.targets[m.id + 1];
  const reach = Math.max(REACH, distance(m.at + TOUCH_LAG, s.expert) - m.x);
  return Math.min(reach, prev ? (m.x - prev.x) * 0.35 : reach, next ? (next.x - m.x) * 0.35 : reach);
}

export function inReach(s: Stand, m: Snowman) {
  return m.result === null && Math.abs(m.x - s.x) <= radius(s, m);
}

function resolve(s: Stand, m: Snowman, result: Outcome | "passed") {
  m.result = result;
  m.resolvedStep = s.step;
  s.next++;
  if (result === "passed") return;
  s.lastAction = result;
  s.actionStep = s.step;
  s.actionSide = m.side;
  if (result === "miss" || result === "refused") {
    s.misses++;
    s.streak = 0;
    if (s.misses === 3) s.done = true;
  } else {
    // Each dozen successful rebuilds show all twelve gags, even after misses.
    m.variant = ((s.seed >>> 0) + s.score) % 12;
    s.score++;
    s.streak++;
    s.longest = Math.max(s.longest, s.streak);
  }
}

function press(s: Stand, tap: Tap) {
  if (s.step < s.readyStep) return;
  const m = s.targets[s.next];
  const x = distance(tap.step - (tap.input === "touch" ? TOUCH_LAG : KEY_LAG), s.expert);
  const gap = Math.abs(m.x - x);
  s.readyStep = s.step + CHARGE;
  if (m.side !== tap.side || gap > radius(s, m)) {
    s.lastAction = "empty";
    s.actionStep = s.step;
    s.actionSide = tap.side;
    return;
  }
  if (m.fine) {
    resolve(s, m, "refused");
  } else if (gap <= PERFECT) {
    s.readyStep = s.step + SHORT_CHARGE;
    resolve(s, m, "perfect");
  } else {
    resolve(s, m, "hit");
  }
  if (s.expert || m.at >= RAMP) {
    // Scale recharge to the next window after a real target. A late,
    // non-perfect hit never locks out the next note. Empty taps still
    // spend the whole charge, so blind mashing is costly.
    const upcoming = s.targets[s.next];
    const untilCue = upcoming.at - s.step - Math.ceil(HZ * radius(s, upcoming) / s.speed);
    const charge = m.result === "perfect" ? Math.floor(untilCue / 2) : untilCue;
    s.readyStep = Math.min(s.readyStep, s.step + Math.max(1, charge));
  }
}

// The two pads form one circuit. Simultaneous fingers are consumed in recorded
// order and the first charged press spends the charge for both.
export function stepStand(s: Stand, taps?: Tap | readonly Tap[]) {
  if (s.done) return;
  if (taps) {
    if ("step" in taps) press(s, taps);
    else for (const tap of taps) press(s, tap);
  }
  // Never close a target while a touch can still legally reach it.
  const m = s.targets[s.next];
  if (s.x > m.x && distance(s.step - TOUCH_LAG, s.expert) > m.x + radius(s, m)) {
    resolve(s, m, m.fine ? "passed" : "miss");
  }
  s.step++;
  const t = s.step / HZ;
  s.speed = s.expert ? 48 + t * 0.1 : t <= 100 ? 24 + t * 0.24 : 48 + (t - 100) * 0.1;
  s.x = distance(s.step, s.expert);
  if (s.targets[s.targets.length - 1].at < s.step + 4 * HZ) plan(s);
  if (s.step === MAX_STAND_STEPS) s.done = true;
}
