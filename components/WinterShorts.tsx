"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { playCue } from "@/lib/seasonal/chimneySound";
import { useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import type Scene from "./WinterGabbyGag";
import { AmbulanceBar } from "./AmbulanceBar";
import JoyCinema from "./joyride/JoyCinema";
import styles from "./WinterShorts.module.css";

type Cut = "loading" | "playing" | "paused" | "credits" | "failed";

function Cinema({ exit }: { exit: () => void }) {
  const display = useRef<HTMLDialogElement>(null);
  const set = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const [cast, setCast] = useState<{ PlayScene: typeof Scene; set: HTMLElement; room: HTMLElement }>();
  const audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  const [caption, setCaption] = useState("");
  const cue = useCallback((id: string, text?: string) => {
    if (text) setCaption(text);
    const ctx = audio.current;
    if (ctx?.state === "running") playCue(ctx, id);
  }, []);
  const toggleSound = async () => {
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
      setSound(false);
      return;
    }
    try {
      const ctx = new AudioContext();
      audio.current = ctx;
      await ctx.resume();
      if (audio.current !== ctx) return;
      setSound(true);
      playCue(ctx, "start");
    } catch {
      void audio.current?.close();
      audio.current = null;
      setCaption("Sound unavailable. The movie will continue silently.");
    }
  };
  const [take, setTake] = useState(0);
  const [cut, setCut] = useState<Cut>("loading");

  // Close while the dialog is still mounted so the browser restores focus to Play.
  useLayoutEffect(() => {
    const dialog = display.current!;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    const visibility = () => {
      if (document.hidden) setCut(c => c === "playing" ? "paused" : c);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      void audio.current?.close();
      audio.current = null;
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    let live = true;
    const fail = () => { if (live) { live = false; setCut("failed"); } };
    const limit = window.setTimeout(fail, 16000);
    void import("./WinterGabbyGag").then(async mod => {
      const background = new Image();
      background.src = "/images/winter/kit/living-room/living-room-still.webp";
      await Promise.all([mod.preloadGag(true), background.decode()]);
      if (!live || !set.current || !room.current) return;
      window.clearTimeout(limit);
      setCast({ PlayScene: mod.default, set: set.current, room: room.current });
      setCut(document.hidden ? "paused" : "playing");
    }).catch(fail);
    return () => { live = false; window.clearTimeout(limit); };
  }, [take]);

  const replay = () => { setCut("loading"); setTake(n => n + 1); };
  const toggle = () => setCut(c => c === "playing" ? "paused" : c === "paused" ? "playing" : c);
  return (
    <dialog ref={display} className={styles.dialog} aria-labelledby="chimney-name" aria-describedby="chimney-story"
      onCancel={e => { e.preventDefault(); exit(); }}
      onKeyDown={e => {
        if (e.key === " " && !e.repeat && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); toggle(); }
      }}>
      <div className={styles.toolbar}>
        <h2 id="chimney-name">Santa’s stuck!</h2>
        <span className="sr-only" role="status">{caption}</span>
        <button type="button" aria-label="Movie sound effects" aria-pressed={sound} onClick={toggleSound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button type="button" aria-label="Close movie" onClick={exit}><X /></button>
      </div>
      <div className={styles.screen} data-paused={cut !== "playing"}>
        <aside className={styles.set} ref={set} aria-hidden="true">
          <div ref={room} className={styles.room}>
            <i className={styles.tv} />
            <i className={styles.hearth} />
          </div>
          {cast && cut !== "loading" && cut !== "failed" &&
            <cast.PlayScene key={take} aside={cast.set} room={cast.room} cinema onCue={cue} paused={cut === "paused"} onDone={() => setCut("credits")} />}
        </aside>
        {cut === "loading" && <span role="status" className={styles.intertitle}>Getting the crew ready…</span>}
        {cut === "credits" && <div className={styles.intertitle}>
          <strong>Happy holidays!</strong><small>From all of us at Millstadt EMS</small>
          <button type="button" onClick={replay}><RotateCcw size={18} />Watch again</button>
        </div>}
        {cut === "failed" && <div role="alert" className={styles.intertitle}>The scene couldn’t load.
          <button type="button" onClick={replay}>Try again</button></div>}
      </div>
      <div className={styles.bottom}>
        <span id="chimney-story">Gabby has one job. Get Santa out of the chimney before the next call.</span>
        {(cut === "playing" || cut === "paused") && <>
          <button type="button" onClick={replay} aria-label="Restart movie"><RotateCcw /></button>
          <button type="button" onClick={toggle} aria-label={cut === "paused" ? "Resume movie" : "Pause movie"}>
            {cut === "paused" ? <Play /> : <Pause />}
          </button>
        </>}
      </div>
    </dialog>
  );
}

export default function WinterShorts() {
  const [open, setOpen] = useState<"chimney" | "joyride" | null>(null);
  useEffect(() => {
    // The seasonal strip mounts after the initial fragment navigation.
    if (location.hash !== "#christmas-joyride") return;
    const id = requestAnimationFrame(() => document.getElementById("christmas-joyride")?.scrollIntoView({ block: "center" }));
    return () => cancelAnimationFrame(id);
  }, []);
  const timeout = useSnowballTimeout();
  return (
    <section className={styles.shorts} aria-label="Holiday animations" data-no-trinkets="">
      <div className="wrap">
        <h2>Christmas at the station</h2>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen("chimney")}>
          <span className={styles.gabby} aria-hidden="true" />
          <span><small>Play the short</small>Santa’s stuck!</span><Play size={18} fill="currentColor" />
        </button>
        <button type="button" id="christmas-joyride" className={styles.joyButton} aria-haspopup="dialog" onClick={() => setOpen("joyride")}>
          <span className={styles.joyArt} aria-hidden="true"><AmbulanceBar art="classic" /></span>
          <span><small>Play the short</small>The Christmas Joyride</span><Play size={18} fill="currentColor" />
        </button>
        <button type="button" disabled={timeout} onClick={() => {
          window.dispatchEvent(new Event("mems:play-ladder-rescue"));
        }}>
          <span className={styles.ladder} aria-hidden="true" />
          <span><small>{timeout ? "End time out to play" : "Send Ladder 3919"}</small>Rescue the crew</span><Play size={18} fill="currentColor" />
        </button>
      </div>
      {open === "chimney" && createPortal(<Cinema exit={() => setOpen(null)} />, document.body)}
      {open === "joyride" && createPortal(<JoyCinema exit={() => setOpen(null)} />, document.body)}
    </section>
  );
}
