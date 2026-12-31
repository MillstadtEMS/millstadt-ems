// Internal Lounge data only. The public count comes from approved monthly releases.
import { requireTickerEditor } from "@/lib/admin/auth";
import { NextResponse } from "next/server";
import { getHoverSettings } from "@/lib/cad/settings";

export const runtime = "nodejs";
export const revalidate = 0; // always fresh


export async function GET() {
  const denied = await requireTickerEditor(); if (denied) return denied;
  return NextResponse.json(await getHoverSettings(), { headers: { "Cache-Control": "private, no-store" } });
}
