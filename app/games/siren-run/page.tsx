import type { Viewport } from "next";
import SirenRun from "@/components/games/siren-run/SirenRun";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#091931",
};
export const metadata = {
  title: "Siren Run",
  description:
    "Jump the hills of Millstadt in M3935. Collect Stars of Life, keep the tank full and upgrade your ambulance across three routes.",
  openGraph: null,
  twitter: null,
};

export default function Page() {
  return <SirenRun />;
}
