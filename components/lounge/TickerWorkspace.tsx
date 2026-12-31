import Link from "next/link";
import { redirect } from "next/navigation";
import type { LoungeEmployee } from "@/lib/lounge/auth";
import { getEmployee } from "@/lib/lounge/employees";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";
import LoungeShell from "./LoungeShell";

/** Same editor and reports as the console, without granting admin access. */
export default async function TickerWorkspace({ session, children }: {
  session: Pick<LoungeEmployee, "id" | "firstName" | "lastName" | "isActive" | "isAdmin" | "mustChangePassword"> | null;
  children: React.ReactNode;
}) {
  if (!session) redirect("/lounge/login?next=/lounge/ticker-control");
  if (!(await tickerAccessFor(session))) redirect("/lounge");
  const profile = await getEmployee(session.id);
  const me = {
    firstName: session.firstName,
    lastName: session.lastName,
    certification: profile?.certification ?? null,
    photoUrl: profile?.photoUrl ?? null,
    isAdmin: session.isAdmin,
    canEditTicker: true,
  };

  return (
    <LoungeShell me={me}>
      <nav aria-label="Private call log" style={{ display: "flex", gap: "4px 18px", flexWrap: "wrap", marginBottom: 16, color: "#f5bf46" }}>
        <Link href="/lounge/ticker-control" style={{ paddingBlock: 10 }}>Phone editor</Link>
        <Link href="/admin/calls" style={{ paddingBlock: 10 }}>Full editor</Link>
        <Link href="/lounge/ticker-control/reports" style={{ paddingBlock: 10 }}>Reports</Link>
        <Link href="/lounge/ticker-control/statistics" style={{ paddingBlock: 10 }}>Statistics</Link>
      </nav>
      {children}
    </LoungeShell>
  );
}
