/**
 * GET /api/cad/latest
 * Returns the 10 most recent calls for the public ticker.
 *
 * Public boundary: time and chief complaint only. Call notes, internal ids
 * and details hidden in the hover box are removed by toPublicCall().
 */

import { NextResponse } from "next/server";
import { getLatestCalls } from "@/lib/cad/db";
import { toPublicCall } from "@/lib/cad/public-feed";
import { getPublicFeedSettings } from "@/lib/cad/public-feed-settings";

export const runtime = "nodejs";
export const revalidate = 0; // always fresh

export async function GET() {
  const [calls, settings] = await Promise.all([getLatestCalls(10), getPublicFeedSettings()]);
  return NextResponse.json(calls.map((call) => toPublicCall(call, settings)));
}
