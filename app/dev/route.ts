import { createDecipheriv, hkdfSync, scrypt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NextRequest } from "next/server";
import { isSameOriginRequest, readBoundedJson } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { currentBuild } from "./channel";
import { flightGate } from "./gate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
};

export async function GET(req: NextRequest) {
  const { release, backup } = await currentBuild();
  const { id, created, webHash, flight, game } = release;
  if (req.nextUrl.searchParams.get("build") === "1") {
    return Response.json({ id, created, webHash, flight, game, exercises: release.exercises, backup }, { headers });
  }
  return new Response(flightGate.replace("__BUILD__", id + (backup ? " · Backup" : "")), {
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}

function reject(status: number, retry?: number) {
  return new Response(null, { status, headers: { ...headers, ...(retry ? { "Retry-After": String(retry) } : {}) } });
}

function flightKey(code: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, rejectKey) => {
    scrypt(code, salt, 32, { N: 32768, r: 8, p: 2, maxmem: 67108864 }, (error, key) => {
      if (error) rejectKey(error);
      else resolve(key);
    });
  });
}

// Only a successful POST receives the viewer. The public source tree carries
// an authenticated ciphertext, never a password, verification hash or key.
// This grant lives in one document and confers no other website privileges.
export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) return reject(403);
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return reject(415);
  const parsed = await readBoundedJson(req, 96);
  if (!parsed.ok) return reject(parsed.reason === "too_large" ? 413 : 400);
  const code = (parsed.value as { code?: unknown } | null)?.code;
  if (typeof code !== "string" || !/^[0-9]{6}$/.test(code)) return reject(400);

  const salt = process.env.STREET_SHIFT_FLIGHT_SALT?.trim();
  if (!salt || !/^[a-f0-9]{64}$/i.test(salt)) return reject(503);
  try {
    const limit = await checkRateLimit(req, "street-shift-flight-v1", {
      limit: 10, windowMs: 300_000, blockMs: 300_000,
    });
    if (!limit.allowed) return reject(429, limit.retryAfterSeconds);
    const key = await flightKey(code, Buffer.from(salt, "hex"));
    const packet = await readFile(join(process.cwd(), "app/dev/publisher.bin"));
    const decipher = createDecipheriv("aes-256-gcm", key, packet.subarray(0, 12));
    key.fill(0);
    decipher.setAAD(Buffer.from("Street Shift /dev publisher v2"));
    decipher.setAuthTag(packet.subarray(12, 28));
    // Never release provisional plaintext until GCM has verified the tag.
    const packed = decipher.update(packet.subarray(28));
    try {
      decipher.final();
    } catch {
      packed.fill(0);
      return reject(401);
    }
    // Release only a build-specific key. The publisher key and the scrypt
    // inputs are never sent to the client and never stored in a session.
    try {
      if (packed.length !== 32) return reject(503);
      const { release, base: source, backup } = await currentBuild();
      const base = source === "/street-shift-dev" ? source : "/dev/data";
      const { id, seed, flight, game } = release;
      const derived = hkdfSync("sha256", packed, Buffer.from(seed, "hex"), "Street Shift /dev release v2", 32);
      const keyBytes = Buffer.from(derived);
      const result = Response.json({ id, base, backup, flight, game, exercises: release.exercises, material: keyBytes.toString("base64") }, { headers });
      keyBytes.fill(0);
      return result;
    } finally {
      packed.fill(0);
    }
  } catch {
    return reject(503);
  }
}
