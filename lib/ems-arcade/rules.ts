import type { Tap } from "./sim/core";

export type { Tap };
export const RULES = 3;
export const titles = { "scene-safe": "Scene Safe", "stand-clear": "Stand Clear" };
export type Game = keyof typeof titles;
export type Run = { game: Game; rules: number; week: string; runId: string; aim: number; taps: Tap[] };

export function isGameStage(path: string) {
  return path === "/games/scene-safe" || path === "/games/stand-clear";
}

// Work in calendar days after resolving the Chicago date. UTC day arithmetic
// avoids a 23 or 25 hour Sunday changing which Monday owns the run.
export function weekKey(now = new Date()) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const n = (type: string) => Number(p.find((part) => part.type === type)?.value);
  const d = new Date(Date.UTC(n("year"), n("month") - 1, n("day")));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function seedFor({ game, rules, week, runId }: Omit<Run, "aim" | "taps">) {
  let hash = 2166136261;
  for (const ch of [game, rules, week, runId].join("/")) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}
