import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";
import { NextRequest, NextResponse } from "next/server";
import { currentEmployee } from "@/lib/lounge/auth";
import { myBestScore, topScores } from "@/lib/lounge/games/scores";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const me = await currentEmployee();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const level = req.nextUrl.searchParams.get("level");
  if (!isScoreLevel(level)) return NextResponse.json({ error: "Unknown leaderboard" }, { status: 400 });
  if (process.env.VERCEL_ENV === "preview") {
    return NextResponse.json({ scores: [], myBest: 0, preview: true });
  }
  const [scores, myBest] = await Promise.all([
    topScores("lead-ii", level, 25),
    myBestScore(me.id, "lead-ii", level),
  ]);
  return NextResponse.json({ scores, myBest });
}
