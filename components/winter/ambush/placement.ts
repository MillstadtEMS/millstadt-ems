import { isTesla } from "@/lib/motion";
import { laneClaimed, type LaneRect } from "@/lib/seasonal/driveLane";
import { between, pick, type Actor } from "./actor";
import type { Box, Edge, Kind, Rig, XY } from "./art";

const controls = 'a,button,input,textarea,select,label,summary,form,iframe,video,audio,canvas,nav,[role="application"],[role="grid"],[role="button"],[role="tab"],[role="menuitem"],[role="switch"],[role="slider"],[role="link"],[tabindex="0"],[contenteditable="true"]';
const excluded = '[data-hunt-scene],[data-winter-rink],[data-hanging-chief] img:first-child,footer,[data-snow-chief],[data-winter-video],[data-living-room]';
export const offLimits = controls + ",[data-winter-rink],[data-hunt-scene],footer";
/**
 * The bottom of the living room (the band across the top with the TV on its stand and the crew on
 * the lights) while any of it is on screen, else 0. Pop-ups only ever come up below it, so on a short
 * screen (a phone on its side) they wait until the room has scrolled away.
 */
export function roomFloor() {
  const room = document.querySelector("[data-living-room]")?.getBoundingClientRect();
  return room && room.height > 0 && room.bottom > 0 && room.top < window.innerHeight ? room.bottom : 0;
}
// Snowdrift spots, all in the lower half of the screen so the living room and its shows at the top
// stay clear.
const drifts = [[.05,.52],[.43,.5],[.93,.56],[.23,.62],[.63,.66],[.03,.74],[.9,.76],[.39,.8],[.14,.92],[.73,.93]];
const samples = [[.5,.10],[.23,.35],[.78,.35],[.5,.42],[.37,.72],[.66,.73],[.5,.9]];

/** The bottom of the usable screen: the top of a fixed bottom bar (the phone menu), else the screen edge. */
export function floorLine(vw: number, vh: number) {
  let node = document.elementFromPoint(vw / 2, vh - 2);
  while (node && node !== document.body) {
    if (getComputedStyle(node).position === "fixed") {
      const box = node.getBoundingClientRect();
      return box.width >= vw * .6 && box.bottom >= vh - 3 && box.top > vh * .6 && box.height < 170 ? box.top : vh;
    }
    node = node.parentElement;
  }
  return vh;
}

export const footprint = (box: Box, cut: number): LaneRect => ({ left: box.x - box.w * .14, right: box.x + box.w * 1.14, top: box.y, bottom: box.y + box.h - cut });

