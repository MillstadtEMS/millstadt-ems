"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play,
  CircleHelp,
  ChevronLeft,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Music,
  X,
  RefreshCw,
  RotateCcw,
  Pause,
  Lightbulb,
  ArrowRight,
  Search,
  Trophy,
  Check,
  Backpack,
  House,
  PawPrint,
  ChevronRight,
  Sparkles,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import Brand from "@/components/ems-arcade/Brand";
import { Echo, TownMap } from "./Challenges";
import { Item, MedalStrip, Row, Pairs, CodeLock } from "./Locks";
import { EscapeAudio } from "./audio";
import { connect } from "./navigation";
import {
  spots,
  rooms,
  medals,
  finds,
  paws,
  newCase,
  hint,
  trails,
  type Room,
  type Collected,
  type Spot,
  type Find,
} from "./adventure";
import s from "./game.module.css";

type View = "home" | "play" | "won";
type Dialog =
  | "help"
  | "pause"
  | "restart"
  | "clues"
  | "paws"
  | "award"
  | "tip"
  | "map"
  | "echo"
  | "glove"
  | "bag"
  | "door"
  | "exit";
type Panel = {
  id: Dialog;
  title: string;
  body?: string;
  find?: Find;
  point?: Spot;
};
const blueprints = Object.keys(spots) as Spot[];
const earnedBy = new Map(
  trails.flatMap((path) =>
    path.steps.map(([item, spot]) => [spot, item] as const),
  ),
);
const titles = { bay: "Turn to front cab", cab: "Turn to patient bay" };
const glints = [
  [54.4, 77.2],
  [65.2, 36],
  [89, 15],
  [46, 43],
  [78.9, 22],
  [22.4, 37.3],
];
const colors = [
  "#ffba18",
  "#1bceff",
  "#6efdd7",
  "#f95065",
  "#ffee5a",
  "#fff7dc",
];
function Confetti() {
  return (
    <div aria-hidden className={s.confetti}>
      {Array.from({ length: 60 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 71) % 100) + "%",
            background: colors[i % 6],
            animationDuration: 2 + (i % 17) / 10 + "s",
            animationDelay: (i % 13) * 0.09 + "s",
          }}
        />
      ))}
    </div>
  );
}
function Patch() {
  return <i className={s.patch} aria-hidden />;
}

