import type { Metadata } from "next";
import { connection } from "next/server";
import MissionBoard from "./MissionBoard";

export const metadata: Metadata = {
  title: "Family missions | Kids Club",
  description: "Pick a short safety activity to try with a grown-up and print a badge together.",
};

export default async function KidsClubActivitiesPage() {
  await connection();
  const month = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "numeric",
  }).format(new Date());
  return <MissionBoard month={Number(month) - 1} />;
}
