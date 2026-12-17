import { createDecipheriv, scrypt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NextRequest } from "next/server";
import { isSameOriginRequest, readBoundedJson } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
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

export function GET() {
  return new Response(flightGate, {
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
    const packet = await readFile(join(process.cwd(), "app/dev/district.bin"));
    const decipher = createDecipheriv("aes-256-gcm", key, packet.subarray(0, 12));
    key.fill(0);
    decipher.setAAD(Buffer.from("Street Shift /dev v1"));
    decipher.setAuthTag(packet.subarray(12, 28));
    // Never release provisional plaintext until GCM has verified the tag.
    const packed = decipher.update(packet.subarray(28));
    try {
      decipher.final();
    } catch {
      packed.fill(0);
      return reject(401);
    }
    return new Response(new Uint8Array(packed), {
      headers: { ...headers, "Content-Type": "application/gzip" },
    });
  } catch {
    return reject(503);
  }
}
