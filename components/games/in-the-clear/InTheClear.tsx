"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CircleHelp,
  House,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { createPad, type PadAction } from "@/components/epi-route/gamepad";
import { jokes, lines, menu, title } from "@/lib/games/in-the-clear/copy";
import { createGame, press, step, touch, type Deck, type Game } from "@/lib/games/in-the-clear/rules";
import { gestures, keys } from "./input";
import { createScene } from "./scene";
import { createSound } from "./sound";
import s from "./game.module.css";

const storage = "mems.in-the-clear.v1";
type Overlay = "title" | "help" | "game" | "pause" | "countdown" | "end";
type Action = "start" | "slow" | "kenny" | "jen" | "home" | "help" | "back" | "mute" | "pause";
const initial = {
  overlay: "title" as Overlay,
  slow: false,
  jen: false,
  muted: false,
  best: 0,
  ready: false,
  ephemeral: false,
  count: 3,
  announcement: "",
};

function readPreferences() {
  let normal = 0,
    slowBest = 0,
    deck: Deck | undefined,
    muted = false,
    jen = false,
    slow = false;
  try {
    const data = JSON.parse(localStorage.getItem(storage) || "{}");
    if (Number.isSafeInteger(data.normal) && data.normal >= 0) normal = data.normal;
    if (Number.isSafeInteger(data.slowBest) && data.slowBest >= 0) slowBest = data.slowBest;
    muted = data.muted === true;
    slow = data.slow === true;
    jen = data.jen === true;
    const d = data.deck;
    const valid = (x: number) => Number.isInteger(x) && x >= 0 && x < jokes.length;
    if (
      d &&
      Number.isInteger(d.intro) &&
      d.intro >= 0 &&
      d.intro <= 5 &&
      (d.last === -1 || valid(d.last)) &&
      Array.isArray(d.bag) &&
      d.bag.length <= jokes.length &&
      d.bag.every(valid) &&
      new Set(d.bag).size === d.bag.length
    )
      deck = d;
  } catch {
    /* An old or inaccessible save must never block the start button. */
  }
  return { normal, slowBest, deck, muted, jen, slow };
}

