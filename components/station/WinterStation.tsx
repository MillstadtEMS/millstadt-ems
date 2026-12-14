"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import WinterRoofline from "@/components/WinterRoofline";
import WinterMusicPlayer from "@/components/WinterMusicPlayer";
import WinterVillage from "@/components/WinterVillage";
import WinterSnowballAmbush from "@/components/WinterSnowballAmbush";
import WinterSnowballFight from "@/components/WinterSnowballFight";
import AmboScroll from "@/components/AmboScroll";
import musicStyles from "@/components/WinterMusicPlayer.module.css";
import { StationClock, StationHelicopter, StationWeatherNow } from "./StationHud";
import { StationCountdown, StationSoundButton } from "./WinterStationHud";
import type { StationWeather } from "./useStationWeather";
import { useHighestVideoRendition } from "./useStationVideo";
import StationDirector from "./StationDirector";
import StationSky from "./StationSky";
import { unitFor } from "./stationSizing";
import styles from "./WinterStation.module.css";
import "./winter-station-screen.css";

// The living room is drawn at 760 x 200; on the TV it is 18.5% of the screen height (on a phone held
// upright, the full width of the screen).
const ROOM_SHARE = 18.5;
const ROOM_WIDTH = 760;
const roomScale = (width: number, height: number) =>
  width < height ? width / ROOM_WIDTH : unitFor(width, height) * ROOM_SHARE / 200;

/** Keep the site's sound preference out of the station: the TV starts muted (browsers block
 *  autoplay with sound) and the site gets its own setting back when the station closes. */
function useMutedStart() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const key = "mems:winter-sound";
    let previous: string | null = null;
    try { previous = window.localStorage.getItem(key); window.localStorage.setItem(key, "off"); } catch { /* storage blocked: the player starts muted anyway */ }
    setReady(true);
    return () => {
      try {
        if (previous === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, previous);
      } catch { /* nothing to restore */ }
    };
  }, []);
  return ready;
}

export default function WinterStation({ weather, review, driveBy }: {
  weather: StationWeather; review: boolean; driveBy: boolean;
}) {
  const villageFrame = useRef<HTMLDivElement>(null);
  const playerReady = useMutedStart();
  useHighestVideoRendition();

  // The village root is in this same commit. Observe it only while the
  // postcard is on screen, without polling for an absent scene all year.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const village = villageFrame.current?.querySelector("#christmas-in-millstadt");
    let frame = 0;
    const fit = () => {
      frame = 0;
      const box = village?.getBoundingClientRect();
      if (!box?.width || !box.height) return;
      const ratio = box.height / box.width;
      const current = parseFloat(html.style.getPropertyValue("--village-ratio")) || 0;
      if (Math.abs(ratio - current) > .004) html.style.setProperty("--village-ratio", ratio.toFixed(4));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(fit); };
    const size = () => {
      html.style.setProperty("--station-room-k", roomScale(window.innerWidth, window.innerHeight).toFixed(4));
      queue();
    };
    size();
    window.addEventListener("resize", size);
    const watch = typeof ResizeObserver !== "undefined" ? new ResizeObserver(queue) : null;
    if (village) watch?.observe(village);
    return () => {
      window.removeEventListener("resize", size);
      cancelAnimationFrame(frame);
      watch?.disconnect();
      html.style.removeProperty("--station-room-k");
      html.style.removeProperty("--village-ratio");
    };
  }, []);

  return (
    <div className={styles.station} data-review={review || undefined}>
      {/* Pop-ups keep clear of the bar (data-winter-player is their keep-clear marker). */}
      <header className={styles.hud} data-station-hud="" data-winter-player="">
        <div className={styles.hudLeft}>
          <StationClock />
          <StationCountdown />
        </div>
        {/* Right above the living-room TV it drives. */}
        <div className={styles.hudCenter}><StationSoundButton /></div>
        <div className={styles.hudRight}>
          <StationWeatherNow weather={weather} />
          <StationHelicopter weather={weather} />
        </div>
        <WinterRoofline station />
      </header>

      <section className={styles.band} aria-label="The living room">
        <div className={styles.bandScale}>
          <div className={musicStyles.stage}>{playerReady && <WinterMusicPlayer />}</div>
        </div>
      </section>

      {/* The village region: one container, so a panel can be layered over it. */}
      <section className={styles.globe} data-station-village="" aria-label="Christmas in Millstadt">
        <StationSky />
        <div ref={villageFrame} className={styles.globeFrame}><WinterVillage /></div>
      </section>

      <WinterSnowballAmbush pathname="/station" />
      <WinterSnowballFight />
      {/* The drive-by's lanes are fixed to the screen; on a still-motion TV its parked picture stands
          in the bottom right corner instead of taking a row of the screen. */}
      <div className={styles.driveBy}><AmboScroll enabled={driveBy} /></div>
      <StationDirector />
    </div>
  );
}
