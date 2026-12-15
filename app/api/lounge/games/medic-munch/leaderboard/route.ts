import type { NextRequest } from "next/server";
import { board } from "@/lib/lounge/games/medic-munch/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(req: NextRequest) {
  return board(req);
}
