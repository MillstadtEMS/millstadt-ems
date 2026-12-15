import { cast, FLOOR_POINTS, GULPS, LAST_LEVEL, maxScore, type Person } from "./rules";

// Use the offset on Monday, not today's. The two differ on DST weekends.
const central = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", year: "numeric", month: "numeric", day: "numeric",
  hour: "numeric", hourCycle: "h23",
});
function fields(date: Date) {
  return Object.fromEntries(central.formatToParts(date).map(part => [part.type, Number(part.value)]));
}
export function mondayCentral(now = new Date()): Date {
  const { year, month, day } = fields(now);
  const local = new Date(Date.UTC(year, month - 1, day));
  local.setUTCDate(local.getUTCDate() - (local.getUTCDay() + 6) % 7);
  local.setUTCHours(12);
  local.setUTCHours(12 - fields(local).hour);
  return local;
}

type Summary = {
  runId: string;
  score: number;
  level: number;
  heldBy: Person;
  eaten: number;
  durationMs: number;
};

const whole = (n: unknown): n is number => Number.isSafeInteger(n);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function validHolder(person: unknown, level: number): person is Person {
  return level >= 1 && level <= LAST_LEVEL && whole(level)
    && [...cast(level), ...cast(level, true)].some(p => p === person);
}

// The client sends a summary, never an input recording. These are bounds,
// not proof of play. Discard user-supplied details, names and timestamps.
export function summary(body: Record<string, unknown>): Summary | null {
  const { runId, score, level, heldBy, eaten, durationMs } = body;
  if (typeof runId !== "string" || !uuid.test(runId)
    || !whole(level) || !validHolder(heldBy, level)
    || !whole(eaten) || eaten < 0 || eaten > (level * 4 - (level === LAST_LEVEL ? 2 : 0)) * GULPS.length
    || !whole(durationMs) || durationMs < 1
    || !whole(score) || score % 10 !== 0) return null;

  // Each cup pays an increasing sequence. Fill the longest chains first to
  // bound a run with a known number of gulps. Each finished floor paid all food.
  const chain = GULPS.reduce((sum, n) => sum + n, 0);
  const maxGulps = Math.floor(eaten / GULPS.length) * chain
    + GULPS.slice(0, eaten % GULPS.length).reduce((sum, n) => sum + n, 0);
  const ceiling = maxScore(level) - (level * 4 - (level === LAST_LEVEL ? 2 : 0)) * chain + maxGulps;
  const floor = (level - 1) * FLOOR_POINTS + eaten * GULPS[0];
  if (score < floor || score > ceiling) return null;
  return { runId: runId.toLowerCase(), score, level, heldBy, eaten, durationMs };
}
