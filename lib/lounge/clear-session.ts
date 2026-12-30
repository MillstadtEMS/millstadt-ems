import type { NextResponse } from "next/server";
import { VISUAL_EDITOR_COOKIE } from "@/lib/admin/visual-editor-auth";
import { INVENTORY_COOKIE_NAME } from "@/lib/inventory/auth";
import { LOUNGE_COOKIE_NAME, LOUNGE_PREAUTH_COOKIE_NAME } from "@/lib/lounge/auth";
import { COOKIE_NAME as TRUCKCHECK_COOKIE } from "@/lib/truckcheck/auth";

// End the browser's crew session, including SSO cookies that can outlive
// the lounge cookie. Leave unrelated board and public sessions untouched.
export function clearCrewSession(res: NextResponse) {
  for (const name of [
    INVENTORY_COOKIE_NAME, LOUNGE_COOKIE_NAME, LOUNGE_PREAUTH_COOKIE_NAME,
    TRUCKCHECK_COOKIE, VISUAL_EDITOR_COOKIE,
  ]) {
    res.cookies.set({
      name, value: "", path: "/", maxAge: 0, httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: name === VISUAL_EDITOR_COOKIE ? "strict" : "lax",
    });
  }
  res.headers.set("Cache-Control", "private, no-store");
}
