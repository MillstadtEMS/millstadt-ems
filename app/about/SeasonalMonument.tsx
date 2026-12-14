"use client";

import { lazy, Suspense, type ReactNode } from "react";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import type { MissionVisionValuesContent } from "./pillars";

const GingerbreadHouse = lazy(() => import("./GingerbreadHouse"));

// Keep the published mission readable while the seasonal illustration loads.
// Its SVG, images and stylesheet are absent from an ordinary About visit.
export default function SeasonalMonument({
  initialWinter,
  content,
  normal,
}: {
  initialWinter: boolean;
  content: MissionVisionValuesContent;
  normal: ReactNode;
}) {
  if (!useWinterTheme(initialWinter)) return normal;
  return <Suspense fallback={normal}><GingerbreadHouse {...content} /></Suspense>;
}
