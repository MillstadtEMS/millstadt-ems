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
  const prefix = `commercial-club/${year}/${month}_newsletter`;

  try {
    const { blobs } = await list({ prefix });
    const blob = blobs[0];
    return NextResponse.json({ month, year, url: blob?.url ?? null });
  } catch {
    return NextResponse.json({ error: "Newsletter unavailable" }, { status: 503 });
  }
}
