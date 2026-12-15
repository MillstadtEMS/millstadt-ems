import { HZ } from "@/lib/ems-arcade/sim/core";
import { MAX_SPEED, isStopper, stepScene, type Scene, type SceneKind, type SceneObject } from "@/lib/ems-arcade/sim/scene";
import { drawCrew } from "./scene-crew";
import type { Ink } from "./scene-ink";
import { prop } from "./scene-objects";
import type { View } from "./view";

const clamp = (x: number) => Math.max(0, Math.min(1, x));

// Only distance travelled moves the wind. Pausing freezes every streak.
export function wind(a: Ink, v: View, s: Scene, ground: number) {
  if (v.reduced || s.done) return;
  const p = a.p;
  const strength = clamp((s.vx - 130) / (MAX_SPEED - 130));
  a.push(0, 0);
  for (let i = 0; i < 22; i++) {
    const lane = ((i + 1) * 0.618034) % 1;
    const span = v.w + 190;
    const x = v.w + 95 - (i * 413 + s.x * (1.6 + i % 5)) % span;
    const y = ground * (0.12 + 0.82 * lane);
    const length = (17 + (i % 5) * 17) * (0.53 + 1.5 * strength);
    a.c.globalAlpha = (0.09 + 0.26 * strength) * (0.45 + lane * 0.55);
    a.line(x - length, y, x, y, i % 3 ? p.white : p.ice, 1 + (i % 3) * 0.78);
  }
  a.pop();
}

// Run the same no-input physics on a private road until the next actual
// prop, including skips over asphalt and road that has not spawned yet.
// The sim only appends objects. Coffee, dives and impacts update hitStep,
// and a replay after late input starts with a new Scene.
const forecasts = new WeakMap<Scene, { hitStep: number; item: SceneObject | null }>();
export function nextLanding(s: Scene) {
  if (!s.launched || s.done) return null;
  const cached = forecasts.get(s);
  if (cached?.hitStep === s.hitStep) return cached.item;
  const future = { ...s, objects: s.objects.slice() };
  while (!future.done && future.bounces === s.bounces) stepScene(future);
  const touched = future.objects[future.next - 1];
  // A timeout or a stopped slide ends on paperwork without touching a prop.
  const item = touched?.x === future.hitX ? touched : null;
  forecasts.set(s, { hitStep: s.hitStep, item });
  return item;
}

// Center the existing prop art on the card despite different silhouettes.
const baseline: Record<SceneKind, number> = {
  mud: 8, pool: 12, paperwork: 20, stairs: 22, dog: 22,
  trampoline: 10, house: 18, skate: 18, cot: 14, meal: 20,
};

// Follow the portrait out of the launch arc so the preview never masks
// the flyer. The check and cross work even when the colors look alike.
export function skyMarker(a: Ink, v: View, s: Scene, x: number, y: number, size: number, item: SceneObject | null) {
  if (s.done) return;
  const p = a.p;
  const k = Math.max(0.82, Math.min(1.27, v.w / 430, v.h / 565));
  const top = Math.max(62 + 43 * k, v.h * 0.175);
  if (item) {
    const bad = isStopper(item.kind);
    const tone = bad ? p.melon : p.mint;
    a.push(Math.min(x + 101 * k, v.w - 57 * k), top, k);
    a.rect(-50, -28, 100, 56, p.dark, 16, tone, 3);
    prop(a, item.kind, -20, baseline[item.kind], 42);
    a.oval(23, 0, 17, 17, tone);
    a.path(bad ? "M16 -7L30 7M30 -7L16 7" : "M14 0L20 6L32 -7", undefined, p.dark, 4.5);
    a.pop();
  }
  if (v.reduced || y > size * 0.45) return;
  a.push(x, top, k);
  a.c.globalAlpha = clamp((size * 0.45 - y) / (size * 0.44));
  a.oval(0, 2, 27, 27, p.dark, p.navy, 4);
  a.oval(0, 0, 26, 26, p.blueLow, p.lemon, 3);
  a.push(0, 0);
  a.c.beginPath();
  a.c.arc(0, 0, 24, 0, Math.PI * 2);
  a.c.clip();
  drawCrew(a.c as CanvasRenderingContext2D, v.crew, 0, 27, 48, v.winter);
  a.pop();
  a.path("M-11 -30L0 -42L11 -30Z", p.lemon, p.dark, 2);
  a.rect(-43, 24, 86, 25, p.dark, 12, p.lemon, 2);
  a.label((s.vy >= 0 ? "↑ " : "↓ ") + Math.round(s.y) + " ft", 0, 36, 15, p.white, 76);
  a.pop();
}

