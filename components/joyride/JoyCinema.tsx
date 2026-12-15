"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { playCue } from "@/lib/seasonal/chimneySound";
import { preload } from "../drive-by/passes";
import type Scene from "./JoyScene";
import { DURATION, exits, lineAt } from "./story";
import styles from "../WinterShorts.module.css";

const sounds: [number, string][] = [
  [.25, "start"], [2.49, "hn1"], [2.68, "hn2"], [4.28, "nope"], [5.27, "pop"], [6.18, "landing"],
  ...exits.flatMap((t): [number,string][] => [[t+.35,"pop"],[t+1.3,"landing"]]),
  [16.63,"nope"],[18.25,"beep"],[20.84,"cookie"],[22.05,"pop"],[24.96,"landing"],
  [26.17,"hn2"],[26.81,"pop"],[27.03,"pop"],[27.32,"pop"],[34.57,"end"],
];
const clock = (v: number) => "0:" + String(Math.floor(v)).padStart(2,"0");

export default function JoyCinema({ exit }: { exit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const position = useRef(0);
  const [film, setFilm] = useState<{ Scene: typeof Scene }>();
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const line = lineAt(time);

  // Close while the dialog is still mounted so the browser restores focus to Play.
  useLayoutEffect(() => {
    const el = dialog.current!;
    const old = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    el.showModal();
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      document.documentElement.style.overflow = old;
      void audio.current?.close();
      audio.current = null;
      el.close();
    };
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    const load = async () => {
      const { default: Scene, images } = await import("./JoyScene");
      if (abort.signal.aborted) return;
      const ok = await preload(images, abort.signal);
      if (abort.signal.aborted) return;
      if (!ok) { setFailed(true); return; }
      setFilm({ Scene });
      setPlaying(!document.hidden);
    };
    load().catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [attempt]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      if (dt >= 1/30 - .001) {
        const previous = position.current;
        const next = Math.min(DURATION, previous + Math.min(dt, .12));
        last = now;
        const ctx = audio.current;
        if (ctx?.state === "running") {
          for (const [at, cue] of sounds) if (previous < at && at <= next) playCue(ctx, cue);
        }
        position.current = next;
        setTime(next);
        if (next === DURATION) { setPlaying(false); return; }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function seek(to: number) {
    position.current = to;
    setTime(to);
    if (to === DURATION) setPlaying(false);
  }
  function restart() { seek(0); setPlaying(true); }
  const toggle = () => time >= DURATION ? restart() : setPlaying(!playing);
  async function toggleSound() {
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
      if (audio.current === ctx) setSound(true);
    } catch {
      void audio.current?.close();
      audio.current = null;
      setSound(false);
    }
  }
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="joy-title" aria-describedby="joy-plot"
    onCancel={e => { e.preventDefault(); exit(); }}
    onKeyDown={e => {
      if (e.key === " " && film && !e.repeat && e.target === e.currentTarget) {
        e.preventDefault(); toggle();
      }
    }}>
    <div className={styles.toolbar}>
      <h2 id="joy-title">The Christmas Joyride</h2>
      <button type="button" aria-label="Movie sound effects" aria-pressed={sound} onClick={toggleSound}>
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      <button type="button" aria-label="Close movie" onClick={exit}><X /></button>
    </div>
    <p className="sr-only" id="joy-plot">A holiday cartoon. Millstadt Police pull over 3935. Five medics pile out and sit on the curb. A North Pole Towing elf backs in, hooks up the ambulance and hauls it away. Both officers follow and the whole crew runs after them. The snow globe’s gift thief pops out by the bushes.</p>
    <div className={styles.joyScreen}>
      {film && <film.Scene time={time}/>}
      {!film && (failed ? <div className={styles.intertitle} role="alert">The movie couldn’t load.
        <button type="button" onClick={() => { setFailed(false); setAttempt(v => v+1); }}>Try again</button>
      </div> : <div className={styles.intertitle} role="status">Warming up 3935…</div>)}
      {time >= DURATION && <div className={styles.intertitle}>
        <strong>Happy holidays!</strong>
        <button type="button" onClick={restart}><RotateCcw size={18}/> Watch again</button>
      </div>}
    </div>
    <div className={styles.joyControls}>
      <button type="button" disabled={!film} onClick={toggle} aria-label={playing?"Pause movie":"Play movie"}>{playing?<Pause/>:<Play/>}</button>
      <input type="range" min={0} max={DURATION} step=".1" value={time} aria-label="Seek in the movie"
        aria-valuetext={clock(time)} onChange={e => seek(e.target.valueAsNumber)}/>
      <span>{clock(time)} / {clock(DURATION)}</span>
      <button type="button" disabled={!film} aria-label="Restart movie" onClick={restart}><RotateCcw/></button>
    </div>
    <p className={styles.filmCaption} role="status">{line && <><b>{line.by}</b> {line.text}</>}</p>
  </dialog>;
}
