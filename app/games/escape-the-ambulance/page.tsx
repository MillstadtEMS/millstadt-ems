import type { Viewport } from "next";
import EscapeAmbulance from "@/components/games/escape-ambulance/EscapeAmbulance";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a2145",
};

export const metadata = {
  title: "Escape the Ambulance",
  description:
    "Join Patch for a family escape room inside Millstadt EMS ambulance M3935. Solve picture puzzles, echo a tune and find the golden key.",
  openGraph: null,
  twitter: null,
};

export default function Page() {
  return <EscapeAmbulance />;
}
