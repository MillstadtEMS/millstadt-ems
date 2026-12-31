import { redirect } from "next/navigation";
import { canEditTicker } from "@/lib/admin/auth";
import { MonthlyReleaseAccess } from "@/components/cad/MonthlyReleasePanel";

/** The parent layout checks administrator status. Ticker access is narrower. */
export default async function CallsLayout({ children }: { children: React.ReactNode }) {
  if (!(await canEditTicker())) redirect("/lounge");
  return <MonthlyReleaseAccess admin>{children}</MonthlyReleaseAccess>;
}
