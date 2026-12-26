import { NextResponse } from "next/server";
import { INVENTORY_COOKIE_NAME } from "@/lib/inventory/auth";
import { LOUNGE_COOKIE_NAME, LOUNGE_PREAUTH_COOKIE_NAME } from "@/lib/lounge/auth";

export async function POST(request: Request) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: INVENTORY_COOKIE_NAME,
    value: "",
    maxAge: 0,
    path: "/",
  });
  // The employee menu uses lounge SSO. End both browser sessions in one
  // response, without changing inventory-only clients or other devices.
  if (request.headers.get("x-inventory-sign-out") === "lounge") {
    for (const name of [LOUNGE_COOKIE_NAME, LOUNGE_PREAUTH_COOKIE_NAME]) {
      res.cookies.set({ name, value: "", path: "/", maxAge: 0, httpOnly: true,
        secure: process.env.NODE_ENV === "production", sameSite: "lax" });
    }
  }
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
