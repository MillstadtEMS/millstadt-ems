"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { isSnowballTimeout, snowballTimeoutEvent } from "@/lib/seasonal/snowballTimeout";
import { reserveLane, whenLaneClear, type LaneSpan } from "@/lib/seasonal/driveLane";
import { finishRescue, hangingCrew, rescueChief, type CrewChief, type HangingCrewMember } from "./WinterRoofline";
import styles from "./WinterLadderRescue.module.css";

// Santa's ladder rescue, started by the living room's pull station (WinterPullStation). Ladder 3919
// drives in along the bottom of the screen with its lights going (the street, where the drive-bys
// run: the crew hang from the roofline above it), parks under the crew and raises its aerial ladder
// up to the roofline. Santa carries Jen down across his shoulders. The other five come down on
// a rope over the tip, right to left, while the truck creeps forward between rescues.
// Then Santa climbs down, the ladder comes down and the truck drives off with him on the back.
//
// The truck is a puppet cut from the kit's Ladder 3919 art: body, Christmas lights, headlights and
// roof light bar, plus the ladder's base section and its fly section, which slides out of the base.
// Santa climbs with the kit's climbing poses, swapped crisply rung by rung. Each crew member keeps
// the same articulated figure from the roofline through touchdown, a wave and the run offscreen.
// Time Out freezes it where it is; reduced motion shows a short sequence of stills instead.

const ART = "/images/winter/kit/ladder-rescue";

// The truck body (1154 x 507 art px): the ladder's turntable pivot, Santa's spot on the rear deck and
// the front wheel's ground line.
const BODY = { w: 1154, h: 507, pivot: [957.5, 83.5], deck: [1093, 158], ground: 504 } as const;
// The ladder in its own art px: the turntable pivot, the base section's span, the top chord Santa
// stands on, the rope's point at the tip (on the fly section) and how far the fly slides out.
const LAD = { pivot: [981.15, 160.71], base: 462, chord: 85, tip: [96, 122], extend: 1850 } as const;
const LAD_A = LAD.pivot[0] - LAD.tip[0], LAD_B = LAD.pivot[1] - LAD.tip[1];
// Santa's poses (facing left, art px): their size, the foot he stands on and the raised hand.
const POSES = {
  climb1: { src: `${ART}/santa-climb-1.webp`, w: 168, h: 442, foot: [125, 440], hand: [16, 8] },
  climb2: { src: `${ART}/santa-climb-2.webp`, w: 189, h: 427, foot: [150, 425], hand: [15, 8] },
  stand: { src: `${ART}/santa-stand.webp`, w: 217, h: 403, foot: [183, 401], hand: [52, 210] },
} as const;
type SantaPose = keyof typeof POSES;
const SANTA_TALL = 403;
// Different rhythms for each acknowledgement. Times are milliseconds after touchdown.
const GREETINGS: Record<CrewChief, [start: number, length: number, waves: number]> = {
  jen: [410, 810, 1], gabby: [310, 1120, 2], dylan: [480, 910, 2], braeden: [390, 1210, 2],
  kalista: [320, 1190, 3], kenny: [540, 1180, 1], "medical-director": [450, 980, 1],
};
const THANKS: Record<CrewChief, string> = {
  jen: "Thank you, Santa!", gabby: "My hero!", dylan: "Thanks, big guy!", braeden: "¡Gracias, Santa!",
  kalista: "Best rescue ever!", kenny: "Thanks, Santa! Want some coal?", "medical-director": "Thank you, Santa!",
};
const SANTA_LINES = ["Ho ho ho! Grab the rope!", "Hold on tight!", "Easy does it…", "I've got you!", "Down you go!"];
const LAST_LINE = "Ho ho ho! Last one!";
const NAUGHTY_LINE = "Jen, you’ve been naughty this year!";
const TRUCK_ART = ["truck-body", "ladder-base", "ladder-base-mirror", "ladder-fly", "truck-twinkle-0", "truck-twinkle-1", "truck-left", "truck-right", "truck-bar-a", "truck-bar-b"];

