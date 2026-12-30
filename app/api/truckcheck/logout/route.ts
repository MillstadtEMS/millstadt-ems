import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/truckcheck/auth";

export async function POST(req: Request) {
  // A form navigation should return to the lounge, not display a JSON body.
  const res = req.headers.get("accept")?.includes("text/html")
    ? NextResponse.redirect(new URL("/lounge", req.url), 303)
    : NextResponse.json({ ok: true });
  res.headers.set("Cache-Control", "private, no-store");
  res.cookies.set({ name: COOKIE_NAME, value: "", maxAge: 0, path: "/" });
  return res;
}
