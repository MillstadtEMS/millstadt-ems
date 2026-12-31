import TickerWorkspace from "@/components/lounge/TickerWorkspace";
import StaffStats from "./StaffStats";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private call statistics", robots: { index: false, follow: false } };

export default function StatisticsPage() {
  return <TickerWorkspace><StaffStats /></TickerWorkspace>;
}
