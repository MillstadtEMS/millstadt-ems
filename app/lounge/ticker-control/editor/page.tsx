import { currentEmployee } from "@/lib/lounge/auth";
import CallsAdmin from "@/app/admin/calls/page";
import TickerWorkspace from "@/components/lounge/TickerWorkspace";

export const metadata = { title: "Ticker editor" };

export default async function EditorPage() {
  return <TickerWorkspace session={await currentEmployee()}><CallsAdmin /></TickerWorkspace>;
}
