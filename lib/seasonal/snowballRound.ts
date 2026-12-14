// A single game clock drives the lanes and the score. Pausing stops the clock, including
// snowballs already on their way. A throw counts at release, so a last-second hit is fair.
export const ROUND_MS = 30_000;
export const PRACTICE_HITS = 10;
export const FLIGHT_MS = 250;
const HIT_MS = FLIGHT_MS + 550;
const RETURN_MS = 600;
export const CREW = ["kalista", "dylan", "braeden", "medical-director"] as const;
export type Player = typeof CREW[number];
export type Lane = {
  person: Player;
  windupAt: number;
  throwAt: number;
  hit?: { at: number; points: number };
};
type Mode = "round" | "practice";
type Round = {
  mode: Mode;
  phase: "ready" | "playing" | "paused" | "finished";
  elapsed: number;
  lastTick: number;
  spawnAt: number;
  previousLane: number;
  lanes: (Lane | null)[];
  streak: number;
  longest: number;
  hits: number;
  score: number;
  notice: string;
};
type Action =
  | { type: "start"; mode: Mode; now: number; roll: number }
  | { type: "tick"; now: number; roll: number }
  | { type: "throw"; now: number; index: number }
  | { type: "pause" | "resume"; now: number };

export const initialRound: Round = {
  mode: "round", phase: "ready", elapsed: 0, lastTick: 0, spawnAt: 0, previousLane: -1,
  lanes: [null, null, null], streak: 0, longest: 0, hits: 0, score: 0, notice: "",
};

export function wave(elapsed: number) {
  return Math.min(3, 1 + Math.floor(elapsed / (ROUND_MS / 3)));
}

function arrive(game: Round, roll: number): Round {
  if (game.elapsed < game.spawnAt) return game;
  const free = game.lanes.flatMap((lane, index) => lane ? [] : [index]);
  if (!free.length) return game;
  const choices = free.length === 1 ? free : free.filter(index => index !== game.previousLane);
  const available = CREW.filter(person => !game.lanes.some(lane => lane?.person === person));
  const choice = Math.floor(roll * choices.length * available.length);
  const index = choices[choice % choices.length];
  const person = available[Math.floor(choice / choices.length)];
  const level = wave(game.elapsed);
  const practice = game.mode === "practice";
  const windupAt = practice ? Infinity : game.elapsed + [1500, 1050, 700][level - 1];
  const throwAt = windupAt + [900, 800, 700][level - 1];
  const lanes = game.lanes.slice();
  lanes[index] = { person, windupAt, throwAt };
  return {
    ...game, lanes, previousLane: index,
    spawnAt: practice ? Infinity : game.elapsed + [1280, 940, 680][level - 1],
    notice: `Throw at lane ${index + 1}.`,
  };
}

// CSS owns motion between events. No polling while a practice player is thinking.
export function nextRoundDelay(game: Round) {
  if (game.phase !== "playing") return Infinity;
  const { elapsed } = game;
  const deadlines = game.lanes.flatMap(lane => {
    if (!lane) return [];
    if (lane.hit) return [lane.hit.at + FLIGHT_MS, lane.hit.at + HIT_MS];
    return [lane.windupAt, lane.throwAt, lane.throwAt + RETURN_MS];
  });
  const change = Math.min(...deadlines.filter(deadline => deadline > elapsed)) - elapsed;
  const spawn = game.lanes.includes(null) ? Math.max(0, game.spawnAt - elapsed) : Infinity;
  const clock = game.mode === "round" ? 1000 - elapsed % 1000 : Infinity;
  return Math.min(change, spawn, clock);
}

function advance(game: Round, now: number): Round {
  // Input events queued before a clock tick can arrive after it. Never run time backwards.
  const lastTick = Math.max(game.lastTick, now);
  const elapsed = game.elapsed + lastTick - game.lastTick;
  let { streak, notice } = game;
  const lanes = game.lanes.map(lane => {
    if (!lane) return null;
    if (lane.hit) return elapsed >= lane.hit.at + HIT_MS ? null : lane;
    if (game.elapsed < lane.throwAt && elapsed >= lane.throwAt) {
      streak = 0;
      notice = "Snowball incoming! Streak reset.";
    }
    return elapsed >= lane.throwAt + RETURN_MS ? null : lane;
  });
  const over = game.mode === "round" ? elapsed >= ROUND_MS : game.hits >= PRACTICE_HITS && lanes.every(l => !l);
  return { ...game, lanes, streak, notice, lastTick, elapsed, phase: over ? "finished" : "playing" };
}

export function roundReducer(game: Round, action: Action): Round {
  if (action.type === "start") {
    return arrive({ ...initialRound, mode: action.mode, phase: "playing", lastTick: action.now }, action.roll);
  }
  if (action.type === "resume") return game.phase === "paused" ? { ...game, phase: "playing", lastTick: action.now } : game;
  if (game.phase !== "playing") return game;
  const next = advance(game, action.now);
  if (next.phase === "finished") return next;
  if (action.type === "pause") return { ...next, phase: "paused" };
  if (action.type === "tick") return arrive(next, action.roll);
  if (action.type !== "throw") return next;
  const lane = next.lanes[action.index];
  if (!lane || lane.hit || next.elapsed >= lane.throwAt) return next;
  const streak = next.streak + 1;
  const bonus = next.elapsed >= lane.windupAt ? 10 : 0;
  const points = 10 * Math.min(streak, 3) + bonus;
  const lanes = next.lanes.slice();
  lanes[action.index] = { ...lane, hit: { at: next.elapsed, points } };
  return {
    ...next, lanes, streak, longest: Math.max(next.longest, streak), score: next.score + points,
    hits: next.hits + 1, spawnAt: next.mode === "practice" ? next.elapsed + HIT_MS : next.spawnAt,
    notice: `Hit! ${points} points. ${next.hits + 1} hits.`,
  };
}
