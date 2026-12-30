import "@/app/crew.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  openGraph: null,
  twitter: null,
  title: "Truck Check — Millstadt EMS",
  description: "Daily, monthly and quarterly ambulance inspections — Millstadt Ambulance Service",
  manifest: "/truckcheck/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Truck Check",
    statusBarStyle: "black-translucent",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function TruckCheckLayout({ children }: { children: React.ReactNode }) {
  return <div className="crew-tools">{children}</div>;
}
