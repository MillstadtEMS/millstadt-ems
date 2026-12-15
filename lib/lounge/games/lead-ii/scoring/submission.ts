import { z } from "zod";
import { maxPickScore, MAX_WRONGS_PER_QUESTION } from "./scoringRules";

export const scoreLevels = ["beginner", "intermediate", "expert", "call", "shift"] as const;
export type ScoreLevel = typeof scoreLevels[number];

export function isScoreLevel(input: unknown): input is ScoreLevel {
  return scoreLevels.some(level => level === input);
}

const count = z.number().int().min(0).max(20_000);
const quiz = z.strictObject({
  level: z.enum(["beginner", "intermediate", "expert"]),
  score: count,
  questionsAnswered: count,
  correct: count,
  wrong: count,
  durationMs: z.number().int(),
}).refine(v => v.questionsAnswered > 0 && v.questionsAnswered === v.correct + v.wrong &&
  v.score <= v.correct * maxPickScore(v.level) &&
  v.questionsAnswered <= Math.ceil(v.durationMs / 800) * MAX_WRONGS_PER_QUESTION &&
  v.durationMs === (v.level === "beginner" ? 120000 : 90000));

// No free text, rhythm labels, waveforms, events or player IDs in a submission.
const summary = z.strictObject({
  level: z.enum(["call", "shift"]),
  score: z.number().int().min(0).max(2_000_000),
  calls: count,
  won: z.boolean(),
  durationMs: z.number().int().min(0).max(2_147_483_647),
  difficulty: z.number().int().min(1).max(3),
}).refine(v => v.level === "call"
  ? v.calls === 1 && v.score <= 100
  : !v.won && v.score <= v.calls * 100);

export function parseScore(input: unknown) {
  const result = z.union([quiz, summary]).safeParse(input);
  if (!result.success) return null;
  const { level, score, ...details } = result.data;
  return { level, score, details };
}
