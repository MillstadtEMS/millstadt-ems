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
import { BoardButton, PostScore } from "./BoardAccess";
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

function Report({ r, again, boards }: { r: Result; boards: boolean; again: (normal?: boolean) => void }) {
  const scene = r.run.game === "scene-safe";
  const unit = scene ? w.ft : r.score === 1 ? w.snowman : w.snowmen;
  return (
    <section className={css.report} data-result="" aria-live="polite">
      <div className={css.eyebrow}>{r.practice ? w.practice : w.report}</div>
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
              (scene ? w.ft : r.previous - r.score === 1 ? w.snowman : w.snowmen) +
              " " +
              w.short}
      </strong>
      {!scene && <div>{w.misses} {r.misses} of 3 · {w.streak} {r.longest}</div>}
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
      {r.practice && (
        <button className={css.normal} onClick={() => again(true)}>
          {w.normal}
        </button>
      )}
      <small>{r.practice ? w.practiceOnly : w.device}</small>
      {boards && !r.practice && r.score > 0 && <PostScore run={r.run} score={r.score} />}
    </section>
  );
}

export default function Play({ game, winter, boards }: { game: Game; winter: boolean; boards: boolean }) {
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
  const scene = game === "scene-safe";
  const hint = scene ? (keyboard ? w.keyHint : w.hint) : keyboard ? w.keys : w.pads;
  const unit = scene ? w.ft : best === 1 ? w.snowman : w.snowmen;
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
      <canvas ref={canvas} className={css.world} aria-label={titles[game] + ". " + hint + (scene ? " A check marks a boost. An X means a stop." : "")} />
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
              <span ref={score}>0</span> {scene ? w.ft : ui.single ? w.snowman : w.snowmen}
            </b>
          ) : null}
          <small>
            {active && !scene && !result ? (
              <strong className={css.misses} data-last={ui.misses >= 2} role="status">
                {w.misses} {ui.misses} of 3
                <span className={css.streak}>{w.streak} {ui.longest}</span>
              </strong>
            ) : (
              <>
                {w.best} {best.toLocaleString("en-US")} {unit}
              </>
            )}
          </small>
        </div>
        <div className={css.tools}>
          {boards && (!active || result) && !paused && <BoardButton game={game} />}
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
          <p>{scene ? w.intro : w.snowIntro}</p>
        </div>
      )}
      {!scene && !result && !paused && (
        <div className={css.deck}>
          {!active ? (
            <>
              <div className={css.starts}>
                <button className={css.primary} onClick={(e) => ctrl.current?.tap(e.timeStamp, 1, "key")}>
                  <Start />
                  {w.start}
                </button>
                <button
                  className={css.expert}
                  data-expert=""
                  onClick={(e) => ctrl.current?.expert(e.timeStamp)}
                >
                  {w.practice}
                </button>
              </div>
              <small className={css.hint}>{hint}</small>
            </>
          ) : (
            <div className={css.pads}>
              {([-1, 1] as const).map((side) => (
                <button
                  key={side}
                  aria-label={side < 0 ? w.left : w.right}
                  aria-disabled={!ui.ready}
                  onPointerDown={(e) =>
                    ctrl.current?.tap(e.timeStamp, side, e.pointerType === "mouse" ? "key" : "touch")
                  }
                  onClick={(e) => {
                    if (!e.detail) ctrl.current?.tap(e.timeStamp, side, "key");
                  }}
                >
                  {side < 0 ? "← " + w.left : w.right + " →"}
                </button>
              ))}
              <small>
                <b>{ui.practice ? w.practice : w.levels[ui.level]}</b>
                {ui.ready ? w.ready : w.charging}
              </small>
            </div>
          )}
        </div>
      )}
      {scene && !result && !paused ? (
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
      {result && <Report boards={boards} r={result} again={(normal) => ctrl.current?.again(normal)} />}
    </div>
  );
}
