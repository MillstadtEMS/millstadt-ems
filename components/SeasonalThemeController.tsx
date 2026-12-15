"use client";

import { isGameStage } from "@/lib/ems-arcade/rules";
import dynamic from "next/dynamic";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { appearanceAt, nextSeasonCheck } from "@/lib/seasonal/season-clock";
import { themeChangeEvent, useSeasonName } from "@/lib/seasonal/useWinterTheme";
import type { SeasonalThemePublicConfig } from "@/lib/seasonal/themes";

const WinterAtmosphere = dynamic(() => import("./WinterAtmosphere"), { ssr: false });

const TurkeyFlyby = dynamic(() => import("./TurkeyFlyby"), { ssr: false });

export default function SeasonalThemeController({ config }: { config: SeasonalThemePublicConfig }) {
  const syncImage = useRef<typeof import("@/lib/seasonal/share-metadata").syncShareImage | null>(null);
  const pathname = usePathname();
  const search = useSearchParams();
  const season = useSeasonName();
  const turkeyPreview = search.get("preview") === "ve" && search.get("turkey-preview") === "now";
  useEffect(() => {
    let timer: number;
    let active = true;
    function applyTheme() {
      const now = new Date();
      const theme = appearanceAt(config, new URLSearchParams(window.location.search), now);
      const root = document.documentElement;
      const changed = root.dataset.memsSeason !== theme;
      if (changed) {
        root.dataset.memsSeason = theme;
        window.dispatchEvent(new Event(themeChangeEvent));
      }

      // Load this helper during winter, while online, so a tab left open past
      // midnight can revert existing tags synchronously without fetching a chunk.
      // Pages restored from history can also bring back stale winter metadata.
      if (syncImage.current) {
        syncImage.current(document, theme, now);
      } else if (theme === "winter" || document.querySelector('meta[property="og:image"][content*="/images/winter/"]')) {
        void import("@/lib/seasonal/share-metadata").then(({ syncShareImage }) => {
          if (!active) return;
          syncImage.current = syncShareImage;
          if (root.dataset.memsSeason === theme) syncShareImage(document, theme, now);
        }).catch(() => { /* An offline tab can retry on the next clock check. */ });
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(applyTheme, nextSeasonCheck(now));
    }

    applyTheme();
    document.addEventListener("visibilitychange", applyTheme);
    window.addEventListener("pageshow", applyTheme);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", applyTheme);
      window.removeEventListener("pageshow", applyTheme);
    };
  }, [config, pathname, search]);

  return (
    <>
      {season === "winter" && <WinterAtmosphere />}
      {/* The flyby keeps its independent Thanksgiving week and preview controls. */}
      {!isGameStage(pathname) && (season !== "normal" || turkeyPreview) && <TurkeyFlyby />}
    </>
  );
}
