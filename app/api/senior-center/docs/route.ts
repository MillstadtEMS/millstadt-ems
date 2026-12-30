/**
 * GET /api/senior-center/docs?month=april&year=2026
 * Returns available PDF URLs from Vercel Blob for the given month/year.
 */
import { NextRequest, NextResponse } from "next/server";
import { list } from "@vercel/blob";
import { chicagoMonth, validPeriod } from "@/app/commercial-club/documentMonth";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const today = chicagoMonth();
  const month = searchParams.get("month") ?? today.month;
  const year = searchParams.get("year") ?? today.year;
  if (!validPeriod(month, year)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });

  const prefix = `senior-center/${year}/${month}_`;

  // Static fallbacks — files already committed to public/senior-center/
  const STATIC: Record<string, Record<string, string>> = {
    "april-2026": {
      menu:         "/senior-center/april_menu.pdf",
      activities:   "/senior-center/april_activities.pdf",
      newsletter:   "/senior-center/april_newsletter.pdf",
    },
  };
  const staticKey = `${month}-${year}`;

  try {
    const { blobs } = await list({ prefix });

    const docs: Record<string, string> = { ...(STATIC[staticKey] ?? {}) };
    for (const blob of blobs) {
      // Blob always wins over static fallback
      const name = blob.pathname.split("/").pop() ?? "";
      const type = name.replace(`${month}_`, "").replace(".pdf", "");
      docs[type] = blob.url;
    }

    return NextResponse.json({ month, year, docs });
  } catch {
    // Blob not configured yet — serve static files only
    const docs = STATIC[staticKey];
    if (docs) return NextResponse.json({ month, year, docs, fallback: true });
    return NextResponse.json({ error: "Documents unavailable" }, { status: 503 });
  }
}
