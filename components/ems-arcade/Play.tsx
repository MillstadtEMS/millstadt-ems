"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ChevronLeft,
  Coffee,
  Pause,
  Play as Start,
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowDown,
  ArrowUp,
  Crosshair,
} from "lucide-react";
import { titles, type Game } from "@/lib/ems-arcade/rules";
import { drawCrew, loadCrew } from "./scene-crew";
import { sceneText } from "./copy";
import { blank, controller, read, save, type Controls, type Result } from "./controller";
import { looks } from "./audio";
import { words as w } from "./copy";
import Brand from "./Brand";
import css from "./play.module.css";

function Crew({ i, winter }: { i: number; winter: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    void loadCrew(i).then(() => {
      const c = el.current?.getContext("2d");
      if (!live || !c) return;
      c.clearRect(0, 0, 168, 152);
      drawCrew(c, i, 84, 152, 149, winter);
    });
    return () => {
      live = false;
    };
  }, [i, winter]);
  return <canvas width={168} height={152} aria-hidden ref={el} />;
}

function Report({ r, again }: { r: Result; again: () => void }) {
  const unit = w.ft;
  return (
    <section className={css.report} data-result="" aria-live="polite">
      <div className={css.eyebrow}>{w.report}</div>
      <h2>
        {r.score.toLocaleString("en-US")} <small>{unit}</small>
      </h2>
      <strong>
        {w.best} {Math.max(r.score, r.previous).toLocaleString("en-US")} ·{" "}
        {r.score > r.previous
          ? w.record
          : r.score === r.previous
            ? w.tied
            : (r.previous - r.score).toLocaleString("en-US") +
              " " +
              w.ft +
              " " +
              w.short}
      </strong>
      {r.flight && (
        <div className={css.stats}>
          <span><b>{r.flight.hits}</b>{r.flight.hits === 1 ? "Hit" : "Hits"}</span>
          <span><b>{r.flight.mph} mph</b>Top speed</span>
          <span><b>{r.flight.height} ft</b>Peak height</span>
        </div>
      )}
      <p>{r.line}</p>
      <button data-again="" onClick={() => again()} className={css.primary}>
        <RotateCcw size={22} />
        {w.again}
      </button>
      <small>{w.shift}</small>
      <small>{w.device}</small>
    </section>
  );
}

