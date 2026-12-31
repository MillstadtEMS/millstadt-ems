import CallsAdmin from "@/app/admin/calls/page";
import TickerWorkspace from "@/components/lounge/TickerWorkspace";

export const metadata = { title: "Ticker editor" };

export default function EditorPage() {
  return <TickerWorkspace><CallsAdmin /></TickerWorkspace>;
}
