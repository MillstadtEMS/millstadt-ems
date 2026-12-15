import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { isPrimaryPointer, isPageVisible, subscribePageVisibility, usePageVisible, touchReach } from "@/lib/motion";
import { isSnowballTimeout, useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import { MITTEN_RELEASE, burst, flightTime, visitorStart, visitorThrow, type Point } from "@/lib/seasonal/snowballFlight";
import { useDriveByLane } from "@/lib/seasonal/useDriveByLane";
import PoliceTow, { policeTruckWidth, type TowGeometry } from "../WinterDriveByTow";
import { choosePass, devVehicle, preload, type Pass, type VariantId } from "./passes";
import { ballSize, driveRun, jolt, poofAt, breakaway } from "./effects";
import { useRoadClearance } from "./clearance";
import WinterConvoy from "./WinterConvoy";
import { passArt, pickStuckVehicle, REACTION } from "./art";
import styles from "./WinterDriveBy.module.css";

// ---------------------------------------------------------------------------------------------
// Winter: Unit 3935 tows a sleigh across the bottom of the screen 12-22s after arriving, then about
// every two minutes of visible time (a refresh starts the clock over). Each pass picks a convoy at
// random, never the same one twice running:
//   classic  - the cartoon 3935 towing Jen's sleigh. Pelt the ambulance and the snow piles up on it
//              in five stages until it's stuck; the Millstadt police and Santa winch it out.
//              Mylie drives (waving from behind the windshield) or rides in the back of Jen's sleigh.
//   chaos    - 3935 dragging a sleigh crammed with the screaming crew, songbooks and hats flying.
//              Mylie is calm at the wheel, or squeezed into the back of the sleigh waving at you.
//   roof     - 3935 with the crew riding on the roof and swinging off the side, Gabby dancing on the
//              roof with them, towing Jen's sleigh with Mylie and her coffee in the back. Hit Gabby
//              and she's knocked off the roof; she climbs back up fuming, then dances again.
// About three classic passes in ten, Engine 3911 or Ladder 3919 follows behind Jen's sleigh. The fire
// trucks never drive through on their own (the engine and ladder variants are kept for development
// previews, ?vehicle=engine_3911|ladder_3919).
//   reindeer - Santa's sleigh flying low over the road. Ten hits on Santa, the sleigh or the
//              reindeer and he stops, shakes off the snow and puts you on his naughty list.
// Any sleigh's riders can be buried up to their eyes. Time Out freezes everything where it is.
const FIRST_PASS = [12_000, 22_000] as const;
const BETWEEN_PASSES = 120_000;
const BURY_HITS = 10;
const STUCK_HITS = 12;
const SANTA_HITS = 10;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Snow stage 1-5 for a hit count: stage 5 (fully stuck) lands on the STUCK_HITS-th hit. */
const snowStage = (hits: number) => hits <= 0 ? 0 : hits >= STUCK_HITS ? 5 : 1 + Math.floor((hits - 1) * 4 / (STUCK_HITS - 1));

/** Where Santa's own scroll sits in the reaction art (fractions of its 680 x 268 sleigh box). */
const ART_SCROLL = [415 / 680, 88 / 268, 575 / 680, 325 / 268] as const;

export default function WinterDriveBy() {
  const timeout = useSnowballTimeout();
  const visible = usePageVisible();
  const [count, setCount] = useState(0);
  const [pass, setPass] = useState<Pass | null>(null);
  const [riderHits, setRiderHits] = useState(0);
  const [truckHits, setTruckHits] = useState(0);
  const [followerHits, setFollowerHits] = useState(0);
  const [santaHits, setSantaHits] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [freed, setFreed] = useState(false);
  const [reaction, setReaction] = useState(false);
  const [ho, setHo] = useState(0);
  const [list, setList] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [tow, setTow] = useState<TowGeometry | null>(null);
  const [policeHits, setPoliceHits] = useState(0);
  const [gabbyKnocks, setGabbyKnocks] = useState(0);
  const lane = useRef<HTMLDivElement>(null);
  const shift = useRef<HTMLDivElement>(null);
  const convoy = useRef<HTMLDivElement>(null);
  const ambulance = useRef<HTMLSpanElement>(null);
  const sleigh = useRef<HTMLSpanElement>(null);
  const snow = useRef<HTMLSpanElement>(null);
  const aim = useRef<Point | null>(null);
  const gesture = useRef<{ id: number; type: string } | null>(null);
  const fire = useRef<number | undefined>(undefined);
  const burstSignal = useRef<AbortSignal | null>(null);
  const hits = useRef({ variant: null as VariantId | null, rider: 0, truck: 0, follower: 0, santa: 0, stuck: false, reaction: false, gabbyOff: false });
  const shiftX = useRef(0);
  const towStart = useRef({ base: 0, slide: 0 });
  const lastVariant = useRef<VariantId | null>(null);
  const schedule = useRef({ count: -1, remaining: 0 });
  const broken = useRef(new Set<VariantId>());
  const driving = pass !== null;
  const waiting = useRoadClearance(lane, driving);
  const paused = timeout || !visible || waiting;
  // Each pass is announced on the shared drive-by lane before it enters, so pop-ups and other
  // decorations clear the road in time (lib/seasonal/driveLane).
  const driveLane = useDriveByLane({ lane, convoy, pass, halted: stuck || reaction || paused, tow });

  // Visible-time clock between passes; it also stands still during Time Out.
  useEffect(() => {
    if (driving || timeout) return;
    if (schedule.current.count !== count) {
      // ?preview=ve&driveby-preview=now (or ?vehicle= in development) sends the first pass right away.
      const params = new URLSearchParams(window.location.search);
      const preview = (params.get("preview") === "ve" && params.get("driveby-preview") === "now") || devVehicle(params) !== null;
      schedule.current = { count, remaining: count === 0 ? (preview ? 1500 : rand(FIRST_PASS[0], FIRST_PASS[1])) : BETWEEN_PASSES + rand(-20_000, 20_000) };
    }
    const abort = new AbortController();
    // Pick a convoy, load and decode its art, then start. A convoy whose art won't load is left out
    // of the draw for this visit, so a pass never drives across with an empty box.
    const launch = async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const next = choosePass(count + 1, lastVariant.current, broken.current);
        if (!next) break;
        const ok = await driveLane.clearRoad(preload(passArt(next), abort.signal), () => abort.signal.aborted);
        if (abort.signal.aborted) return;
        if (ok) {
          hits.current = { variant: next.variant, rider: 0, truck: 0, follower: 0, santa: 0, stuck: false, reaction: false, gabbyOff: false };
          setPass(next);
          return;
        }
        broken.current.add(next.variant);
      }
      if (!abort.signal.aborted) setCount(value => value + 1);   // try again at the next scheduled time
    };
    // One timer per pass, with no idle animation frames. Once loading has
    // started, returning to the tab must not request a second convoy.
    let started: number | null = null;
    let loading = false;
    let timer: number | undefined;
    const hold = () => {
      window.clearTimeout(timer);
      if (started !== null) schedule.current.remaining = Math.max(0, schedule.current.remaining - (performance.now() - started));
      started = null;
    };
    const sync = () => {
      if (!isPageVisible()) { hold(); return; }
      if (loading || started !== null) return;
      started = performance.now();
      timer = window.setTimeout(() => {
        started = null;
        schedule.current.remaining = 0;
        loading = true;
        void launch();
      }, schedule.current.remaining);
    };
    const unsubscribe = subscribePageVisibility(sync);
    sync();
    return () => { abort.abort(); hold(); unsubscribe(); };
  }, [driving, count, timeout, driveLane]);

  function stopFire() {
    window.clearInterval(fire.current);
    fire.current = undefined;
    aim.current = gesture.current = null;
  }
  // A drag can leave the lane if a browser does not support pointer capture.
  useEffect(() => {
    if (!driving || paused) return;
    const effects = new AbortController();
    burstSignal.current = effects.signal;
    const releasePointer = (event: PointerEvent) => {
      if (gesture.current?.id === event.pointerId) stopFire();
    };
    window.addEventListener("blur", stopFire);
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    return () => {
      effects.abort();
      burstSignal.current = null;
      window.removeEventListener("blur", stopFire);
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
      stopFire();
    };
  }, [driving, paused]);

  function moveShift(x: number) {
    shiftX.current = x;
    if (shift.current) shift.current.style.transform = x ? `translateX(${x}px)` : "";
  }

  function finish() {
    stopFire();
    lastVariant.current = pass?.variant ?? null;
    hits.current = { variant: null, rider: 0, truck: 0, follower: 0, santa: 0, stuck: false, reaction: false, gabbyOff: false };
    setPass(null); setRiderHits(0); setTruckHits(0); setFollowerHits(0); setSantaHits(0); setStuck(false); setFreed(false);
    setReaction(false); setList(null); setHo(0); setTow(null); setPoliceHits(0); setGabbyKnocks(0);
    moveShift(0);
    setCount(value => value + 1);
  }

  function driveAnimation() {
    return driveRun(convoy.current);
  }

  // Where the convoy is heading (px/s); the throw leads the moving target like a real thrower.
  function velocity() {
    const el = convoy.current;
    if (!el || hits.current.stuck || hits.current.reaction) return 0;
    const run = driveAnimation();
    if (run && run.playState !== "running") return 0;
    const duration = Number(run?.effect?.getTiming().duration) || 19_200;
    return -(window.innerWidth + el.offsetWidth + 106) / (duration / 1000) * (run?.playbackRate ?? 1);
  }

  function landed(at: Point, pointerType: string) {
    if (!isPageVisible() || isSnowballTimeout() || !lane.current || !hits.current.variant) return;
    const reach = touchReach(pointerType);
    const zones = Array.from(lane.current.querySelectorAll<HTMLElement>("[data-hit]"));
    const struck = (kind: string, pad: number) => zones.some(zone => {
      if (zone.dataset.hit !== kind) return false;
      const r = zone.getBoundingClientRect(), p = pad + reach;
      return at.x >= r.left - p && at.x <= r.right + p && at.y >= r.top - p && at.y <= r.bottom + p;
    });
    const h = hits.current;
    // The police truck (and Santa out with the hook) can be pelted during the rescue: its lights go.
    if (struck("police", 4)) {
      burst(at, "powder", ballSize());
      jolt(lane.current.querySelector("[data-police]"));
      setPoliceHits(n => n + 1);
      return;
    }
    if (struck("santa", 6)) {
      // Stopped for his naughty list, he takes no notice of snowballs until he's moving again.
      if (h.reaction) return;
      poofAt(at, burstSignal.current);
      jolt(lane.current.querySelector("[data-team]"));
      h.santa += 1; setSantaHits(h.santa);
      if (h.santa === 1 || h.santa % 4 === 0) setHo(n => n + 1);
      if (h.santa === 5) new window.Image().src = REACTION.src;   // warm up the reaction
      if (h.santa >= SANTA_HITS) {
        h.reaction = true;
        stopFire();
        setReaction(true);
        // A big, readable copy of his scroll goes exactly over the one in the art and covers it
        // completely, so there's only ever one list (nudged toward the screen where that allows).
        const l = lane.current.getBoundingClientRect();
        const t = (lane.current.querySelector("[data-team]") ?? convoy.current)?.getBoundingClientRect();
        if (t) {
          const [x0, y0, x1, y1] = ART_SCROLL;
          const art = { left: t.left + t.width * x0 - l.left, right: t.left + t.width * x1 - l.left, top: t.top + t.height * y0 - l.top, bottom: t.top + t.height * y1 - l.top };
          const width = Math.min(210, Math.max(120, window.innerWidth * .13)), height = width * .9;
          const onScreen = Math.min(l.width - width - 8, Math.max(8, (art.left + art.right) / 2 - width / 2));
          const x = Math.min(art.left, Math.max(art.right - width, onScreen));
          const y = Math.min(art.top, (art.top + art.bottom) / 2 - height / 2, l.height - height - 2);
          setList({ width, height, x, y });
        }
      }
      return;
    }
    burst(at, "powder", ballSize());
    // Gabby dancing on the roof: one hit knocks her off (she's out of reach until she's back up).
    if (struck("gabby", 2)) {
      if (!h.gabbyOff) {
        h.gabbyOff = true;
        poofAt(at, burstSignal.current);
        setGabbyKnocks(n => n + 1);
      }
      return;
    }
    if (struck("sleigh", 4) && h.rider < BURY_HITS) {
      h.rider += 1; setRiderHits(h.rider);
      jolt(sleigh.current);
    } else if (struck("follower", 6)) {
      // The fire truck following the ambulance gets snowed in too; buried, it stops the whole convoy
      // and the police tow everyone out together.
      jolt(lane.current.querySelector("[data-fire-truck]"));
      if (!h.variant || h.stuck) return;
      h.follower += 1; setFollowerHits(h.follower);
      if (h.follower >= STUCK_HITS) getStuck();
    } else if (struck("truck", 6)) {
      jolt(ambulance.current);
      // While it's being rescued, hits just add puffs; they never restart the tow.
      if (!h.variant || h.stuck || !pickStuckVehicle(h.variant)) return;
      h.truck += 1; setTruckHits(h.truck);
      // The new snow settles.
      snow.current?.animate([{ transform: "scaleY(1.04)" }, { transform: "scaleY(1)" }], { duration: 200, easing: "ease-out" });
      if (h.truck >= STUCK_HITS) getStuck();
    }
  }

  function getStuck() {
    const vehicle = hits.current.variant ? pickStuckVehicle(hits.current.variant) : null;
    const l = lane.current?.getBoundingClientRect(), a = ambulance.current?.getBoundingClientRect();
    if (!vehicle || !l || !a) return;
    hits.current.stuck = true;
    setStuck(true);
    // The police truck pulls up in front of the ambulance; if it's stuck near the left edge, the
    // convoy first slides back on the ice so the truck and Santa stay on screen.
    const length = a.width * vehicle.length;
    const front = a.left + a.width * vehicle.front - l.left;
    // A real police pickup stands about two thirds as tall as an ambulance, a bit less beside a fire truck.
    const fire = vehicle.id === "engine" || vehicle.id === "ladder";
    const truck = policeTruckWidth(a.height * (vehicle.floor - vehicle.roof) * (fire ? .62 : .68));
    const room = truck * .8 + Math.max(length * .45, 74);
    const slide = Math.max(0, room - front);
    towStart.current = { base: shiftX.current, slide };
    setTow({
      laneWidth: l.width, laneHeight: l.height, screenTop: l.top,
      floor: a.top + a.height * vehicle.floor - l.top,
      front, hook: { x: a.left + a.width * vehicle.hook[0] - l.left, y: a.top + a.height * vehicle.hook[1] - l.top },
      length, slide, truck,
    });
  }

  // The ambulance pops out of the drift: the snow breaks away and its stages fade.
  function popOut() {
    setFreed(true);
    const a = ambulance.current?.getBoundingClientRect();
    if (a) breakaway(a, burstSignal.current);
  }

  // Back to normal driving: clickable again, fresh snow count.
  function release() {
    hits.current.stuck = false; hits.current.truck = 0; hits.current.follower = 0;
    setStuck(false); setTruckHits(0); setFollowerHits(0); setFreed(false);
  }

  function shoot() {
    const target = aim.current;
    const input = gesture.current;
    if (!target || !input || !isPageVisible() || isSnowballTimeout()) return;
    const start = visitorStart(target);
    const lead = { x: target.x + velocity() * (MITTEN_RELEASE + flightTime(start, target)), y: target.y };
    // Every landing is resolved in landed(): a hit poof, a powder burst or a miss.
    void visitorThrow(lead, { onImpact: at => landed(at, input.type), splat: "none" });
  }

  function down(e: ReactPointerEvent<HTMLDivElement>) {
    if (!isPrimaryPointer(e) || paused || isSnowballTimeout()) return;
    if (!(e.target instanceof Element) || !e.target.closest("[data-drive-target]")) return;
    e.preventDefault();
    try { e.target.setPointerCapture(e.pointerId); } catch { /* Keeps firing without capture. */ }
    gesture.current = { id: e.pointerId, type: e.pointerType || "mouse" };
    aim.current = { x: e.clientX, y: e.clientY };
    shoot();
    window.clearInterval(fire.current);
    fire.current = window.setInterval(shoot, 135);   // hold to rapid-fire
  }

  return (
    <div ref={lane} aria-hidden="true" className={styles.winterLane} data-lane=""
      data-armed={pass && !paused ? "true" : undefined}
      data-paused={paused ? "true" : undefined}
      onPointerDown={down}
      onPointerMove={e => { if (gesture.current?.id === e.pointerId) aim.current = { x: e.clientX, y: e.clientY }; }}
      onLostPointerCapture={e => { if (gesture.current?.id === e.pointerId) stopFire(); }}
      onContextMenu={(event) => { if (pass) event.preventDefault(); }}>
      {pass && (
        <div ref={shift} className={styles.convoyShift}>
          <WinterConvoy key={pass.id} pass={pass} onFinish={finish} convoyRef={convoy} ambulanceRef={ambulance} sleighRef={sleigh} snowRef={snow} drive={{
            stuck, freed, reaction, paused,
            bury: Math.min(1, riderHits / BURY_HITS), buried: riderHits,
            stage: snowStage(truckHits), truckHits, followerStage: snowStage(followerHits), followerHits,
            santaStage: Math.min(5, Math.ceil(santaHits / 2)), ho,
            onReactionEnd: () => { hits.current.santa = 0; hits.current.reaction = false; setSantaHits(0); setReaction(false); setList(null); setHo(0); },
            gabbyKnocks, onGabbyBack: () => { hits.current.gabbyOff = false; },
          }} />
        </div>
      )}
      {reaction && list && (
        <div className={styles.naughtyList} style={{ left: list.x, top: list.y, width: list.width, height: list.height }} aria-hidden="true">
          <span className={styles.listRoller} />
          <span className={styles.listPaper}>
            <b className={styles.listTitle}>Naughty List</b>
            <span className={styles.listLine}><span className={styles.listName}>Your Name</span></span>
            <span className={styles.listLine} />
            <span className={styles.listLine} />
          </span>
          <span className={styles.listRoller} />
        </div>
      )}
      {tow && <PoliceTow geometry={tow} paused={paused} hits={policeHits}
        onSlide={dx => moveShift(towStart.current.base + dx)}
        onPull={dx => moveShift(towStart.current.base + towStart.current.slide + dx)}
        onPopOut={popOut}
        onRelease={release}
        onDone={() => setTow(null)} />}
    </div>
  );
}
