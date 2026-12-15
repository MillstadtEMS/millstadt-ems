import {
  WIDTH, START, DOOR, BONUS, PICKUPS, TOTAL, DIRS, exits, distance, opposite, nextTile, type Dir,
} from "./maze";
import {
  cast, bonusIndex, rules, BEAN, CUP, EXTRA, INTERVAL, GULPS, LAST_LEVEL, SCENES,
  SCENE_FRAMES, maxScore, type Person,
} from "./rules";

export type { Dir } from "./maze";
export type { Person } from "./rules";
export interface Actor { x: number; y: number; dir: Dir }
export interface Crew extends Actor {
  who: Person;
  look: Dir;
  status: "waiting" | "active" | "shoes" | "return";
  edible: boolean;
  delay: number;
}
export interface Game {
  version: 1;
  phase: "ready" | "play" | "gulp" | "caught" | "clear" | "scene" | "over";
  timer: number;
  level: number;
  classic: boolean;
  ticks: number;
  clock: number;
  collected: number;
  seed: number;
  player: Actor;
  queued: Dir | null;
  crew: Crew[];
  beans: number[];
  left: number;
  bite: number;
  coffee: number;
  handoff: number;
  bonus: number;
  items: number[];
  score: number;
  lives: number;
  eaten: number;
  combo: number;
  heldBy: Person | null;
  gulped: Person | null;
  points: number;
  events: string[];
}

const UNIT = 256;
const MID = UNIT / 2;
const SPAN = WIDTH * UNIT;
const dx = { left: -1, up: 0, down: 0, right: 1 };
const dy = { left: 0, up: -1, down: 1, right: 0 };
const place = (i: number, dir: Dir): Actor => ({
  x: i % WIDTH * UNIT + MID, y: Math.floor(i / WIDTH) * UNIT + MID, dir,
});

export function tile(a: Pick<Actor, "x" | "y">): number {
  return (a.y >> 8) * WIDTH + (a.x >> 8);
}
function random(g: Game, n: number) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(g.seed * n / 4294967296);
}

function arrivals(level: number, classic: boolean): Crew[] {
  return cast(level, classic).map((who, i) => {
    const dir = i % 2 ? "left" : "right";
    return {
      ...place(i ? WIDTH * 15 + [0, 11, 14, 16][i] : DOOR, dir),
      who, look: dir, status: i ? "waiting" : "active", edible: false, delay: 0,
    };
  });
}
export function newGame(level = 1, classic = false): Game {
  if (!Number.isInteger(level) || level < 1 || level > LAST_LEVEL) throw new RangeError("level");
  return {
    version: 1, phase: "ready", timer: 70, level, classic, ticks: 0, clock: 0, collected: 0,
    seed: 71237 + level, player: place(START, "left"), queued: null, crew: arrivals(level, classic),
    beans: PICKUPS.slice(), left: TOTAL, bite: 0, coffee: 0, handoff: 0, bonus: 0, items: [],
    score: 0, lives: 3, eaten: 0, combo: 0, heldBy: null, gulped: null, points: 0, events: [],
  };
}

// Coordinate along the lane, relative to the nearest tile center. Positive
// means we just passed it, negative means we are approaching it.
function offset(a: Actor) {
  return ((a.x & 255) - MID) * dx[a.dir] + ((a.y & 255) - MID) * dy[a.dir];
}
function advance(a: Actor, amount: number) {
  a.x = (a.x + dx[a.dir] * amount + SPAN) % SPAN;
  a.y += dy[a.dir] * amount;
}

function drive(g: Game, speed: number) {
  const p = g.player;
  if (g.queued === opposite[p.dir]) {
    p.dir = g.queued;
    g.queued = null;
  }
  // Turn into an open branch up to 112 units early or 76 units late. The
  // incoming offset shrinks at lane speed while the new axis takes over.
  // Both offsets stay inside the turn tile until the diagonal is complete.
  if (g.queued && g.queued !== p.dir && offset(p) >= -112 && offset(p) <= 76 &&
      nextTile(tile(p), g.queued) >= 0) {
    p.dir = g.queued;
    g.queued = null;
  }
  const cross = dx[p.dir] ? "y" : "x";
  p[cross] += Math.max(-speed, Math.min(speed, MID - (p[cross] & 255)));
  const pos = offset(p);
  if (pos <= 0 && nextTile(tile(p), p.dir) < 0) {
    advance(p, Math.min(speed, -pos));
  } else {
    advance(p, speed);
  }
}

