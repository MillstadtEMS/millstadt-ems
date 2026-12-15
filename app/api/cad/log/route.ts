/**
 * GET /api/cad/log
 * Returns all calls for the current Chicago calendar year (public).
 *
 * Public boundary: time and chief complaint only. Call notes, internal ids
 * and details hidden in the hover box are removed by toPublicCall().
 */

import { NextResponse } from "next/server";
import { isPrealertNature } from "@/lib/cad/prealert";
import { getCallsForCurrentYear } from "@/lib/cad/db";
import { DEFAULT_HOVER_SETTINGS } from "@/lib/cad/hoverSettings";
import { readPublicDevelopmentFeed, shouldReadPublicDevelopmentFeed } from "@/lib/cad/public-development-feed";
import { toPublicCall, type PublicCallSource } from "@/lib/cad/public-feed";
import { getPublicFeedSettings } from "@/lib/cad/public-feed-settings";

export const runtime = "nodejs";
export const revalidate = 0;

export async function GET() {
  if (shouldReadPublicDevelopmentFeed(process.env)) {
    try {
      const calls = await readPublicDevelopmentFeed();
      const safe = calls.filter(call => !isPrealertNature(call.dispatchNature)).map((call) =>
        typeof call.dispatchNature === "string"
          ? toPublicCall(call as PublicCallSource, DEFAULT_HOVER_SETTINGS)
          : call,
      );
      return NextResponse.json(safe, { headers: { "Cache-Control": "no-store", "X-CAD-Source": "public-production-feed" } });
    } catch {
      return NextResponse.json({ error: "Live call data is temporarily unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }
  const [calls, settings] = await Promise.all([getCallsForCurrentYear(), getPublicFeedSettings()]);
  const publicCalls = calls.filter(call => !isPrealertNature(call.dispatchNature));
  return NextResponse.json(publicCalls.map((call) => toPublicCall(call, settings)), { headers: { "Cache-Control": "no-store" } });
}
