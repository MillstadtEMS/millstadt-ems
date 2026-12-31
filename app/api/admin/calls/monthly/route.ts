import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { currentAdmin } from "@/lib/admin/auth";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";
import { reviewMonth, validPeriod, applyMonth, validAction } from "@/lib/cad/monthly-releases";
import { chicagoDateTimeKey } from "@/lib/seasonal/themes";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status, headers });

export async function GET(request: NextRequest) {
  const admin = await currentAdmin();
  if (!admin || !await tickerAccessFor(admin)) return error("Administrator required", 403);
  const period = request.nextUrl.searchParams.get("period") ?? chicagoDateTimeKey().slice(0,7);
  if (!validPeriod(period)) return error("Choose a valid month.", 400);
  return NextResponse.json(await reviewMonth(period), { headers });
}

export async function POST(request: NextRequest) {
  const admin = await currentAdmin();
  if (!admin || !await tickerAccessFor(admin)) return error("Administrator required", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
    request.headers.get("origin") !== request.nextUrl.origin) return error("Invalid request origin.", 403);
  const action: unknown = await request.json().catch(() => null);
  if (!validAction(action)) return error("Review the monthly total before continuing.", 400);
  const applied = await applyMonth(action, admin.id);
  if (!applied) return error("The log or public total changed. Reload this month and review it again.", 409);
  // Expire the public snapshot synchronously for both release and withdrawal.
  if (process.env.VERCEL_ENV === "production") revalidateTag("cad-released-months-v1", { expire: 0 });
  return NextResponse.json({ ok: true }, { headers });
}
