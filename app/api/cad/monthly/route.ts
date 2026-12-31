import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { sql } from "@/lib/neon";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

// Only publish the reviewed snapshots. Never cache the private review or ledger.
async function readApproved() {
  const totals = await sql()`SELECT period,total FROM cad_monthly_releases
    WHERE withdrawn_at IS NULL ORDER BY period DESC`;
  return totals.map(r => ({ period: r.period, total: r.total }));
}

const readReleases = process.env.VERCEL_ENV === "production"
  ? unstable_cache(readApproved, ["cad-released-months-v1"], {
      tags: ["cad-released-months-v1"], revalidate: 3600,
    })
  : readApproved;

export async function GET() {
  try {
    return NextResponse.json(await readReleases(), { headers });
  } catch {
    return NextResponse.json([], { status: 503, headers });
  }
}
