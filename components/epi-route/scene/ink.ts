/** Small drawing helpers shared by everything on the street. */
export type Ctx = CanvasRenderingContext2D;

export const INK = "#1b2238";

const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
const mixed = new Map<string, string>();

/** Blends two #rrggbb colours. Cached, because the same few blends are asked for every frame. */
export function blend(a: string, b: string, t: number): string {
  const key = `${a}${b}${t}`;
  let result = mixed.get(key);
  if (!result) {
    const part = (at: number) => Math.round(channel(a, at) + (channel(b, at) - channel(a, at)) * t)
      .toString(16).padStart(2, "0");
    result = `#${part(1)}${part(3)}${part(5)}`;
    mixed.set(key, result);
  }
  return result;
}

export const lighter = (colour: string, t: number) => blend(colour, "#ffffff", t);
export const darker = (colour: string, t: number) => blend(colour, "#101528", t);

export function polygon(ctx: Ctx, points: readonly (readonly [number, number])[]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

export function fill(ctx: Ctx, colour: string) {
  ctx.fillStyle = colour;
  ctx.fill();
}

/** Fills the current path and outlines it. The outline keeps small figures readable on grass. */
export function inked(ctx: Ctx, colour: string, width = 2, line = INK) {
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = line;
  ctx.stroke();
}

export function disc(ctx: Ctx, x: number, y: number, rx: number, ry = rx, turn = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
}

export function box(ctx: Ctx, x: number, y: number, width: number, height: number, radius: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

/** A repeatable 0..1 number from a seed and a slot, for looks that must not change between frames. */
export function chance(seed: number, slot: number) {
  let x = (Math.imul(seed ^ (slot + 1) * 0x9e3779b1, 0x85ebca6b) ^ seed) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function choose<T>(seed: number, slot: number, items: readonly T[]): T {
  return items[Math.floor(chance(seed, slot) * items.length)];
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Overshoots a little and settles, for things that pop into place. */
export function spring(t: number) {
  const x = clamp01(t);
  return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
}
