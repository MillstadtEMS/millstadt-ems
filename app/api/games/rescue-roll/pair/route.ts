import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { localPair, pair, request } from "@/lib/games/rescue-roll/rooms";
import { isSameOriginRequest, noStoreJson, readBoundedJson, requestIp } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

const local = new Map<string, { until: number; count: number }>();
function localLimit(req: NextRequest, bucket: string, limit: number) {
  const now = Date.now();
  for (const [key, value] of local) if (now >= value.until) local.delete(key);
  const key = createHash("sha256").update(bucket + "/" + requestIp(req)).digest("hex");
  const entry = local.get(key) ?? { until: now + 60000, count: 0 };
  local.set(key, entry);
  return ++entry.count <= limit;
}

export async function POST(req: NextRequest) {
  const error = (status: number) => noStoreJson({ error: "Pairing unavailable" }, { status });
  if (!isSameOriginRequest(req)) return error(403);
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return error(415);
  const data = await readBoundedJson(req, 13 * 1024);
  if (!data.ok) return error(data.reason === "too_large" ? 413 : 400);
  const parsed = request.safeParse(data.value);
  if (!parsed.success) return error(400);
  const message = parsed.data;
  const bucket = "rescue-roll-" + message.action;
  const limit = message.action === "poll" ? 240 : 20;
  try {
    if (process.env.NODE_TEST_CONTEXT || process.env.VERCEL !== "1") {
      if (!localLimit(req, bucket, limit)) return error(429);
      const reply = localPair(message);
      return reply ? noStoreJson(reply) : error(410);
    }
    const key = process.env.SECURITY_RATE_LIMIT_KEY || process.env.ANALYTICS_HASH_KEY || process.env.LOUNGE_ENCRYPTION_KEY;
    if (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV !== "production" ||
        !key || !process.env.DATABASE_URL) return error(503);
    if (!(await checkRateLimit(req, bucket, { limit, windowMs: 60000 })).allowed) return error(429);
    const reply = await pair(message, key);
    return reply ? noStoreJson(reply) : error(410);
  } catch {
    // Do not log requests, room numbers, pairing packets or DB exceptions.
    return error(503);
  }
}
