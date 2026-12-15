import type { NextRequest } from "next/server";
import { currentAdmin } from "@/lib/admin/auth";
import { boardCopy as copy } from "@/lib/ems-arcade/board-copy";
import { body, failure, reply, throttle } from "@/lib/ems-arcade/board-http";
import { moderate, readQueue, validAction } from "@/lib/ems-arcade/board-service";
import { boardsAvailable } from "@/lib/ems-arcade/board-store";

export const runtime = "nodejs";

export async function GET(req?: NextRequest) {
  try {
    if (!await currentAdmin()) return reply({ error: copy.unauthorized }, 401);
    if (req?.nextUrl.searchParams.get("count") === "1") {
      return reply({ waiting: boardsAvailable() ? (await readQueue()).queue.length : null });
    }
    return reply(await readQueue());
  } catch (error) {
    return failure(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await currentAdmin();
    if (!admin) return reply({ error: copy.unauthorized }, 401);
    const input = await body(req, 2048);
    if (!validAction(input)) return reply({ error: copy.invalid }, 400);
    const limited = await throttle(req, admin.id);
    if (limited) return limited;
    return reply(await moderate(admin.id, input));
  } catch (error) {
    return failure(error);
  }
}
