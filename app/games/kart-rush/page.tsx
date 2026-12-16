import type { Metadata, Viewport } from "next";
import RaceFrame from "./RaceFrame";

const title = "Millstadt Kart Rush";
const description =
  "Race an ambulance or police kart around five closed courses based on Millstadt streets. Choose from 13 drivers and compete for the Millstadt Cup.";
const url = "https://www.millstadtems.org/games/kart-rush";
const cover = {
  url: url + "/assets/cover.webp",
  width: 1672,
  height: 941,
  type: "image/webp",
  alt: "Ambulance and police karts racing past Millstadt’s Tin Man water tower",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#061638",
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
      <RaceFrame />
    </>
  );
}
