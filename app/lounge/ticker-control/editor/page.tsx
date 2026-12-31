import { currentEmployee } from "@/lib/lounge/auth";
import CallsAdmin from "@/app/admin/calls/page";
import TickerWorkspace from "@/components/lounge/TickerWorkspace";
import { MonthlyReleaseAccess } from "@/components/cad/MonthlyReleasePanel";

export const metadata = { title: "Ticker editor" };

export default async function EditorPage() {
  const session = await currentEmployee();
  return (
    <TickerWorkspace session={session}>
      <MonthlyReleaseAccess admin={Boolean(session?.isAdmin)}>
        <CallsAdmin />
      </MonthlyReleaseAccess>
    </TickerWorkspace>
  );
}
