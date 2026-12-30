import type { Metadata, Viewport } from "next";
import LeadIIApp from "@/components/lounge/games/lead-ii/LeadIIApp";

export const metadata: Metadata = {
  title: { absolute: "Lead II by Ten Eight | Cardiac monitor simulator" },
  icons: { icon: "/lounge/games/lead-ii/app-512.png", apple: "/lounge/games/lead-ii/app-512.png" },
  description: "Practice adult ECG recognition and fictional emergency calls. Training simulation only. Draft awaiting clinical review.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1016",
};

// Guests never receive an employee identity, even with an active lounge cookie.
export default function LeadIIPracticePage() {
  return <LeadIIApp playerName="Guest" playerKey="public-practice" access="public" />;
}
