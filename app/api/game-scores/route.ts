import type { NextRequest } from "next/server";
import { boardCopy as copy } from "@/lib/ems-arcade/board-copy";
import { body, failure, record, reply, throttle } from "@/lib/ems-arcade/board-http";
import { readBoard, saveVerified } from "@/lib/ems-arcade/board-service";
import { boardsAvailable } from "@/lib/ems-arcade/board-store";
import { validShape } from "@/lib/ems-arcade/names";
import { replay } from "@/lib/ems-arcade/replay";
import { isBoardGame, rulesFor, weekKey, type BoardRun } from "@/lib/ems-arcade/rules";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (!boardsAvailable()) return reply({ error: copy.unavailable }, 503);
  const game = req.nextUrl.searchParams.get("game");
  if (!isBoardGame(game)) return reply({ error: copy.badRequest }, 400);
  try {
    return reply(await readBoard(game));
  } catch (error) {
    return failure(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!boardsAvailable()) return reply({ error: copy.unavailable }, 503);
    const data = await body(req, 96 * 1024);
    const { run, name } = data;
    if (Object.keys(data).length !== 2 || !record(run) || !isBoardGame(run.game) || typeof name !== "string") {
      return reply({ error: copy.badRequest }, 400);
    }
    if (!validShape(name, run.game)) return reply({ error: copy.badName }, 400);
    if (run.rules !== rulesFor(run.game)) return reply({ error: copy.update }, 409);
    if (run.week !== weekKey()) return reply({ error: copy.week }, 409);
    // Strict replay validates the entire trace, including all keys, before
    // either the durable limiter or the leaderboard can touch a database.
    const score = replay(run as BoardRun);
    if (score === null) return reply({ error: copy.badRequest }, 400);
    const limited = await throttle(req);
    if (limited) return limited;
    return reply(await saveVerified(run as BoardRun, name, score));
  } catch (error) {
    return failure(error);
  }
}
