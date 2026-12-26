import { redirect } from "next/navigation";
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
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-7">
      <LoungePageHeader kicker="Station tools · openFDA" title="FDA recall reports"
        description="Review up to 25 recent national enforcement reports each for drugs and medical devices. FDA publishes these records weekly." />
      <div className="border-l-2 border-amber-400 bg-amber-400/5 px-4 py-3 text-sm leading-6 text-slate-200">
        Confirm the product and lot with the manufacturer and the{" "}
        <a className="font-semibold text-amber-300 underline" href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts" rel="noreferrer" target="_blank">FDA</a>.
        {" "}This sample cannot establish current recall status or whether a truck carries an affected item. Do not base care decisions on it.
      </div>
      <RecallList feeds={feeds} />
    </div>
  </LoungeShell>;
}
