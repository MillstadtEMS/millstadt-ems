"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Expand,
  Maximize,
  Minimize,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  ChevronsRight,
  CircleHelp,
  Flag,
  Gamepad2,
  Gauge,
  House,
  LockKeyhole,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
  X,
  Check,
  ArrowLeftRight,
  Timer,
} from "lucide-react";
import Brand from "@/components/ems-arcade/Brand";
import { controller, initial, costs, type Command } from "./game";
import { idealMax, idealMin, redline } from "./engine";
import { rig } from "./fleet";
import { descriptions, distanceName, garage, opponents, races, fleet, rivalName, venues, type Id } from "./roster";
import s from "./style.module.css";

function Truck({ id, art }: { id: Id; art: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, 1200, 502);
    rig(c, id, 51, 483, 1098);
  }, [id, art]);
  return (
    <canvas width={1200} height={502} className={s.truck} ref={ref} aria-label={fleet[id][0] + " " + fleet[id][1]} />
  );
}
function Showroom({ id, art, rival }: { id: Id; art: number; rival: boolean }) {
  const [zoom, setZoom] = useState(false);
  const lane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = lane.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [zoom, id]);
  return (
    <>
      <div className={s.studio}>
        <div ref={lane} className={s.pan} data-zoom={zoom}>
          <Truck id={id} art={art} />
        </div>
      </div>
      <div className={s.caption}>
        <div aria-live="polite">
          <h3>{fleet[id][0]}</h3>
          <p>
            {fleet[id][1]} · {rival ? "Rival" : "Your rig"}
          </p>
        </div>
        <button
          className={s.icon}
          data-nav=""
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <ZoomOut /> : <ZoomIn />}
        </button>
      </div>
    </>
  );
}
const clock = (time: number | null) => (time === null ? "DNF" : time.toFixed(3) + " s");
const number = (n: number) => String(n).padStart(2, "0");
const modes = ["Manual", "Auto"];
const parts = [
  ["Torque", "Faster acceleration"],
  ["Gearbox", "Quicker shifts"],
  ["Turbo", "Longer boost"],
];
const labels = {
  home: "",
  garage: "Garage",
  inspect: "Fleet view",
  quick: "Quick race",
  settings: "How to play",
  cup: "Millstadt Cup",
  race: "",
  pause: "Race paused",
  result: "Race results",
};
function Credit({ n }: { n: number }) {
  return (
    <span className={s.credit}>
      <b>CR</b>
      {n.toLocaleString("en-US")}
    </span>
  );
}
export default function Redline() {
  const root = useRef<HTMLDivElement>(null),
    surface = useRef<HTMLCanvasElement>(null);
  const ctrl = useRef<ReturnType<typeof controller> | null>(null);
  const [v, update] = useState(initial);
  const [full, setFull] = useState<boolean | null>(null);
  useEffect(() => {
    if (!document.fullscreenEnabled || !root.current?.requestFullscreen) return;
    const sync = () => setFull(document.fullscreenElement === root.current);
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const toggleFull = () => {
    const request = document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen();
    request?.catch(() => setFull(null));
  };
  useEffect(() => {
    const game = controller(root.current!, surface.current!, update);
    ctrl.current = game;
    return () => {
      ctrl.current = null;
      game.dispose();
    };
  }, []);
  const { p, mode, selected, quick, venue, hud: r } = v,
    home = mode === "home",
    live = mode === "race",
    active = home || live;
  const mine = garage[p.truck],
    other = opponents[selected].id,
    rival = rivalName(other);
  const location = venues[venue],
    last = selected === races.length - 1,
    complete = p.round === races.length;
  const act = useCallback((cmd: Command, index?: number) => () => ctrl.current?.act(cmd, index), []);
  const key = (cmd: Command) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) {
        e.preventDefault();
        act(cmd)();
      }
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) act(cmd)();
    },
  });
  const icon = (cmd: Command, title: string, svg: React.ReactNode) => (
    <button data-nav="" onClick={act(cmd)} aria-label={title} className={s.icon}>
      {svg}
    </button>
  );
  const sound = icon("mute", p.mute ? "Sound on" : "Mute sound", p.mute ? <VolumeX /> : <Volume2 />);
  const balance = <Credit n={p.cash} />;
  const toggle = (
    <button
      data-nav=""
      className={s.toggle}
      onClick={act("auto")}
      aria-label="Automatic shifting"
      aria-pressed={p.auto}
    >
      <ArrowLeftRight />
      {modes[+p.auto]}
    </button>
  );
  const garageBtn = (
    <button data-nav="" onClick={act("garage")}>
      <Wrench /> Garage
    </button>
  );
  const track = (
    <>
      {location[0]} · {location[1]} · {distanceName(venue)}
    </>
  );
  const launch = r.gear === 0,
    ok = r.ready && !p.auto && r.gear < 6 && !r.mine;
  const info = r.mine
    ? "FINISHED"
    : ok
      ? "SHIFT NOW"
      : r.text ||
        (launch
          ? r.time < 0
            ? "LAUNCH ON GREEN"
            : "GO!"
          : r.gear === 6
            ? "TOP GEAR"
            : p.auto
              ? "AUTO SHIFT"
              : "SHIFT IN GREEN");
  const warning = (r.early && launch) || /EARLY|LATE|MISSED|WAIT/.test(info);
  const preview = (id: Id) => (
    <button
      data-nav=""
      className={s.preview}
      onClick={act("inspect")}
      aria-label={"Inspect " + fleet[id][0] + " " + fleet[id][1]}
    >
      <Truck id={id} art={v.art} />
      <Expand />
    </button>
  );
  const primary = quick ? "quickstart" : "start";
  const title =
    mode === "result" ? (r.win ? (!quick && last ? "Cup champion!" : "Race won!") : "Rival wins") : labels[mode];
  return (
    <div
      className={s.shell}
      data-game="redline"
      data-snow-own-click=""
      data-mode={mode}
      data-pad={v.pad}
      ref={root}
      tabIndex={-1}
    >
      <div className={s.main} inert={!active}>
        <header className={s.header}>
          {live ? (
            icon("pause", "Pause race", <Pause fill="currentColor" />)
          ) : (
            <Link data-nav="" href="/games" className={s.icon} aria-label="Back to EMS Arcade">
              <ArrowLeft />
            </Link>
          )}
          <span className={s.brand}>
            <Brand />
          </span>
          {live ? (
            <div className={s.positions}>
              <div>
                <span>{rival}</span>
                <i>
                  <em style={{ width: r.op * 100 + "%" }} />
                </i>
              </div>
              <div>
                <span>{fleet[mine][1]}</span>
                <i>
                  <em style={{ width: r.pos * 100 + "%" }} />
                </i>
              </div>
            </div>
          ) : (
            <span className={s.arcade}>EMS Arcade</span>
          )}
          <div className={s.tools}>
            {v.pad && <Gamepad2 />}
            {live ? (
              <span className={s.timer}>
                {Math.max(0, r.time).toFixed(2)}
                <small> s</small>
              </span>
            ) : (
              balance
            )}
            {sound}
            {!live && full !== null && (
              <button
                className={s.icon + " " + s.screen}
                data-nav=""
                aria-label={full ? "Exit full screen" : "Full screen"}
                onClick={toggleFull}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            {!live && icon("settings", "How to play", <CircleHelp />)}
          </div>
        </header>
        <div className={s.view}>
          <canvas
            ref={surface}
            className={s.world}
            aria-label={fleet[mine][1] + " racing " + rival + " in " + location[0]}
          />
          {home && (
            <>
              <div className={s.title}>
                <div className={s.eyebrow}>
                  <i />
                  Millstadt EMS Presents
                </div>
                <h1>
                  REDLINE <strong>EMS</strong>
                </h1>
                <span className={s.sub}>Metro East Drag Racing</span>
              </div>
              <button data-nav="" className={s.unit} onClick={act("garage")}>
                <Wrench />
                {fleet[mine][1]}
                <ChevronRight />
              </button>
            </>
          )}
          {live && (
            <div
              className={s.callout}
              data-state={warning ? "bad" : ok || info.includes("PERFECT") || info === "GO!" ? "go" : ""}
            >
              {launch && (
                <div className={s.lights}>
                  {[-2.4, -1.6, -0.8, 0].map((n, i) => (
                    <i key={n} data-on={r.time >= n && (i === 3 || r.time < n + 0.8)} />
                  ))}
                </div>
              )}
              <span aria-live="polite">{info}</span>
            </div>
          )}
        </div>
        {!live ? (
          <div className={s.menu}>
            <button data-nav="" className={s.career} onClick={act("cup")}>
              <span>
                <Trophy />
                {complete ? "Cup won" : last ? "Main event" : "Millstadt Cup"}{" "}
                <b>
                  {number(selected + 1)} / {races.length}
                </b>
              </span>
              <strong>
                vs. {rival} <ChevronRight />
              </strong>
              <small>
                <MapPin />
                {track}
              </small>
            </button>
            <div className={s.actions}>
              {garageBtn}
              <button data-nav="" onClick={act("quick")}>
                <Timer />
                Quick race
              </button>
              <button data-nav="" data-first="" className={s.primary} onClick={act("start")}>
                {complete ? "Race final" : "Start race"}
                <ChevronsRight />
              </button>
            </div>
          </div>
        ) : (
          <div className={s.console}>
            <button
              className={s.turbo}
              {...key("boost")}
              data-on={r.gear >= 2 && !r.boosted}
              disabled={r.boosted || !!r.mine}
            >
              <Zap fill="currentColor" />
              {r.boosting ? "Boosting" : r.boosted ? "Used" : "Boost"}
              <small>{r.gear < 2 ? "From 2nd" : v.pad ? "X / RB" : "B"}</small>
            </button>
            <div className={s.tach}>
              <div className={s.metrics}>
                <b>
                  {r.speed}
                  <small> MPH</small>
                </b>
                <em>{r.gear || "N"}</em>
                <b>
                  {Math.round(r.rpm)}
                  <small> RPM</small>
                </b>
              </div>
              <div className={s.rev}>
                <i style={{ width: (r.rpm / redline) * 100 + "%" }} />
                <div
                  style={{
                    left: (idealMin / redline) * 100 + "%",
                    width: ((idealMax - idealMin) / redline) * 100 + "%",
                  }}
                />
                <b style={{ left: (r.rpm / redline) * 100 + "%" }} />
              </div>
              <small>
                {r.mine
                  ? "Across the line"
                  : launch
                    ? "Tap once to launch"
                    : p.auto
                      ? "Automatic gearbox"
                      : r.gear === 6
                        ? "Final gear"
                        : "Shift at 5,000–5,900 RPM"}
              </small>
            </div>
            <button
              className={s.shift}
              {...key("press")}
              data-on={ok || (launch && r.time >= 0 && !r.early)}
              disabled={!!r.mine || (!launch && (p.auto || r.gear === 6))}
            >
              {launch ? <Play fill="currentColor" /> : <ChevronsUp />}
              {launch ? "Launch" : p.auto ? "Auto" : r.gear === 6 ? "Top gear" : "Shift"}
              {!r.mine && (launch || (!p.auto && r.gear < 6)) && <small>{v.pad ? "A / RT" : "Space"}</small>}
            </button>
          </div>
        )}
      </div>
      {!active && (
        <div className={s.shade}>
          <section key={mode} className={s.panel} role="dialog" aria-modal="true" aria-label={title}>
            <div className={s.panelTop}>
              <span className={s.brand}>
                <Brand />
              </span>
              <h2>{title}</h2>
              {mode === "garage" ? balance : sound}
              {icon("back", mode === "pause" ? "Resume" : "Close", <X />)}
            </div>
            <div className={s.inside}>
              {mode === "inspect" && (
                <Showroom id={v.inspectingRival ? other : mine} art={v.art} rival={v.inspectingRival} />
              )}
              {mode === "garage" && (
                <>
                  <div className={s.garageGrid}>
                    <div>
                      <div className={s.inspect}>
                        <button
                          className={s.icon}
                          data-nav=""
                          onClick={act("truck", p.truck - 1)}
                          aria-label="Previous Millstadt ambulance"
                        >
                          <ChevronLeft />
                        </button>
                        {preview(mine)}
                        <button
                          className={s.icon}
                          data-nav=""
                          onClick={act("truck", p.truck + 1)}
                          aria-label="Next Millstadt ambulance"
                        >
                          <ChevronRight />
                        </button>
                      </div>
                      <h3>{fleet[mine][1]}</h3>
                      <p>{descriptions[p.truck]}</p>
                      <div className={s.choices}>
                        {garage.map((id, i) => (
                          <button data-nav="" key={id} aria-pressed={mine === id} onClick={act("truck", i)}>
                            {fleet[id][1]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={s.parts}>
                      <div className={s.row}>
                        <h4>Fleet upgrades</h4>
                        {toggle}
                      </div>
                      {parts.map(([name, desc], i) => {
                        const tier = p.levels[i],
                          price = costs[tier];
                        return (
                          <button key={name} data-nav="" disabled={!price || price > p.cash} onClick={act("buy", i)}>
                            <span>
                              {name}
                              <small>{desc}</small>
                            </span>
                            <span className={s.tiers}>
                              {[1, 2, 3].map((j) => (
                                <i data-on={tier >= j} key={j} />
                              ))}
                            </span>
                            {price ? <Credit n={price} /> : <b>Max</b>}
                          </button>
                        );
                      })}
                      <h4>Final drive</h4>
                      <div className={s.choices}>
                        {["Short", "Balanced", "Tall"].map((name, i) => (
                          <button data-nav="" key={name} aria-pressed={p.gear === i} onClick={act("gear", i)}>
                            {name}
                          </button>
                        ))}
                      </div>
                      <p>Try short gears for ⅛ mile and tall gears for ¼ mile.</p>
                    </div>
                  </div>
                  {!v.storage && <p>Device storage unavailable. Progress lasts until you leave.</p>}
                </>
              )}
              {mode === "quick" && (
                <div className={s.garageGrid}>
                  <div>
                    <h4>Choose a rival</h4>
                    <div className={s.inspect}>
                      <button
                        data-nav=""
                        className={s.icon}
                        aria-label="Previous rival"
                        onClick={act("opponent", selected - 1)}
                      >
                        <ChevronLeft />
                      </button>
                      {preview(other)}
                      <button
                        data-nav=""
                        className={s.icon}
                        aria-label="Next rival"
                        onClick={act("opponent", selected + 1)}
                      >
                        <ChevronRight />
                      </button>
                    </div>
                    <h3>{fleet[other][0]}</h3>
                    <p>
                      {fleet[other][1]} · {selected + 1} of {opponents.length}
                    </p>
                    <select
                      value={selected}
                      data-nav=""
                      aria-label="Choose opponent"
                      onChange={(e) => act("opponent", Number(e.target.value))()}
                    >
                      {opponents.map(({ id }, i) => (
                        <option key={id} value={i}>
                          {rivalName(id)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <h4>Closed course</h4>
                    <div className={s.tracks}>
                      {venues.map(([name, area], i) => (
                        <button key={area} data-nav="" aria-pressed={i === venue} onClick={act("venue", i)}>
                          {name}
                          <small>
                            {area} · {distanceName(i)}
                          </small>
                        </button>
                      ))}
                    </div>
                    <h4>Difficulty</h4>
                    <div className={s.choices}>
                      {["Rookie", "Sport", "Pro"].map((name, i) => (
                        <button
                          key={name}
                          data-nav=""
                          aria-pressed={v.level === 1 + i * 3}
                          onClick={act("difficulty", 1 + i * 3)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    <p>Best here · {p.best[venue] ? clock(p.best[venue] / 1000) : "No time yet"}</p>
                  </div>
                </div>
              )}
              {mode === "cup" && (
                <>
                  <p>Beat all {races.length} rivals to win the cup. Race any opponent in Quick Race.</p>
                  <div className={s.rounds}>
                    {races.map(({ id, venue }, i) => (
                      <button
                        data-nav=""
                        key={id}
                        aria-pressed={selected === i}
                        disabled={i > p.round}
                        onClick={act("round", i)}
                      >
                        <b>{number(i + 1)}</b>
                        <span>
                          {rivalName(id)}
                          <small>
                            {i === races.length - 1 ? "Main event · " : ""}
                            {venues[venue][0]} · {venues[venue][1]}
                          </small>
                        </span>
                        {p.round > i ? <Check /> : p.round === i ? <Play /> : <LockKeyhole />}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {mode === "settings" && (
                <>
                  <div className={s.instructions}>
                    <div>
                      <Flag />
                      <span>
                        <h4>Launch on green</h4>Wait for three amber lights, then tap Launch or hit Space. A jump costs
                        0.85 seconds. The truck accelerates for you.
                      </span>
                    </div>
                    <div>
                      <Gauge />
                      <span>
                        <h4>Hit the green band</h4>Tap Shift or press Space between 5,000 and 5,900 RPM. A perfect shift
                        earns 15 extra credits. Choose Auto for easier play.
                      </span>
                    </div>
                    <div>
                      <Zap />
                      <span>
                        <h4>One boost per race</h4>Tap Boost or press B from second gear. Spend credits in the garage to
                        tune all six Millstadt rigs.
                      </span>
                    </div>
                    <div>
                      <Gamepad2 />
                      <span>
                        <h4>Controller</h4>A or RT launches and shifts. X or RB boosts. Start pauses. Use the D-pad to
                        move and A to select.
                      </span>
                    </div>
                  </div>
                  <p>
                    Fictional closed-course races. The trucks are illustrated tributes. Race times and performance are
                    made up. Progress saves on this device.
                  </p>
                </>
              )}
              {mode === "pause" && (
                <>
                  <h3>{track}</h3>
                  <p>Racing {rival}</p>
                </>
              )}
              {mode === "result" && (
                <>
                  {r.win && (
                    <div className={s.win} aria-hidden>
                      <Trophy />
                    </div>
                  )}
                  <div className={s.receipt}>
                    <h4>{quick ? "Quick race" : "Millstadt Cup · " + number(selected + 1) + " / " + races.length}</h4>
                    <p>{track}</p>
                    <div>
                      <span>Millstadt · {fleet[garage[v.raceTruck]][1]}</span>
                      <b>{clock(r.mine)}</b>
                    </div>
                    <div>
                      <span>{rival}</span>
                      <b>{clock(r.theirs)}</b>
                    </div>
                    <div className={s.splits}>
                      <span>
                        Reaction<b>{r.early ? "Jump" : r.reaction !== null ? clock(r.reaction) : "—"}</b>
                      </span>
                      <span>
                        {r.mine ? "Trap speed" : "Speed"}
                        <b>{r.speed} mph</b>
                      </span>
                      <span>
                        {v.raceAuto ? "Shifting" : "Perfect shifts"}
                        <b>{v.raceAuto ? "Auto" : r.perfect}</b>
                      </span>
                    </div>
                    <div>
                      <span>
                        {v.record
                          ? "New course best!"
                          : r.mine && r.theirs
                            ? "Gap · " + clock(Math.abs(r.mine - r.theirs))
                            : "Race credits"}
                      </span>
                      <Credit n={v.earned} />
                    </div>
                  </div>
                  <p>
                    {!r.mine
                      ? "Tap Launch when the lights go green."
                      : r.win && !quick && last
                        ? "You won the Millstadt Cup on IL 158!"
                        : r.win
                          ? "Tune your fleet in the garage."
                          : r.early
                            ? "Watch for the green light before launching."
                            : !r.boosted
                              ? "Use Boost in second gear to get ahead."
                              : "Try upgrading torque or switching your final drive."}
                  </p>
                </>
              )}
            </div>
            <div className={s.bottom}>
              {mode === "inspect" && (
                <>
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      data-nav=""
                      onClick={v.inspectingRival ? act("opponent", selected + d) : act("truck", p.truck + d)}
                      aria-label={d === 1 ? "Next vehicle" : "Previous vehicle"}
                    >
                      {d === 1 ? <ChevronRight /> : <ChevronLeft />}
                    </button>
                  ))}
                </>
              )}
              {mode === "settings" && toggle}
              {mode === "quick" && toggle}
              {mode === "cup" && (
                <button data-nav="" onClick={act("quick")}>
                  <Timer />
                  Quick race
                </button>
              )}
              {mode === "pause" && (
                <>
                  <button data-nav="" onClick={act("home")}>
                    <House />
                    Home
                  </button>
                  <button data-nav="" onClick={act("restart")}>
                    <RotateCcw />
                    Retry
                  </button>
                </>
              )}
              {mode === "result" && (
                <>
                  <button data-nav="" onClick={act("home")}>
                    <House />
                    Home
                  </button>
                  {garageBtn}
                  {quick && (
                    <button data-nav="" onClick={act("quick")}>
                      Rivals
                    </button>
                  )}
                  {r.win && !quick && !last && (
                    <button data-nav="" onClick={act("restart")}>
                      Retry
                    </button>
                  )}
                </>
              )}
              {mode === "result" ? (
                <button
                  data-nav=""
                  data-first=""
                  className={s.primary}
                  onClick={act(r.win && !quick && !last ? "next" : "restart")}
                >
                  {r.win && !quick && !last ? "Next race" : "Race again"}
                  <ChevronsRight />
                </button>
              ) : (
                <button
                  data-nav=""
                  data-first=""
                  className={s.primary}
                  onClick={act(mode === "quick" || mode === "cup" ? primary : "back")}
                >
                  {mode === "garage" || mode === "inspect"
                    ? "Done"
                    : mode === "pause"
                      ? "Resume"
                      : mode === "settings"
                        ? "Got it"
                        : "Start race"}
                  <ChevronsRight />
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