export function createPlacement(actors: ReadonlyMap<number, Actor>, preferredEdge: Edge | null) {
  let lastDrift: Box | null = null;
  /** Size and place a character where nothing clickable or important sits under them. */
  function tryEdge(kind: Kind, rig: Rig, edge: Edge, lead: Actor | null) {
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, phone = vw < 768, car = isTesla();
    const nav = document.querySelector(".mems-nav-bar")?.getBoundingClientRect();
    // Below the header, and below the living room while it's on screen (its TV and the crew stay clear).
    const livingRoom = roomFloor();
    const top = Math.max(16, (nav?.bottom ?? 5) + 13, livingRoom ? livingRoom + 14 : 0);
    const floor = floorLine(vw, vh);
    const ratio = rig.W / rig.H, thrower = kind === "classic" || kind === "wave";
    // A thrower's snowball (held up in the wind-up, and where it leaves the hand) stays on screen.
    // The throwing hand is on the left of every picture, so a left-corner peek may only tuck a sliver
    // of itself past the edge (and none at all if the raised hand reaches past the picture).
    const balls = [rig.cocked, rig.ball].filter((p): p is XY => Boolean(p)), ballR = rig.ballR ?? 0;
    const maxHide = balls.length ? Math.min(...balls.map(([bx]) => (bx - ballR) / rig.W)) - .015 : 1;
    if (edge === "corner-left" && maxHide < .03) return null;
    const ballsIn = (box: Box) => balls.every(([bx]) => {
      const x = box.x + bx / rig.W * box.w, r = ballR / rig.W * box.w;
      return x - r >= 4 && x + r <= vw - 4;
    });
    let w: number, h: number;
    if (thrower) {
      // The same share of the screen on every device (13% of the width; 16% on a car screen), and
      // never smaller than a comfortable tap target.
      const bottom = edge === "drift" ? vh - (phone ? 87 : 31) : floor;
      w = Math.min(car ? 380 : 340, Math.max(car ? 120 : phone ? 100 : 84, vw * (car ? .16 : .13)) * between(.92, 1.1), (bottom - top - 12) * ratio);
      if (w < 72) return null;
      h = w / ratio;
    } else {
      // The carolers sing smaller and out of the way.
      const carol = kind === "caroler" || kind === "trio" ? .66 : 1;
      const zoom = (car ? 1.15 : 1) * between(.9, 1.1) * carol;
      h = rig.ground ? Math.min(400, Math.max(170, vh * (phone ? .3 : .35))) * zoom
        : Math.min(300, Math.max(120, vh * (phone ? .24 : .27))) * zoom / rig.visible;
      const widest = vw * (kind === "trio" ? (phone ? .56 : .26) : (phone ? .5 : .3)) * (kind === "caroler" ? .75 : 1);
      if (h * ratio > widest) h = widest / ratio;
      // What shows must fit under the header (the backflip needs headroom for the jump).
      const shown = rig.ground ? h * (rig.ground / rig.H) * (kind === "backflip" ? 1.5 : 1) : h * rig.visible;
      if (shown > floor - top - 8) h *= (floor - top - 8) / shown;
      if (h < (carol < 1 ? 64 : 90) || h * ratio < 48) return null;
      w = h * ratio;
    }
    const avoid = [...actors.values()].map(a => a.box);
    const shownBottom = (box: Box) => thrower ? box.y + box.h * .86 : Math.min(floor, box.y + box.h);
    const room = (box: Box, headroom = 0) => ballsIn(box) && clear(box, shownBottom(box), top + headroom, avoid) &&
      !laneClaimed(footprint(box, Math.max(0, box.y + box.h - floor)));
    /** Nudge a box sideways so a raised snowball past the picture's edge is still on screen. */
    const inside = (x: number) => {
      if (!balls.length) return x;
      const lo = Math.max(...balls.map(([bx]) => 6 - (bx - ballR) / rig.W * w));
      const hi = Math.min(...balls.map(([bx]) => vw - 6 - (bx + ballR) / rig.W * w));
      return Math.round(Math.min(hi, Math.max(lo, x)));
    };

    if (edge === "drift") {
      const offset = Math.floor(Math.random() * drifts.length);
      const bottom = vh - (phone ? 87 : 31);
      for (let i = 0; i < drifts.length; i++) {
        const [rx, ry] = drifts[(i + offset) % drifts.length];
        const jitter = (v: number) => Math.max(0, Math.min(1, v + between(-.08, .08)));
        const box = { x: inside(Math.round(10 + jitter(rx) * (vw - w - 20))), y: Math.round(top + jitter(ry) * (bottom - top - h)), w, h };
        if (lastDrift && Math.hypot((box.x - lastDrift.x) / vw, (box.y - lastDrift.y) / vh) < .18) continue;
        if (room(box)) { lastDrift = box; return { edge, box, cut: 0, tilt: 0, hide: 0 }; }
      }
      return null;
    }
    if (edge === "floor") {
      const leadLeft = lead ? lead.box.x + lead.box.w / 2 < vw / 2 : null;
      // At the sideways part of the turn the hands extend beyond the standing
      // stage. Allow for the hit exit's extra travel and the slight stage tilt.
      const margin = kind === "backflip" ? Math.min((vw - w) / 2, Math.ceil(h * .26)) : 8;
      for (let i = 0; i < 12; i++) {
        const zone = leadLeft === null ? pick(["left", "left", "right", "right", "middle"]) : leadLeft ? "right" : "left";
        const spread = zone === "left" ? between(0, .3) : zone === "right" ? between(.7, 1) : between(.35, .65);
        const x = inside(Math.round(margin + spread * Math.max(0, vw - w - 2 * margin)));
        const y = thrower ? floor - h : rig.ground ? floor - h * rig.ground / rig.H + h * .012 : floor - h * rig.visible;
        const box = { x, y: Math.round(y), w, h };
        if (room(box, kind === "backflip" ? h * .52 : 0)) {
          return { edge, box, cut: thrower ? 0 : Math.max(0, box.y + h - floor), tilt: thrower ? 0 : between(-1.5, 1.5), hide: 0 };
        }
      }
      return null;
    }
    // Corner peeks lean in from a side edge, a third of them hidden past it (throwers on the left
    // edge only as much as keeps their snowball in view).
    const left = edge === "corner-left";
    const tuck = left ? Math.max(0, Math.min(between(.24, .34), maxHide)) : between(.24, .34);
    // A percentage alone can leave under four pixels around a small phone's raised snowball.
    // Use the same edge clearance as a floor pose, then pivot at the actual screen edge.
    const x = inside(Math.round(left ? -tuck * w : vw - (1 - tuck) * w));
    const hide = Math.max(0, left ? -x / w : (x + w - vw) / w);
    const box = { x, y: Math.round(floor - h * rig.visible * between(.92, 1)), w, h };
    if (!room(box)) return null;
    return { edge, box, cut: Math.max(0, box.y + h - floor), tilt: (left ? 1 : -1) * between(9, 13), hide };
  }
  return function place(kind: Kind, rig: Rig, edges: Edge[], lead: Actor | null) {
    // Keep the weighted first choice, then try each other permitted edge once
    // if controls or another actor block that spot.
    const floor = floorLine(document.documentElement.clientWidth, window.innerHeight);
    const road = edges.includes("drift") && laneClaimed({ top: floor - 40, bottom: floor });
    const first = preferredEdge && edges.includes(preferredEdge) ? preferredEdge : pick(edges);
    const candidates = new Set<Edge>(road ? ["drift"] : [first, ...edges]);
    for (const edge of candidates) {
      const spot = tryEdge(kind, rig, edge, lead);
      if (spot) return spot;
    }
    return null;
  };
}

