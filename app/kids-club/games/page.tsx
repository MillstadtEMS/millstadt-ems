import type { Metadata } from "next";
import ClubArcade from "@/components/kids/ClubArcade";

export const metadata: Metadata = {
  title: "Kids Club Games",
  description: "Build a road for ambulance 3935, pack EMS gear, practice a pretend 911 call and earn all six stars with Patch.",
};

export default function KidsGamesPage() {
  return <ClubArcade />;
}
