import type { Metadata, Viewport } from "next";
import PortalSurface from "@/components/lounge/PortalSurface";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  openGraph: null,
  twitter: null,
  title: { default: "Employee Lounge", template: "%s · MAS Lounge" },
  robots: "noindex,nofollow",
  manifest: "/lounge/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Virtual Breakroom",
    startupImage: ["/lounge/lounge-button.png"],
  },
  other: {
    "apple-touch-icon": "/lounge/lounge-button.png",
    "mobile-web-app-capable": "yes",
  },
};

export default function LoungeLayout({ children }: { children: React.ReactNode }) {
  return <PortalSurface>{children}</PortalSurface>;
}
