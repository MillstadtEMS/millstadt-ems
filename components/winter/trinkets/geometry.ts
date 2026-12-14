import type { Trinket } from "./catalog";

/* ── Geometry (document coordinates) ───────────────────────────────────────── */

export type Box = { left: number; top: number; right: number; bottom: number };
export type Radii = [number, number, number, number];
export type Edges = { top: boolean; right: boolean; bottom: boolean; left: boolean };
export type Kind = "box" | "image" | "scene" | "footer" | "heading";
export type Pose = "peek" | "corner" | "side" | "stand" | "ledge" | "hang" | "under";
export type Anchor = { el: Element; kind: Kind; rect: Box; radii: Radii; edges: Edges };
export type Spot = { trinket: Trinket; pose: Pose; el: Element; kind: Kind; u: number; dir: -1 | 1; flip: boolean };
export type Shape = {
  art: Box; seen: Box[]; sink: Box | null; tap: Box;
  cut: { rect: Box; radii: Radii } | null; flipX: boolean; flipY: boolean; hop: [number, number];
};
export type Placement = {
  slug: string; pose: Pose; x: number; y: number; w: number; h: number;
  art: { x: number; y: number; w: number; h: number };
  clip: string | null; flipX: boolean; flipY: boolean; hop: [number, number]; spark: [number, number];
};

export const noRadii: Radii = [0, 0, 0, 0];
export const allEdges: Edges = { top: true, right: true, bottom: true, left: true };
export const area = (b: Box) => Math.max(0, b.right - b.left) * Math.max(0, b.bottom - b.top);
export const overlaps = (a: Box, b: Box) =>
  a.left < b.right - .5 && a.right > b.left + .5 && a.top < b.bottom - .5 && a.bottom > b.top + .5;

export function intersect(a: Box, b: Box): Box | null {
  const out = {
    left: Math.max(a.left, b.left), top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom),
  };
  return out.right > out.left && out.bottom > out.top ? out : null;
}

/** Grows a visible area into a comfortable tap target, never toward the edge it hides behind. */
function grow(b: Box, reach: number, across: "both" | "left" | "right", along: "both" | "up" | "down"): Box {
  const pad = 2, min = Math.max(reach, 18);
  let { left, top, right, bottom } = b;
  if (across !== "right") left -= pad;
  if (across !== "left") right += pad;
  if (along !== "down") top -= pad;
  if (along !== "up") bottom += pad;
  const wide = right - left, tall = bottom - top;
  if (wide < min) {
    const d = min - wide;
    if (across === "left") left -= d;
    else if (across === "right") right += d;
    else { left -= d / 2; right += d / 2; }
  }
  if (tall < min) {
    const d = min - tall;
    if (along === "up") top -= d;
    else if (along === "down") bottom += d;
    else { top -= d / 2; bottom += d / 2; }
  }
  return { left, top, right, bottom };
}

/**
 * Where a trinket sits for a pose against an edge. `size` is about how tall the visible part is;
 * the hidden part sits behind the anchor and is cut away by the anchor's own (rounded) outline.
 */
