import { NextResponse } from "next/server";
import { nightlyCutoff } from "./county-closeout";
import { CLOSEOUTS_FROM } from "./ticker-calendar";

const headers = { "Cache-Control": "private, no-store" };

export async function runOvernightImport(now = Date.now()) {
  if (process.env.VERCEL_ENV !== "production") {
    return NextResponse.json({ error: "Nightly imports run in production only" }, { status: 403, headers });
  }
  if (nightlyCutoff(now) <= CLOSEOUTS_FROM) {
    return NextResponse.json({ ok: true, mode: "waiting", processed: 0 }, { headers });
  }
  try {
    // A successful claim is required before Gmail can be read. The second
    // scheduled request provides a retry, never a second import of a finished day.
    const { syncNightly } = await import("./closeout-sync");
    return NextResponse.json({ ok: true, mode: "nightly", ...await syncNightly(now) }, { headers });
  } catch {
    console.error("County ticker import incomplete. Cursor retained for retry.");
    return NextResponse.json({ error: "Nightly closeout import incomplete" }, { status: 503, headers });
  }
}
