import { redirect } from "next/navigation";
import { currentTruckCheckEmployee } from "@/lib/truckcheck/auth";
import { namedEmployee } from "@/lib/inventory/m3935";
import { getTruckGuide } from "./guide";
import { lastChecks } from "./history";
import { getEmployee } from "@/lib/lounge/employees";
import LoungeShell from "@/components/lounge/LoungeShell";
import TruckCheckForm from "./TruckCheckForm";

export const dynamic = "force-dynamic";

export default async function TruckCheckPage() {
  const session = await currentTruckCheckEmployee();
  if (!session) {
    redirect("/truckcheck/login");
  }

  const now = new Date();
  const stamp = now.toLocaleString("en-US", {
    timeZone: "America/Chicago",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const [row, catalog, recent] = await Promise.all([
    getEmployee(session.id),
    namedEmployee(session) ? getTruckGuide() : [],
    lastChecks(),
  ]);
  const me = session
    ? {
        firstName: session.firstName,
        lastName: session.lastName,
        certification: row?.certification ?? null,
        photoUrl: row?.photoUrl ?? null,
        isAdmin: session.isAdmin,
      }
    : null;

  const body = (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px clamp(10px, 3vw, 20px) 80px", paddingTop: "calc(24px + env(safe-area-inset-top))", paddingBottom: "calc(80px + env(safe-area-inset-bottom))" }}>
      <header style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ color: "#f5bf46", fontSize: 11, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Millstadt EMS
          </div>
          <h1 style={{ color: "white", fontSize: 28, fontWeight: 900, margin: "4px 0 6px", letterSpacing: "-0.02em" }}>Truck Check</h1>
          <div style={{ color: "#ababab", fontSize: 13, fontWeight: 600 }}>{stamp}</div>
        </div>
        <form action="/api/truckcheck/logout" method="post">
          <button type="submit" style={{ background: "transparent", color: "#ababab", border: "1px solid rgba(255,255,255,0.15)", minHeight: 44, padding: "8px 12px", borderRadius: 6, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer" }}>
            Sign out of Truck Check
          </button>
        </form>
      </header>

      <TruckCheckForm employeeId={session.id} catalog={catalog} recent={recent} />
    </main>
  );

  return me ? <LoungeShell me={me}>{body}</LoungeShell> : body;
}
