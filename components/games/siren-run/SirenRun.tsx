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
  Rocket,
  MoonStar,
  Earth,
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
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from "lucide-react";
import Brand from "@/components/ems-arcade/Brand";
import { parts, prices, starsPerFlip, styles, type Profile, type Style } from "@/lib/games/siren-run/run";
import { routes, moonRoute, moonMultiplier } from "@/lib/games/siren-run/routes";
import { connect, initial, type Action } from "./controller";
import { drawMoon } from "./moon";
import { illustrations } from "./scenery";
import { drawTruck, prepareTruck } from "./truck";
import s from "./game.module.css";

function StarOfLife() {
  return <i className={s.star} role="img" aria-label="Stars of Life" />;
}

function MoonCover({ p }: { p: Profile }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { tires, rims, accent } = p;
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const { tower } = illustrations();
    function paint() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.scale(dpr, dpr);
      drawMoon(ctx, w, h, 0, 0.7, tower, 1.29, true);
      const portrait = h > w;
      const compact = h < (portrait ? 680 : 530);
      const scale = Math.min(w * (portrait ? 0.138 : 0.084), h * (compact ? 0.132 : 0.16));
      const center = portrait ? 0.5 : 0.435;
      ctx.translate(w * (portrait ? 0.5 : 0.68), h * (compact ? center - 0.035 : center));
      ctx.scale(scale, scale);
      ctx.rotate(-0.26);
      const trail = ctx.createLinearGradient(-5, 0, -2, 0);
      trail.addColorStop(0, "#579aff00");
      trail.addColorStop(1, "#a7f5ff");
      ctx.fillStyle = trail;
      for (const y of [-0.9, -0.24, 0.17, 0.55]) {
        ctx.beginPath();
        ctx.moveTo(-5.2 + Math.sin(y * 5), y);
        ctx.lineTo(-2.4, y - 0.047);
        ctx.lineTo(-2.4, y + 0.047);
        ctx.fill();
      }
      drawTruck(ctx, 0.85, 0.85, 0, 0.16, true, tires, rims, accent);
    }
    const stop = prepareTruck(paint);
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    paint();
    return () => {
      stop();
      observer.disconnect();
    };
  }, [tires, rims, accent]);
  return <canvas className={s.lunarCover} ref={ref} aria-hidden />;
}