// Follow the only available lane until the next real choice. The ambusher
// predicts along the floor plan even when the path bends.
function intercept(p: Actor) {
  let i = tile(p);
  let dir = p.dir;
  for (let n = 0; n < 12; n++) {
    const j = nextTile(i, dir);
    if (j < 0) break;
    i = j;
    if (exits(j).length !== 2) break;
    const [a, b] = exits(j);
    dir = a === opposite[dir] ? b : a;
  }
  return i;
}

const desks = [DOOR, BONUS, 15 * WIDTH + 4, 15 * WIDTH + 23];

export function target(g: Game, index: number): number {
  if (g.handoff) {
    const wave = Math.floor((TOTAL - g.left) / INTERVAL);
    return desks[(index + wave) % desks.length];
  }
  const p = tile(g.player);
  if (index === 0) return p;
  if (index === 1) return intercept(g.player);
  if (index === 2) {
    // Cover the branch where the direct pursuer would take longest to arrive.
    const junction = intercept(g.player);
    const lead = tile(g.crew[0]);
    let best = -1, cover = junction;
    for (const d of exits(junction)) {
      const branch = nextTile(junction, d);
      const dest = intercept(place(branch, d));
      const gap = distance(lead, dest);
      if (gap > best) { best = gap; cover = dest; }
    }
    return cover;
  }
  const visitor = g.crew[index];
  if (distance(tile(visitor), p) > 6) return p;
  return 15 * WIDTH + (visitor.x < SPAN / 2 ? 4 : 23);
}

function plan(g: Game, index: number, at: number): Dir {
  const c = g.crew[index];
  const back = opposite[c.dir];
  const paths = exits(at);
  if (c.status === "shoes") {
    return paths.find(d => distance(nextTile(at, d), DOOR) < distance(at, DOOR)) ?? back;
  }
  const choices = paths.filter(d => d !== back);
  if (choices.length < 2) return choices[0] ?? back;
  if (c.edible) {
    // With a hot coffee in play the crew scramble, favoring lanes away
    // from the medic but allowing enough wrong turns for a good chase.
    const options = choices.filter(d => distance(nextTile(at, d), tile(g.player)) > distance(at, tile(g.player)));
    const pool = options.length && random(g, 3) === 0 ? options : choices;
    return pool[random(g, pool.length)];
  }
  const aim = target(g, index);
  let cost = Infinity;
  let best = choices[0];
  for (let j = 0; j < choices.length; j++) {
    const d = choices[(j + index) % choices.length];
    const lane = nextTile(at, d);
    // Discourage a procession in a single lane.
    const busy = index && g.crew.some((other, k) =>
      k < index && other.status === "active" && distance(tile(other), lane) < 3);
    const value = distance(lane, aim) + (busy ? 3 : 0);
    if (value < cost) { best = d; cost = value; }
  }
  return best;
}

type Pace = ReturnType<typeof rules>;
function moveCrew(g: Game, i: number, pace: Pace) {
  const c = g.crew[i];
  if (c.status === "waiting" || c.status === "return") {
    if (c.status === "return" ? --c.delay > 0 :
        g.collected < pace.releases[i] && g.clock < pace.deadlines[i]) return;
    const dir = i % 2 ? "left" : "right";
    Object.assign(c, place(DOOR, dir), { status: "active", look: dir });
  }
  const tunnel = c.y === MID + 15 * UNIT && (c.x < 4 * UNIT || c.x > 24 * UNIT);
  const rush = !g.handoff && i === 0 && g.left <= INTERVAL ? 3 : 0;
  let budget = c.status === "shoes" ? 70 : c.edible ? pace.gown :
    pace.crew - (tunnel ? 7 : 0) + rush;
  while (budget > 0) {
    const pos = offset(c);
    if (!pos) {
      const at = tile(c);
      if (c.status === "shoes" && at === DOOR) {
        Object.assign(c, place(WIDTH * 15 + [10, 11, 14, 16][i], c.dir),
          { status: "return", delay: 48 });
        return;
      }
      if (c.status === "shoes" || nextTile(at, c.look) < 0) c.look = plan(g, i, at);
      c.dir = c.look;
      c.look = plan(g, i, nextTile(at, c.dir));
    }
    const amount = Math.min(budget, pos < 0 ? -pos : UNIT - pos);
    advance(c, amount);
    budget -= amount;
  }
}

