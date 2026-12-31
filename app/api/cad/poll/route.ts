import { NextRequest, NextResponse } from "next/server";
import { hasValidBearerSecret } from "@/lib/security/operational";
import { nightlyCutoff } from "@/lib/cad/county-closeout";
import { runOvernightImport } from "@/lib/cad/overnight";

export const runtime = "nodejs";
export const maxDuration = 60;

// A retired cron-job.org timer may still POST. Acknowledge its existing
// credential without loading the Gmail client or opening a database connection.
function retired(request: NextRequest) {
  const secret = process.env.CAD_POLL_SECRET;
  if (!secret || !(hasValidBearerSecret(request.headers.get("authorization"), secret) ||
    request.nextUrl.searchParams.get("secret") === secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, mode: "retired", processed: 0 }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  return retired(request);
}

export async function GET(request: NextRequest) {
  if (!hasValidBearerSecret(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return retired(request);
  }
  // UTC slots 05, 06 and 07 cover midnight and the following hour
  // year-round in Chicago. Ignore the extra slot before any database call.
  const now = Date.now();
  if (now - nightlyCutoff(now) >= 2 * 60 * 60_000) {
    return NextResponse.json({ ok: true, mode: "outside-window", processed: 0 });
  }
  return runOvernightImport(now);
}
