"use client";
import { useEffect, useRef } from "react";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import type { Game } from "@/lib/ems-arcade/rules";

// Draw one still from the real artwork. Import after mount to keep both
// engines and renderers out of the page shell and the public navigation.
export default function Tiles({ game, initialWinter }: { game: Game; initialWinter: boolean }) {
  const winter = useWinterTheme(initialWinter);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stale = false;
    async function paint() {
      const ctx = ref.current?.getContext("2d");
      if (!ctx) return;
      const view = {
        winter,
        t: game === "scene-safe" ? 1 : -1,
        w: 520,
        h: 352,
        endTime: 0,
        crew: 0,
        reduced: true,
        best: 0,
        rival: null,
      };
      if (game === "scene-safe") {
        const [{ drawScene }, { createScene }] = await Promise.all([
          import("./scene-art"),
          import("@/lib/ems-arcade/sim/scene"),
          import("./scene-crew").then((m) => Promise.all([0, 1, 2, 10, 11].map((i) => m.loadCrew(i)))),
        ]);
        if (stale) return;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        drawScene(ctx, createScene(480, 40), view);
      } else {
        const [{ drawStand }, { createStand }] = await Promise.all([
          import("./stand-art"),
          import("@/lib/ems-arcade/sim/stand"),
        ]);
        if (stale) return;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        drawStand(ctx, createStand(480), view);
      }
    }
    void paint().catch(() => {
      /* The title and Play link remain usable offline. */
    });
    return () => {
      stale = true;
    };
  }, [winter, game]);
  return <canvas width={1040} height={704} ref={ref} aria-hidden />;
}