export function burst(a: Ink, v: View, s: Scene, x: number, ground: number, size: number) {
  const age = (s.step - s.hitStep) / HZ;
  if (v.reduced || !s.lastHit || age > 0.38 || s.done || s.lastHit === "coffee" || s.lastHit === "dive") return;
  const p = a.p;
  const groundHit = s.lastHit === "ground";
  const t = age / 0.38;
  const k = Math.min(1.5, size / 73) * (groundHit ? 0.53 : 1);
  const accent = s.bounces >= 4 ? p.pumpkin : p.lemon;
  a.push(x, ground, k);
  a.c.globalAlpha = (1 - t) ** 1.45;
  a.oval(0, 0, 19 + 126 * t, 5 + 21 * t, undefined, p.white, 6 - 4 * t);
  for (let i = 0; i < 13; i++) {
    const angle = Math.PI * (i + 0.3) / 12.6;
    const r = (28 + t * (80 + (i % 4) * 38));
    a.push(Math.cos(angle) * r, -Math.sin(angle) * r + 68 * t * t, 1, -angle);
    a.path("M-24 0L0 -4L10 0L0 4Z", i % 3 ? accent : p.mint, p.navy, 1.4);
    a.pop();
  }
  a.pop();
}

// Point at the very same object once it enters the viewport.
export function touchdown(a: Ink, v: View, s: Scene, focus: number, ground: number, ft: number, item: SceneObject) {
  const at = focus + (item.x - s.x) * ft;
  if (at > v.w + 18) return;
  const p = a.p;
  const bad = isStopper(item.kind);
  const color = bad ? p.melon : p.mint;
  const k = Math.min(1.2, Math.max(0.78, v.h / 700));
  a.push(at, ground + 2, k);
  a.oval(0, 0, item.width * ft / (2 * k) + 6, 6, undefined, color, 3);
  a.push(0, -Math.min(0.33 * v.h / k, 35 + item.width * ft / k));
  a.path("M-15 -13L0 -6L15 -13L15 -4L0 8L-15 -4Z", color, p.dark, 2);
  a.pop();
  a.pop();
}

export function speedometer(a: Ink, v: View, s: Scene, ground: number) {
  if (s.done) return;
  const p = a.p;
  const k = Math.min(1.42, Math.max(0.8, v.h / 615), v.w / 328);
  const hot = s.vx >= MAX_SPEED * 0.85;
  const tone = hot ? p.pumpkin : p.mint;
  const mph = Math.round(s.vx * 3600 / 5280);
  const age = (s.step - s.hitStep) / HZ;
  const pop = v.reduced || s.lastHit === "ground" ? 0 : Math.sin(clamp(age / 0.28) * Math.PI);
  const cy = ground + Math.min(v.h * 0.123, (v.h - ground - 56) * 0.56);
  a.push(v.w / 2, cy, k);
  a.path("M-134 -19H137L124 19H-147Z", p.dark, p.navy, 4);
  a.path("M34 -19H137L124 19H21Z", tone, p.dark, 2);
  a.label(mph + " MPH", -85, 0, 19, p.white, 91);
  for (let i = 0; i < 8; i++) {
    a.push(-31 + i * 7.4, 0);
    a.path("M-4 10L2 -10H7L1 10Z", s.vx * 8 >= (i + 1) * MAX_SPEED ? tone : p.steel);
    a.pop();
  }
  a.push(79, 0, 1 + 0.12 * pop);
  a.label(s.bounces ? s.bounces + " HIT" + (s.bounces === 1 ? "" : "S") : "LAUNCH", 0, 0, 18, p.dark, 82);
  a.pop();
  a.pop();
}
