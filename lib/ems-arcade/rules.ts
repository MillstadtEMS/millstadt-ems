import { ENGINE_VERSION, GAME_NAME, GAME_PATH } from "../epi-route/config";
import type { Tap } from "./sim/core";

export type { Tap };
export const RULES = 4;
export const titles = { "scene-safe": "Scene Safe", "stand-clear": "Stand Clear", "epi-route": GAME_NAME };
export type BoardGame = keyof typeof titles;
// The original arcade controller only handles the two games with aim / tap traces.
export type Game = Exclude<BoardGame, "epi-route">;
type Header = { rules: number; week: string; runId: string };
export type Run = Header & { game: Game; aim: number; taps: Tap[] };
export type EpiRun = Header & { game: "epi-route"; tape: number[] };
export type BoardRun = Run | EpiRun;

export function isBoardGame(value: unknown): value is BoardGame {
  return typeof value === "string" && Object.hasOwn(titles, value);
}

export function rulesFor(game: BoardGame) {
  return game === "epi-route" ? ENGINE_VERSION : RULES;
}

export function isGameStage(path: string) {
  return path === "/games/emergency-response-39" || path === "/games/street-shift" || path === "/games/medics-vs-nurses" || path === "/games/in-the-clear" || path === "/games/kart-rush" || path === "/games/redline" || path === "/games/escape-the-ambulance" || path === "/games/siren-run" || path === GAME_PATH || path === "/games/scene-safe" || path === "/games/stand-clear";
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

export function seedFor({ game, rules, week, runId }: Header & { game: BoardGame }) {
  let hash = 2166136261;
  for (const ch of [game, rules, week, runId].join("/")) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}
