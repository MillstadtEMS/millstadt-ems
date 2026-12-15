import { roadPosition } from "@/lib/epi-route/engine";
import { severityOf } from "@/lib/epi-route/clinical";
import { PENS, SCORE, TICKS_PER_SECOND } from "@/lib/epi-route/config";
import type { Person, Run } from "@/lib/epi-route/engine";
import { chance, clamp01, disc, fill, INK, lerp, smooth, spring, type Ctx } from "./ink";
import { drawPen } from "./vehicles";
import { place, type Frame, type Point, type View } from "./view";

const TAU = 2 * Math.PI;
const HOLD = .05;
const gold = "#ffda3b", cream = "#fffbea", red = "#ffad88";

export function jolt(r: Run, f: Frame): Point {
  const left = clamp01((r.wobbleUntil - f.tick) / (.35 * TICKS_PER_SECOND));
  if (f.reduced || !left) return {x: 0, y: 0};
  const a = (1 - left) * TAU * 1.5;
  return {x: 2.3 * left * Math.cos(a), y: 3.2 * left * Math.sin(a * 1.67)};
}

// The road-side leg moves lower when sitting or kneeling.
function thigh(v: View, f: Frame, p: Person): Point {
  const height = p.condition === "collapsing" ? 10 : p.condition === "blue-lips" ? 15 :
    p.condition === "confused" ? 19 : 27;
  const at = place(v, p.u - f.u, p.w, height);
  return {x: at.x - Math.sign(p.w) * 13 * v.scale, y: at.y};
}

function flight(c: Ctx, v: View, r: Run, f: Frame) {
  for (const pen of r.flying) {
    const p = r.people.find(n => n.id === pen.personId);
    if (!p) continue;
    const start = place(v, pen.fromU - f.u - 22, pen.fromW, 104);
    const end = thigh(v, f, p);
    const road = -Math.sign(p.w);
    const t = clamp01((f.tick - pen.thrownAt) / (pen.landsAt - pen.thrownAt));
    const s = Math.max(.77, v.scale);
    const arch = f.reduced ? 0 : Math.min(82 * s, 22 + Math.abs(start.y - end.y) * .22);
    const bend = f.reduced ? 0 : Math.min(45 * s, Math.abs(start.y - end.y) * .19);
    // Offset the final centre by the length of the orange end, which faces left at impact.
    const at = (q: number) => ({
      x: lerp(start.x, end.x + road * 16 * s, q) + road * 4 * bend * q * (1 - q),
      y: lerp(start.y, end.y, q) - 4 * arch * q * (1 - q),
    });
    const pt = at(t);
    if (!f.reduced) {
      c.save();
      c.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        const a = t - i * .038;
        if (a <= 0) break;
        const from = at(a), to = at(Math.max(0, a - .042));
        c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(to.x, to.y);
        c.lineWidth = (7 - i) * s;
        c.strokeStyle = cream; c.globalAlpha *= .77; c.stroke();
      }
      c.restore();
    }
    const angle = (road > 0 ? Math.PI : 0) - (f.reduced ? 0 : road * TAU * (1 - smooth(t)));
    drawPen(c, pt.x, pt.y, s * (1 + (f.reduced ? 0 : .22 * Math.sin(Math.PI * t))), angle);
  }
}

function caption(c: Ctx, v: View, x: number, y: number, text: string, colour: string, size: number, streak = 0) {
  c.save();
  c.translate(Math.max(47, Math.min(v.width - 47, x)), Math.max(18, Math.min(v.height - 21, y)));
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  function line(s: string, offset: number, px: number, paint: string) {
    c.font = "900 " + Math.max(15, px) + "px system-ui, sans-serif";
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.strokeText(s, 0, offset + 1, 84);
    c.strokeText(s, 0, offset, 84);
    c.fillStyle = paint; c.fillText(s, 0, offset, 84);
  }
  line(text, 0, size, colour);
  if (streak >= 3) line("×" + streak, 21, 16, cream);
  c.restore();
}

function spark(c: Ctx, x: number, y: number, size: number, colour: string) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, r = size * (i % 2 === 0 ? 1 : .34);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); fill(c, colour);
}

function contact(c: Ctx, v: View, f: Frame, p: Person, age: number) {
  const b = thigh(v, f, p);
  if (age < HOLD) {
    const s = Math.max(.77, v.scale);
    drawPen(c, b.x - Math.sign(p.w) * 16 * s, b.y, s, p.w < 0 ? Math.PI : 0);
  }
  if (f.reduced || age > .41) return;
  const progress = clamp01(age / .41), strength = severityOf(p.condition);
  for (let i = 0; i < 3 + strength; i++) {
    const a = lerp(-2.18, .86, i / (2 + strength));
    const radius = 7 + (1 - (1 - progress) ** 2) * (13 + 11 * chance(p.look, i) + 3 * strength);
    spark(c, b.x - Math.sign(p.w) * Math.cos(a) * radius, b.y + Math.sin(a) * radius,
      1 + (5 + strength) * (1 - progress), i % 2 ? cream : gold);
  }
}

