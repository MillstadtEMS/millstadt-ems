import { runOvernightImport } from "@/lib/cad/overnight";
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { closeoutMode, CLOSEOUTS_FROM } from "@/lib/cad/ticker-calendar";
import { nightlyCutoff } from "@/lib/cad/county-closeout";
import { requireTickerEditor } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

// Staff can reconcile a held report by the receipt minute in the CAD mailbox.
// Never return the email, incident details, credentials or mailbox identifiers.
export async function GET() {
  const denied = await requireTickerEditor(); if (denied) return denied;
  if (!closeoutMode(Date.now())) return NextResponse.json({ nightly: false });
  const db = sql();
  const [state, holds] = await Promise.all([
    db`SELECT value->>'through' AS through FROM cad_settings WHERE key='county_closeout_nightly_v1'`,
    db`SELECT received_at, error_message FROM cad_failed
       WHERE subject='County closeout' AND raw_snippet='' AND received_at >= ${new Date(CLOSEOUTS_FROM).toISOString()}
         AND received_at > now() - interval '30 days'
       ORDER BY received_at DESC LIMIT 50`,
  ]);
  const through = Number(state[0]?.through ?? CLOSEOUTS_FROM);
  return NextResponse.json({
    nightly: true, behind: through < nightlyCutoff(Date.now()),
    through: through > CLOSEOUTS_FROM ? through - 1 : null,
    holds: holds.map(r => ({ at: r.received_at, reason: r.error_message })),
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST() {
  const denied = await requireTickerEditor(); if (denied) return denied;

  return runOvernightImport();
}
