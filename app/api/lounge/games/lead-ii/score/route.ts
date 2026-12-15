import { parseScore } from "@/lib/lounge/games/lead-ii/scoring/submission";
import { NextRequest, NextResponse } from "next/server";
import { currentEmployee } from "@/lib/lounge/auth";
import { recordScore } from "@/lib/lounge/games/scores";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const me = await currentEmployee();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const submission = parseScore(await req.json().catch(() => null));
  if (!submission) return NextResponse.json({ error: "Invalid Lead II result" }, { status: 400 });
  if (process.env.VERCEL_ENV === "preview") {
    return NextResponse.json({ error: "Preview scores stay on the device" }, { status: 403 });
  }
  await recordScore({ playerId: me.id, game: "lead-ii", ...submission });
  return NextResponse.json({ ok: true });
}
