"use client";

import { lazy, Suspense, useLayoutEffect, useState } from "react";
import AmboScroll from "@/components/AmboScroll";
import { unitFor } from "./stationSizing";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { detectDisplay, type StationDisplay } from "@/lib/station/display";
import { clearStationFlag, setStationFlag, stationDebug } from "@/lib/station/flags";
import { StationClock, StationHelicopter, StationWeatherNow } from "./StationHud";
import { useStationWeather, type StationWeather } from "./useStationWeather";
import StationKeeper from "./StationKeeper";
import styles from "./StationTV.module.css";
import "./station-screen.css";

const StationDebug = lazy(() => import("./StationDebug"));
const WinterStation = lazy<typeof import("./WinterStation").default>(() =>
  import("./WinterStation").catch(() => ({ default: ({ fallback }) => fallback })),
);

function RegularDisplay({ weather, review }: { weather: StationWeather; review: boolean }) {
  return (
    <div className={styles.offSeason} data-review={review || undefined}>
      <StationClock big />
      <div className={styles.offWeather}>
        <StationWeatherNow weather={weather} wide />
        <StationHelicopter weather={weather} big />
      </div>
      <p className={styles.offBrand}>Millstadt EMS</p>
    </div>
  );
}

export default function StationTV({ initialWinter, driveBy, review = false }: { initialWinter: boolean; driveBy: boolean; review?: boolean }) {
  const winter = useWinterTheme(initialWinter);
  const [display, setDisplay] = useState<StationDisplay | null>(null);
  const [debug, setDebug] = useState(false);
  const weather = useStationWeather();

  useLayoutEffect(() => {
    const html = document.documentElement;
    setStationFlag();
    const size = () => {
      const next = detectDisplay();
      html.style.setProperty("--station-u", `${unitFor(window.innerWidth, window.innerHeight).toFixed(3)}px`);
      html.dataset.stationTier = next.tier;
      setDisplay(next);
    };
    size();
    setDebug(stationDebug());
    window.addEventListener("resize", size);
    return () => {
      window.removeEventListener("resize", size);
      clearStationFlag();
      delete html.dataset.stationTier;
      html.style.removeProperty("--station-u");
    };
  }, []);

  // Keep weather, diagnostics and session maintenance running during the
  // changeover. An unavailable winter chunk leaves the usual clock in place.
  const regular = <RegularDisplay weather={weather} review={review} />;
  return (
    <>
      {winter ? (
        <Suspense fallback={regular}>
          <WinterStation
            review={review}
            fallback={regular}
            clock={<StationClock />}
            conditions={<><StationWeatherNow weather={weather} /><StationHelicopter weather={weather} /></>}
            driveBy={<AmboScroll enabled={driveBy} />}
          />
        </Suspense>
      ) : regular}
      <StationKeeper review={review} />
      {debug && <Suspense fallback={null}><StationDebug display={display} weatherAt={weather.updatedAt} /></Suspense>}
    </>
  );
}
