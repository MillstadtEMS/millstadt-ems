/**
 * POST /api/board/change-password  { newPassword }
 * Forced first-login (or voluntary) password change. Rehashes, clears the
 * must-change flag, and re-issues the session so the new password fingerprint
 * matches. Logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { currentBoardUserForPasswordChange, hashPassword, verifyPassword, setSession, validateBoardPassword } from "@/lib/board/auth";
import { sql, audit, getUserById } from "@/lib/board/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await currentBoardUserForPasswordChange();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  const passwordError = validateBoardPassword(newPassword, [user.username, user.firstName, user.lastName]);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  const prior = await getUserById(user.id);
  if (!prior?.isActive) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  if (verifyPassword(newPassword, prior.passwordHash)) {
    return NextResponse.json({ error: "Choose a different password." }, { status: 400 });
  }
  const hash = hashPassword(newPassword);
  const db = sql();
  const changed = await db`
    UPDATE board_users
    SET password_hash = ${hash},
        must_change_password = FALSE,
        setup_token_hash = NULL,
        setup_token_expires_at = NULL,
        setup_token_used_at = NULL
    WHERE id = ${user.id} AND is_active = TRUE AND password_hash = ${prior.passwordHash}
    RETURNING id
  `;
  if (changed.length !== 1) {
    return NextResponse.json({ error: "Your account changed. Sign in again." }, { status: 409 });
  }
  await setSession(user.id, hash);
  await audit({
    userId: user.id,
    username: user.username,
    role: user.role,
    action: "password_changed",
    detail: user.mustChangePassword ? "setup_completed" : "voluntary_change",
  });

  return NextResponse.json({ ok: true });
}
