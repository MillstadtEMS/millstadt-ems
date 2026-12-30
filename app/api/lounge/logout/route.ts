import { NextRequest, NextResponse } from "next/server";
import { currentEmployeeForPasswordChange } from "@/lib/lounge/auth";
import { clearCrewSession } from "@/lib/lounge/clear-session";

export async function POST(req: NextRequest) {
  const employee = await currentEmployeeForPasswordChange();
  const url = new URL("/lounge/goodbye", req.url);
  if (employee?.firstName) url.searchParams.set("name", employee.firstName);

  const res = NextResponse.redirect(url, 303);
  clearCrewSession(res);
  return res;
}

export async function GET(req: NextRequest) {
  return POST(req);
}
