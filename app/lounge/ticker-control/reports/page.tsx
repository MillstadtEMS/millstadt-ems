import { currentEmployee } from "@/lib/lounge/auth";
import CallReportsPage from "@/app/admin/calls/reports/page";
import TickerWorkspace from "@/components/lounge/TickerWorkspace";

export const metadata = { title: "Ticker reports" };

export default async function ReportsPage() {
  return <TickerWorkspace session={await currentEmployee()}><CallReportsPage /></TickerWorkspace>;
}
