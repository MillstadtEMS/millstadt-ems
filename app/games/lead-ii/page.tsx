import type { Metadata, Viewport } from "next";
import LeadIIApp from "@/components/lounge/games/lead-ii/LeadIIApp";

export const metadata: Metadata = {
  title: "Lead II | Cardiac monitor simulator",
  description: "Practice adult ECG recognition and fictional emergency calls. Training simulation only. Draft awaiting clinical review.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050b10",
};

// Guests never receive an employee identity, even with an active lounge cookie.
export default function LeadIIPracticePage() {
  return <LeadIIApp playerName="Guest" playerKey="public-practice" access="public" />;
}
