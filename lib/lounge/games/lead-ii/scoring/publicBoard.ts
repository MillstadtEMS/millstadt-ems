import { parseScore, type ScoreLevel } from "./submission";
import { maxPickScore } from "./scoringRules";
import { z } from "zod";

// The picker and the server share the complete set. No normalization or
// free-form text is accepted. Changing this list also affects stored rows.
export const publicNames = [
  "Amber Beacon", "Arctic Fox", "Blue Comet", "Blue Jay", "Cedar Ridge",
  "Copper Hawk", "Delta Echo", "Echo Lake", "Emerald Sky", "Field Mouse",
  "Firefly", "Golden Eagle", "Green Flash", "Harbor Light", "Junction",
  "Lake Runner", "Lightning", "Lunar Rover", "Maple Leaf", "Midnight Owl",
  "Night Shift", "North Star", "Orion", "Prairie Falcon", "Radio Wave",
  "Red Panda", "River Otter", "Silver Arrow", "Sky Pilot", "Solar Flare",
  "Swift Fox", "Thunderbird", "Trail Runner", "Twin Pines", "Wild Iris",
] as const;
const submission = z.strictObject({ alias: z.enum(publicNames), summary: z.unknown() });
export type PublicEntry = { name: string; score: number };
export const topCount = 25;

export function publicResult(input: unknown) {
  const envelope = submission.safeParse(input);
  if (!envelope.success) return null;
  const parsed = parseScore(envelope.data.summary);
  if (!parsed || parsed.score <= 0) return null;
  const { level, score, details } = parsed;
  if ("calls" in details) {
    if (!details.calls || !details.durationMs || (level === "call" && !details.won)) return null;
  } else if (level !== "call" && level !== "shift") {
    const maxAnswers = Math.ceil(details.durationMs / 800);
    if (details.correct > maxAnswers || score > details.correct * maxPickScore(level)) return null;
  }
  return { alias: envelope.data.alias, level, score };
}

export function decodeBoard(raw:unknown, level:ScoreLevel):PublicEntry[] {
  const cap = level === "call" ? 100 : level === "shift" ? 2_000_000 : 20_000;
  const entry = z.strictObject({
    name: z.string().refine(s => /-[0-9]{6}$/.test(s) && publicNames.some(n => n === s.slice(0,-7))),
    score: z.number().int().positive().max(cap),
  });
  const rows = z.array(entry).max(topCount).parse(raw);
  if (new Set(rows.map(r => r.name.slice(-6))).size !== rows.length) throw new Error("Duplicate board slot");
  return rows.sort((a,b) => b.score-a.score);
}

// Each browser keeps its best in each category. Equal scores retain the
// original order. No client-supplied identifier is accepted in the payload.
export function placeResult(rows:PublicEntry[], post:NonNullable<ReturnType<typeof publicResult>>, number:string) {
  if (!/^[0-9]{6}$/.test(number)) throw new Error("Invalid slot");
  const previous = rows.find(row => row.name.endsWith("-"+number));
  const improved = !previous || post.score > previous.score;
  const entry = improved ? {name:post.alias+"-"+number,score:post.score} : previous;
  const scores = improved
    ? [...rows.filter(row => row !== previous),entry].sort((a,b) => b.score-a.score).slice(0,topCount)
    : rows;
  const rank = scores.indexOf(entry)+1 || null;
  return { scores, rank, name:entry.name, best:entry.score };
}
