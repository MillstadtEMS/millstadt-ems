import type { Viewport } from "next";
import Redline from "@/components/games/redline/Redline";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090d1b",
};
export const metadata = {
  title: "Redline EMS",
  description:
    "Drag race six Millstadt EMS ambulances on fictional closed courses from Route 163 to the Gateway Arch. Beat 26 rivals to win the Millstadt Cup.",
  openGraph: null,
  twitter: null,
};

export default function Page() {
  return <Redline />;
}
