"use client";

import dynamic from "next/dynamic";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";

const Mark = dynamic(() => import("./WinterDividerMark"), { ssr: false });

export default function SeasonalDividerMark() {
  return useWinterTheme() ? <Mark /> : null;
}
