import type { Metadata, Viewport } from "next";
import GameFrame from "./GameFrame";

const title = "Street Shift";
const description =
  "Explore Millstadt, Illinois in your choice of EMS, fire and police vehicles. Visit the firehouse, find local landmarks or try a three-stop shift.";
const url = "https://www.millstadtems.org/games/street-shift";
const cover = {
  url: url + "/cover.webp",
  width: 1920,
  height: 1080,
  type: "image/webp",
  alt: "Millstadt ambulance M3935 in Street Shift",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b2630",
};

export const metadata: Metadata = {
  title,
  description,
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
      <GameFrame />
    </>
  );
}
