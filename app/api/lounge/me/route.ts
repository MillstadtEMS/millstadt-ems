import { NextResponse } from "next/server";
import { currentEmployeeForPasswordChange } from "@/lib/lounge/auth";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";
import { getEmployee } from "@/lib/lounge/employees";

export async function GET() {
  const emp = await currentEmployeeForPasswordChange();
  if (!emp) {
    return NextResponse.json({ employee: null }, { status: 401 });
  }
  // Pull the extended record so the client can show photo + cert.
  const [full, canEditTicker] = await Promise.all([
    getEmployee(emp.id),
    tickerAccessFor(emp).catch(() => false),
  ]);
  return NextResponse.json({
    employee: {
      id: emp.id,
      username: emp.username,
      firstName: emp.firstName,
      lastName: emp.lastName,
      isAdmin: emp.isAdmin,
      canEditTicker,
      mustChangePassword: emp.mustChangePassword,
      photoUrl: full?.photoUrl ?? null,
      certification: full?.certification ?? null,
    },
  });
}
