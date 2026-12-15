import type { NextRequest } from "next/server";
import { write } from "@/lib/lounge/games/medic-munch/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function POST(req: NextRequest) {
  return write(req, "score");
}
