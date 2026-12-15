import { connection } from "next/server";
import { boardsAvailable } from "@/lib/ems-arcade/board-store";
import type { Viewport } from "next";
import Loader from "@/components/ems-arcade/Loader";
import { titles } from "@/lib/ems-arcade/rules";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";

const game = "scene-safe";
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b2a63",
};
export const metadata = {
  title: titles[game],
  description: "Launch a crew member across Millstadt and see how far one coffee can take you.",
  openGraph: null,
  twitter: null,
};
export default async function Page() {
  await connection();
  return <Loader boards={boardsAvailable()} game={game} initialWinter={getSeasonalThemePublicConfig().initialTheme === "winter"} />;
}