export default function EscapeAmbulance() {
  const [view, setView] = useState<View>("home");
  const [room, setRoom] = useState<Room>("bay");
  const [panel, show] = useState<Panel | null>(null);
  const [got, setGot] = useState<Collected>({});
  const [prints, setPrints] = useState<number[]>([]);
  const [canPan, setCanPan] = useState(false);
  const [focus, setFocus] = useState<string>("");
  const [speech, say] = useState("");
  const [muted, mute] = useState(false);
  const [music, tune] = useState(true);
  const [full, setFull] = useState<boolean | null>(null);
  const [game, setGame] = useState<ReturnType<typeof newCase>>({
    hard: false,
    cards: [],
    code: [],
    order: [],
  });
  const [sound] = useState(() => new EscapeAudio());
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const prior = useRef<HTMLElement | null>(null);
  const home = view === "home";
  const playing = view === "play";
  const earned = medals.filter((m) => got[m]);
  const complete = earned.length === 3;
  const turnTo = room === "bay" ? "cab" : "bay";
  const [nextSpot, nextHint] = hint(got);
  const active = panel?.id;

  useEffect(() => {
    const release = connect(stage.current!);
    function sync() {
      if (document.fullscreenEnabled) setFull(!!document.fullscreenElement);
    }
    function returnHome(e: PageTransitionEvent) {
      if (e.persisted) {
        setView("home");
        show(null);
        sound.destroy();
      }
    }
    sync();
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("pageshow", returnHome);
    return () => {
      sound.destroy();
      release();
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("pageshow", returnHome);
    };
  }, [sound]);

  useEffect(() => {
    sound.setMusic(music && active !== "echo");
  }, [active, music, sound]);

  useEffect(() => {
    const modal = stage.current?.querySelector<HTMLElement>('[role="dialog"]');
    if (modal) {
      if (!prior.current && document.activeElement instanceof HTMLElement)
        prior.current = document.activeElement;
      modal.focus({ preventScroll: true });
    } else if (prior.current) {
      prior.current.focus({ preventScroll: true });
      prior.current = null;
    }
  }, [active]);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    function center() {
      if (!el) return;
      setCanPan(el.scrollWidth > el.clientWidth + 2);
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
    // Only recenter on mount or an actual resize, not after inspecting an item.
    const ro = new ResizeObserver(() => {
      center();
      const lit = el.querySelector<HTMLElement>('[data-lit="true"]');
      if (lit)
        el.scrollLeft = lit.offsetLeft + (lit.offsetWidth - el.clientWidth) / 2;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [room, view]);

  useEffect(() => {
    if (!focus) return;
    const id = requestAnimationFrame(() => {
      const area = scene.current;
      const target = area?.querySelector<HTMLElement>(
        '[data-spot="' + focus + '"]',
      );
      if (area && target)
        area.scrollLeft =
          target.offsetLeft + (target.offsetWidth - area.clientWidth) / 2;
    });
    return () => cancelAnimationFrame(id);
  }, [focus, room]);

  function pan(direction: number) {
    const area = scene.current;
    if (!area) return;
    const end = area.scrollWidth - area.clientWidth;
    const delta = direction * area.clientWidth * 0.74;
    const left =
      direction < 0 && area.scrollLeft <= 1
        ? end
        : direction > 0 && area.scrollLeft >= end - 1
          ? 0
          : area.scrollLeft + delta;
    area.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    sound.play("tick");
  }

  function start(hard = false) {
    setGame(newCase(hard));
    setView("play");
    setGot({});
    setPrints([]);
    setRoom("bay");
    show(null);
    setFocus("");
    say(
      "I’m Patch! Find three badges to open the doors. Tap anything that looks curious.",
    );
    sound.play("woof");
  }
  function close() {
    show(null);
    sound.play("tap");
  }
  function open(p: Panel) {
    show(p);
    sound.play("open");
  }
  function switchRoom() {
    setRoom(turnTo);
    setFocus("");
    sound.play("open");
    say(
      turnTo === "cab"
        ? "Front cab! Even the glove box has a secret."
        : "Back in the patient bay. What did we miss?",
    );
  }
  function highlight(spot: Spot) {
    setRoom(spots[spot][0]);
    setFocus(spot);
    show(null);
    say(spots[spot][1] + " • Tap the glowing ring.");
    sound.play("hint");
  }
  function explain(body: string, point?: Spot) {
    open({ id: "tip", title: "Patch’s hint", body, point });
  }
  const award = useCallback(
    (name: Find) => {
      setGot((g) => ({ ...g, [name]: true }));
      show({
        id: "award",
        title: finds[name][0],
        body: finds[name][1],
        find: name,
      });
      sound.play(
        name === "gold"
          ? "unlock"
          : name === "heart" || name === "compass" || name === "music"
            ? "solved"
            : "found",
      );
      say(
        name === "gold"
          ? "Ready? Tap the big golden lock!"
          : "Look for more clues, or check your backpack.",
      );
    },
    [sound],
  );
  function discover(i: number) {
    setPrints([...prints, i]);
    setFocus("");
    say(
      prints.length === 5
        ? "All six paw prints! You’re a top dog detective!"
        : "Found a paw print! " + (5 - prints.length) + " more to sniff out.",
    );
    sound.play(prints.length === 5 ? "solved" : "woof");
  }
  function inspect(spot: Spot) {
    setFocus("");
    const previous = earnedBy.get(spot);
    if (previous && got[previous]) {
      open({
        id: "tip",
        title: spots[spot][1],
        body: finds[previous][1],
        find: previous,
      });
      return;
    }
    switch (spot) {
      case "blanket":
        return award("battery");
      case "radio":
        return got.battery
          ? award("radio")
          : explain(
              "The walkie-talkie needs a battery. Did something roll under the blanket?",
              "blanket",
            );
      case "dash":
        return got.radio
          ? open({ id: "echo", title: "Radio echo" })
          : explain(
              "Let’s get the walkie-talkie working in the back first.",
              "radio",
            );
      case "visor":
        return award("key");
      case "drawer":
        return got.key
          ? award("piece")
          : explain(
              "A tiny lock! I saw something shiny by the postcard in the front cab.",
              "visor",
            );
      case "map":
        return got.piece
          ? open({ id: "map", title: "Piece together Millstadt" })
          : explain(
              "One piece is missing. Maybe it’s inside the yellow drawer.",
              "drawer",
            );
      case "glove":
        return open({ id: "glove", title: "Glove box pairs" });
      case "bag":
        return got.code
          ? open({ id: "bag", title: "The picture lock" })
          : explain(
              "A picture lock! Let’s find the note in the glove box up front.",
              "glove",
            );
      case "bear":
        return got.scope
          ? award("heart")
          : explain(
              "Teddy has a secret heartbeat. Find the stethoscope in the red bag.",
              "bag",
            );
      case "clipboard":
        return open({ id: "clues", title: "Detective checklist" });
      case "monitor":
        return got.order
          ? open({
              id: "tip",
              find: "order",
              title: "Door pattern",
              body: finds.order[1],
            })
          : award("order");
      case "door":
        if (got.gold) return open({ id: "exit", title: "Ready to escape?" });
        if (!complete)
          return open({ id: "clues", title: "Three badges unlock the key" });
        if (!got.order) return explain(nextHint, nextSpot);
        return open({ id: "door", title: "The badge lock" });
      default: {
        const lines = {
          locker: "Warm towels, soft blankets… the perfect spot for a nap.",
          mirror: "I see a great detective in that mirror!",
          wheel: "M3935 is parked for our game. The crew does the driving.",
          cup: "Cold cocoa! I think somebody forgot their marshmallows.",
          duck: "Chief Quackers reporting for duty! Quack, quack!",
          hat: "That’s our ambulance number, M3935!",
          tower:
            "That’s Millstadt’s water tower! Can you spot it on the map too?",
        };
        say(lines[spot]);
        sound.play(spot === "duck" ? "squeak" : "pop");
      }
    }
  }
  function fullscreen() {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : stage.current?.requestFullscreen();
    request?.catch(() => setFull(null));
  }
  function audio() {
    sound.setMuted(!muted);
    mute(!muted);
    if (muted) sound.play("tap");
  }
  function menu() {
    open({ id: "pause", title: "Take a break" });
  }
  const soundControl = (
    <button
      className={s.circle}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
      onClick={audio}
    >
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
  const screenControl = full !== null && (
    <button
      className={s.circle}
      aria-label={full ? "Exit full screen" : "Full screen"}
      onClick={fullscreen}
    >
      {full ? <Minimize /> : <Maximize />}
    </button>
  );
  const arcade = (
    <Link
      href="/games"
      prefetch={false}
      aria-label="Back to EMS Arcade"
      className={s.brand}
    >
      <ChevronLeft />
      <span>
        <Brand />
      </span>
    </Link>
  );
  const board = { sound, award };
  const pawLocation = paws.findIndex((_, i) => !prints.includes(i));
  const bagItems = (
    ["battery", "key", "piece", "code", "scope", "order", "gold"] as const
  ).filter(
    (id) =>
      got[id] &&
      !(
        (id === "battery" && got.radio) ||
        (id === "key" && got.piece) ||
        (id === "piece" && got.compass) ||
        (id === "scope" && got.heart) ||
        (id === "code" && got.scope) ||
        (id === "order" && got.gold)
      ),
  );
  const quickHint = () => explain(nextHint, nextSpot);
  return (
    <div
      ref={stage}
      className={s.stage}
      data-view={view}
      data-game="escape-the-ambulance"
      onClickCapture={() => sound.unlock()}
      onPointerDownCapture={() => sound.unlock()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {view === "won" && (
        <div className={s.opening} aria-hidden>
          <div />
          <div />
          <span>
            <Item name="gold" />
          </span>
        </div>
      )}
      <div className={s.surface} inert={!!panel}>
        <h1 className="sr-only">Escape the Ambulance</h1>
        {!playing ? (
          <>
            <div className={home ? s.cover : s.victory} aria-hidden>
              {home &&
                glints.map(([x, y], i) => (
                  <i
                    key={i}
                    style={{
                      top: y + "%",
                      left: x + "%",
                      animationDelay: i * -0.85 + "s",
                    }}
                  />
                ))}
            </div>
            <header className={s.top}>
              {arcade}
              <div className={s.cluster}>
                {soundControl}
                {screenControl}
              </div>
            </header>
            {home ? (
              <div className={s.intro}>
                <div className={s.title} aria-hidden />
                <div className={s.launch}>
                  <button
                    className={s.play}
                    data-first=""
                    onClick={() => start()}
                  >
                    <Play fill="currentColor" /> Play
                  </button>
                  <button
                    className={s.help}
                    onClick={() => open({ id: "help", title: "How to play" })}
                  >
                    <CircleHelp /> How to play
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Confetti />
                <div className={s.finish}>
                  <Trophy className={s.trophy} fill="#ffcb16" />
                  <h2>You escaped!</h2>
                  <p>
                    {game.hard ? "Super Sleuth" : "Junior Detective"} • M3935
                  </p>
                  <div className={s.stats}>
                    <MedalStrip earned={earned} />
                    <span>
                      <Item name="paw" />
                      {prints.length}/6
                    </span>
                  </div>
                  <p>
                    {prints.length === 6
                      ? "Perfect paw hunt!"
                      : "Can you find all six paws next time?"}
                  </p>
                  <button
                    className={s.gold}
                    data-first=""
                    onClick={() => start(true)}
                  >
                    <Sparkles />
                    {game.hard ? "Remix challenge" : "Try Super Sleuth"}
                  </button>
                  <button className={s.standard} onClick={() => start()}>
                    <RotateCcw /> Play again
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className={s.room} data-room={room} key={room} ref={scene}>
              <div className={s.scene}>
                {blueprints.map((id) => {
                  const [where, label, x, y, w, h] = spots[id];
                  if (where !== room) return null;
                  const item = earnedBy.get(id);
                  const done =
                    (item && got[item]) || (id === "monitor" && got.order);
                  return (
                    <button
                      key={id}
                      className={s.spot}
                      aria-label={label}
                      data-spot={id}
                      data-first={id === nextSpot ? "" : undefined}
                      data-lit={focus === id || (id === "door" && got.gold)}
                      data-done={!!done}
                      style={{
                        left: x + "%",
                        top: y + "%",
                        width: w + "%",
                        height: h + "%",
                      }}
                      onClick={() => inspect(id)}
                    >
                      <span>{label}</span>
                      {done ? (
                        <Check />
                      ) : item || id === "monitor" || id === "door" ? (
                        <i
                          className={s.twinkle}
                          style={{ animationDelay: -(x % 7) * 0.64 + "s" }}
                        />
                      ) : null}
                    </button>
                  );
                })}
                {room === "cab" && prints.includes(5) && (
                  <i className={s.collectedPaw} aria-hidden>
                    <Check />
                  </i>
                )}
                {paws.map(
                  ([where, x, y], i) =>
                    where === room &&
                    !prints.includes(i) && (
                      <button
                        key={i}
                        data-spot={"paw" + i}
                        data-lit={focus === "paw" + i}
                        className={s.paw}
                        aria-label={"Hidden paw " + (i + 1)}
                        style={{ left: x + "%", top: y + "%" }}
                        onClick={() => discover(i)}
                      >
                        <Item name="paw" />
                      </button>
                    ),
                )}
              </div>
            </div>
            <header className={s.top}>
              <div className={s.cluster}>
                <button
                  className={s.circle}
                  aria-label="Pause game"
                  data-back={panel ? undefined : ""}
                  onClick={menu}
                >
                  <Pause fill="currentColor" />
                </button>
                <div className={s.badge}>
                  <Brand />
                </div>
              </div>
              <button
                className={s.belt}
                aria-label={
                  "Badge checklist, " + earned.length + " of 3 earned"
                }
                onClick={() => inspect("clipboard")}
              >
                <MedalStrip earned={earned} />
              </button>
              <div className={s.cluster}>
                <button
                  className={s.count}
                  aria-label={"Paw hunt, " + prints.length + " of 6 found"}
                  onClick={() => open({ id: "paws", title: "Paw hunt" })}
                >
                  <Item name="paw" />
                  {prints.length}/6
                </button>
                <button
                  className={s.hint}
                  aria-label="Get a hint"
                  onClick={quickHint}
                >
                  <Lightbulb fill="#fff4ab" />
                  <span>Hint</span>
                </button>
              </div>
            </header>
            {canPan && (
              <div className={s.pan}>
                <button aria-label="Look left" onClick={() => pan(-1)}>
                  <ChevronLeft />
                </button>
                <span>Swipe to explore</span>
                <button aria-label="Look right" onClick={() => pan(1)}>
                  <ChevronRight />
                </button>
              </div>
            )}
            <footer className={s.bottom}>
              <button
                className={s.pack}
                aria-label="Open backpack"
                onClick={() => inspect("clipboard")}
              >
                <Backpack />
                {bagItems.length ? (
                  <Item name={bagItems[bagItems.length - 1]} />
                ) : (
                  <span>Backpack</span>
                )}
              </button>
              <div className={s.bubble} role="status">
                <Patch />
                <span>{speech}</span>
              </div>
              <button
                className={s.turn}
                aria-label={titles[room]}
                onClick={switchRoom}
              >
                <RefreshCw />
                {rooms[turnTo]}
              </button>
            </footer>
          </>
        )}
      </div>
      {panel && (
        <div
          className={s.shade}
          onClick={(e) => {
            if (e.currentTarget === e.target) close();
          }}
        >
          <section
            role="dialog"
            className={s.dialog}
            aria-labelledby="escape-title"
            aria-modal="true"
            tabIndex={-1}
            key={panel.id}
          >
            <header>
              <h2 id="escape-title">{panel.title}</h2>
              <button
                className={s.close}
                data-back=""
                aria-label="Close"
                onClick={close}
              >
                <X />
              </button>
            </header>
            <div className={s.content}>
              {active === "help" && (
                <>
                  <Patch />
                  <p>
                    It’s game day in our parked ambulance! Help Patch find three
                    badges and unlock the golden key.
                  </p>
                  <div className={s.instructions}>
                    <p>
                      <Search />
                      Tap objects in both rooms. Your tools work automatically.
                    </p>
                    <p>
                      <Lightbulb />
                      Stuck? Ask for a hint. There’s no time limit.
                    </p>
                    <p>
                      <PawPrint />
                      Bonus hunt! Find six hidden paw prints.
                    </p>
                  </div>
                  <p className={s.fine}>
                    Use touch or a mouse, or move with arrows or a D-pad. Enter
                    or A selects. Escape or B goes back.
                  </p>
                  <button
                    className={s.gold}
                    data-first=""
                    onClick={() => start()}
                  >
                    <Play fill="currentColor" /> Play
                  </button>
                </>
              )}
              {active === "pause" && (
                <>
                  <div className={s.actions}>
                    {soundControl}
                    <button
                      className={s.standard}
                      onClick={() => {
                        tune(!music);
                        sound.play("tap");
                      }}
                    >
                      <Music /> Music {music ? "on" : "off"}
                    </button>
                    {screenControl}
                  </div>
                  <p>
                    Collect the three badges to earn the golden key. Your tools
                    work automatically.
                  </p>
                  <button className={s.gold} data-first="" onClick={close}>
                    <Play fill="currentColor" /> Keep playing
                  </button>
                  <div className={s.actions}>
                    <button
                      className={s.small}
                      onClick={() =>
                        open({ id: "restart", title: "Start over?" })
                      }
                    >
                      <RotateCcw /> Restart
                    </button>
                    <Link className={s.small} href="/games" prefetch={false}>
                      <House /> Arcade
                    </Link>
                  </div>
                </>
              )}
              {active === "restart" && (
                <>
                  <p>
                    Your clues and paw prints will reset. Super Sleuth adds more
                    cards, tiles and notes.
                  </p>
                  <button className={s.gold} data-first="" onClick={close}>
                    <ArrowLeft /> Keep playing
                  </button>
                  <div className={s.actions}>
                    <button className={s.small} onClick={() => start()}>
                      Junior Detective
                    </button>
                    <button className={s.small} onClick={() => start(true)}>
                      Super Sleuth
                    </button>
                  </div>
                </>
              )}
              {active === "clues" && (
                <>
                  <div className={s.list}>
                    {trails.map(({ badge, steps }) => {
                      const next = steps.find(([id]) => !got[id]);
                      return (
                        <button
                          key={badge}
                          className={s.trail}
                          onClick={() => {
                            if (next) explain(next[2], next[1]);
                          }}
                          disabled={!next}
                        >
                          <Item name={badge} />
                          <span>
                            {badge} badge
                            <small>{next ? "Get a clue" : "Collected!"}</small>
                          </span>
                          {next ? (
                            <ChevronLeft style={{ rotate: "180deg" }} />
                          ) : (
                            <Check />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {bagItems.length ? (
                    <>
                      <p>In your backpack</p>
                      <div className={s.keys}>
                        {bagItems.map((name) => (
                          <button
                            key={name}
                            className={s.choice}
                            aria-label={name}
                            onClick={() =>
                              open({
                                id: "tip",
                                title: finds[name][0],
                                find: name,
                                body: finds[name][1],
                              })
                            }
                          >
                            <Item name={name} />
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p>
                      Your tools work automatically when you tap the right
                      object.
                    </p>
                  )}
                  <button
                    className={s.gold}
                    data-first=""
                    onClick={complete ? quickHint : close}
                  >
                    {complete ? (
                      <>
                        <LockKeyhole /> Next step
                      </>
                    ) : (
                      <>
                        <Search /> Keep looking
                      </>
                    )}
                  </button>
                </>
              )}
              {active === "paws" && (
                <>
                  <Row items={["paw", "paw", "paw"]} />
                  <p>
                    {prints.length === 6
                      ? "All six! Patch awards you the Golden Paw."
                      : "Find three little paw prints in each room. You can still escape without them."}
                  </p>
                  <p>
                    Patient bay {prints.filter((n) => n < 3).length}/3 • Front
                    cab {prints.filter((n) => n >= 3).length}/3
                  </p>
                  {pawLocation >= 0 ? (
                    <button
                      className={s.gold}
                      data-first=""
                      onClick={() => {
                        const [r, , , line] = paws[pawLocation];
                        setRoom(r);
                        setFocus("paw" + pawLocation);
                        say(line);
                        close();
                      }}
                    >
                      <Lightbulb />
                      Show one
                    </button>
                  ) : (
                    <button className={s.gold} onClick={close}>
                      Hooray!
                    </button>
                  )}
                </>
              )}
              {(active === "award" || active === "tip") && (
                <>
                  {panel.find &&
                  panel.find !== "code" &&
                  panel.find !== "order" ? (
                    <div className={s.reward}>
                      <Item name={panel.find} />
                    </div>
                  ) : (
                    <Patch />
                  )}
                  {panel.find === "code" && <Row items={game.code} />}
                  {panel.find === "order" && <Row items={game.order} />}
                  <p>{panel.body}</p>
                  <div className={s.actions}>
                    {panel.point && (
                      <button
                        className={s.standard}
                        onClick={() => highlight(panel.point!)}
                      >
                        <Search /> Show me
                      </button>
                    )}
                    <button className={s.gold} data-first="" onClick={close}>
                      {active === "award" ? "Got it!" : "Keep looking"}{" "}
                      <ArrowRight />
                    </button>
                  </div>
                </>
              )}
              {active === "glove" && <Pairs {...board} cards={game.cards} />}
              {active === "bag" && <CodeLock {...board} target={game.code} />}
              {active === "door" && (
                <CodeLock {...board} door target={game.order} />
              )}
              {active === "echo" && (
                <Echo
                  hard={game.hard}
                  sound={sound}
                  solve={() => award("music")}
                />
              )}
              {active === "map" && (
                <TownMap
                  hard={game.hard}
                  sound={sound}
                  solve={() => award("compass")}
                />
              )}
              {active === "exit" && (
                <>
                  <div className={s.reward}>
                    <Item name="gold" />
                  </div>
                  <p>
                    {prints.length === 6
                      ? "All six paw prints and the key. Perfect detective work!"
                      : "You found " +
                        prints.length +
                        " of 6 bonus paw prints. Escape now or keep exploring."}
                  </p>
                  <button
                    className={s.gold}
                    data-first=""
                    onClick={() => {
                      show(null);
                      setView("won");
                      sound.play("win");
                    }}
                  >
                    Open doors <ArrowRight />
                  </button>
                  <button className={s.small} onClick={close}>
                    Keep exploring
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
