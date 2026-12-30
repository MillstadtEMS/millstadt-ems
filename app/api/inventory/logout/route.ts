import { NextResponse } from "next/server";
import { INVENTORY_COOKIE_NAME } from "@/lib/inventory/auth";
import { clearCrewSession } from "@/lib/lounge/clear-session";

export async function POST(request: Request) {
  const res = NextResponse.json({ ok: true });
  if (request.headers.get("x-inventory-sign-out") === "lounge") {
    clearCrewSession(res);
  } else {
    res.cookies.set({ name: INVENTORY_COOKIE_NAME, value: "", maxAge: 0, path: "/" });
    res.headers.set("Cache-Control", "private, no-store");
  }
  return res;
}
