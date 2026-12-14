"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import { allCrewHanging, restoreCrew, subscribeCrewDown } from "./WinterRoofline";
import styles from "./WinterPullStation.module.css";

// The wall switch and the home-page play control start the same fictional
// rescue. Only the play action loads its code and restores any missing crew.
const loadRescue = () => import("./WinterLadderRescue");
type Rescue = Awaited<ReturnType<typeof loadRescue>>["default"];
const playEvent = "mems:play-ladder-rescue";

type Stage = "idle" | "armed" | "alarm" | "rescue";
const noBody = () => null;
const bodyOnClient = () => document.body;
const noSubscription = () => () => {};

function previewMode(): "now" | "still" | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") !== "ve") return null;
    const mode = params.get("pull-preview");
    return mode === "now" || mode === "still" ? mode : null;
  } catch { return null; }
}

/** Gradients, the glow and the soft shadow (each drawing gets its own ids). */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`mems-ps-red-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2523f" />
        <stop offset=".38" stopColor="#d01d17" />
        <stop offset="1" stopColor="#780a08" />
      </linearGradient>
      <linearGradient id={`mems-ps-frame-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9e2d2" />
        <stop offset=".5" stopColor="#a49a88" />
        <stop offset="1" stopColor="#d8cfbd" />
      </linearGradient>
      <linearGradient id={`mems-ps-glass-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1d1416" />
        <stop offset=".45" stopColor="#070506" />
        <stop offset="1" stopColor="#140d0f" />
      </linearGradient>
      <linearGradient id={`mems-ps-lens-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6f3ea" />
        <stop offset="1" stopColor="#c9cfd2" />
      </linearGradient>
      <filter id={`mems-ps-glow-${id}`} x="-40%" y="-80%" width="180%" height="260%">
        <feGaussianBlur stdDeviation="1.1" result="soft" />
        <feMerge><feMergeNode in="soft" /><feMergeNode in="soft" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id={`mems-ps-shadow-${id}`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.3" />
      </filter>
    </defs>
  );
}

/** The horn/strobe: red housing, FIRE, and the clear strobe lens (24 x 13, its left edge at x). */
function Horn({ id, x }: { id: string; x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y=".5" width="24" height="13" rx="2.1" fill={`url(#mems-ps-red-${id})`} stroke="#2b0605" strokeWidth=".9" />
      <path d="M2.3 2.8h19.4" stroke="#ffb2a2" strokeWidth=".5" strokeLinecap="round" opacity=".6" />
      <text x="12" y="6.9" textAnchor="middle" className={styles.hornWord}>FIRE</text>
      <rect x="2.8" y="8.1" width="18.4" height="3.9" rx=".9" fill={`url(#mems-ps-lens-${id})`} stroke="#5b5452" strokeWidth=".45" />
      <rect className={styles.lens} x="2.8" y="8.1" width="18.4" height="3.9" rx=".9" />
      <path d="M3.9 9h7" stroke="#fff" strokeWidth=".55" strokeLinecap="round" opacity=".8" />
    </g>
  );
}

