import "@/app/crew.css";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export const metadata: Metadata = {
  openGraph: null,
  twitter: null,
  title: { default: "Inventory", template: "%s · MAS Inventory" },
  robots: "noindex,nofollow",
  manifest: "/inventory-manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MAS Inventory",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
  },
};

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  return <div className="crew-tools">{children}</div>;
}