export function shapeOf(spot: Spot, rect: Box, radii: Radii, size: number, reach: number): Shape | null {
  const { trinket: t, pose, u, dir } = spot;
  const s = size * (t.scale ?? 1);
  const ratio = t.w / t.h;
  // Leaning out sideways, the face points the way it leans; otherwise the daily flip decides.
  const flipX = (pose === "side" || pose === "corner") && t.face !== 0 ? t.face !== dir : spot.flip;
  const along = (w: number, r1: number, r2: number) => {
    const start = rect.left + Math.max(8, r1 + 4), end = rect.right - Math.max(8, r2 + 4) - w;
    return end < start ? null : start + (end - start) * u;
  };
  const tall = rect.bottom - rect.top;
  let art: Box, seen: Box[], tap: Box, hop: [number, number];
  let sink: Box | null = null, cut = true, flipY = false;
  switch (pose) {
    case "peek": {
      const h = s / t.peek, w = h * ratio, left = along(w, radii[0], radii[1]);
      if (left === null || tall < h * (1 - t.peek) + 4) return null;
      art = { left, top: rect.top - h * t.peek, right: left + w, bottom: rect.top + h * (1 - t.peek) };
      seen = [{ ...art, bottom: rect.top }];
      tap = grow(seen[0], reach, "both", "up");
      hop = [0, rect.top - art.bottom - 4];
      break;
    }
    case "corner": {
      if (t.cutoff) return null;
      const h = s / t.peek, w = h * ratio;
      if (tall < h + 4 || rect.right - rect.left < w * 2.5) return null;
      const left = dir < 0 ? rect.left - w * .4 : rect.right - w * .6;
      art = { left, top: rect.top - h * t.peek, right: left + w, bottom: rect.top + h * (1 - t.peek) };
      const over = { ...art, bottom: rect.top };
      seen = [over, dir < 0 ? { ...art, top: rect.top, right: rect.left } : { ...art, top: rect.top, left: rect.right }];
      tap = grow(over, reach, "both", "up");
      hop = [dir * w * .2, rect.top - art.bottom - 4];
      break;
    }
    case "side": {
      if (!t.side || t.cutoff) return null;
      const h = s * 1.2, w = h * ratio, shown = w * t.side;
      const bottom = rect.bottom - Math.max(2, (dir < 0 ? radii[3] : radii[2]) * .4);
      const left = dir < 0 ? rect.left - shown : rect.right - (w - shown);
      art = { left, top: bottom - h, right: left + w, bottom };
      if (art.top < rect.top + Math.max(radii[0], radii[1], 6)) return null;
      seen = [dir < 0 ? { ...art, right: rect.left } : { ...art, left: rect.right }];
      tap = grow(seen[0], reach, dir < 0 ? "left" : "right", "both");
      hop = [dir * (w - shown + 4), -h * .3];
      break;
    }
    case "stand": {
      if (t.stand === undefined) return null;
      const h = s * 1.12, w = h * ratio, left = along(w, radii[0], radii[1]);
      if (left === null) return null;
      const drop = h * t.stand;
      art = { left, top: rect.top + drop - h, right: left + w, bottom: rect.top + drop };
      seen = [{ ...art, bottom: rect.top }];
      if (drop > .5) sink = { ...art, top: rect.top };
      tap = grow(seen[0], reach, "both", "up");
      cut = false;
      hop = [0, -h * .55];
      break;
    }
    case "ledge": {
      if (t.stand === undefined) return null;
      const h = Math.min(s * 1.12, Math.max(tall * 1.05, s * .8)), w = h * ratio;
      const baseline = rect.top + tall * .8, drop = h * t.stand;
      const left = rect.right + Math.max(3, tall * .12);
      art = { left, top: baseline + drop - h, right: left + w, bottom: baseline + drop };
      seen = [art];
      tap = grow(art, reach, "right", "both");
      cut = false;
      hop = [0, -h * .6];
      break;
    }
    case "hang": {
      if (!t.hang) return null;
      const h = s * 1.5, w = h * ratio, left = along(w, radii[3], radii[2]);
      if (left === null || tall < h * .3) return null;
      art = { left, top: rect.bottom - h * .04, right: left + w, bottom: rect.bottom + h * .96 };
      seen = [{ ...art, top: rect.bottom }];
      tap = grow(seen[0], reach, "both", "down");
      hop = [0, rect.bottom - art.top + 4];
      break;
    }
    case "under": {
      if (!t.cutoff) return null;
      const h = s / .9, w = h * ratio, left = along(w, radii[3], radii[2]);
      if (left === null || tall < h * .3) return null;
      art = { left, top: rect.bottom - h * .1, right: left + w, bottom: rect.bottom + h * .9 };
      seen = [{ ...art, top: rect.bottom }];
      tap = grow(seen[0], reach, "both", "down");
      flipY = true;
      hop = [0, rect.bottom - art.top + 4];
      break;
    }
  }
  return { art, seen, sink, tap, cut: cut ? { rect, radii } : null, flipX, flipY, hop };
}

/** Everything outside the anchor's rounded outline stays visible (an even-odd hole). */
function clipPath(art: Box, cut: Box, radii: Radii) {
  const w = art.right - art.left, h = art.bottom - art.top, m = Math.max(w, h) * 1.5;
  const x0 = -m, y0 = -m, x1 = w + m, y1 = h + m;
  const raw = { l: cut.left - art.left, t: cut.top - art.top, r: cut.right - art.left, b: cut.bottom - art.top };
  const l = Math.max(raw.l, x0 - 1), t = Math.max(raw.t, y0 - 1);
  const r = Math.min(raw.r, x1 + 1), b = Math.min(raw.b, y1 + 1);
  const cl = l !== raw.l, ct = t !== raw.t, cr = r !== raw.r, cb = b !== raw.b;
  const cap = Math.max(0, Math.min(r - l, b - t) / 2);
  const tl = cl || ct ? 0 : Math.min(radii[0], cap), tr = cr || ct ? 0 : Math.min(radii[1], cap);
  const br = cr || cb ? 0 : Math.min(radii[2], cap), bl = cl || cb ? 0 : Math.min(radii[3], cap);
  const f = (n: number) => Math.round(n * 10) / 10;
  const arc = (radius: number, x: number, y: number) => (radius ? `A${f(radius)} ${f(radius)} 0 0 1 ${f(x)} ${f(y)}` : "");
  const d = `M${f(x0)} ${f(y0)}H${f(x1)}V${f(y1)}H${f(x0)}Z`
    + `M${f(l + tl)} ${f(t)}H${f(r - tr)}${arc(tr, r, t + tr)}V${f(b - br)}${arc(br, r - br, b)}`
    + `H${f(l + bl)}${arc(bl, l, b - bl)}V${f(t + tl)}${arc(tl, l + tl, t)}Z`;
  return `path(evenodd, "${d}")`;
}

export function placementOf(spot: Spot, shape: Shape, ox: number, oy: number): Placement {
  const f = (n: number) => Math.round(n * 10) / 10;
  const { tap, art } = shape, seen = shape.seen[0];
  return {
    slug: spot.trinket.slug,
    pose: spot.pose,
    x: f(tap.left - ox), y: f(tap.top - oy), w: f(tap.right - tap.left), h: f(tap.bottom - tap.top),
    art: { x: f(art.left - tap.left), y: f(art.top - tap.top), w: f(art.right - art.left), h: f(art.bottom - art.top) },
    clip: shape.cut ? clipPath(art, shape.cut.rect, shape.cut.radii) : null,
    flipX: shape.flipX,
    flipY: shape.flipY,
    hop: [f(shape.hop[0]), f(shape.hop[1])],
    spark: [f((seen.left + seen.right) / 2 - ox), f((seen.top + seen.bottom) / 2 - oy)],
  };
}