function dust(c: Ctx, x: number, y: number, age: number, seed: number) {
  const t = age / .42;
  if (t < 0 || t >= 1) return;
  c.save(); c.globalAlpha *= (1 - t) * .86;
  for (let i = 0; i < 6; i++) {
    const dx = (i % 2 ? -1 : 1) * (5 + 22 * t) * (.6 + chance(seed, i));
    disc(c, x + dx, y - (12 + 12 * chance(seed, i + 7)) * t, 4 + t * 5, 3 + t * 4);
    fill(c, i % 2 ? "#ffe6ac" : "#f9f6cf");
  }
  c.restore();
}

// Step back from the current streak in case two awards are on screen together.
function streakAt(r: Run, p: Person) {
  let count = r.streak;
  for (const later of r.people) {
    if (later.since <= p.since) continue;
    if (later.status === "missed" || later.status === "toppled") return 0;
    if (later.status === "helped") count--;
  }
  return count;
}

export function drawEffects(c: Ctx, v: View, r: Run, f: Frame): void {
  c.save();
  flight(c, v, r, f);
  for (const p of r.people) {
    if (p.status === "incoming" || p.status === "waiting") continue;
    const age = (f.tick - p.since) / TICKS_PER_SECOND;
    if (age < 0 || age >= 1.22) continue;
    const pt = place(v, p.u - f.u, p.w);
    const hit = p.status === "helped", wrong = p.status === "toppled";
    if (hit || wrong) contact(c, v, f, p, age);
    if (wrong && !f.reduced) dust(c, pt.x + Math.sign(p.w) * Math.min(40, v.scale * 42), pt.y, age - .34, p.look);
    if (r.practice || ((hit || wrong) && age < HOLD)) continue;
    const level = severityOf(p.condition);
    const colour = hit ? gold : p.status === "cleared" ? "#a8ffde" : red;
    const text = p.status === "missed" ? "Missed" : (p.points > 0 ? "+" : "") + p.points;
    const size = hit ? 19 + 3 * level : wrong ? 21 : 16;
    const bounce = f.reduced ? 1 : spring((age - (hit || wrong ? HOLD : 0)) / .27);
    const h = Math.min(64, 53 * v.scale);
    const x = pt.x - Math.sign(p.w) * (36 * v.scale + 38);
    c.save();
    c.globalAlpha *= 1 - smooth((age - .91) / .31);
    caption(c, v, x, pt.y - h - (f.reduced ? 0 : 13 * smooth(age / .7)), text,
      colour, size * (.79 + .21 * bounce), hit ? streakAt(r, p) : 0);
    c.restore();
  }
  for (const item of r.kits) {
    const age = (f.tick - item.takenAt) / TICKS_PER_SECOND;
    if (item.takenAt < 0 || age > .92 || r.practice) continue;
    const pt = place(v, item.u - f.u, item.w);
    c.save(); c.globalAlpha *= 1 - smooth((age - .63) / .29);
    caption(c, v, pt.x + 36, pt.y - 70 - (f.reduced ? 0 : 28 * age), "+" + PENS.perKit + " pens", "#a8ffde", 18);
    c.restore();
  }
  for (const o of r.obstacles) {
    const age = (f.tick - o.hitAt) / TICKS_PER_SECOND;
    if (o.hitAt < 0 || age > .85) continue;
    const pt = place(v, roadPosition(o, f.u) - f.u, o.w, 17);
    c.save();
    c.globalAlpha *= 1 - smooth((age - .55) / .30);
    if (!f.reduced && age < .45) {
      const t = age / .45;
      for (let i = 0; i < 7; i++) {
        const dx = (i % 2 ? 1 : -1) * (8 + t * (21 + 25 * chance(o.id, i)));
        const dy = t * (52 * t - 37 - 55 * chance(o.id, i + 9));
        disc(c, pt.x + dx, pt.y + dy, 4 - 2 * t, 2, t * TAU + i);
        fill(c, i % 2 ? "#ffab46" : cream);
      }
    }
    if (!r.practice) caption(c, v, pt.x + 48, pt.y - 35, String(SCORE.bump), red, 19);
    c.restore();
  }
  c.restore();
}
