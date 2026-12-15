import type { Metadata } from "next";
import ClubArcade from "@/components/kids/ClubArcade";

export const metadata: Metadata = {
  title: "Kids Club Games",
  description: "Play 68 games with Patch. Explore a maze, match pictures and build roads for ambulance 3935. Collect stars for nine printable certificates.",
};

export default function KidsGamesPage() {
  return <ClubArcade />;
}
