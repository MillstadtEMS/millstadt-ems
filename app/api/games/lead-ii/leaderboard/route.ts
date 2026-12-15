import { createHmac, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { hasContentType, isSameOriginRequest, noStoreJson, readBoundedJson } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { publicResult } from "@/lib/lounge/games/lead-ii/scoring/publicBoard";
import { postBest, publicStore } from "@/lib/lounge/games/lead-ii/scoring/publicStore";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cookie = "lead_ii_guest";
const unavailable = () => noStoreJson({error:"Board unavailable"},{status:503});

export async function GET(req:NextRequest) {
  const level = req.nextUrl.searchParams.get("level");
  if (!isScoreLevel(level)) return noStoreJson({error:"Unknown board"},{status:400});
  if (process.env.VERCEL_ENV !== "production") return noStoreJson({scores:[]});
  try {
    const {scores} = await publicStore.read(level);
    const response = noStoreJson({scores});
    response.headers.set("Cache-Control","public, max-age=0, s-maxage=10, stale-while-revalidate=20");
    return response;
  } catch { return unavailable(); }
}

export async function POST(req:NextRequest) {
  if (!isSameOriginRequest(req)) return noStoreJson({error:"Invalid origin"},{status:403});
  if (!hasContentType(req,"application/json")) return noStoreJson({error:"JSON required"},{status:415});
  const body = await readBoundedJson(req,1024);
  if (!body.ok) return noStoreJson({error:"Invalid body"},{status:body.reason === "too_large" ? 413 : 400});
  const score = publicResult(body.value);
  if (!score) return noStoreJson({error:"Choose a listed nickname and a completed result"},{status:400});
  if (process.env.VERCEL_ENV !== "production") return unavailable();
  const key = process.env.SECURITY_RATE_LIMIT_KEY || process.env.ANALYTICS_HASH_KEY || process.env.LOUNGE_ENCRYPTION_KEY;
  if (!key) return unavailable();
  try {
    const limit = await checkRateLimit(req,"public-lead-ii-score",{limit:12,windowMs:60000});
    if (!limit.allowed) return noStoreJson({error:"Try again later"},{
      status:429,headers:{"Retry-After":String(limit.retryAfterSeconds)},
    });
    const saved = req.cookies.get(cookie)?.value;
    const token = saved && /^[a-f0-9]{64}$/.test(saved) ? saved : randomBytes(32).toString("hex");
    // The nickname suffix is server-derived. The random cookie stays private.
    const hash = createHmac("sha256",key).update("lead-ii-public-v1/"+token).digest();
    const slot = String(hash.readUInt32BE(0)%1_000_000).padStart(6,"0");
    const result = await postBest(publicStore,score,slot);
    if (!result) return noStoreJson({error:"Board busy"},{status:409});
    const response = noStoreJson(result);
    response.cookies.set(cookie,token,{httpOnly:true,secure:true,sameSite:"strict",maxAge:31536000,
      path:"/api/games/lead-ii/leaderboard"});
    return response;
  } catch { return unavailable(); }
}