/**
 * A peek that throws pops up a little higher for it, enough that the snowball held up in the
 * wind-up clears the floor line with room to spare, counting the corner lean and the lean back of
 * the wind-up (both tip the throwing hand on the left down toward the floor).
 */
export function liftFor(kind: Kind, rig: Rig, spot: { edge: Edge; box: Box; cut: number; tilt: number; hide: number }) {
  if (kind !== "peek" || !rig.cocked) return 0;
  const { W, H } = rig, r = rig.ballR ?? 0, [bx, by] = rig.cocked;
  const floor = (spot.box.h - spot.cut) / spot.box.h * H;
  const turn = (x: number, y: number, deg: number, ox: number, oy: number) => {
    const a = deg * Math.PI / 180;
    return [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)] as const;
  };
  // The wind-up leans back 5 degrees about the middle of the floor line; the corner lean pivots at the edge.
  const [mx, my] = turn(bx, by, -5, W / 2, floor);
  const px = spot.edge === "corner-left" ? spot.hide * W : spot.edge === "corner-right" ? (1 - spot.hide) * W : W / 2;
  const [, ly] = turn(mx, my, spot.tilt, px, floor);
  return Math.min(.24, Math.max(0, (ly + r - (floor - H * .05)) / H));
}

function clear(box: Box, shownBottom: number, top: number, avoid: Box[]) {
  const vw = document.documentElement.clientWidth;
  const left = Math.max(0, box.x), right = Math.min(vw, box.x + box.w), upper = box.y, lower = Math.min(shownBottom, box.y + box.h);
  if (upper < top || right - left < 40 || lower - upper < 40) return false;
  const inset = { left: left + (right - left) * .12, right: right - (right - left) * .12, top: upper + (lower - upper) * .04, bottom: lower - (lower - upper) * .04 };
  const overlaps = (r: { left: number; right: number; top: number; bottom: number }) => r.right > inset.left && r.left < inset.right && r.bottom > inset.top && r.top < inset.bottom;
  if ([...document.querySelectorAll(excluded)].some(node => { const r = node.getBoundingClientRect(); return r.width && r.height && overlaps(r); })) return false;
  if (avoid.some(b => b.x < right + 24 && b.x + b.w > left - 24 && b.y < lower && b.y + b.h > upper)) return false;
  return samples.every(([px, py]) => !document.elementFromPoint(left + px * (right - left), upper + py * (lower - upper))?.closest(controls));
}