/** The pull station itself: die-cast red body, FIRE / ALARM and the white pull-down handle (26 x 36.4). */
function PullBox({ id, x, y, scale = 1 }: { id: string; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="0" y="0" width="26" height="36.4" rx="2.6" fill={`url(#mems-ps-red-${id})`} stroke="#2b0605" strokeWidth="1" />
      <rect x="1.6" y="1.6" width="22.8" height="33.2" rx="1.8" fill="none" stroke="#ff8f7d" strokeWidth=".55" opacity=".55" />
      <circle cx="13" cy="2.6" r=".85" fill="#d9d2c6" stroke="#4a3b35" strokeWidth=".35" />
      <circle cx="13" cy="34" r=".85" fill="#d9d2c6" stroke="#4a3b35" strokeWidth=".35" />
      <text x="13" y="9.2" textAnchor="middle" className={styles.stationWord}>FIRE</text>
      <rect x="3.2" y="11.3" width="19.6" height="11.8" rx="1.6" fill="#3e0605" stroke="#1e0302" strokeWidth=".6" />
      <g className={styles.handle}>
        <rect x="4.4" y="12.3" width="17.2" height="5.4" rx="1.3" fill="#fbf6ec" stroke="#3a1a14" strokeWidth=".55" />
        <text x="13" y="16.35" textAnchor="middle" className={styles.handleWord}>PULL</text>
      </g>
      <text x="13" y="31.3" textAnchor="middle" className={styles.stationWordSmall}>ALARM</text>
      <path d="M1.2 3.5c.2-1.6 1-2.4 2.6-2.6" stroke="#fff" strokeWidth=".7" opacity=".55" fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function WinterPullStation() {
  const marker = useRef<HTMLSpanElement>(null);
  const [room, setRoom] = useState<HTMLElement | null>(null);
  const body = useSyncExternalStore<HTMLElement | null>(noSubscription, bodyOnClient, noBody);
  const hanging = useSyncExternalStore(subscribeCrewDown, allCrewHanging, () => false);
  const timeout = useSnowballTimeout();
  const [run, setRun] = useState<"alarm" | "rescue" | null>(null);
  const [reduced, setReduced] = useState(false);
  const [strobe, setStrobe] = useState(false);
  const [status, setStatus] = useState("");
  const [RescueScene, setScene] = useState<Rescue | null>(null);
  const [played, setPlayed] = useState(false);
  const previewed = useRef(false);
  const busy = useRef(false);
  // pull-preview=still rehearses the reduced-motion rescue.
  const [forceStill, setForceStill] = useState(false);

  // The room picture lives in the music player beside this marker; follow it as it comes and goes.
  useEffect(() => {
    const stage = marker.current?.parentElement;
    if (!stage) return;
    const find = () => setRoom(stage.querySelector<HTMLElement>("[data-living-room]"));
    find();
    const watch = new MutationObserver(find);
    watch.observe(stage, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  const stage: Stage = run ?? (timeout ? "idle" : "armed");
  const pulled = Boolean(run);
  const lit = stage === "armed";
  const finish = useCallback((message: string) => {
    busy.current = false;
    setStrobe(false);
    setRun(null);
    setForceStill(false);
    setStatus(message);
  }, []);

  useEffect(() => {
    if (!pulled) return;
    window.dispatchEvent(new CustomEvent("mems:ladder-screen", { detail: true }));
    const main = document.getElementById("main-content");
    const prior = main?.inert;
    if (main) main.inert = true;
    const leave = () => {
      if (window.scrollY > 45) finish("Ladder rescue stopped. Play again anytime.");
    };
    window.addEventListener("scroll", leave, { passive: true });
    return () => {
      if (main) main.inert = Boolean(prior);
      window.removeEventListener("scroll", leave);
      window.dispatchEvent(new CustomEvent("mems:ladder-screen", { detail: false }));
    };
  }, [pulled, finish]);

  const pull = useCallback(() => {
    if (busy.current) return;
    if (timeout) {
      setStatus("Resume winter animations to play the ladder rescue.");
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    busy.current = true;
    if (!allCrewHanging()) restoreCrew({ preserveUnlock: true });
    setRun("alarm");
    setStrobe(true);
    setStatus("Santa is bringing Ladder 3919 to rescue the Millstadt EMS crew from the Christmas lights.");
  }, [timeout]);

  useEffect(() => {
    const stop = () => { if (busy.current) finish("Ladder rescue stopped. Play again anytime."); };
    const key = (event: KeyboardEvent) => {
      if (busy.current && event.key === "Escape" && !event.defaultPrevented &&
          !document.querySelector('dialog[open],[aria-modal="true"],[aria-controls="site-navigation-panel"][aria-expanded="true"]')) stop();
    };
    window.addEventListener(playEvent, pull);
    window.addEventListener("mems:stop-ladder-rescue", stop);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(playEvent, pull);
      window.removeEventListener("mems:stop-ladder-rescue", stop);
      window.removeEventListener("keydown", key);
    };
  }, [pull, finish]);

  useEffect(() => {
    if (run !== "alarm" || RescueScene) return;
    let live = true;
    void loadRescue().then(module => {
      if (live) setScene(() => module.default);
    }, () => {
      if (live) finish("Ladder 3919 couldn’t load. Select Ladder rescue to try again.");
    });
    return () => { live = false; };
  }, [run, RescueScene, finish]);

  // Restore handlers mount after a fresh route or when a player asks to
  // replay. Once the scene starts, its own crew changes must not unmount it.
  useEffect(() => {
    if (run !== "alarm" || timeout || (RescueScene && hanging)) return;
    const timer = window.setTimeout(() => finish("The crew isn’t ready. Try Ladder rescue again."), 12000);
    return () => window.clearTimeout(timer);
  }, [run, timeout, RescueScene, hanging, finish]);

  useEffect(() => {
    const mode = previewMode();
    if (!mode || previewed.current || !lit || !hanging) return;
    const timer = window.setTimeout(() => {
      previewed.current = true;
      setForceStill(mode === "still");
      pull();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [lit, hanging, pull]);

  const phase = useCallback((next: "start" | "parked" | "done" | "unavailable", count?: number) => {
    if (next === "start") setRun("rescue");
    else if (next === "parked") setStrobe(false);
    else if (next === "unavailable") finish("Ladder 3919 couldn’t get into position. Try Ladder rescue again.");
    else {
      setPlayed(true);
      finish(`Santa brought ${count ?? 0} crew members down from the lights. Replay the ladder rescue anytime.`);
    }
  }, [finish]);

  const station = (
    <span className={styles.station} data-state={stage} data-strobe={strobe || undefined} data-still={reduced || forceStill || undefined}>
      {/* The strobe's flash on the wallpaper. */}
      <i className={styles.flash} aria-hidden="true" />
      <i className={styles.halo} aria-hidden="true" />
      {/* Wide: the sign over the pull station (desktops, tablets, phones on their side). */}
      <svg className={`${styles.art} ${styles.artWide}`} viewBox="0 0 56 78" aria-hidden="true">
        <Defs id="w" />
        {/* Contact shadows on the wall. */}
        <g fill="#1a0504" opacity=".55" filter="url(#mems-ps-shadow-w)">
          <rect x="17.4" y="2" width="24" height="14" rx="2.4" />
          <rect x="2.6" y="18" width="54" height="21" rx="2" />
          <rect x="16.6" y="43" width="26.4" height="36" rx="3" />
        </g>
        <Horn id="w" x={16} />
        {/* The sign: a black glass panel in a brushed frame. */}
        <rect x="1" y="16" width="54" height="21" rx="1.6" fill="url(#mems-ps-frame-w)" stroke="#3a2f27" strokeWidth=".8" />
        <rect x="2.9" y="17.9" width="50.2" height="17.2" rx=".8" fill="url(#mems-ps-glass-w)" />
        <g className={styles.words} filter={lit || pulled ? "url(#mems-ps-glow-w)" : undefined}>
          <text x="28" y="25.5" textAnchor="middle" className={styles.word}>{pulled ? "LADDER" : played ? "REPLAY" : "LADDER"}</text>
          <text x="28" y="33.4" textAnchor="middle" className={styles.word}>{pulled ? "3919" : "RESCUE"}</text>
        </g>
        <path d="M4 19.2c15-.9 32-.9 48 0" stroke="#fff" strokeWidth=".5" opacity=".18" fill="none" />
        <PullBox id="w" x={15} y={41} />
      </svg>
      {/* Tall: phones, where the crew hang over nearly all of the little room. The station fits the
          gap between Braeden and Dylan, with its sign standing on end like a neon shop sign. */}
      <svg className={`${styles.art} ${styles.artTall}`} viewBox="0 0 36 138" aria-hidden="true">
        <Defs id="t" />
        <g fill="#1a0504" opacity=".55" filter="url(#mems-ps-shadow-t)">
          <rect x="7.4" y="2" width="24" height="14" rx="2.4" />
          <rect x="2.6" y="17" width="34" height="78" rx="2" />
          <rect x="5.2" y="98" width="29.6" height="41" rx="3" />
        </g>
        <Horn id="t" x={6} />
        <rect x="1" y="15" width="34" height="78" rx="1.8" fill="url(#mems-ps-frame-t)" stroke="#3a2f27" strokeWidth=".8" />
        <rect x="2.9" y="16.9" width="30.2" height="74.2" rx="1" fill="url(#mems-ps-glass-t)" />
        <g className={styles.words} filter={lit || pulled ? "url(#mems-ps-glow-t)" : undefined}>
          {/* Read top to bottom: the first line stands on the right. */}
          <g transform="translate(18 54) rotate(90)">
            <text x="0" y="-2" textAnchor="middle" className={styles.wordTall} textLength={pulled ? 52 : 60} lengthAdjust="spacingAndGlyphs">{pulled ? "LADDER" : played ? "REPLAY" : "LADDER"}</text>
            <text x="0" y="11.4" textAnchor="middle" className={styles.wordTall} textLength={pulled ? 70 : 68} lengthAdjust="spacingAndGlyphs">{pulled ? "3919" : "RESCUE"}</text>
          </g>
        </g>
        <path d="M4.2 18.4c8.8-.7 18.8-.7 27.6 0" stroke="#fff" strokeWidth=".5" opacity=".18" fill="none" />
        <PullBox id="t" x={3.7} y={96} scale={1.1} />
      </svg>
      {/* The pointer's target (the room picture is decorative and hidden from assistive tech; the
          keyboard and screen readers use the button beside the banner below). */}
      {lit && <button type="button" className={styles.pull} onClick={pull} tabIndex={-1} aria-hidden="true" data-pull-station="" data-snow-own-click=""
        title={played ? "Replay Santa’s ladder rescue" : "Play Santa’s ladder rescue"} />}
    </span>
  );

  return (<>
    <span ref={marker} hidden />
    {pulled && body && createPortal(<div aria-hidden="true" data-ladder-stage="" className={styles.night} />, body)}
    {room && !pulled && <button type="button" className={styles.keyboardPull}
      disabled={timeout} data-snow-own-click="" onClick={pull}>
      {played ? "Replay ladder rescue" : "Play Santa’s ladder rescue"}
    </button>}
    {room && createPortal(station, room)}
    {body && createPortal(<span role="status" className={styles.announcement}>{status}</span>, body)}
    {pulled && RescueScene && (run === "rescue" || hanging) && (
      <RescueScene still={reduced || forceStill} onPhase={phase} />
    )}
  </>);
}
