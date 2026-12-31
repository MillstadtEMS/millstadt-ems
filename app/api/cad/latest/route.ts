// Internal Lounge data only. The public count comes from approved monthly releases.
import { requireTickerEditor } from "@/lib/admin/auth";
import { NextResponse } from "next/server";
import { getLatestCalls } from "@/lib/cad/db";
import { toPublicCall } from "@/lib/cad/public-feed";
import { getPublicFeedSettings } from "@/lib/cad/public-feed-settings";

export const runtime = "nodejs";
export const revalidate = 0; // always fresh

export async function GET() {
  const denied = await requireTickerEditor(); if (denied) return denied;
  const [calls, settings] = await Promise.all([getLatestCalls(10), getPublicFeedSettings()]);
  return NextResponse.json(calls.map((call) => toPublicCall(call, settings)), { headers: { "Cache-Control": "private, no-store" } });
}
