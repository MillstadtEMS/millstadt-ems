import CallReportsPage from "@/app/admin/calls/reports/page";
import TickerWorkspace from "@/components/lounge/TickerWorkspace";

export const metadata = { title: "Ticker reports" };

export default function ReportsPage() {
  return <TickerWorkspace><CallReportsPage /></TickerWorkspace>;
}
