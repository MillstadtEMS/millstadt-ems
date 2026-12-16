import type { Metadata, Viewport } from "next";
import GameFrame from "./GameFrame";

const title = "Medics vs Nurses";
const description =
  "Defend the Millstadt ambulance bay against the sleepy night shift. Save cash, throw backboards and build barricades across six rounds or try endless Overtime.";
const url = "https://www.millstadtems.org/games/medics-vs-nurses";
const cover = {
  url: url + "/cover.webp",
  width: 1672,
  height: 941,
  type: "image/webp",
  alt: "A Millstadt medic flings a backboard at a sleepy nurse’s clipboard.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#102745",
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