function earn(g: Game, points: number) {
  if (g.score < EXTRA && g.score + points >= EXTRA) {
    g.lives++;
    g.events.push("extra");
  }
  g.score += points;
}

function collect(g: Game, pace: Pace) {
  const at = tile(g.player);
  // A charting outage leaves the eastern half of the final shift unrecordable.
  if (g.level === LAST_LEVEL && at % WIDTH >= WIDTH / 2) return;
  if (at === BONUS && g.bonus) {
    earn(g, pace.bonus);
    g.items.push(bonusIndex(g.level));
    g.bonus = 0;
    g.events.push("bonus");
  }
  const food = g.beans[at];
  if (!food) return;
  g.beans[at] = 0;
  g.left--;
  g.collected++;
  if (food === 2) {
    g.events.push("cup");
    g.coffee = pace.coffee;
    g.combo = 0;
    g.bite = 2;
    earn(g, CUP);
    g.crew.forEach((c, i) => {
      c.edible = c.status === "active" || c.status === "waiting";
      if (c.status !== "active") return;
      c.dir = opposite[c.dir];
      const pos = offset(c);
      c.look = pos === 0 ? c.dir : plan(g, i, pos < 0 ? tile(c) : nextTile(tile(c), c.dir));
    });
  } else {
    earn(g, BEAN);
    g.events.push("bean");
    if (g.collected % 3 === 0) g.bite = 1;
  }
  if (!g.left) {
    g.phase = "clear";
    g.timer = 96;
    g.events.push("clear");
  } else if ((TOTAL - g.left) % INTERVAL === 0) {
    g.handoff = pace.handoff;
    g.events.push("handoff");
    const wave = (TOTAL - g.left) / INTERVAL;
    if (wave === 2 || wave === 4) g.bonus = 525;
  }
}

function contact(g: Game) {
  for (const c of g.crew) {
    if (c.status !== "active") continue;
    const rawX = Math.abs(c.x - g.player.x);
    const x = Math.min(rawX, SPAN - rawX);
    const y = c.y - g.player.y;
    if (x * x + y * y > 166 * 166) continue;
    if (c.edible) {
      c.status = "shoes";
      c.edible = false;
      g.points = GULPS[g.combo++];
      earn(g, g.points);
      g.eaten++;
      g.gulped = c.who;
      g.phase = "gulp";
      g.timer = 48;
      g.events.push("gulp");
    } else {
      g.lives--;
      g.heldBy = c.who;
      g.phase = "caught";
      // Allow time for the exchange. Rebalance the ready pause below so
      // restarting a life still takes at most three seconds, or one tap.
      g.timer = 156;
      g.events.push("caught");
    }
    return;
  }
}

function transition(g: Game) {
  if (g.phase === "caught") {
    if (!g.lives) {
      g.phase = "over";
      return;
    }
    Object.assign(g, newGame(g.level, g.classic), {
      timer: 24, score: g.score, ticks: g.ticks, lives: g.lives, eaten: g.eaten,
      beans: g.beans, left: g.left, items: g.items, queued: g.queued,
    });
  } else if (g.phase === "clear" && SCENES.includes(g.level)) {
    g.phase = "scene";
    g.timer = SCENE_FRAMES;
  } else if (g.phase === "clear" || g.phase === "scene") {
    Object.assign(g, newGame(g.level + 1, g.classic), {
      score: g.score, ticks: g.ticks, lives: g.lives, eaten: g.eaten, items: g.items,
    });
  } else {
    g.phase = "play";
    g.gulped = null;
  }
}

