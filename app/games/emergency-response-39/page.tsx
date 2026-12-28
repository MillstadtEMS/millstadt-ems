import type { Metadata, Viewport } from "next";
import GameFrame from "../street-shift/GameFrame";
import { packagedRescueReady } from "../../../scripts/street-shift-rescue.mjs";

const title = "District 39: Emergency Response";
const description =
  "Explore Millstadt, Illinois in your choice of EMS, fire and police vehicles. Visit the firehouse, find local landmarks or try a three-stop shift.";
const url = "https://www.millstadtems.org/games/emergency-response-39";
const assets = "https://www.millstadtems.org/games/street-shift";
const cover = {
  url: assets + "/cover.webp",
  width: 1920,
  height: 1080,
  type: "image/webp",
  alt: "Millstadt ambulance M3935 in District 39: Emergency Response",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F223D",
};

export const metadata: Metadata = {
  title,
  description,
  manifest: "/district-39.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "District 39" },
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: {
    icon: assets + "/street-shift-192.png",
    apple: { url: assets + "/street-shift-180.png", sizes: "180x180", type: "image/png" },
  },
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName: "Millstadt Ambulance Service",
    type: "website",
    images: [cover],
  },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function Page() {
  return (
    <>
      <h1 className="sr-only">{title}</h1>
      <GameFrame packagedRescue={packagedRescueReady()} />
    </>
  );
}