function attach(root: HTMLElement, canvas: HTMLCanvasElement, publish: (ui: typeof initial) => void) {
  const prefs = readPreferences();
  const scene = createScene(canvas);
  const sound = createSound();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let game: Game | undefined;
  let ui = {
    ...initial,
    jen: prefs.jen,
    slow: prefs.slow,
    muted: prefs.muted,
    best: prefs.slow ? prefs.slowBest : prefs.normal,
  };
  let away = false,
    autoResume = false,
    alive = true,
    frame = 0;
  let countdown = 0,
    previous = 0,
    remaining = 0;
  let lastMode: Game["mode"] | undefined;

  function show(diff: Partial<typeof initial>) {
    ui = { ...ui, ...diff };
    publish(ui);
  }
  function save() {
    if (game) {
      prefs.deck = game.deck;
      const slot = prefs.slow ? "slowBest" : "normal";
      prefs[slot] = Math.max(prefs[slot], game.score);
    }
    try {
      localStorage.setItem(storage, JSON.stringify(prefs));
    } catch {
      if (!ui.ephemeral) show({ ephemeral: true });
    }
  }
  function paint() {
    if (game) scene.draw(game, ui.jen, calm.matches, ui.best, ui.slow);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3600000 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    paint();
  }
  function flush() {
    if (!game) return;
    sound.update(game.tick, game.hop?.row ?? game.row, game.charge === "up", game.mode === "play", ui.slow);
    for (const cue of game.cues) sound.cue(cue);
    game.cues.length = 0;
    if (lastMode === game.mode) return;
    lastMode = game.mode;
    // Skipping the last comic can go directly to the schedule between frames.
    if (game.mode === "end") paint();
    const line = jokes[game.joke];
    if (game.mode === "catch" || game.mode === "end" || game.mode === "trip") save();
    show({
      announcement:
        game.mode === "catch"
          ? [line[0], line[1], line[3]].filter(Boolean).join(" ")
          : game.mode === "end"
            ? [lines.hired, lines.points, game.score, lines.from, lines.roles[game.nurse]].join(" ")
            : game.mode === "iv"
              ? lines.aim
              : game.mode === "handoff"
                ? [lines.stage, game.level, lines.levels[Math.min(game.level, 9)]].join(" ")
                : "",
      overlay: game.mode === "end" ? "end" : "game",
    });
  }
  function resume() {
    countdown = 3000;
    previous = performance.now();
    show({ overlay: "countdown", count: 3 });
  }
  function dispatch(action: Action) {
    if (away) return;
    sound.unlock();
    if (action === "mute") {
      prefs.muted = !ui.muted;
      show({ muted: prefs.muted });
      sound.mute(ui.muted || ui.overlay === "pause" || ui.overlay === "countdown");
      if (!ui.muted) sound.unlock();
      if (ui.overlay === "game" || ui.overlay === "end") canvas.focus({ preventScroll: true });
      save();
      return;
    }
    if (ui.overlay === "help") {
      if (action === "back" || action === "pause") show({ overlay: game ? "pause" : "title" });
      return;
    }
    if (action === "help") {
      show({ overlay: "help" });
      return;
    }
    if (action === "home") {
      save();
      game = undefined;
      sound.mute(true);
      sound.mute(ui.muted);
      show({ overlay: "title", announcement: "", best: ui.slow ? prefs.slowBest : prefs.normal });
      return;
    }
    if (action === "pause" || action === "back") {
      if (ui.overlay === "pause") resume();
      else if (ui.overlay === "game" || ui.overlay === "countdown") {
        show({ overlay: "pause" });
        sound.mute(true);
        save();
      } else if (ui.overlay === "end") dispatch("home");
      return;
    }
    if (action === "start" && ui.ready && (ui.overlay === "title" || ui.overlay === "end")) {
      game = createGame(crypto.getRandomValues(new Uint32Array(1))[0], 1, prefs.deck);
      previous = performance.now();
      remaining = 0;
      lastMode = undefined;
      show({ overlay: "game", best: ui.slow ? prefs.slowBest : prefs.normal });
      sound.mute(ui.muted);
      flush();
      paint();
      canvas.focus({ preventScroll: true });
    } else if (ui.overlay === "title" && action !== "start") {
      if (action === "slow") prefs.slow = !prefs.slow;
      else prefs.jen = action === "jen";
      show({ jen: prefs.jen, slow: prefs.slow, best: prefs.slow ? prefs.slowBest : prefs.normal });
      save();
    }
  }

  function control(key: PadAction) {
    if (away) return;
    if (key === "mute" || key === "back" || key === "pause") return dispatch(key);
    if (key === "confirm" && (ui.overlay === "game" || ui.overlay === "countdown")) return dispatch("pause");
    if (key === "throwLeft" || key === "throwRight") return;
    if (ui.overlay === "game" && game) {
      sound.unlock();
      press(game, key === "throw" || key === "confirm" ? "skip" : key);
      flush();
    } else if (ui.overlay !== "countdown") {
      const options = Array.from(root.querySelectorAll<HTMLElement>("[data-choice]:not(:disabled)"));
      const selected = options.findIndex((el) => el === document.activeElement);
      if (key === "throw" || key === "confirm") {
        (options[selected] ?? root.querySelector<HTMLElement>("[data-primary]"))?.click();
      } else if (ui.overlay === "help" && (key === "down" || key === "up")) {
        root.querySelector("[data-tips]")?.scrollBy(0, key === "up" ? -100 : 100);
      } else if (options.length) {
        const change = key === "left" || key === "up" ? -1 : 1;
        options[(selected + change + options.length) % options.length].focus();
      }
    }
  }
  const pad = createPad(control);
  function keyboard(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    const accepts = key === "enter" || key === " ";
    if (accepts && e.target instanceof Element && e.target.closest("button,a")) {
      if (e.repeat) e.preventDefault();
      return;
    }
    const cmd =
      key === "m"
        ? "mute"
        : key === "p"
          ? "pause"
          : key === "escape"
            ? "back"
            : accepts
              ? "throw"
              : keys[key];
    if (!cmd) return;
    e.preventDefault();
    if (!e.repeat) control(cmd);
  }
  const stopGestures = gestures(canvas, () => {
    if (away || !game || ui.overlay !== "game") return;
    sound.unlock();
    canvas.focus({ preventScroll: true });
    if (game.mode !== "play") {
      press(game, "skip");
      flush();
      return;
    }
    const steer = touch(game);
    flush();
    if (steer)
      return (direction) => {
        if (!away && ui.overlay === "game") steer(direction);
      };
  });
  function leave() {
    if (away) return;
    away = true;
    pad.reset();
    sound.mute(true);
    autoResume = ui.overlay === "game" || ui.overlay === "countdown";
    if (autoResume) {
      show({ overlay: "pause" });
      save();
    }
  }
  function arrive() {
    if (!away || document.hidden) return;
    away = false;
    pad.reset();
    previous = performance.now();
    if (autoResume) {
      autoResume = false;
      resume();
    } else sound.mute(ui.muted || ui.overlay === "pause");
  }
  function visibility() {
    if (document.hidden) leave();
    else arrive();
  }
  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (away) return;
    const dt = Math.max(0, now - previous);
    previous = now;
    pad.poll();
    if (ui.overlay === "countdown") {
      countdown -= dt;
      if (countdown <= 0) {
        sound.mute(ui.muted);
        sound.unlock();
        show({ overlay: "game" });
        canvas.focus({ preventScroll: true });
      } else if (ui.count !== Math.ceil(countdown / 1000)) show({ count: Math.ceil(countdown / 1000) });
      return;
    }
    if (ui.overlay !== "game" || !game) return;
    // Fractional ticks survive across frames, including at 30 and 120 Hz.
    remaining += Math.min(dt, 200) * (ui.slow ? 42 : 60);
    if (remaining < 1000) return;
    while (remaining >= 1000 && game.mode !== "end") {
      remaining -= 1000;
      step(game);
      flush();
    }
    paint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  sound.mute(ui.muted);
  publish(ui);
  void scene.ready.then(() => {
    if (alive) show({ ready: true });
  });
  window.addEventListener("keydown", keyboard);
  window.addEventListener("blur", leave);
  window.addEventListener("focus", arrive);
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", arrive);
  document.addEventListener("visibilitychange", visibility);
  frame = requestAnimationFrame(render);
  return {
    dispatch,
    dispose() {
      alive = false;
      if (game) save();
      cancelAnimationFrame(frame);
      observer.disconnect();
      stopGestures();
      scene.dispose();
      sound.dispose();
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", arrive);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", arrive);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}

export default function InTheClear() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const runtime = useRef<ReturnType<typeof attach> | null>(null);
  const [ui, setUi] = useState(initial);
  useEffect(() => {
    const game = attach(root.current!, canvas.current!, setUi);
    runtime.current = game;
    return () => {
      runtime.current = null;
      game.dispose();
    };
  }, []);
  const run = (action: Action) => runtime.current?.dispatch(action);
  const sound = ui.muted ? menu.unmute : menu.mute;
  const titleScreen = ui.overlay === "title";
  const paused = ui.overlay === "pause";
  const tips = ui.overlay === "help";
  return (
    <div ref={root} className={s.stage}>
      <canvas ref={canvas} aria-label={title} tabIndex={-1} className={s.canvas} />
      <span aria-live="polite" className="sr-only">
        {ui.announcement}
      </span>
      {titleScreen && (
        <div className={s.cabinet}>
          <Link className={s.arcade} href="/games" prefetch={false}>
            <ArrowLeft size={18} />
            {menu.arcade}
          </Link>
          <div className={s.layout}>
            <div className={s.poster}>
              <Image
                src="/games/in-the-clear/cover.webp"
                width={1672}
                height={941}
                alt={menu.alt}
                priority
                unoptimized
              />
            </div>
            <div className={s.brand}>
              <div className={s.agency}>
                <Image src="/images/millstadt-ems/logo.png" width={65} height={58} alt="" unoptimized />
                {menu.agency}
              </div>
              <h1>{title}</h1>
              <p>{menu.tagline}</p>
            </div>
            <div className={s.choices}>
              <div className={s.crew} role="group" aria-label={menu.crew}>
                {(["kenny", "jen"] as const).map((id, i) => (
                  <button
                    data-choice=""
                    type="button"
                    key={id}
                    onClick={() => run(id)}
                    aria-pressed={ui.jen === !!i}
                  >
                    <Image
                      src={"/games/in-the-clear/" + id + ".webp"}
                      width={72}
                      height={84}
                      alt=""
                      unoptimized
                    />
                    {menu.medics[i]}
                    <Check size={18} />
                  </button>
                ))}
              </div>
              <div className={s.record}>
                <button data-choice="" type="button" aria-pressed={ui.slow} onClick={() => run("slow")}>
                  <i />
                  <Moon size={16} />
                  {menu.slow} <small>{menu.pace}</small>
                </button>
                <span>
                  <Trophy size={16} />
                  {menu.best} <b>{ui.best.toLocaleString("en-US")}</b>
                </span>
              </div>
              <button
                data-choice=""
                data-primary=""
                className={s.go}
                disabled={!ui.ready}
                type="button"
                onClick={() => run("start")}
              >
                <Play fill="currentColor" size={22} />
                {ui.ready ? menu.start : menu.loading}
              </button>
              <button className={s.learn} data-choice="" type="button" onClick={() => run("help")}>
                <CircleHelp size={18} />
                {menu.help}
              </button>
              {ui.ephemeral && <small>{menu.unavailable}</small>}
            </div>
          </div>
        </div>
      )}
      {(tips || paused) && (
        <div className={s.veil}>
          <section className={s.sheet}>
            <h2>{tips ? menu.help : menu.paused}</h2>
            {tips ? (
              <>
                <div data-tips="" className={s.tips} tabIndex={0}>
                  {menu.instructions.map(([name, detail]) => (
                    <p key={name}>
                      <b>{name}</b>
                      {detail}
                    </p>
                  ))}
                  <small>{menu.emtala}</small>
                </div>
                <button
                  type="button"
                  data-choice=""
                  data-primary=""
                  className={s.go}
                  onClick={() => run("back")}
                >
                  <ArrowLeft size={21} />
                  {menu.back}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-choice=""
                  data-primary=""
                  className={s.go}
                  onClick={() => run("pause")}
                >
                  <Play fill="currentColor" />
                  {menu.resume}
                </button>
                <button data-choice="" type="button" onClick={() => run("help")}>
                  <CircleHelp />
                  {menu.help}
                </button>
                <button data-choice="" type="button" onClick={() => run("home")}>
                  <House />
                  {menu.quit}
                </button>
              </>
            )}
          </section>
        </div>
      )}
      {ui.overlay === "countdown" && (
        <div className={s.veil}>
          <div className={s.count} role="status">
            {menu.ready}
            <b>{ui.count}</b>
          </div>
        </div>
      )}
      {ui.overlay === "end" && (
        <div className={s.end}>
          <button type="button" data-choice="" data-primary="" className={s.go} onClick={() => run("start")}>
            <RotateCcw />
            {menu.again}
          </button>
          <button
            type="button"
            data-choice=""
            aria-label={menu.home}
            title={menu.home}
            onClick={() => run("home")}
          >
            <House />
          </button>
        </div>
      )}
      <div className={s.hud}>
        <button type="button" aria-label={sound} title={sound} onClick={() => run("mute")}>
          {ui.muted ? <VolumeX /> : <Volume2 />}
        </button>
        {ui.overlay === "game" && (
          <button type="button" aria-label={menu.pause} title={menu.pause} onClick={() => run("pause")}>
            <Pause fill="currentColor" />
          </button>
        )}
      </div>
    </div>
  );
}
