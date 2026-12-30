"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { observeInView, isPageVisible, subscribePageVisibility, usePageVisible, useReducedMotion } from "@/lib/motion";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { useRoadClearance } from "./drive-by/clearance";
import Medic3935, { MEDIC } from "./drive-by/Medic3935";
import { DRIVE_MS, wheelTurns } from "./drive-by/medic-pattern";
import styles from "./AmboScroll.module.css";

const WinterDriveBy = dynamic(() => import("./drive-by/WinterDriveBy"));
const ParkedStill = dynamic(() => import("./drive-by/ParkedStill"));
const EMPLOYEE_PREFIXES = ["/lounge", "/admin", "/board", "/inventory", "/truckcheck"];

type NetworkInformation = EventTarget & { saveData?: boolean };

function connection() {
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

function saveResources() {
  return connection()?.saveData === true || (navigator.hardwareConcurrency || 4) <= 2;
}

function subscribeConnection(onChange: () => void) {
  const network = connection();
  network?.addEventListener("change", onChange);
  return () => network?.removeEventListener("change", onChange);
}

const serverStillPreference = () => false;

export default function AmboScroll({ enabled }: { enabled: boolean }) {
  const pathname = usePathname() || "";
  const winter = useWinterTheme();
  // The OS setting (prefers-reduced-motion: reduce) and low-power devices both get static artwork.
  const reduced = useReducedMotion();
  const limited = useSyncExternalStore(subscribeConnection, saveResources, serverStillPreference);
  const still = reduced || limited;
  if (!enabled || EMPLOYEE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  if (still) return winter ? <ParkedStill pathname={pathname} /> : (
    <Image className={styles.parked} src={MEDIC} alt=""
      width={760} height={452} unoptimized loading="lazy" />
  );
  return winter ? <WinterDriveBy /> : <DriveBy />;
}

// Give each visitor one pass of 3935 when the footer comes into view.
const SESSION_KEY = "millstadt:ambulance-drive-by-shown:3935";

function DriveBy() {
  const sentinel = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const shown = useRef(false);
  const [driving, setDriving] = useState(false);
  const waiting = useRoadClearance(lane, driving);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || driving || shown.current || typeof IntersectionObserver === "undefined") return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "true") return;
    } catch { /* The component ref also limits play when storage is unavailable. */ }

    let atFooter = false;
    const start = () => {
      if (!atFooter || !isPageVisible() || shown.current) return;
      shown.current = true;
      setDriving(true);
    };
    const stop = observeInView(target, visible => {
      atFooter = visible;
      start();
    }, "0px", .5);
    const unsubscribe = subscribePageVisibility(start);
    return () => { stop(); unsubscribe(); };
  }, [driving]);

  return (
    <>
      <div aria-hidden="true" className={styles.marker} ref={sentinel} />
      {driving && (
        <div aria-hidden="true" ref={lane} className={styles.normalLane}>
          <SoloConvoy waiting={waiting} onFinish={() => setDriving(false)} />
        </div>
      )}
    </>
  );
}

function SoloConvoy({ waiting, onFinish }: { waiting: boolean; onFinish: () => void }) {
  const vehicle = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const visible = usePageVisible();
  const running = loaded && visible && !waiting;
  useEffect(() => {
    const truck = vehicle.current;
    if (!truck) return;
    function measure() {
      if (!truck?.offsetWidth) return;
      truck.style.setProperty("--rotation", wheelTurns(window.innerWidth, truck.offsetWidth) + "turn");
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={vehicle} className={styles.solo} data-drive="3935"
      style={{ animationPlayState: running ? "running" : "paused", "--drive-duration": DRIVE_MS + "ms" } as React.CSSProperties}
      data-moving={loaded ? "true" : undefined}
      onAnimationStart={(event) => {
        if (event.target !== event.currentTarget) return;
        // A failed image request must not use up the visitor's one pass.
        try { sessionStorage.setItem(SESSION_KEY, "true"); } catch { /* Private browsing. */ }
      }}
      onAnimationEnd={(event) => { if (event.target === event.currentTarget) onFinish(); }}>
      <div className={styles.body}>
        <Image className={styles.truck} src={MEDIC} alt="" width={760} height={452}
          unoptimized loading="eager" draggable={false} onLoad={() => setLoaded(true)} onError={onFinish} />
        {loaded && <Medic3935 running={running} />}
      </div>
    </div>
  );
}