export default function Play({ game, winter }: { game: Game; winter: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const score = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const ctrl = useRef<Controls | null>(null);
  const [ui, setUi] = useState(blank);
  const [crew, setCrew] = useState(0);
  const [muted, setMuted] = useState(() => read("muted") === "1");
  const [keyboard, setKeyboard] = useState(() => matchMedia("(pointer:fine)").matches);
  const opts = useRef<Parameters<typeof controller>[5]>({ winter, crew, muted });
  useEffect(() => {
    Object.assign(opts.current, { winter, crew, muted });
  }, [winter, crew, muted]);
  useEffect(() => {
    const driver = controller(
      game,
      canvas.current!,
      () => score.current,
      () => meter.current,
      setUi,
      opts.current,
    );
    ctrl.current = driver;
    const key = () => setKeyboard(true);
    const pointer = (e: PointerEvent) => setKeyboard(e.pointerType === "mouse");
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", pointer);
    return () => {
      driver.dispose();
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", pointer);
    };
  }, [game]);
  const theme = looks[winter ? "winter" : "normal"];
  const { active, paused, result, best } = ui;
  const hint = keyboard ? w.keyHint : w.hint;
  const toggle = () => {
    save("muted", muted ? 0 : 1);
    opts.current.muted = !muted;
    setMuted(!muted);
    ctrl.current?.unlock();
  };
  const action = ui.ride ? w.ride : ui.dive ? w.dive : ui.coffee ? w.coffee : ui.refill ? w.one : w.refill;
  const sound = muted ? w.sound : w.silent;
  return (
    <div
      className={css.stage}
      data-game={game}
      style={{ "--panel": theme.panel, "--ink": theme.ink, "--trim": theme.trim } as CSSProperties}
    >
      <canvas ref={canvas} className={css.world} aria-label={titles[game] + ". " + hint} />
      <header className={css.head}>
        <Link href="/games" aria-label={w.home} className={css.logo}>
          <ChevronLeft />
          <span>
            <Brand />
          </span>
        </Link>
        <div className={css.numbers}>
          {active && !result ? (
            <b>
              <span ref={score}>0</span> {w.ft}
            </b>
          ) : null}
          <small>{w.best} {best.toLocaleString("en-US")} {w.ft}</small>
        </div>
        <div className={css.tools}>
          <button onClick={toggle} aria-label={sound} title={sound}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          {!result && (
            <button
              data-pause=""
              aria-label={paused ? w.resume : w.pause}
              onClick={() => (paused ? ctrl.current?.resume() : ctrl.current?.pause())}
            >
              {paused ? <Start /> : <Pause />}
            </button>
          )}
        </div>
      </header>
      {!active && !result && (
        <div className={css.intro}>
          <h1>{titles[game]}</h1>
          <p>{w.intro}</p>
        </div>
      )}
      {!result && !paused ? (
        <div className={css.deck}>
          {!active && (
            <div className={css.roster} role="group" aria-label={w.crew}>
              {sceneText.crew.map((name, i) => (
                <button
                  key={name}
                  data-crew={i}
                  aria-pressed={crew === i}
                  onClick={() => {
                    setCrew(i);
                    ctrl.current?.unlock();
                  }}
                >
                  <Crew i={i} winter={winter} />
                  {name}
                </button>
              ))}
            </div>
          )}
          {!active ? (
            <div className={css.console}>
              <div className={css.angle}>
                <button aria-label={w.aim + " −"} onClick={() => ctrl.current?.tilt(ui.aim - 2)}>
                  <ArrowDown />
                </button>
                <strong>
                  <Crosshair size={15} />
                  {ui.aim}°
                </strong>
                <button aria-label={w.aim + " +"} onClick={() => ctrl.current?.tilt(ui.aim + 2)}>
                  <ArrowUp />
                </button>
              </div>
              <button
                className={css.launch}
                onPointerDown={(e) => ctrl.current?.tap(e.timeStamp, 1, "touch")}
                onClick={(e) => {
                  if (!e.detail) ctrl.current?.tap(e.timeStamp, 1, "key");
                }}
              >
                <div className={css.gauge} aria-hidden>
                  <div ref={meter} />
                </div>
                <span>{w.launch}</span>
              </button>
              <small>{hint}</small>
            </div>
          ) : (
            <button
              className={css.primary}
              disabled={ui.ride || (!ui.coffee && !ui.dive)}
              data-action={ui.dive ? "dive" : "coffee"}
              onPointerDown={(e) => ctrl.current?.tap(e.timeStamp, 1, "touch")}
              onClick={(e) => {
                if (!e.detail) ctrl.current?.tap(e.timeStamp, 1, "key");
              }}
            >
              {ui.dive ? <ArrowDown /> : <Coffee />} {action}
              {ui.coffee && !ui.ride && <small>{keyboard ? w.keyBoost : w.boost}</small>}
              {ui.dive && <small>{keyboard ? w.keyDive : w.tapDive}</small>}
            </button>
          )}
        </div>
      ) : null}
      {!!paused && (
        <div className={css.scrim}>
          <section className={css.panel} role="status">
            <h2>{paused > 0 ? paused : w.paused}</h2>
            {paused < 0 && (
              <button data-resume="" className={css.primary} onClick={() => ctrl.current?.resume()}>
                <Start />
                {w.resume}
              </button>
            )}
          </section>
        </div>
      )}
      {result && <Report r={result} again={() => ctrl.current?.again()} />}
    </div>
  );
}
