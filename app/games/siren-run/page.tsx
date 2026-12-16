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
    "Customize M3935, land flips for Stars of Life and drive four routes from the water tower to low gravity on Millstadt Moon.",
  openGraph: null,
  twitter: null,
};

export default function Page() {
  return <SirenRun />;
}
