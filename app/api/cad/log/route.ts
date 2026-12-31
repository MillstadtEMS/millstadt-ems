// Internal Lounge data only. The public count comes from approved monthly releases.
import { requireTickerEditor } from "@/lib/admin/auth";
import { NextResponse } from "next/server";
import { isPrealertNature } from "@/lib/cad/prealert";
import { getCallsForCurrentYear } from "@/lib/cad/db";
import { toPublicCall } from "@/lib/cad/public-feed";
import { getPublicFeedSettings } from "@/lib/cad/public-feed-settings";

export const runtime = "nodejs";
export const revalidate = 0;

export async function GET() {
  const denied = await requireTickerEditor(); if (denied) return denied;
  const [calls, settings] = await Promise.all([getCallsForCurrentYear(), getPublicFeedSettings()]);
  const publicCalls = calls.filter(call => !isPrealertNature(call.dispatchNature));
  return NextResponse.json(publicCalls.map((call) => toPublicCall(call, settings)), { headers: { "Cache-Control": "private, no-store" } });
}
