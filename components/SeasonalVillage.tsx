"use client";

import dynamic from "next/dynamic";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";

// The rink and street scene have no role on a regular homepage.
const Village = dynamic(() => import("./WinterVillage"), { ssr: false });

export default function SeasonalVillage() {
  return useWinterTheme() ? <Village /> : null;
}

const Shorts = dynamic(() => import("./WinterShorts"), { ssr: false });
export function SeasonalShorts() {
  return useWinterTheme() ? <Shorts /> : null;
}
