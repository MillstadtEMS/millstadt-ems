import { jokes, effect } from "./copy";

export type Direction = "left" | "right" | "up" | "down";
type Mode = "handoff" | "play" | "catch" | "iv" | "miss" | "escort" | "trip" | "ending" | "end";
type Cause = "nurse" | "light" | "charge" | "cart" | "pad";
type Point = { x: number; row: number };
type Hop = Point & { elapsed: number; direction: Direction };
export type Mover = Point & {
  id: number;
  v: number;
  len: number;
  cycle: number;
  stop: number;
  back: number;
  pad: boolean;
};
export type Deck = { intro: number; bag: number[]; last: number; pending?: string };
export type Game = Point & {
  seed: number;
  level: number;
  tick: number;
  age: number;
  mode: Mode;
  movers: Mover[];
  hop: Hop | null;
  queue: Direction | null;
  doors: number;
  trips: number;
  score: number;
  bonus: number;
  clock: number;
  maxRow: number;
  seen: number;
  uniform: number;
  charge: "down" | "warn" | "up";
  phase: number;
  caught: number;
  cause: Cause;
  nurse: number;
  joke: number;
  deck: Deck;
  passenger: Point | null;
  papers: Point[];
  dropped: number;
  forms: boolean;
  quiet: number;
  hr: boolean;
  notice: number;
  alarm: number;
  grace: number;
  squash: number;
  bounce: number;
  block: number;
  breakIn: number;
  sandwich: number;
  cheer: number;
  shouted: boolean;
  cues: string[];
  target: number;
  pose: number;
  tripDoor: number;
};
// Signed tile speed, occupied length and distance between leading edges.
const rows = [
  [2, 1, 0.8, 6.5],
  [3, -0.8, 2.6, 7],
  [4, 1.9, 0.8, 7.5],
  [5, -1.2, 1.7, 6.5],
  [6, 1.4, 1.4, 6.5],
  [8, -0.9, 2, 4.2],
  [9, 1.1, 3, 5],
  [10, -1.5, 1.4, 3.4],
  [11, 0.8, 2.4, 4.5],
  [12, -1.2, 2, 4.3],
];
export const speed = (level: number) => (level >= 13 ? 1.5 : 0.65 + 0.07 * (level - 1));
export const light = (g: Game) => Math.min(2, 0.6 + 0.12 * (g.level - 1));
export const seconds = (g: Game) => Math.max(0, 30 - Math.floor(g.clock / 60));
export const buttonTime = (g: Game) => 1 - Math.abs(1 - g.age / 54);
function roll(g: Game, n: number) {
  g.seed = (Math.imul(1664525, g.seed) + 1013904223) >>> 0;
  return Math.floor((g.seed * n) / 4294967296);
}
export function clone(g: Game): Game {
  return {
    ...g,
    movers: g.movers.map((m) => ({ ...m })),
    hop: g.hop && { ...g.hop },
    passenger: g.passenger && { ...g.passenger },
    papers: g.papers.slice(),
    deck: { ...g.deck, bag: g.deck.bag.slice() },
    cues: [],
  };
}
function mode(g: Game, m: Mode) {
  g.mode = m;
  g.age = 0;
  g.queue = null;
  g.hop = null;
}
function setup(g: Game) {
  g.movers = [];
  g.doors = 0;
  g.trips = 0;
  g.caught = 0;
  g.phase = 0;
  g.charge = "down";
  g.breakIn = 180;
  g.block = -1;
  for (const [row, rate, len, spacing] of rows) {
    // Start with one crossing per lane. Open wider gaps between carts while
    // players learn to read the wheels, then bring the traffic closer together.
    const single = g.level === 1 || (g.level === 2 && row < 7 && row % 2 === 0);
    const space = row > 7 ? Math.max(0.6, 2.4 - 0.5 * (g.level - 2)) : 0;
    const gap = single ? 9 + len : spacing + space;
    const count = single ? 1 : Math.ceil((9 + len) / gap);
    const offset = (roll(g, 10000) * gap) / 10000;
    for (let i = 0; i < count; i++)
      g.movers.push({
        row,
        id: g.movers.length,
        x: offset + gap * i - 0.5 - len / 2,
        len,
        cycle: gap * count,
        v: rate * speed(g.level) * (row === 4 && g.level >= 4 ? 1.35 : 1),
        stop: 0,
        back: 0,
        pad: row === 9 && g.level >= 3 && i % 2 === 0,
      });
  }
  startTrip(g, g.deck.pending ?? "");
  delete g.deck.pending;
  mode(g, "handoff");
}
export function createGame(seed: number, level = 1, deck: Deck = { intro: 0, bag: [], last: -1 }): Game {
  const g: Game = {
    seed,
    level,
    tick: 0,
    age: 0,
    mode: "handoff",
    movers: [],
    x: 4,
    row: 1,
    hop: null,
    queue: null,
    doors: 0,
    trips: 0,
    score: 0,
    bonus: 0,
    clock: 0,
    maxRow: 1,
    seen: 0,
    uniform: 0,
    charge: "down",
    phase: 0,
    caught: 0,
    cause: "nurse",
    nurse: 2,
    joke: -1,
    deck: { ...deck, bag: [...deck.bag] },
    passenger: null,
    papers: [],
    dropped: 0,
    forms: false,
    quiet: 0,
    hr: false,
    notice: 0,
    alarm: 0,
    grace: 0,
    squash: 0,
    bounce: 0,
    block: -1,
    breakIn: 0,
    sandwich: -1,
    cheer: 0,
    shouted: false,
    cues: [],
    target: 0.5,
    pose: 0,
    tripDoor: -1,
  };
  setup(g);
  return g;
}
function freeDoor(g: Game) {
  const doors = [0, 1, 2, 3, 4].filter((i) => !(g.doors & (1 << i)));
  return doors[roll(g, doors.length)] ?? -1;
}
function startTrip(g: Game, job: string) {
  mode(g, "play");
  g.x = 4;
  g.row = 1;
  g.maxRow = 1;
  g.seen = g.alarm = g.squash = g.bounce = g.grace = g.clock = g.cheer = 0;
  g.passenger = job === "transfer" ? { x: 4, row: 1 } : null;
  g.forms = job === "paper";
  g.papers = [];
  g.dropped = 0;
  g.shouted = false;
  if (job === "quiet") g.quiet = 300;
  g.sandwich = g.level >= 3 && roll(g, 3) === 0 ? freeDoor(g) : -1;
}
function draw(g: Game) {
  const d = g.deck;
  if (d.intro < 5) return d.intro++;
  if (!d.bag.length) {
    const start = d.last < 0 ? 5 : 0;
    d.bag = Array.from({ length: jokes.length - start }, (_, i) => i + start);
    for (let i = d.bag.length - 1; i > 0; i--) {
      const n = roll(g, i + 1);
      [d.bag[i], d.bag[n]] = [d.bag[n], d.bag[i]];
    }
    if (d.bag[0] === d.last) d.bag.push(d.bag.shift()!);
  }
  return (d.last = d.bag.shift()!);
}
function caught(g: Game, cause: Cause, nurse = 2) {
  if (g.grace) return;
  mode(g, "catch");
  g.cause = cause;
  g.nurse = nurse;
  g.joke = draw(g);
  g.seen = 0;
  g.cues.push(cause === "cart" ? "squeak" : "hm");
}
function penalty(g: Game) {
  g.uniform++;
  g.caught++;
  g.cues.push("sad");
  if (effect(g.joke) === "escort") {
    mode(g, "escort");
    return;
  }
  if (g.uniform >= 3) {
    const job = effect(g.joke);
    if (job === "paper" || job === "transfer" || job === "quiet") g.deck.pending = job;
    mode(g, "end");
    return;
  }
  startTrip(g, effect(g.joke));
}
function award(g: Game, n: number) {
  g.score += n;
  if (!g.hr && g.score >= 10000 && g.uniform > 0) {
    g.hr = true;
    g.uniform--;
    g.notice = 130;
    g.cues.push("hr");
  }
}
export function press(g: Game, d: Direction | "skip") {
  switch (g.mode) {
    case "handoff":
      mode(g, "play");
      return;
    case "trip":
      if (g.trips < 5) startTrip(g, "");
      else if (g.level === 8) mode(g, "ending");
      else {
        g.level++;
        setup(g);
      }
      return;
    case "ending":
      g.level++;
      setup(g);
      return;
    case "catch":
      if (effect(g.joke) === "iv") {
        mode(g, "iv");
        g.target = 0.38 + roll(g, 25) / 100;
      } else penalty(g);
      return;
    case "iv":
      if (Math.abs(buttonTime(g) - g.target) <= 0.105) {
        mode(g, "play");
        g.grace = 65;
        g.alarm = 0;
        g.cues.push("hit");
      } else mode(g, "miss");
      return;
    case "miss":
      penalty(g);
      return;
    case "escort":
      if (g.uniform === 3) mode(g, "end");
      else startTrip(g, "");
      return;
    case "end":
      return;
  }
  if (d === "skip") return;
  if (g.hop) {
    g.queue ??= d;
    return;
  }
  const x = g.x + (d === "right" ? 1 : d === "left" ? -1 : 0),
    row = g.row + (d === "up" ? 1 : d === "down" ? -1 : 0);
  if (x < -0.5 || x > 8.5 || row < 1) return;
  if (g.row === 7 && g.charge === "up" && !g.grace) {
    caught(g, "charge", 7);
    return;
  }
  g.hop = { x, row, elapsed: 0, direction: d };
  g.cues.push("hop");
}
export function sight(g: Game, m: Mover) {
  const direction = (m.v > 0 ? 1 : -1) * (m.back ? -1 : 1);
  return { direction, front: m.x + (direction * m.len) / 2, reach: light(g) };
}
function watch(g: Game) {
  let seen = false;
  for (const m of g.movers) {
    if (m.row >= 7) continue;
    for (const p of [g, g.passenger]) {
      if (!p || m.row !== p.row) continue;
      if (Math.abs(p.x - m.x) < m.len / 2 + 0.3) {
        caught(g, "nurse", m.row);
        return;
      }
      const { direction, front, reach } = sight(g, m),
        dist = (p.x - front) * direction;
      if (dist >= 0 && dist <= reach + 0.15) {
        seen = true;
        g.nurse = m.row;
      }
    }
  }
  if (!seen) g.seen = 0;
  else {
    if (!g.seen) g.cues.push("hm");
    if (++g.seen >= 20) caught(g, "light", g.nurse);
  }
}
function traffic(g: Game) {
  if (g.level >= 2) {
    const down = Math.round(144 / Math.sqrt(speed(g.level)));
    g.phase = (g.phase + 1) % (down + 108);
    if (g.phase === down) g.cues.push("sigh");
    if (g.phase === down + 20) g.cues.push("cap");
    g.charge = g.phase < down ? "down" : g.phase < down + 36 ? "warn" : "up";
  }
  if (g.level >= 5) {
    g.breakIn--;
    if (g.breakIn === 0) {
      g.block = freeDoor(g);
      g.breakIn = -1;
    }
    if (g.breakIn <= -181) {
      g.block = -1;
      g.breakIn = 180 + roll(g, 180);
    }
  }
  for (const m of g.movers) {
    if (m.back) m.back--;
    if (m.stop) {
      m.stop--;
      continue;
    }
    const dx = (m.v / 60) * (m.row < 7 && g.quiet ? 1.35 : 1);
    m.x += dx;
    if (m.x < -0.5 - m.len / 2) m.x += m.cycle;
    else if (m.x >= m.cycle - 0.5 - m.len / 2) m.x -= m.cycle;
    const i = g.papers.findIndex((p) => p.row === m.row && Math.abs(p.x - m.x) <= m.len / 2);
    if (i >= 0) {
      g.papers.splice(i, 1);
      m.stop = 60;
    }
  }
}
// A blue pad starts watching the lane when you pass close to it.
// Leaving the lane resets its countdown, even if you immediately come back.
function nearPad(g: Game, m: Mover) {
  return m.pad && m.row === g.row && Math.abs(m.x - g.x) <= m.len / 2 + 1.25;
}
function checkTraffic(g: Game) {
  let near = false;
  for (const m of g.movers) {
    if (m.row < 8) continue;
    for (const p of [g, g.passenger]) {
      if (p?.row === m.row && Math.abs(m.x - p.x) < m.len / 2 + 0.19) {
        caught(g, "cart", m.row - 6);
        return;
      }
    }
    if (nearPad(g, m)) near = true;
  }
  if (g.row !== 9) g.alarm = 0;
  else if (near || g.alarm) {
    if (++g.alarm >= 150) caught(g, "pad", 3);
  }
}
export function blocked(g: Game, i: number) {
  return g.block === i && g.breakIn <= -61;
}
function land(g: Game, h: Hop) {
  g.hop = null;
  g.squash = 6;
  if (h.row === 13) {
    const door = Math.round(h.x / 2);
    if (Math.abs(h.x - 2 * door) > 0.7 + 1e-9 || g.doors & (1 << door) || blocked(g, door)) {
      // A blocked exit returns you to the same floor tile unharmed.
      g.bounce = 10;
      return;
    }
    g.tripDoor = door;
    g.doors |= 1 << door;
    g.trips++;
    g.bonus = 100 + 10 * seconds(g) + (g.passenger ? 500 : 0) + (door === g.sandwich ? 200 : 0);
    if (g.trips === 5) g.bonus += 1000 + (!g.caught ? 500 : 0);
    award(g, 10 + g.bonus);
    mode(g, "trip");
    g.cues.push(g.trips === 5 ? "victory" : "door");
    return;
  }
  if (g.passenger) g.passenger = { x: g.x, row: g.row };
  g.row = h.row;
  g.x = h.x;
  if (g.row > g.maxRow) {
    g.maxRow = g.row;
    award(g, 10);
  }
  if (g.row === 7) {
    g.pose = (g.pose + 1) % 3;
    if (g.charge === "up") caught(g, "charge", 7);
  }
  if (g.forms && g.row >= 2 && g.row <= 6 && !(g.dropped & (1 << g.row))) {
    g.dropped |= 1 << g.row;
    g.papers.push({ x: g.x, row: g.row });
  }
  if (g.level >= 6 && g.row === 4 && !g.shouted) {
    g.shouted = true;
    g.cheer = 65;
    let best = 100,
      nearest: Mover | undefined;
    for (const m of g.movers)
      if (m.row < 7) {
        const dist = Math.abs(m.row - 4) + Math.abs(m.x - g.x);
        if (dist < best) {
          best = dist;
          nearest = m;
        }
      }
    if (nearest) {
      nearest.back = 60;
      g.cues.push("turn");
    }
  }
}
// Fifths of a tick preserve a 120 ms hop without rounding every buffered press up.
export function step(g: Game) {
  if (g.mode === "end") return;
  g.tick++;
  g.age++;
  if (g.mode !== "play") {
    if (g.mode === "handoff" && g.age === 36) g.cues.push("stamp");
    if (g.mode === "ending" && g.age === 106) g.cues.push("knock");
    if (g.mode === "iv") {
      if (g.age >= 108) mode(g, "miss");
      return;
    }
    const duration = {
      handoff: 96,
      catch: 120,
      miss: 60,
      escort: 94,
      trip: g.trips === 5 ? 150 : 84,
      ending: 300,
    };
    if (g.age >= duration[g.mode]) press(g, "skip");
    return;
  }
  g.clock++;
  if (g.squash) g.squash--;
  if (g.bounce) g.bounce--;
  if (g.grace) g.grace--;
  if (g.notice) g.notice--;
  if (g.cheer) g.cheer--;
  if (g.quiet) g.quiet--;
  traffic(g);
  const h = g.hop;
  if (h) {
    h.elapsed += 5;
    if (h.elapsed < 36) return;
    land(g, h);
    if (g.mode !== "play") return;
  }
  if (h?.row !== 13 && (g.row >= 8 || g.alarm || (g.passenger?.row ?? 0) >= 8)) checkTraffic(g);
  if (g.mode !== "play") return;
  watch(g);
  if (g.queue && g.mode === "play") {
    const next = g.queue;
    g.queue = null;
    press(g, next);
    if (h && g.hop) g.hop.elapsed = h.elapsed - 36;
  }
}

// Both phases of a gesture are replayable. A late swipe cannot cause a second hop.
export function touch(g: Game) {
  const previous = g.hop;
  if (previous && g.queue) return;
  press(g, "up");
  const hop = g.hop;
  if (!hop) return;
  return (d: Direction) => {
    if (g.mode !== "play" || d === "up") return;
    if (previous && g.hop === previous) {
      g.queue = d;
      return;
    }
    const active = g.hop;
    if (!active || (!previous && active !== hop) || active.direction !== "up") return;
    g.hop = null;
    press(g, d);
    const replacement = g.hop as Hop | null;
    if (replacement) {
      replacement.elapsed = active.elapsed;
      g.cues.pop();
    }
  };
}
