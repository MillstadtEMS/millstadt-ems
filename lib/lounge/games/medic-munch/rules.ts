import { TOTAL } from "./maze";

export type Person = "nurse" | "police" | "fire" | "regular" | "doctor" |
  "supervisor" | "student" | "dog" | "billing" | "bystander" | "flight";
const first: Person[] = ["nurse", "police", "fire", "regular"];
const teams: Person[][] = [
  first,
  ["nurse", "doctor", "fire", "regular"],
  ["supervisor", "police", "student", "dog"],
  ["billing", "doctor", "fire", "regular"],
  ["supervisor", "bystander", "student", "dog"],
  ["billing", "doctor", "flight", "regular"],
  ["nurse", "bystander", "flight", "dog"],
  first,
];
export function bonusIndex(level: number): number {
  return level === 1 ? 0 : Math.min(7, Math.floor((level + 1) / 2));
}
export function cast(level: number, classic = false): Person[] {
  return (classic ? first : teams[bonusIndex(level)]).slice();
}

export const BEAN = 10;
export const CUP = 60;
export const EXTRA = 12000;
export const GULPS = [150, 300, 450, 600];
export const BONUS_POINTS = [200, 350, 500, 650, 800, 950, 1100, 1250];
export const INTERVAL = TOTAL / 6;
export const SCENES = [2, 5, 9, 13, 17];
export const SCENE_FRAMES = 480;
export const LAST_LEVEL = 256;

// Speeds are 1/256 tile per tick. Difficulty rises in small steps before
// leveling off. Coffee remains useful on late shifts.
export function rules(level: number) {
  const n = Math.min(level - 1, 18);
  const medic = 34 + Math.floor(n / 3);
  const crew = 27 + Math.floor(n * 5 / 6);
  return {
    medic, crew,
    charged: medic + 5,
    gown: 20 + Math.floor(n / 3),
    coffee: 450 - 18 * n,
    handoff: 180 - 4 * n,
    releases: [0, Math.max(3, 12 - n), Math.max(8, 29 - n * 2), Math.max(15, 54 - n * 3)],
    // The call queue keeps moving even if the player stops picking up beans.
    deadlines: [0, 180 - 6 * n, 360 - 12 * n, 600 - 20 * n],
    bonus: BONUS_POINTS[bonusIndex(level)],
  };
}

export const FLOOR_POINTS = (TOTAL - 4) * BEAN + 4 * CUP;
const MAX_GULPS = 4 * GULPS.reduce((sum, n) => sum + n, 0);

// A person can only be gulped once per cup, even after getting dressed.
export function maxScore(level: number): number {
  if (!Number.isInteger(level) || level < 1 || level > LAST_LEVEL) return 0;
  let score = 0;
  for (let i = 1; i <= level; i++) {
    const possible = FLOOR_POINTS + MAX_GULPS + 2 * BONUS_POINTS[bonusIndex(i)];
    // The charting outage prevents collection in the east at level 256.
    score += i === LAST_LEVEL ? possible / 2 : possible;
  }
  return score;
}
