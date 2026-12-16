import type { Viewport } from "next";
import InTheClear from "@/components/games/in-the-clear/InTheClear";
import { menu, title } from "@/lib/games/in-the-clear/copy";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#051633",
};
export const metadata = {
  title,
  description: menu.description,
  openGraph: null,
  twitter: null,
};

export default function Page() {
  return <InTheClear />;
}