function RigArt({ p }: { p: Profile }) {
  const { tires, rims, accent } = p;
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    function paint() {
      ctx.setTransform(190, 0, 0, 190, 524, 310);
      ctx.clearRect(-3, -2, 6, 4);
      drawTruck(ctx, 0.68, 0.68, 0, 0.16, false, tires, rims, accent);
    }
    paint();
    return prepareTruck(paint);
  }, [tires, rims, accent]);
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
  const moon = p.route === moonRoute;
  const flipValue = starsPerFlip * (moon ? moonMultiplier : 1);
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
  const stars = (
    <span className={s.balance}>
      <StarOfLife />
      {p.stars.toLocaleString("en-US")}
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
        aria-label="Right arrow for gas, left arrow for brake, space to jump. In the air, hold gas for a backflip or brake for a front flip. Release to slow the spin."
      />
      {display && (moon ? <MoonCover p={p} /> : <div className={s.cover} aria-hidden />)}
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
              <StarOfLife />
              {view.earned}
            </span>
          </div>
        )}
        <div className={s.tools}>
          {home && stars}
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
          <button type="button" className={s.moonButton} onClick={doIt("moon")}>
            {moon ? (
              <>
                <Earth /> Back to Earth
              </>
            ) : (
              <>
                <MoonStar /> Millstadt Moon <b>{moonMultiplier}×</b>
              </>
            )}
          </button>
          <div className={s.route} data-moon={moon}>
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
                <small>
                  {moon ? "Low gravity · " + moonMultiplier + "× Stars of Life" : "Tap Jump for airtime"}
                </small>
              </>
            ) : view.flipMessage ? (
              <>
                <b className={s.flip}>
                  {view.flipMessage} <StarOfLife />
                </b>
                {view.message && <small>{view.message}</small>}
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
              <button
                className={s.jump}
                type="button"
                aria-label="Jump"
                aria-keyshortcuts="Space"
                disabled={!view.jumpReady}
                onPointerDown={(e) => {
                  e.preventDefault();
                  ctrl.current?.act("jump");
                }}
                onClick={(e) => {
                  if (e.detail === 0) ctrl.current?.act("jump");
                }}
              >
                <Rocket />
                {view.recharge > 0 ? (Math.ceil(view.recharge * 10) / 10).toFixed(1) + "s" : "Jump"}
                <kbd>{gamepad ? "X" : "Space"}</kbd>
              </button>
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
                  {stars}
                </header>
                <div className={s.tabs}>
                  {["Upgrades", "Customize"].map((label, i) => (
                    <button
                      type="button"
                      key={label}
                      data-nav=""
                      aria-pressed={view.customizing === (i === 1)}
                      onClick={doIt("customize", i)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className={s.shop}>
                  <div className={s.preview}>
                    <RigArt p={p} />
                    <b>M3935</b>
                  </div>
                  {view.customizing ? (
                    <div className={s.custom}>
                      {(["tires", "rims", "accent"] as Style[]).map((key) => (
                        <div key={key} role="group" aria-label={key}>
                          <b>{key === "accent" ? "Trim" : key}</b>
                          <div className={s.options}>
                            {styles[key].map((name, i) => (
                              <button
                                key={name}
                                type="button"
                                data-nav=""
                                aria-pressed={p[key] === i}
                                onClick={doIt(key, i)}
                              >
                                {name}
                              </button>
                            ))}
                          </div>
                          {key === "tires" && (
                            <small aria-live="polite">
                              {
                                [
                                  "Stock tires · Standard grip and 4s jump recharge",
                                  "Mud tires · Extra grip on steep hills",
                                  "Lunar tires · Faster 3s jump recharge",
                                ][p.tires]
                              }
                            </small>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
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
                              aria-label={
                                price ? "Upgrade " + name + " for " + price + " Stars of Life" : name + " maxed"
                              }
                              disabled={!price || p.stars < price}
                              onClick={doIt("buy", i)}
                            >
                              {price ? (
                                <>
                                  <StarOfLife />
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
                  )}
                </div>
                <footer>
                  <span>
                    {!view.saved
                      ? "Progress lasts for this visit."
                      : view.customizing
                        ? "Free to change · Saved on this device"
                        : "Upgrades stay on this device."}
                  </span>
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
                  Collect Stars of Life for upgrades and red cans for fuel. Each flip you land earns {flipValue}{" "}
                  extra stars on top of your airtime bonus.
                </p>
                <div className={s.keys}>
                  <b>Gas</b>
                  <span>→ or D</span>
                  <span>RT or A</span>
                  <b>Brake</b>
                  <span>← or A</span>
                  <span>LT or B</span>
                  <b>Jump</b>
                  <span>Space</span>
                  <span>X</span>
                  <b>Pause</b>
                  <span>P or Esc</span>
                  <span>Start</span>
                </div>
                <p>
                  Tap Jump on the ground. Hold gas in the air for a backflip or brake for a front flip. Release to
                  slow your spin. Tap the opposite pedal to level out.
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
                    <StarOfLife /> +{view.earned}
                  </span>
                  <span>{view.peak} mph</span>
                  <span>{view.longest.toFixed(1)} s air</span>
                </div>
                <p>
                  {view.flips > 0
                    ? `${view.flips} ${view.flips === 1 ? "flip" : "flips"} landed for ${view.flips * flipValue} extra Stars of Life.`
                    : view.reason === "Rolled over"
                      ? "Release the pedal to slow your spin. Aim to land on the wheels."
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