type Pt = { x: number; y: number };
type Ladder = { a: number; d: number; c: number };
type Layout = {
  vw: number; vh: number; top: number; edge: number; ground: number; S: number; truckW: number; truckH: number;
  pivotY: number; sigma: number; santaH: number; crewH: number; small: boolean;
};
type Plan = { member: HangingCrewMember; px: number; ladder: Ladder; tip: Pt; sx: number | null; cost: number };
type Bubble = { el: HTMLElement; anim: Animation; place: () => void };
type Box = { left: number; right: number; top: number; bottom: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t;
const deg = (r: number) => r * 180 / Math.PI;

function measureLayout(): Layout {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const crew = hangingCrew();
  const header = document.querySelector<HTMLElement>("header.mems-site-nav")?.getBoundingClientRect();
  const grips = crew.map(m => m.y);
  const top = header && header.height > 0 && header.bottom > 0 ? header.bottom : grips.length ? Math.min(...grips) + 6 : 0;
  const tabs = document.querySelector('[data-menu-opener="tabbar"]')?.closest<HTMLElement>(".fixed")?.getBoundingClientRect();
  const edge = tabs && tabs.height > 0 && tabs.top < vh ? tabs.top : vh;
  const crewH = crew.length ? Math.max(...crew.map(m => m.height)) : vh * .3;
  const small = vw < 701;
  // On tall phones allow the cab to extend off-screen slightly. All six
  // grips still need to be reachable with the actual length of the fly.
  const reachHeight = (edge - Math.min(top, ...grips) + 12) * BODY.h / (LAD_A + LAD.extend + BODY.ground - BODY.pivot[1]);
  const truckH = Math.max(40, reachHeight, Math.min(vh * .33, (small ? .92 : .62) * vw * BODY.h / BODY.w, crewH * 1.15));
  const S = truckH / BODY.h;
  const ground = edge - (small ? 4 : 8);
  const santaH = truckH * .72;
  return {
    vw, vh, top, edge, ground, S, truckW: BODY.w * S, truckH, pivotY: ground - (BODY.ground - BODY.pivot[1]) * S,
    sigma: santaH / SANTA_TALL, santaH, crewH, small,
  };
}

/** A point on the ladder (its own art px; on the fly section it slides out with the extension). */
function ladderPoint(L: Layout, px: number, lad: Ladder, lx: number, ly: number, fly: boolean): Pt {
  const x = (lx - (fly ? lad.d : 0) - LAD.pivot[0]) * L.S, y = (ly - LAD.pivot[1]) * L.S;
  const cos = Math.cos(lad.a), sin = Math.sin(lad.a);
  return { x: px + (x * cos - y * sin) * lad.c, y: L.pivotY + x * sin + y * cos };
}
const tipOf = (L: Layout, px: number, lad: Ladder) => ladderPoint(L, px, lad, LAD.tip[0], LAD.tip[1], true);

/** The elevation and extension that put the rope point at the tip on target (c: 1 tip left, -1 tip right). */
function aimAt(L: Layout, px: number, c: 1 | -1, tip: Pt): Ladder | null {
  const rx = (tip.x - px) * c, ry = tip.y - L.pivotY;
  const r2 = (rx * rx + ry * ry) / (L.S * L.S) - LAD_B * LAD_B;
  if (r2 <= 0) return null;
  const d = Math.sqrt(r2) - LAD_A;
  if (d < -1 || d > LAD.extend) return null;
  const a = Math.atan2(ry, rx) - Math.atan2(-LAD_B, -(LAD_A + Math.max(0, d)));
  const na = ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return { a: na, d: Math.max(0, d), c };
}

/** Santa's box for a pose with his foot at F (facing left unless mirrored). */
function santaBox(L: Layout, pose: SantaPose, foot: Pt, mirrored: boolean) {
  const p = POSES[pose];
  const left = foot.x - (mirrored ? p.w - p.foot[0] : p.foot[0]) * L.sigma, top = foot.y - p.foot[1] * L.sigma;
  return { left, top, right: left + p.w * L.sigma, bottom: top + p.h * L.sigma };
}
const climbPose = (lad: Ladder): SantaPose => deg(lad.a) > 34 ? "climb1" : "stand";

/** Where Santa stands on the ladder for this rescue: as near the tip as he can while his head stays
 *  below the roofline, he stays on screen and he isn't hidden behind the person he's lowering. */
function santaSpot(L: Layout, px: number, lad: Ladder, m: HangingCrewMember): number | null {
  const body = { left: m.x - m.width * .24, right: m.x + m.width * .24, top: m.y, bottom: m.y + m.height * .93 };
  const pose = climbPose(lad);
  for (let sx = LAD.tip[0] - lad.d + 150; sx <= 925; sx += 8) {
    const foot = ladderPoint(L, px, lad, sx, LAD.chord, false);
    if (foot.y > L.pivotY - L.santaH * .12) break;
    const box = santaBox(L, pose, foot, lad.c < 0);
    if (box.top < L.top + 4 || box.left < 2 || box.right > L.vw - 2) continue;
    const ox = Math.max(0, Math.min(box.right, body.right) - Math.max(box.left, body.left));
    const oy = Math.max(0, Math.min(box.bottom, body.bottom) - Math.max(box.top, body.top));
    if (ox * oy > (box.right - box.left) * (box.bottom - box.top) * .1) continue;
    return sx;
  }
  return null;
}

/** How a rescue would look with the turntable at px and the ladder to that side (lower is better). */
function evaluate(L: Layout, m: HangingCrewMember, px: number, c: 1 | -1, prevPx: number): Plan | null {
  const h = (px - m.x) * c;
  if (h < -3) return null;
  const lMin = Math.hypot(LAD_A, LAD_B) * L.S;
  const reach = Math.hypot(h, L.pivotY - m.y);
  const tip = reach >= lMin ? { x: m.x, y: m.y - 1 } : { x: m.x, y: L.pivotY - Math.sqrt(Math.max(0, lMin * lMin - h * h)) - 1 };
  const ladder = aimAt(L, px, c, tip);
  if (!ladder) return null;
  const angle = deg(ladder.a);
  if (angle < 6 || angle > 93) return null;
  const sx = santaSpot(L, px, ladder, m);
  let cost = 0;
  if (sx === null) {
    // Santa works the rope from the rear deck instead (best avoided, and never off screen).
    const deck = px + (BODY.deck[0] - BODY.pivot[0]) * L.S;
    cost += 600 + (deck + L.santaH * .2 > L.vw ? 900 : 0);
  } else {
    const foot = ladderPoint(L, px, ladder, sx, LAD.chord, false);
    const box = santaBox(L, climbPose(ladder), foot, c < 0);
    cost += Math.abs((box.left + box.right) / 2 - m.x) * .45 + Math.max(0, box.top - (m.y + m.height * .35)) * .25;
    // The first passenger is sideways. Park inboard with the tip pointing right
    // so her boots clear the screen edge all the way down, including the last step.
    if (m.chief === "jen") {
      const heel = ladderPoint(L, px, ladder, 925, LAD.chord, false);
      const clearance = Math.min(m.height, L.santaH * 1.22) * .50 + 7;
      cost += Math.max(0, Math.max(foot.x, heel.x) + clearance - L.vw) * 14;
      cost += Math.max(0, px + .84 * m.height - L.vw) * 4;
    }
  }
  const left = px - BODY.pivot[0] * L.S, right = left + L.truckW;
  cost += Math.max(0, -left) * .5 + Math.max(0, right - L.vw) * .22;
  if (Number.isFinite(prevPx)) cost += Math.max(0, prevPx - px) * .06;
  if (angle < 24) cost += (24 - angle) * 6;
  if (angle > 86) cost += (angle - 86) * 12;
  if (tip.y < L.top) {
    const f = (L.pivotY - L.top) / (L.pivotY - tip.y);
    const offset = Math.abs(m.x - px) * (1 - f);
    cost += Math.max(0, offset - 48) * 4;
    if (tip.y < -L.vh * .25) cost += 120;
  }
  return { member: m, px, ladder, tip, sx, cost };
}

/** The best next rescue: plans the rest of the crew right to left (the truck only creeps forward,
 *  and the turntable swings the ladder from one side to the other at most once) and returns the
 *  first step. */
function planNext(L: Layout, crew: HangingCrewMember[], prevPx: number, prevC: 1 | -1): Plan | null {
  const order = [...crew].sort((a, b) => b.x - a.x);
  if (!order.length) return null;
  const lo = 14, hi = L.vw - 14, step = Math.max(5, L.vw / 180);
  let best: { cost: number; first: Plan } | null = null;
  const sequences: Array<[1 | -1, number]> = [];
  for (let split = 0; split <= order.length; split++) sequences.push([-1, split], [1, split]);
  for (const [lead, split] of sequences) {
    let px = prevPx, c = prevC, total = 0, first: Plan | null = null, ok = true;
    for (let i = 0; i < order.length; i++) {
      const side: 1 | -1 = i < split ? lead : lead === 1 ? -1 : 1;
      if (side !== c) total += 160;
      let pick: Plan | null = null;
      for (let x = Math.min(hi, px); x >= lo; x -= step) {
        const plan = evaluate(L, order[i], x, side, px);
        if (plan && (!pick || plan.cost < pick.cost)) pick = plan;
      }
      if (!pick) { ok = false; break; }
      total += pick.cost;
      first ??= pick;
      px = pick.px; c = side;
    }
    if (ok && first && (!best || total < best.cost)) best = { cost: total, first };
  }
  return best?.first ?? null;
}

const noBody = () => null;
const bodyOnClient = () => document.body;
const noSubscription = () => () => {};

/** The street along the bottom of the screen where the truck parks (the drive-by's lane), in viewport px. */
const streetBand = (): LaneSpan => ({ top: Math.round(window.innerHeight * .4), bottom: window.innerHeight });

export default function WinterLadderRescue({ still, onPhase }: { still: boolean; onPhase: (phase: "start" | "parked" | "done" | "unavailable", count?: number) => void }) {
  const body = useSyncExternalStore<HTMLElement | null>(noSubscription, bodyOnClient, noBody);
  const scene = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const truck = useRef<HTMLDivElement>(null);
  const ladder = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLImageElement>(null);
  const santa = useRef<HTMLDivElement>(null);
  const foreground = useRef<HTMLDivElement>(null);
  const ropes = useRef<SVGSVGElement>(null);
  const phaseRef = useRef(onPhase);
  useEffect(() => { phaseRef.current = onPhase; }, [onPhase]);
  const [ready, setReady] = useState(false);

  // Reserve before decoding. Earlier convoys get to finish, later ones wait
  // behind us. A renewable hold could deadlock with a waiting convoy.
  useEffect(() => {
    const abort = new AbortController();
    const band = streetBand();
    const lane = reserveLane("ladder-rescue", { ...band, movers: [], pending: true });
    const announce = () => lane.update({
      ...streetBand(), pending: false,
      movers: [{ left: 0, right: window.innerWidth, speed: 0, at: performance.now() }],
    });
    const urls = [
      ...TRUCK_ART.map(name => `${ART}/${name}.webp`), ...Object.values(POSES).map(p => p.src),
    ];
    const one = (src: string) => new Promise<void>((done, fail) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => { if (img.decode) void img.decode().then(done, done); else done(); };
      img.onerror = () => {
        if (src.includes("/truck-twinkle-") || src.includes("/truck-bar-")) done();
        else fail(new Error("Rescue artwork unavailable"));
      };
      img.src = src;
    });
    const unavailable = () => { if (!abort.signal.aborted) phaseRef.current("unavailable"); };
    const giveUp = window.setTimeout(unavailable, 36000);
    const loaded = Promise.all(urls.map(one));
    const clear = whenLaneClear(band, { except: lane, signal: abort.signal, after: performance.now() + 650 });
    void Promise.all([clear, loaded]).then(() => {
      if (abort.signal.aborted) return;
      window.clearTimeout(giveUp);
      announce();
      window.addEventListener("resize", announce);
      setReady(true);
    }, unavailable);
    return () => {
      abort.abort();
      window.clearTimeout(giveUp);
      window.removeEventListener("resize", announce);
      lane.release();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const sceneEl = scene.current, talkEl = talk.current, truckEl = truck.current, ladderEl = ladder.current;
    const flyEl = fly.current, santaEl = santa.current, ropeEl = ropes.current;
    if (!sceneEl || !talkEl || !truckEl || !ladderEl || !flyEl || !santaEl || !ropeEl) return;
    const ropeMain = ropeEl.querySelector<SVGPathElement>("[data-rope=main]")!, ropeMainCore = ropeEl.querySelector<SVGPathElement>("[data-rope=main-core]")!;
    const ropeHand = ropeEl.querySelector<SVGPathElement>("[data-rope=hand]")!, ropeHandCore = ropeEl.querySelector<SVGPathElement>("[data-rope=hand-core]")!;
    const baseImg = ladderEl.querySelector<HTMLElement>("[data-base=plain]")!, baseMirror = ladderEl.querySelector<HTMLElement>("[data-base=mirror]")!;
    phaseRef.current("start");

    let layout = measureLayout();
    const sizeTo = (lay: Layout) => {
      sceneEl.style.setProperty("--s", lay.S.toFixed(5));
      sceneEl.style.setProperty("--sigma", lay.sigma.toFixed(5));
      talkEl.style.setProperty("--sigma", lay.sigma.toFixed(5));
    };
    sizeTo(layout);

    // ---- The puppet's state ----
    let truckX = layout.vw + 30, bob = 0;
    let lad: Ladder = { a: 0, d: 0, c: 1 };
    const pivotX = () => truckX + BODY.pivot[0] * layout.S;
    let santaMode: "deck" | "ladder" = "deck";
    let santaSx = 925, santaPose: SantaPose = "climb1", santaHop = 0;
    let shoulderLoad = 0, kneeBend = 0;
    // He faces the way he goes: up the ladder when climbing (and when climbing back down it, facing the
    // rungs), but turned round when he walks down a shallow ladder, and the way he jumps between the
    // rear deck and the ladder's heel. (Mirrored = facing right; the art faces left.)
    let santaDir = 0, hopFacing = 0;
    const santaMirrored = () => {
      if (hopFacing) return hopFacing > 0;
      const up = santaMode === "ladder" && lad.c < 0;
      return santaPose === "stand" && santaDir > 0 ? !up : up;
    };
    const deckX = () => truckX + BODY.deck[0] * layout.S;
    const heelX = () => ladderPoint(layout, pivotX(), lad, 925, LAD.chord, false).x;
    let rope: { top: Pt; end: Pt; tail: number; swing: number; hand: boolean } | null = null;
    // Santa lets go of the rope when he starts back down the ladder (it reels up on its own).
    let ropeHeld = true;
    const bubbles: Bubble[] = [];
    type Actor = {
      chief: CrewChief; member: HangingCrewMember; handle: ReturnType<typeof rescueChief>;
      landed: number; x: number; top: number; height: number; width: number; leave: number; gone: boolean;
    };
    const actors: Actor[] = [];
    let rescued = 0;

    /** A speech bubble by the speaker's head: above it if there's room, otherwise beside it, on
     *  whichever side keeps it clear of the person being rescued, and always fully on screen. */
    function say(text: string, anchor: () => Box, avoid: Box[], hold: number) {
      const el = document.createElement("span");
      el.className = styles.bubble;
      el.textContent = text;
      talkEl!.appendChild(el);
      const spot = (side: "up" | "left" | "right", at: Box, w: number, h: number) => {
        const mid = (at.left + at.right) / 2;
        const x = side === "up" ? mid - w / 2 : side === "left" ? at.left - w - 12 : at.right + 12;
        const y = side === "up" ? at.top - h - 12 : (at.top + at.bottom) / 2 - h / 2;
        const top = layout.top + (layout.small ? 22 : 18);
        const cx = clamp(x, 8, layout.vw - w - 8), cy = clamp(y, top, layout.edge - h - 6);
        return { x: cx, y: cy, dx: Math.abs(cx - x), dy: Math.abs(cy - y) };
      };
      let side: "up" | "left" | "right" = "up";
      // Measured once (reading it every frame would force a layout per frame).
      const w = el.offsetWidth, h = el.offsetHeight;
      {
        const at = anchor();
        let best = Infinity;
        for (const s of ["up", "left", "right"] as const) {
          const p = spot(s, at, w, h);
          let overlap = 0;
          for (const box of avoid) overlap += Math.max(0, Math.min(p.x + w, box.right) - Math.max(p.x, box.left)) * Math.max(0, Math.min(p.y + h, box.bottom) - Math.max(p.y, box.top));
          const score = overlap * 3 + (p.dx + p.dy) * 30 + (s === "up" ? 0 : 400);
          if (score < best) { best = score; side = s; }
        }
      }
      const place = () => {
        const at = anchor();
        const { x, y } = spot(side, at, w, h);
        const mid = (at.left + at.right) / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.dataset.tail = side === "left" ? "east" : side === "right" ? "west" : y + h > at.top ? "none" : mid < x + 18 ? "left" : mid > x + w - 18 ? "right" : "mid";
      };
      place();
      const anim = el.animate(still ? [{ opacity: 1 }, { opacity: 1 }] : [
        { opacity: 0, scale: ".6" }, { opacity: 1, scale: "1.06", offset: .05 }, { opacity: 1, scale: "1", offset: .09 },
        { opacity: 1, scale: "1", offset: .92 }, { opacity: 0, scale: ".96" },
      ], { duration: hold, easing: "ease-out", fill: "both" });
      const entry: Bubble = { el, anim, place };
      bubbles.push(entry);
      const done = () => { el.remove(); const i = bubbles.indexOf(entry); if (i >= 0) bubbles.splice(i, 1); };
      anim.finished.then(done, done);
      return entry;
    }
    const bodyBox = (m: HangingCrewMember): Box => ({ left: m.x - m.width * .3, right: m.x + m.width * .3, top: m.y - m.height * .05, bottom: m.y + m.height * .95 });
    // Santa's lines keep clear of the person he's lowering and of every face still on the lights.
    const keepClear = (m: HangingCrewMember): Box[] => [bodyBox(m), ...hangingCrew().map(o => ({ left: o.x - o.width * .3, right: o.x + o.width * .3, top: o.y, bottom: o.y + o.height * .42 }))];
    /** Santa's head (the top of his pose, where his hat and beard are). */
    const santaHead = (): Box => {
      const foot = santaFoot();
      const mirrored = santaMirrored();
      const box = santaBox(layout, santaPose, foot, mirrored);
      const w = box.right - box.left, h = box.bottom - box.top;
      const left = mirrored ? box.left + w * .18 : box.left + w * .3;
      return { left, right: left + w * .52, top: box.top + h * .03, bottom: box.top + h * .3 };
    };

    function santaFoot(): Pt {
      const deck = { x: truckX + BODY.deck[0] * layout.S, y: layout.ground - (BODY.ground - BODY.deck[1]) * layout.S + bob };
      const onLadder = ladderPoint(layout, pivotX(), lad, santaSx, LAD.chord, false);
      onLadder.y += bob;
      if (santaMode === "deck") return santaHop > 0 ? { x: lerp(deck.x, onLadder.x, santaHop), y: lerp(deck.y, onLadder.y, santaHop) - Math.sin(santaHop * Math.PI) * layout.santaH * .12 } : deck;
      return onLadder;
    }

    // ---- Drawing ----
    function draw() {
      const S = layout.S;
      truckEl!.style.transform = `translate3d(${truckX.toFixed(2)}px, ${(layout.ground - BODY.ground * S + bob).toFixed(2)}px, 0)`;
      ladderEl!.style.transform = `scaleX(${lad.c.toFixed(4)}) rotate(${lad.a.toFixed(5)}rad)`;
      flyEl!.style.transform = `translate3d(${(-lad.d * S).toFixed(2)}px, 0, 0)`;
      const mirror = lad.c < 0;
      baseImg.style.visibility = mirror ? "hidden" : "visible";
      baseMirror.style.visibility = mirror ? "visible" : "hidden";
      // Santa: upright, facing up the ladder (left, or right once the turntable has swung round).
      const foot = santaFoot();
      const facingRight = santaMirrored();
      if (santaEl!.dataset.pose !== santaPose) santaEl!.dataset.pose = santaPose;
      santaEl!.style.transform = `translate3d(${foot.x.toFixed(2)}px, ${foot.y.toFixed(2)}px, 0) scale(${facingRight ? -1 : 1},${1 - kneeBend})`;
      const front = foreground.current;
      if (front) {
        front.hidden = shoulderLoad < .45;
        if (!front.hidden) {
          front.dataset.pose = santaPose;
          front.style.transform = santaEl!.style.transform;
        }
      }
      // The rope: from Santa's raised hand up to the tip, and from the tip down to whoever's on it.
      if (rope) {
        const p = POSES[santaPose];
        const hand = { x: foot.x + (facingRight ? -1 : 1) * (p.hand[0] - p.foot[0]) * layout.sigma, y: foot.y + (p.hand[1] - p.foot[1]) * layout.sigma };
        const tip = rope.top;
        const sag = Math.hypot(tip.x - hand.x, tip.y - hand.y) * .05;
        const handPath = rope.hand ? `M${hand.x.toFixed(1)} ${hand.y.toFixed(1)}Q${((hand.x + tip.x) / 2).toFixed(1)} ${((hand.y + tip.y) / 2 + sag).toFixed(1)} ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}` : "";
        const end = rope.end, tail = rope.tail;
        const tx = end.x + Math.sin(rope.swing) * tail * .35;
        const mainPath = `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${end.x.toFixed(1)} ${end.y.toFixed(1)}Q${end.x.toFixed(1)} ${(end.y + tail * .6).toFixed(1)} ${tx.toFixed(1)} ${(end.y + tail).toFixed(1)}`;
        ropeHand.setAttribute("d", handPath); ropeHandCore.setAttribute("d", handPath);
        ropeMain.setAttribute("d", mainPath); ropeMainCore.setAttribute("d", mainPath);
      } else {
        for (const path of [ropeHand, ropeHandCore, ropeMain, ropeMainCore]) path.setAttribute("d", "");
      }
      bubbles.forEach(b => b.place());
    }

    // ---- The crew: from the lights to the bottom edge ----
    // Grip sits at 5% of the art, boot soles at ~99.5%. Keep the soles on the street.
    const landGrip = (m: HangingCrewMember) => layout.ground - m.height * .945;
    function hold(actor: Actor, x: number, y: number, angle: number) {
      const el = actor.handle?.element;
      if (el) el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle.toFixed(3)}deg)`;
    }
    function land(actor: Actor, now: number, atX = actor.member.x) {
      actor.landed = now;
      actor.x = atX;
      actor.top = landGrip(actor.member);
      actor.handle?.ground(0, 0, 0, 0);
      hold(actor, atX, actor.top, 0);
      const text = THANKS[actor.chief];
      say(text, () => ({ left: actor.x - actor.width * .16, right: actor.x + actor.width * .16, top: actor.top + actor.height * .01, bottom: actor.top + actor.height * .2 }), [], still ? 1450 : text.length > 20 ? 3200 : 2300);
      actor.leave = now + (text.length > 20 ? 3300 : 2600);
    }

    function retire(actor: Actor) {
      actor.gone = true;
      actor.handle?.release();
      actor.handle = null;
    }

    function updateActors(now: number) {
      for (const actor of actors) {
        if (actor.gone || !actor.landed || !actor.handle) continue;
        const since = now - actor.landed, h = actor.height;
        const ease = (v: number) => smooth(clamp(v, 0, 1));
        const [start, length, waves] = GREETINGS[actor.chief];
        // Take the weight through the knees, stand back up, then give a brief wave.
        const impact = ease(since / 125) * (1 - ease((since - 125) / 255));
        const gesture = clamp((since - start) / length, 0, 1);
        const wave = ease(gesture * 4) * ease((1 - gesture) * 3);
        const flutter = wave * Math.sin((gesture - .25) * Math.PI * 3 * waves);

        // Shift weight toward the nearer exit, push off and accelerate. Distance drives
        // the foot cycle so the stride doesn't slide when the speed changes.
        const side = actor.x < layout.vw / 2 ? -1 : 1;
        const t = Math.max(0, now - actor.leave);
        const speed = Math.max(h * .00205, layout.vw / 2600);
        const distance = speed * (t < 340 ? t * t / 680 : t - 170);
        const x = actor.x + side * distance;
        if (x < -actor.width || x > layout.vw + actor.width) { retire(actor); continue; }
        const launch = ease((now - actor.leave + 180) / 180);
        const run = ease(t / 245);
        const phase = distance / Math.max(h * .82, speed * 330) * 2 * Math.PI;
        const stride = side * run * Math.sin(phase);
        const bend = impact + .53 * launch * (1 - run);
        const rise = run * Math.sin(phase) ** 2 * h * .023;
        const tilt = side * (7 * launch - 3 * impact) - 3 * wave;
        actor.handle.ground(bend, wave, flutter, stride);
        const foot = h * .945;
        actor.top = layout.ground - foot - rise;
        actor.handle.element.style.transform = `translate3d(${x.toFixed(2)}px, ${(layout.ground - rise).toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) scaleY(${(1 - .045 * bend).toFixed(4)}) translateY(${-foot}px)`;
      }
    }

    // ---- The timeline ----
    type Phase = { name: string; t0: number; run: (t: number) => boolean };
    let clock = 0, last = performance.now(), frame = 0, phase: Phase | null = null, finished = false, lastStep = 16;
    let roomVideo: HTMLVideoElement | null = null;
    const queue: Array<() => Phase | null> = [];
    const begin = (name: string, run: (t: number) => boolean): Phase => {
      sceneEl.dataset.ladderPhase = name;
      return { name, t0: clock, run };
    };

    let current: Plan | null = null, currentActor: Actor | null = null;

    function arrive(): Phase {
      const plan = planNext(layout, hangingCrew(), Infinity, 1);
      current = plan;
      const parkX = plan ? plan.px - BODY.pivot[0] * layout.S : layout.vw * .4;
      const startX = layout.vw + 30;
      const dur = clamp((startX - parkX) / (layout.vw * .55) * 1000, 1700, 3000);
      truckX = startX;
      return begin("arrive", t => {
        const u = Math.min(1, t / dur);
        truckX = lerp(startX, parkX, easeOut(u));
        const speed = 1 - u;
        bob = Math.sin(t / 1000 * Math.PI * 2 * 2.3) * 1.3 * speed * layout.S * 2.4;
        if (u >= 1) {
          // Brakes on: a little dip and settle.
          const s = (t - dur) / 360;
          bob = Math.sin(Math.min(1, s) * Math.PI) * 2.2 * layout.S * 2;
          if (s >= 1) { bob = 0; phaseRef.current("parked"); return true; }
        }
        return false;
      });
    }
    function moveLadder(name: string, to: Ladder, toPx: number, minDur: number, santaTo: number | null): Phase {
      const from = { ...lad }, fromX = truckX, toX = toPx - BODY.pivot[0] * layout.S;
      const swing = Math.abs(deg(to.a - from.a)), reach = Math.abs(to.d - from.d) * layout.S, drive = Math.abs(toX - fromX);
      const dur = Math.max(minDur, swing / 55 * 1000, reach / (layout.vh * .9) * 1000, drive / (layout.vw * .3) * 1000, from.c !== to.c ? 1500 : 0);
      const steps = santaTo === null || santaMode !== "ladder" ? 0 : Math.round(Math.abs(santaTo - santaSx) / 48);
      const total = Math.max(dur, steps * 155);
      const sFrom = santaSx;
      return begin(name, t => {
        const u = Math.min(1, t / total), e = smooth(u);
        truckX = lerp(fromX, toX, e);
        bob = drive > 2 ? Math.sin(t / 1000 * Math.PI * 2 * 2.6) * .8 * Math.sin(u * Math.PI) * layout.S * 2.4 : 0;
        lad.a = lerp(from.a, to.a, e);
        lad.d = lerp(from.d, to.d, e);
        // The turntable swings round: the ladder's side-on length shrinks through zero and grows again.
        lad.c = from.c === to.c ? to.c : Math.cos(lerp(from.c > 0 ? 0 : Math.PI, to.c > 0 ? 0 : Math.PI, e));
        if (steps && santaTo !== null) {
          const k = Math.min(steps, Math.floor(t / 155));
          const within = clamp((t - k * 155) / 125, 0, 1);
          const at = Math.min(steps, k + (k < steps ? smooth(within) : 0));
          santaSx = lerp(sFrom, santaTo, at / steps);
          santaDir = k < steps ? Math.sign(santaTo - sFrom) : 0;
          santaPose = deg(lad.a) > 34 ? (k % 2 ? "climb2" : "climb1") : "stand";
        } else if (santaMode === "ladder") santaPose = climbPose(lad);
        if (u >= 1) santaDir = 0;
        return u >= 1;
      });
    }
    function climbOn(sxTo: number): Phase {
      const steps = Math.max(1, Math.round(Math.abs(925 - sxTo) / 48));
      const beat = steps > 6 ? 140 : 190;
      santaSx = 925;
      return begin("climb", t => {
        if (t < 340) {
          hopFacing = Math.sign(heelX() - deckX()) || -1;
          santaHop = smooth(t / 340); santaPose = "climb1"; return false;
        }
        santaMode = "ladder"; santaHop = 0; hopFacing = 0;
        const s = t - 340, k = Math.min(steps, Math.floor(s / beat));
        const within = clamp((s - k * beat) / (beat * .64), 0, 1);
        santaSx = lerp(925, sxTo, Math.min(steps, k + (k < steps ? smooth(within) : 0)) / steps);
        santaDir = k < steps ? -1 : 0;
        santaPose = deg(lad.a) > 34 ? (k % 2 ? "climb2" : "climb1") : "stand";
        return k >= steps;
      });
    }
    function climbOff(): Phase {
      const from = santaSx, steps = Math.max(1, Math.round(Math.abs(925 - from) / 48));
      // A long way down (a tall ladder on a phone): he slides down the rails like a firefighter,
      // hands on, picking up speed, instead of climbing down rung by rung.
      const slide = steps > 8;
      const length = Math.abs(925 - from) * layout.S;
      const down = slide ? clamp(length / (layout.vh * .75) * 1000, 650, 1300) : steps * 200;
      ropeHeld = false;
      return begin("climb-down", t => {
        if (santaMode === "ladder") {
          santaDir = 1;
          if (slide) {
            const u = Math.min(1, t / down);
            santaSx = lerp(from, 925, smooth(u * u));
            santaPose = deg(lad.a) > 34 ? "climb1" : "stand";
            if (u >= 1) { santaMode = "deck"; santaHop = 1; santaDir = 0; hopFacing = Math.sign(deckX() - heelX()) || 1; }
            return false;
          }
          const k = Math.min(steps, Math.floor(t / 200));
          const within = clamp((t - k * 200) / 130, 0, 1);
          santaSx = lerp(from, 925, Math.min(steps, k + (k < steps ? smooth(within) : 0)) / steps);
          santaPose = deg(lad.a) > 34 ? (k % 2 ? "climb2" : "climb1") : "stand";
          if (k >= steps) { santaMode = "deck"; santaHop = 1; santaDir = 0; hopFacing = Math.sign(deckX() - heelX()) || 1; }
          return false;
        }
        const u = clamp((t - down) / 320, 0, 1);
        santaHop = 1 - smooth(u);
        santaPose = "climb1";
        if (u >= 1) hopFacing = 0;
        return u >= 1;
      });
    }
    /** The startled face painted on their hanging pose (Gabby keeps her own painted swing). */
    function scared(el: HTMLElement | null) {
      if (el && !el.hasAttribute("data-anim")) el.dataset.face = "1";
    }
    function dropRope(plan: Plan): Phase {
      const m = plan.member;
      ropeHeld = true;
      const line = rescued > 0 && hangingCrew().length === 1 ? LAST_LINE : SANTA_LINES[rescued % SANTA_LINES.length];
      say(line, santaHead, keepClear(m), 2100);
      const waist = m.y + m.height * .48;
      const figure = () => document.querySelector<HTMLElement>(`[data-hanging-chief="${m.chief}"]`);
      return begin("rope", t => {
        const tip = tipOf(layout, pivotX(), lad);
        const u = Math.min(1, t / 520);
        const fall = easeIn(u);
        const endY = lerp(tip.y, waist, fall) + (u >= 1 ? Math.sin((t - 520) / 90) * Math.exp(-(t - 520) / 160) * 6 : 0);
        rope = { top: tip, end: { x: tip.x, y: Math.max(tip.y, endY) }, tail: 0, swing: t / 300, hand: true };
        // The rope lands beside them: a gulp (the scared face) and a beat before they dare let go.
        if (t >= 560 && t - lastStep < 560) scared(figure());
        return t >= 1250;
      });
    }
    function takeFromWire(m: HangingCrewMember) {
      const actor: Actor = {
        chief: m.chief, member: m, handle: rescueChief(m.chief), landed: 0,
        x: m.x, top: 0, height: m.height, width: m.width, leave: Infinity, gone: false,
      };
      actors.push(actor);
      return actor;
    }

    // During the hoist turn around her belt instead of her hands. Pin it to Santa's
    // shoulder throughout every step, then transfer the weight back to her boots.
    function carryFigure(actor: Actor, mix: number, sway: number, settingDown = false) {
      const m = actor.member, foot = santaFoot(), h = layout.santaH;
      const shoulder = santaPose === "stand" ? .78 : .81;
      const offset = santaPose === "stand" ? .14 : .032;
      const supportX = foot.x + (santaMirrored() ? 1 : -1) * h * offset;
      const belt = m.height * .456;
      const space = m.width * .45 + 5;
      const landingX = clamp(foot.x + (foot.x > layout.vw / 2 ? -1 : 1) * (h * .33 + space), space, layout.vw - space);
      const size = Math.min(1, 1.22 * h / m.height);
      const x = lerp(settingDown ? landingX : m.x, supportX, mix);
      const y = lerp((settingDown ? landGrip(m) : m.y) + belt,
        foot.y - h * shoulder * (1 - kneeBend), mix) - Math.sin(mix * Math.PI) * h * .085;
      const angle = (-93 + sway * 4) * mix;
      shoulderLoad = mix;
      if (actor.handle) {
        actor.handle.carry(mix, sway, settingDown);
        actor.handle.element.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${lerp(1, size, mix)}) translateY(${-belt}px)`;
      }
      return landingX;
    }

    function shoulderRescue(plan: Plan): Phase | null {
      const actor = takeFromWire(plan.member);
      if (!actor.handle) return null;
      const from = santaSx;
      const steps = clamp(Math.round(Math.abs(925 - from) / 110), 4, 17);
      const travel = Math.max(1600, steps * 199);
      const lift = 950, settle = 305, unload = 920;
      const opening = santaPose;
      rope = null;
      scared(actor.handle.element);
      const pair = () => {
        const head = santaHead(), h = actor.height;
        return { ...head, left: head.left - .35 * h, right: head.right + .34 * h, top: head.top - 5 };
      };
      say(NAUGHTY_LINE, pair, keepClear(plan.member), 3150);
      return begin("shoulder", t => {
        const ramp = (v: number) => smooth(clamp(v, 0, 1));
        const scoop = ramp((t - 140) / (lift - 140));
        const down = clamp((t - lift - settle) / travel, 0, 1);
        const set = clamp((t - lift - settle - travel) / unload, 0, 1);
        const step = down * steps;
        const stride = Math.floor(step);
        const beat = step - stride;
        // Each planted foot takes the load before the next one moves. The
        // passenger's elbows and knees lag behind the changes of direction.
        const shift = (stride + .55 * beat + .45 * smooth(beat)) / steps;
        santaSx = lerp(from, 925, shift);
        santaPose = (stride % 2 === 0 || opening === "stand") ? opening : opening === "climb1" ? "climb2" : "climb1";
        kneeBend = .07 * Math.sin(Math.PI * ramp(t / lift)) + .022 * Math.sin(Math.PI * beat) ** 2 +
          .078 * Math.sin(Math.PI * set);
        const sway = Math.sin(step * Math.PI - .4) * Math.sin(down * Math.PI) + .55 * Math.sin(scoop * Math.PI);
        const atX = carryFigure(actor, scoop * (1 - smooth(set)), sway, set > 0);
        if (set < 1) return false;
        kneeBend = 0;
        land(actor, clock, atX);
        rescued++;
        return true;
      });
    }

    function grab(plan: Plan): Phase {
      const m = plan.member;
      const actor = takeFromWire(m);
      currentActor = actor;
      scared(actor.handle?.element ?? null);
      return begin("grab", t => {
        const tip = tipOf(layout, pivotX(), lad);
        const u = Math.min(1, t / 420);
        // Hands off the lights and onto the rope: a short drop, caught with a jolt.
        const drop = u < .55 ? easeIn(u / .55) * 14 : 14 - Math.sin((u - .55) / .45 * Math.PI) * 4;
        hold(actor, m.x, m.y + drop, Math.sin(u * Math.PI) * 3);
        rope = { top: tip, end: { x: m.x, y: m.y + drop }, tail: m.height * .3 * (1 - u * .4), swing: t / 260, hand: true };
        return u >= 1;
      });
    }
    function lower(plan: Plan): Phase {
      const m = plan.member, actor = currentActor!;
      const from = m.y + 14, to = landGrip(m);
      const dur = clamp((to - from) / (layout.vh * .34) * 1000, 1300, 2500);
      const sign = m.x > layout.vw / 2 ? 1 : -1;
      return begin("lower", t => {
        const u = Math.min(1, t / dur), e = smooth(u);
        const y = lerp(from, to, e);
        const tip = tipOf(layout, pivotX(), lad);
        // A short rope swings quickly. As Santa pays it out, the pendulum
        // slows and the remaining sway settles before the boots touch down.
        const length = Math.max(1, y - tip.y);
        const phase = t * .0068 / (1 + .5 * u);
        const arc = -sign * .12 * Math.sin(phase) * (1 - u) ** 1.4;
        const x = m.x + Math.sin(arc) * Math.min(length, layout.vw * .43);
        const gripY = y - length * (1 - Math.cos(arc));
        hold(actor, x, gripY, -deg(arc));
        actor.handle?.pose(u);
        // Slack as the first boot takes weight, then release before the rope reels in.
        const slack = smooth(clamp((u - .79) / .21, 0, 1));
        rope = { top: tip, end: { x, y: gripY + m.height * .12 * slack }, tail: m.height * (.18 - .10 * slack), swing: phase + .5, hand: true };
        if (u >= 1) {
          hold(actor, m.x, to, 0);
          land(actor, clock);
          rescued++;
          reeling = { t0: clock, from: rope.end.y };
          return true;
        }
        return false;
      });
    }
    // Once someone's down, the rope reels back up to the tip while the ladder moves on.
    let reeling: { t0: number; from: number } | null = null;
    function updateReel() {
      if (!reeling || !rope) { reeling = null; return; }
      const u = Math.min(1, (clock - reeling.t0) / 460);
      const tip = tipOf(layout, pivotX(), lad);
      rope = { top: tip, end: { x: tip.x, y: lerp(reeling.from, tip.y, easeOut(u)) }, tail: lerp(16, 0, u), swing: clock / 200, hand: ropeHeld };
      if (u >= 1) { rope = null; reeling = null; }
    }
    function stow(): Phase {
      return moveLadder("stow", { a: 0, d: 0, c: 1 }, pivotX(), 1400, null);
    }
    function curtainCall(): Phase {
      say(rescued === 6 ? "Next year, we’re getting a projector." : "That’s a wrap, Millstadt!", santaHead, [], 2300);
      return begin("curtain-call", t => t >= 1600);
    }
    function depart(): Phase {
      const fromX = truckX, toX = -(layout.truckW + 60);
      const dur = clamp((fromX - toX) / (layout.vw * .5) * 1000, 2000, 3600);
      return begin("depart", t => {
        const u = Math.min(1, t / dur);
        truckX = lerp(fromX, toX, easeIn(u));
        bob = Math.sin(t / 1000 * Math.PI * 2 * 2.4) * 1.2 * Math.min(1, u * 3) * layout.S * 2.4;
        return u >= 1;
      });
    }

    // The next rescue (or the wrap-up once nobody's left on the lights).
    function nextRescue(first: boolean) {
      const crew = hangingCrew();
      const plan = first && current && crew.some(m => m.chief === current!.member.chief)
        ? current : planNext(layout, crew, pivotX(), lad.c < 0 ? -1 : 1) ?? planNext(layout, crew, Infinity, 1);
      current = plan;
      if (!plan) {
        queue.push(() => santaMode === "ladder" ? climbOff() : null, stow, curtainCall, depart);
        return;
      }
      const sxTo = plan.sx ?? 925;
      if (first) {
        queue.push(() => moveLadder("raise", plan.ladder, plan.px, 1300, null));
        if (plan.sx !== null) queue.push(() => climbOn(sxTo));
      } else {
        if (santaMode === "deck" && plan.sx !== null) {
          queue.push(() => moveLadder("aim", plan.ladder, plan.px, 900, null), () => climbOn(sxTo));
        } else if (santaMode === "ladder" && plan.sx === null) {
          queue.push(climbOff, () => moveLadder("aim", plan.ladder, plan.px, 900, null));
        } else {
          queue.push(() => moveLadder("aim", plan.ladder, plan.px, 900, plan.sx));
        }
      }
      // Anyone knocked off the lights by a snowball meanwhile is skipped (the rope reels back up).
      const here = () => hangingCrew().some(m => m.chief === plan.member.chief);
      if (first && plan.member.chief === "jen") {
        queue.push(() => here() ? shoulderRescue(plan) : null,
          () => { nextRescue(false); return null; });
        return;
      }
      queue.push(
        () => here() ? dropRope(plan) : null,
        () => {
          if (here()) return grab(plan);
          if (rope) reeling = { t0: clock, from: rope.end.y };
          return null;
        },
        () => currentActor && currentActor.member.chief === plan.member.chief && !currentActor.landed ? lower(plan) : null,
        () => { nextRescue(false); return null; },
      );
    }

    // ---- The still sequence (reduced motion) ----
    function runStill() {
      const timers: number[] = [];
      // Each still waits while Time Out is on (or the tab is hidden), then carries on.
      const later = (ms: number, run: () => void) => {
        const go = () => { if (isSnowballTimeout() || document.hidden) timers.push(window.setTimeout(go, 400)); else run(); };
        timers.push(window.setTimeout(go, ms));
      };
      const plan0 = planNext(layout, hangingCrew(), Infinity, 1);
      if (!plan0) { finishRescue(); phaseRef.current("unavailable"); return () => {}; }
      truckX = plan0.px - BODY.pivot[0] * layout.S;
      phaseRef.current("parked");
      const show = (plan: Plan) => {
        lad = { ...plan.ladder };
        santaMode = plan.sx === null ? "deck" : "ladder";
        santaSx = plan.sx ?? 925;
        santaPose = santaMode === "ladder" ? climbPose(lad) : "climb1";
        rope = { top: tipOf(layout, pivotX(), lad), end: { x: plan.member.x, y: plan.member.y }, tail: 0, swing: 0, hand: true };
        draw();
      };
      const step = () => {
        const crew = hangingCrew();
        const plan = planNext(layout, crew, pivotX(), lad.c < 0 ? -1 : 1) ?? planNext(layout, crew, Infinity, 1);
        if (!plan) {
          rope = null; lad = { a: 0, d: 0, c: 1 }; santaMode = "deck"; draw();
          say("Next year, we’re getting a projector.", santaHead, [], 2200);
          later(2200, () => { finishRescue(); phaseRef.current(crew.length || !rescued ? "unavailable" : "done", rescued); });
          return;
        }
        truckX = plan.px - BODY.pivot[0] * layout.S;
        show(plan);
        const carry = !rescued && plan.member.chief === "jen";
        if (carry) rope = null;
        const actor = carry ? takeFromWire(plan.member) : null;
        if (actor) { carryFigure(actor, 1, 0); draw(); }
        const hold = carry ? 2300 : 1300;
        say(carry ? NAUGHTY_LINE : SANTA_LINES[rescued % SANTA_LINES.length], santaHead, keepClear(plan.member), hold);
        later(hold, () => {
          const landed = actor ?? takeFromWire(plan.member);
          shoulderLoad = 0;
          land(landed, 0);
          rescued++;
          rope = null; draw();
          later(1500, () => { retire(landed); step(); });
        });
      };
      draw();
      step();
      return () => timers.forEach(t => window.clearTimeout(t));
    }

    // ---- The clock ----
    function tick(now: number) {
      frame = 0;
      if (finished || isSnowballTimeout() || document.hidden) return;
      const dt = clamp(now - last, 0, 65);
      last = now;
      clock += dt;
      lastStep = dt;
      // The living room's own Santa stays out of the chimney while this Santa is out.
      if (!roomVideo?.isConnected) roomVideo = document.querySelector<HTMLVideoElement>("[data-living-room] video");
      const video = roomVideo;
      if (video && !video.paused && video.currentTime > 2.35 && video.currentTime < 5.35) video.currentTime = 5.35;
      while (!phase && queue.length) phase = queue.shift()!();
      if (phase && phase.run(clock - phase.t0)) phase = null;
      while (!phase && queue.length) phase = queue.shift()!();
      updateReel();
      updateActors(clock);
      draw();
      if (!phase && !queue.length && !finished) {
        finished = true;
        actors.forEach(a => { a.handle?.release(); a.handle = null; });
        finishRescue();
        phaseRef.current(hangingCrew().length || !rescued ? "unavailable" : "done", rescued);
      } else if (!finished) frame = requestAnimationFrame(tick);
    }
    function syncPause() {
      const paused = isSnowballTimeout() || document.hidden;
      cancelAnimationFrame(frame);
      if (!paused && !still && !finished) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
      sceneEl!.dataset.paused = paused ? "true" : "false";
      bubbles.forEach(b => { if (paused) b.anim.pause(); else b.anim.play(); });
    }
    // A new screen size (a phone turned, say) keeps the turntable where it was.
    function resize() {
      const pivot = pivotX();
      layout = measureLayout();
      truckX = pivot - BODY.pivot[0] * layout.S;
      sizeTo(layout);
      draw();
    }

    let stopStill: (() => void) | null = null;
    if (still) stopStill = runStill();
    else {
      queue.push(arrive, () => { nextRescue(true); return null; });
      draw();
    }
    // The scene shows only once every layer is placed; until then they'd sit at the page's top-left
    // at their natural size (a flash of a giant Santa leg and ladder base when the alarm is pulled).
    sceneEl.dataset.placed = "";
    document.addEventListener("visibilitychange", syncPause);
    window.addEventListener(snowballTimeoutEvent, syncPause);
    window.addEventListener("resize", resize, { passive: true });
    syncPause();
    return () => {
      cancelAnimationFrame(frame);
      stopStill?.();
      document.removeEventListener("visibilitychange", syncPause);
      window.removeEventListener(snowballTimeoutEvent, syncPause);
      window.removeEventListener("resize", resize);
      bubbles.forEach(b => { b.anim.cancel(); b.el.remove(); });
      // Leaving early (a staff page, say): nobody is left dangling on a rope.
      actors.forEach(a => { a.handle?.release(); a.handle = null; });
      finishRescue();
    };
  }, [ready, still]);

  if (!body) return null;
  const px = (v: number) => `calc(${v}px * var(--s))`;
  const sx = (v: number) => `calc(${v}px * var(--sigma))`;
  return createPortal(<>
    <div ref={scene} className={styles.scene} data-ready={ready || undefined} data-ladder-rescue="" data-still={still || undefined} aria-hidden="true">
      <div ref={truck} className={styles.truck} style={{ width: px(BODY.w), height: px(BODY.h) }}>
        <i className={styles.shadow} />
        <div ref={ladder} className={styles.ladder} style={{ left: px(BODY.pivot[0]), top: px(BODY.pivot[1]) }}>
          <span className={styles.flyClip} style={{ left: px(-4000), top: px(-LAD.pivot[1]), width: px(4000 + 1000 - LAD.pivot[0]), height: px(246) }}>
            <Image ref={fly} className={styles.layer} src={`${ART}/ladder-fly.webp`} alt="" width={2400} height={246} unoptimized draggable={false} loading="eager"
              style={{ left: px(4000 - LAD.pivot[0]), top: 0, width: px(2400), height: px(246) }} />
          </span>
          {(["plain", "mirror"] as const).map(kind => (
            <Image key={kind} data-base={kind} className={styles.layer} src={`${ART}/${kind === "plain" ? "ladder-base" : "ladder-base-mirror"}.webp`} alt=""
              width={538} height={246} unoptimized draggable={false} loading="eager"
              style={{ left: px(LAD.base - LAD.pivot[0]), top: px(-LAD.pivot[1]), width: px(538), height: px(246), visibility: ready && kind === "plain" ? "visible" : "hidden" }} />
          ))}
        </div>
        <Image className={styles.layer} src={`${ART}/truck-body.webp`} alt="" width={BODY.w} height={BODY.h} unoptimized draggable={false} loading="eager"
          style={{ inset: 0, width: "100%", height: "100%" }} />
        {["twinkle-0", "twinkle-1", "left", "right", "bar-a", "bar-b"].map(glow => (
          <Image key={glow} data-glow={glow} className={`${styles.layer} ${styles.glow}`} src={`${ART}/truck-${glow}.webp`} alt="" width={BODY.w} height={BODY.h}
            unoptimized draggable={false} loading="eager" style={{ inset: 0, width: "100%", height: "100%" }} />
        ))}
      </div>
      <svg ref={ropes} className={styles.ropes} aria-hidden="true">
        <path data-rope="hand" className={styles.ropeEdge} />
        <path data-rope="hand-core" className={styles.ropeCore} />
        <path data-rope="main" className={styles.ropeEdge} />
        <path data-rope="main-core" className={styles.ropeCore} />
      </svg>
      <div ref={santa} className={styles.santa} data-pose="climb1">
        {(Object.keys(POSES) as SantaPose[]).map(pose => {
          const p = POSES[pose];
          return <Image key={pose} data-pose={pose} className={styles.layer} src={p.src} alt="" width={p.w} height={p.h} unoptimized draggable={false} loading="eager"
            style={{ left: sx(-p.foot[0]), top: sx(-p.foot[1]), width: sx(p.w), height: sx(p.h) }} />;
        })}
      </div>
    </div>
    <div ref={talk} className={styles.talk} aria-hidden="true">
      {/* Jen lies behind his head and in front of the coat. These pixels
          come from the same climbing pose and share its foot anchor. */}
      <div ref={foreground} className={styles.shoulder} hidden>
        {(Object.keys(POSES) as SantaPose[]).map(pose => {
          const p = POSES[pose];
          return <Image key={pose} data-pose={pose} className={styles.layer} src={p.src} alt="" width={p.w} height={p.h} unoptimized draggable={false} loading="eager"
            style={{ left: sx(-p.foot[0]), top: sx(-p.foot[1]), width: sx(p.w), height: sx(p.h) }} />;
        })}
      </div>
    </div>
  </>, body);
}
