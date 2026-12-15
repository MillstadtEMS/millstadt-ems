"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  CircleHelp,
  CircleDot,
  Cog,
  Fuel,
  Gamepad2,
  House,
  Keyboard,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Siren,
  SlidersVertical,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from "lucide-react";
import Brand from "@/components/ems-arcade/Brand";
import { parts, prices } from "@/lib/games/siren-run/run";
import { routes } from "@/lib/games/siren-run/routes";
import { connect, initial, type Action } from "./controller";
import { drawTruck, prepareTruck } from "./truck";
import s from "./game.module.css";

function StarCoin() {
  return (
    <i className={s.coin} aria-hidden>
      <Star fill="currentColor" />
    </i>
  );
}

function RigArt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    function paint() {
      ctx.setTransform(190, 0, 0, 190, 524, 310);
      ctx.clearRect(-3, -2, 6, 4);
      drawTruck(ctx, 0.68, 0.68, 0, 0.16, false);
    }
    paint();
    return prepareTruck(paint);
  }, []);
  return (
    <canvas
      className={s.rig}
      ref={ref}
      width="1040"
      height="574"
      aria-label="Side view of Millstadt ambulance M3935"
    />
  );
}

export default function SirenRun() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const ctrl = useRef<ReturnType<typeof connect> | null>(null);
  const [view, update] = useState(initial);
  const [full, fullscreen] = useState<boolean | null>(null);
  useEffect(() => {
    prepareTruck();
    const driver = connect(canvas.current!, update);
    ctrl.current = driver;
    function sync() {
      if (document.fullscreenEnabled) fullscreen(Boolean(document.fullscreenElement));
    }
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => {
      ctrl.current = null;
      driver.dispose();
      document.removeEventListener("fullscreenchange", sync);
    };
  }, []);
  const { mode, p, gamepad } = view;
  const route = routes[p.route];
  const doIt = (action: Action, index?: number) => () => ctrl.current?.act(action, index);
  const driving = mode === "drive";
  const home = mode === "home";
  const modal = !home && !driving;
  const toggle = () => {
    const result = document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen();
    result?.catch(() => fullscreen(null));
  };
  const display = home || mode === "garage" || mode === "help";
  const sound = (
    <button
      type="button"
      data-nav={modal ? "" : undefined}
      aria-label={p.muted ? "Turn sound on" : "Mute sound"}
      onClick={doIt("sound")}
      className={s.icon}
    >
      {p.muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
  const coins = (
    <span className={s.balance}>
      <StarCoin />
      {p.coins.toLocaleString("en-US")}
    </span>
  );
  const garage = (
    <button type="button" data-nav="" onClick={doIt("garage")} className={s.garage}>
      <Wrench /> Garage
    </button>
  );
  const drive = (
    <button type="button" data-nav="" className={s.drive} onClick={doIt("play")}>
      {mode === "results" || mode === "paused" ? (
        <>
          <RotateCcw /> Retry
        </>
      ) : (
        <>
          Drive <ChevronsRight />
        </>
      )}
    </button>
  );
  return (
    <div
      ref={root}
      className={s.stage}
      data-game="siren-run"
      data-screen={mode}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvas}
        className={s.world}
        aria-label="Drive as far as you can. Right arrow for gas, left arrow for brake. In midair, use gas to raise the nose and brake to lower it."
      />
      {display && <div className={s.cover} aria-hidden />}
      <h1 className={home ? s.title : "sr-only"}>
        <span className="sr-only">Siren Run</span>
        {home && <b>Millstadt EMS</b>}
      </h1>
      <div className={s.bar} inert={modal}>
        <Link aria-label="Back to the EMS Arcade" href="/games" prefetch={false} className={s.arcade}>
          <ChevronLeft />
          <span>
            <Brand />
          </span>
        </Link>
        {driving && (
          <div className={s.hud}>
            <strong>{view.distance} m</strong>
            <div className={s.tank} data-low={view.fuel <= 21}>
              <Fuel />
              <span role="meter" aria-label="Fuel" aria-valuemin={0} aria-valuemax={100} aria-valuenow={view.fuel}>
                <i style={{ width: view.fuel + "%" }} />
              </span>
            </div>
            <span className={s.pickups}>
              <StarCoin />
              {view.earned}
            </span>
          </div>
        )}
        <div className={s.tools}>
          {home && coins}
          {home && (
            <button type="button" className={s.icon} onClick={doIt("help")} aria-label="How to play">
              <CircleHelp />
            </button>
          )}
          {!modal && sound}
          {!modal && full !== null && (
            <button
              type="button"
              className={s.full}
              onClick={toggle}
              aria-label={full ? "Exit fullscreen" : "Fullscreen"}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
          {driving && (
            <button type="button" className={s.icon} onClick={doIt("pause")} aria-label="Pause">
              <Pause fill="currentColor" />
            </button>
          )}
        </div>
      </div>
      {home && (
        <div className={s.launch}>
          <div className={s.route}>
            <button type="button" onClick={doIt("prev")} aria-label="Previous route">
              <ChevronLeft />
            </button>
            <div aria-live="polite">
              <small>
                {route.level} · {route.time}
              </small>
              <strong>{route.name}</strong>
              <span>
                <Trophy /> Best {p.best[p.route]} m
              </span>
            </div>
            <button type="button" onClick={doIt("next")} aria-label="Next route">
              <ChevronRight />
            </button>
          </div>
          {garage}
          {drive}
          <div className={s.hint}>
            {gamepad ? (
              <>
                <Gamepad2 /> D-pad to choose · A to drive · X for garage
              </>
            ) : (
              <>
                <Keyboard /> ← → Choose route &nbsp; · &nbsp; Enter to drive
              </>
            )}
          </div>
        </div>
      )}
      {driving && (
        <>
          <div className={s.tip} role="status">
            {!view.started ? (
              <>
                <b>{gamepad ? "Hold RT to go" : "Hold gas to go"}</b>
                <small>Ease off over the crest</small>
              </>
            ) : view.message ? (
              <b>{view.message}</b>
            ) : view.airborne && view.distance < 135 ? (
              <small>Brake lowers the nose</small>
            ) : null}
          </div>
          <div className={s.pedals}>
            {(["brake", "gas"] as const).map((side) => (
              <button
                key={side}
                type="button"
                tabIndex={-1}
                className={s.pedal}
                data-side={side}
                data-on={view[side]}
                aria-label={side === "gas" ? "Gas and tilt up" : "Brake, reverse and tilt down"}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  ctrl.current?.pointer(e.pointerId, side);
                }}
                onPointerCancel={(e) => ctrl.current?.pointer(e.pointerId)}
                onPointerUp={(e) => ctrl.current?.pointer(e.pointerId)}
                onLostPointerCapture={(e) => ctrl.current?.pointer(e.pointerId)}
              >
                <i />
                <span>{side}</span>
                <kbd>{gamepad ? (side === "gas" ? "RT" : "LT") : side === "gas" ? "D  /  →" : "←  /  A"}</kbd>
              </button>
            ))}
            <div className={s.speed}>
              <strong>
                {view.speed}
                <small>mph</small>
              </strong>
              <span>
                <Trophy />
                {Math.max(view.previous, view.distance)} m
              </span>
            </div>
          </div>
        </>
      )}
      {modal && (
        <div className={s.shade}>
          <section
            className={s.panel}
            role="dialog"
            aria-modal="true"
            aria-label={mode === "help" ? "How to play" : mode}
          >
            {mode === "garage" && (
              <>
                <header>
                  <button data-nav="" aria-label="Back" onClick={doIt("back")}>
                    <ArrowLeft />
                  </button>
                  <h2>Garage</h2>
                  {coins}
                </header>
                <div className={s.shop}>
                  <div className={s.preview}>
                    <RigArt />
                    <b>M3935</b>
                  </div>
                  <div>
                    {parts.map(([name, desc], i) => {
                      const price = prices[p.levels[i]];
                      const Icon = [Cog, CircleDot, SlidersVertical, Fuel][i];
                      return (
                        <div className={s.part} key={name}>
                          <Icon />
                          <div>
                            <strong>{name}</strong>
                            <span>
                              {prices.map((_, k) => (
                                <i key={k} data-lit={k < p.levels[i]} />
                              ))}
                            </span>
                            <small>{desc}</small>
                          </div>
                          <button
                            type="button"
                            data-nav=""
                            aria-label={price ? "Upgrade " + name + " for " + price + " coins" : name + " maxed"}
                            disabled={!price || p.coins < price}
                            onClick={doIt("buy", i)}
                          >
                            {price ? (
                              <>
                                <StarCoin />
                                {price}
                              </>
                            ) : (
                              "Max"
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <footer>
                  <span>{view.saved ? "Upgrades stay on this device." : "Progress lasts for this visit."}</span>
                  {drive}
                </footer>
              </>
            )}
            {mode === "help" && (
              <>
                <header>
                  <h2>How to play</h2>
                  <button data-nav="" onClick={doIt("back")} aria-label="Close">
                    <X />
                  </button>
                </header>
                <p>
                  Go as far as you can. Collect red cans to refuel and spend coins in the garage. Land jumps on your
                  wheels for bonus coins.
                </p>
                <div className={s.keys}>
                  <b>Gas</b>
                  <span>→ or D</span>
                  <span>RT or A</span>
                  <b>Brake</b>
                  <span>← or A</span>
                  <span>LT or B</span>
                  <b>Pause</b>
                  <span>P or Esc</span>
                  <span>Start</span>
                </div>
                <p>
                  Hold brake to reverse. In the air, gas lifts the nose and brake lowers it. Match the hill’s slope
                  before landing.
                </p>
                <p className={s.note}>
                  Leaving the game ends the run.{" "}
                  {view.saved
                    ? "Records and upgrades stay on this device."
                    : "Storage is off. Progress lasts for this visit."}
                </p>
                <footer>
                  <button data-nav="" onClick={doIt("lights")} aria-pressed={p.lights}>
                    <Siren /> Lights {p.lights ? "on" : "off"}
                  </button>
                  {drive}
                </footer>
              </>
            )}
            {mode === "paused" && (
              <>
                <header>
                  <h2>Paused</h2>
                  {sound}
                </header>
                <p>
                  {route.name} · {view.distance} m · {view.fuel}% fuel
                </p>
                <button data-nav="" className={s.drive} onClick={doIt("pause")}>
                  <Play fill="currentColor" />
                  Resume
                </button>
                <footer>
                  <button data-nav="" onClick={doIt("home")}>
                    <House /> Menu
                  </button>
                  {drive}
                </footer>
              </>
            )}
            {mode === "results" && (
              <>
                <header>
                  <h2>{view.reason}</h2>
                  <button data-nav="" onClick={doIt("home")} aria-label="Main menu">
                    <House />
                  </button>
                </header>
                <div className={s.result}>
                  <strong>{view.distance} m</strong>
                  <b>
                    <Trophy /> {view.distance > view.previous ? "New best" : "Best " + view.previous + " m"} ·{" "}
                    {route.name}
                  </b>
                </div>
                <div className={s.stats}>
                  <span>
                    <StarCoin /> +{view.earned}
                  </span>
                  <span>{view.peak} mph</span>
                  <span>{view.longest.toFixed(1)} s air</span>
                </div>
                <p>
                  {view.reason === "Rolled over"
                    ? "Ease off as you launch. Tap brake to bring the nose down."
                    : "Catch the red cans or upgrade your tank to stay on the road."}
                </p>
                <footer>
                  {garage}
                  {drive}
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
