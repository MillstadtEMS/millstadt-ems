import { HZ } from "@/lib/ems-arcade/sim/core";
import { GRAVITY, MAX_SPEED, isStopper, type Scene } from "@/lib/ems-arcade/sim/scene";
import { drawCrew } from "./scene-crew";
import type { Ink } from "./scene-ink";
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

// When the rider clears the frame the portrait follows their horizontal
// position. Show altitude until the sprite drops back into view.
export function skyMarker(a: Ink, v: View, s: Scene, x: number, y: number, size: number) {
  if (s.done || v.reduced || y > size * 0.45) return;
  const p = a.p;
  const k = Math.max(0.82, Math.min(1.27, v.w / 430, v.h / 565));
  const top = v.w < 580 ? Math.max(88, v.h * 0.135) : 49 * k;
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

// Predict the same discrete contact tick as the simulation. The marker
// lets a player spend coffee to miss a hazard before it passes underneath.
export function touchdown(a: Ink, v: View, s: Scene, focus: number, ground: number, ft: number) {
  if (s.ride || s.done || s.y <= 0 || s.vy >= 0) return;
  const dt = (s.vy + Math.sqrt(s.vy * s.vy + 2 * GRAVITY * s.y)) / GRAVITY;
  const hit = s.x + s.vx * Math.ceil(dt * HZ) / HZ;
  const at = focus + (hit - s.x) * ft;
  if (at > v.w + 18) return;
  let index = s.next;
  while (index < s.objects.length && hit > s.objects[index].x + s.objects[index].width / 2 + 3) index++;
  const item = s.objects[index];
  if (!item || hit < item.x - item.width / 2 - 3) return;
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
