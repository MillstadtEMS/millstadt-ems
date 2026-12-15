import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { hasContentType, isSameOriginRequest, noStoreJson, readBoundedJson, requestIp } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { BoardError } from "./board-service";
import { boardsAvailable, onProduction } from "./board-store";
import { boardCopy as copy } from "./board-copy";

export function reply(body: unknown, status = 200, retry?: number) {
  const response = noStoreJson(body, { status });
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  if (retry) response.headers.set("Retry-After", String(retry));
  return response;
}

export function failure(error: unknown) {
  if (error instanceof BoardError) return reply({ error: error.message }, error.status);
  // Never echo or log a proposed name, a thrown database message, or a request.
  return reply({ error: copy.unavailable }, 503);
}

export function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function body(req: NextRequest, limit: number) {
  if (!isSameOriginRequest(req)) throw new BoardError(403, copy.badRequest);
  if (!hasContentType(req, "application/json") ||
      req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new BoardError(415, copy.badRequest);
  }
  const result = await readBoundedJson(req, limit);
  if (!result.ok) throw new BoardError(result.reason === "too_large" ? 413 : 400, copy.badRequest);
  if (!record(result.value)) throw new BoardError(400, copy.badRequest);
  return result.value;
}

// The site's limiter picks Neon whenever DATABASE_URL is present. Local
// production builds and credentialed dev shells must stay in memory instead.
const local = new Map<string, { until: number; count: number }>();
export async function throttle(req: NextRequest, actor?: string) {
  if (!boardsAvailable()) throw new BoardError(503, copy.unavailable);
  const bucket = actor ? "admin-game-moderation" : "public-game-scores";
  const limit = actor ? 60 : 40;
  const windowMs = actor ? 60_000 : 300_000;
  let retry = 0;
  if (onProduction() || (!process.env.DATABASE_URL && process.env.NODE_ENV !== "production")) {
    const check = await checkRateLimit(req, bucket, { limit, windowMs, discriminator: actor });
    if (!check.allowed) retry = check.retryAfterSeconds;
  } else {
    const now = Date.now();
    for (const [id, entry] of local) if (entry.until <= now) local.delete(id);
    const key = createHash("sha256").update(JSON.stringify([bucket, actor, requestIp(req)])).digest("hex");
    const entry = local.get(key) ?? { count: 0, until: now + windowMs };
    entry.count++;
    local.set(key, entry);
    if (entry.count > limit) retry = Math.ceil((entry.until - now) / 1000);
  }
  if (retry) return reply({ error: copy.limit }, 429, retry);
}
