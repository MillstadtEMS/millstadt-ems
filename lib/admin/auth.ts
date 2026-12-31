import { NextResponse } from "next/server";
import { currentEmployee } from "@/lib/lounge/auth";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";

/**
 * Administrator access is provided only through a named, active Lounge
 * account with the administrator role. The former shared password/session
 * path is intentionally retired.
 */
export async function isAdminAuthed(): Promise<boolean> {
  return Boolean(await currentAdmin());
}

export async function currentAdmin() {
  const employee = await currentEmployee();
  return employee?.isAdmin && employee.isActive ? employee : null;
}

export async function requireAdmin(): Promise<NextResponse | null> {
  if (await currentAdmin()) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/** The ticker is a private workspace even for a general administrator. */
export async function canEditTicker(): Promise<boolean> {
  return tickerAccessFor(await currentEmployee());
}

export async function requireTickerEditor(): Promise<NextResponse | null> {
  const employee = await currentEmployee();
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await tickerAccessFor(employee))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function tickerEditorName(): Promise<string> {
  const employee = await currentEmployee();
  if (!employee?.isActive) return "Unknown";
  return employee.firstName || employee.username || "Staff";
}