// One deterministic 60 Hz step. Input survives early presses and score freezes.
export function step(g: Game, input?: Dir, skip = false): void {
  g.events.length = 0;
  if (g.phase === "over") return;
  if (input) g.queued = input;
  g.ticks++;
  const pace = rules(g.level);
  if (g.phase !== "play") {
    const phase = g.phase;
    if (phase === "gulp") {
      for (let i = 0; i < g.crew.length; i++) {
        const c = g.crew[i];
        if (c.status === "shoes" && c.who !== g.gulped) moveCrew(g, i, pace);
      }
    }
    if (--g.timer <= 0 || (skip && phase !== "gulp")) {
      g.timer = 0;
      transition(g);
      if (skip && phase === "caught" && g.lives) {
        g.phase = "play";
        g.timer = 0;
      }
    }
    return;
  }
  g.clock++;
  if (g.coffee) {
    if (!--g.coffee) g.crew.forEach(c => { c.edible = false; });
  } else if (g.handoff) g.handoff--;
  if (g.bonus) g.bonus--;
  if (g.bite) g.bite--;
  else drive(g, g.coffee ? pace.charged : pace.medic);
  collect(g, pace);
  if (g.phase !== "play") return;
  for (let i = 0; i < g.crew.length; i++) moveCrew(g, i, pace);
  contact(g);
}

// A partially written or stale device snapshot must never enter the movement
// loop. These checks protect the player from corrupt saves, not forged scores.
export function restore(raw: string): Game | null {
  try {
    const g: Game = JSON.parse(raw);
    if (g.version !== 1 || !Number.isInteger(g.level) || g.level < 1 || g.level > LAST_LEVEL ||
        !["ready", "play", "gulp", "caught", "clear", "scene", "over"].includes(g.phase) ||
        !Array.isArray(g.beans) || g.beans.length !== PICKUPS.length ||
        !g.beans.every((v, i) => v === 0 || v === PICKUPS[i]) ||
        g.left !== g.beans.filter(Boolean).length || !Array.isArray(g.items) ||
        !Array.isArray(g.events) || !Array.isArray(g.crew) || g.crew.length !== 4 ||
        !Number.isInteger(g.score) || g.score < 0 || g.score > maxScore(g.level)) return null;
    const numbers = [g.timer, g.ticks, g.clock, g.collected, g.seed, g.bite, g.coffee,
      g.handoff, g.bonus, g.lives, g.eaten, g.combo, g.points];
    const pace = rules(g.level);
    if (!numbers.every(n => Number.isSafeInteger(n) && n >= 0) ||
        g.timer > SCENE_FRAMES || g.clock > g.ticks || g.collected > TOTAL - g.left ||
        g.bite > 2 || g.coffee > pace.coffee || g.handoff > pace.handoff || g.bonus > 525 ||
        g.lives > 4 || g.combo > 4 || g.eaten > g.level * 16 || g.score % 10 ||
        typeof g.classic !== "boolean" || (g.queued !== null && !DIRS.includes(g.queued)) ||
        g.items.length > g.level * 2 || g.items.some(n => !Number.isInteger(n) || n < 0 || n > 7) ||
        (g.phase === "clear" && (g.left !== 0 || g.level === LAST_LEVEL)) ||
        (g.phase === "scene" && !SCENES.includes(g.level))) return null;
    if (g.level === LAST_LEVEL && g.beans.some((v, i) => i % WIDTH >= WIDTH / 2 && v !== PICKUPS[i])) return null;
    const edible = g.crew.filter(c => c.edible).length;
    if (edible > (g.coffee ? GULPS.length - g.combo : 0)) return null;
    const team = cast(g.level, g.classic);
    if ((g.heldBy !== null && !team.includes(g.heldBy)) ||
        (g.gulped !== null && !team.includes(g.gulped))) return null;
    if (g.crew.some((c, i) => c.who !== team[i] || !DIRS.includes(c.look) ||
      typeof c.edible !== "boolean" || !Number.isInteger(c.delay) || c.delay < 0 || c.delay > 48 ||
      !["waiting", "active", "shoes", "return"].includes(c.status))) return null;
    for (const a of [g.player, ...g.crew]) {
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !DIRS.includes(a.dir) ||
          a.x < 0 || a.x >= SPAN || a.y < 0 || a.y >= UNIT * (PICKUPS.length / WIDTH)) return null;
      if ((!("status" in a) || a.status === "active" || a.status === "shoes") && !exits(tile(a)).length) return null;
    }
    return g;
  } catch {
    return null;
  }
}
