import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

// This public route reads released snapshots only. Never fall back to the ledger.
export async function GET() {
  try {
    const totals = await sql()`SELECT period,total FROM cad_monthly_releases
      WHERE withdrawn_at IS NULL ORDER BY period DESC`;
    return NextResponse.json(totals.map(r => ({ period: r.period, total: r.total })), { headers });
  } catch {
    return NextResponse.json([], { status: 503, headers });
  }
}
