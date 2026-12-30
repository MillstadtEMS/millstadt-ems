import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import LoungeShell from "@/components/lounge/LoungeShell";
import LoungePageHeader from "@/components/lounge/LoungePageHeader";
import { currentEmployee } from "@/lib/lounge/auth";
import { getEmployee } from "@/lib/lounge/employees";
import { recallFeeds } from "@/lib/public-data/recalls";
import RecallList from "./RecallList";

export const dynamic = "force-dynamic";
export const metadata = { title: "FDA recall reports", robots: "noindex,nofollow" };

export default async function RecallsPage() {
  const session = await currentEmployee();
  if (!session?.isActive) redirect("/lounge/login");
  const [row, feeds] = await Promise.all([getEmployee(session.id), recallFeeds()]);
  const me = {
    firstName: session.firstName, lastName: session.lastName, isAdmin: session.isAdmin,
    certification: row?.certification ?? null, photoUrl: row?.photoUrl ?? null,
  };
  return <LoungeShell me={me}>
    <div className="mx-auto w-full max-w-6xl">
      <LoungePageHeader
        kicker="Station tools · openFDA"
        title="FDA recall reports"
        description="Search up to 25 recent drug reports and 25 medical device reports from the FDA’s weekly national publication."
        photo="/lounge/brand/compartment.jpg"
        photoPosition="center 55%"
        actions={
          <a className="inline-flex min-h-11 items-center justify-center gap-2 rounded-(--mas-r-2) border border-(--mas-border-strong) bg-(--mas-surface) px-4 text-sm font-semibold text-(--mas-brand-gold) hover:border-(--mas-brand-gold)"
            href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/enforcement-reports" rel="noreferrer" target="_blank">
            All FDA enforcement reports <ArrowUpRight aria-hidden size={16} />
          </a>
        }
      />
      <p className="mb-5 border-l-2 border-(--mas-brand-gold) pl-4 text-sm leading-relaxed text-(--mas-ink-muted)">
        <strong className="text-(--mas-ink)">Verify the product and lot</strong> with the manufacturer and the{" "}
        <a className="text-(--mas-brand-gold) underline underline-offset-2" href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts" rel="noreferrer" target="_blank">FDA</a>.
        {" "}This sample cannot establish current recall status or identify what a truck carries. Do not base care decisions on it.
      </p>
      <RecallList feeds={feeds} />
      <Link className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-(--mas-brand-gold) underline underline-offset-4" href="/health-alerts">
        Food recalls, drug shortages and public health updates
      </Link>
    </div>
  </LoungeShell>;
}
