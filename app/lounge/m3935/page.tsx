import { currentEmployee } from "@/lib/lounge/auth";
import { siteAvailability } from "@/lib/inventory/m3935-host";
import { walkthroughEntry } from "./entry";

export const dynamic = "force-dynamic";
export const metadata = { title: "M3935 walkthrough", referrer: "no-referrer" as const };

export default async function WalkthroughPage() {
  return walkthroughEntry(await currentEmployee(), siteAvailability);
}
