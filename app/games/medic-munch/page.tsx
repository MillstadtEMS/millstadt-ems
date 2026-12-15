import type { Metadata } from "next";
import MedicMunch from "@/components/games/medic-munch/MedicMunch";
import { fullTitle } from "@/lib/games/medic-munch/copy";

export const metadata: Metadata = {
  title: { absolute: fullTitle },
  description: "Grab the coffee, dodge the crew and get off shift on time. Play on your phone or keyboard.",
};

export default function GamePage() {
  return <MedicMunch />;
}
