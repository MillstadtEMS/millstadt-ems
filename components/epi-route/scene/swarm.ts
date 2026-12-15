import type { Run } from "@/lib/epi-route/engine";
import { TICKS_PER_SECOND } from "@/lib/epi-route/config";
import { chance, clamp01, disc, fill, inked, INK, lerp, smooth, type Ctx } from "./ink";
import { PERSON_HEIGHT, place, type Frame, type View } from "./view";

const TAU = 2 * Math.PI;
const TILE = 384, DEPTH = 176;
const unit = (v: View) => Math.min(1.2, Math.max(0.75, v.scale * 1.14));

/** Only immutable artwork is cached. Animation has no clock, particles or mutable state of its own. */
function art(w: number, h: number, paint: (c: Ctx) => void) {
  const image = document.createElement("canvas");
  image.width = w * 2;
  image.height = h * 2;
  const c = image.getContext("2d");
  if (c) {
    c.scale(2, 2);
    c.lineCap = c.lineJoin = "round";
    paint(c);
  }
  return image;
}

function bee(c: Ctx, wing: number, side: number) {
  c.translate(24, 24);
  c.scale(side, 1);
  c.rotate(-0.14);
  c.strokeStyle = INK;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(8, -4); c.quadraticCurveTo(9, -12, 15, -11);
  c.moveTo(10, -3); c.quadraticCurveTo(15, -10, 18, -6);
  c.moveTo(-5, 5); c.lineTo(-7, 10);
  c.moveTo(2, 5); c.lineTo(1, 11);
  c.stroke();
  disc(c, 15, -11, 1.5); fill(c, INK);
  disc(c, 18, -6, 1.4); fill(c, INK);
  for (const [x, turn] of [[1, .28], [-6, -.68]]) {
    disc(c, x - 2 * wing, -9 + wing * 3, 4.9, 8.8, turn - wing * .57);
    inked(c, x > 0 ? "#97d2e5" : "#d8f9ff", 1.8);
    disc(c, x - 3 - wing * 3, -12 + wing * 4, 1.6, 3, turn - wing * .57); fill(c, "white");
  }
  c.beginPath(); c.moveTo(-9, -2); c.lineTo(-20, 1); c.lineTo(-10, 5); fill(c, INK);
  disc(c, -3, 1, 12.4, 8.3); inked(c, "#ffae1c", 2.3);
  c.save(); c.clip();
  disc(c, -3, -2, 13, 6); fill(c, "#ffdc3a");
  c.lineWidth = 4.3;
  for (const x of [-9, -1]) {
    c.beginPath(); c.moveTo(x + 2, -9); c.quadraticCurveTo(x - 3, 0, x + 1, 10); c.stroke();
  }
  c.restore();
  disc(c, 8, 0, 7.4, 7.9); fill(c, INK);
  disc(c, 10, -1, 3.3, 4.5); fill(c, "#fffdee");
  disc(c, 11.3, -.7, 1.9, 2.8); fill(c, INK);
  disc(c, 10.9, -2, .8); fill(c, "white");
}

// Seamless banks of distant bees. Each side wraps so the leading edge can slide without popping.
function bank(c: Ctx) {
  const boundary = (x: number) => DEPTH - 43 + 7 * Math.sin(x * TAU / TILE * 3) + 4 * Math.sin(x * TAU / TILE * 7);
  for (const [offset, colour] of [[0, "#151628"], [6, "#483048"], [12, "#29233c"]] as const) {
    c.fillStyle = colour;
    c.fillRect(0, 0, TILE, DEPTH - 67 - offset);
    for (let i = -2; i <= 26; i++) {
      const x = i * 16;
      disc(c, x, boundary(x) - offset - 9, 20, 19 + chance(45, (i + 24) % 24) * 8); fill(c, colour);
    }
  }
  for (let i = 0; i < 1150; i++) {
    const x = TILE * chance(2, i), y = (boundary(x) + 16) * chance(9, i);
    const s = 1.5 + 3.4 * chance(65, i), angle = chance(97, i) * 1.7 - .85;
    const shade = chance(88, i);
    const body = shade < .55 ? "#171629" : shade < .95 ? "#3f314a" : "#a46b31";
    for (const dx of [0, x < 8 ? TILE : -TILE]) {
      const u = x + dx;
      if (u < -8 || u > TILE + 8) continue;
      disc(c, u - 1, y - s * .56, s * .55, s * .95, angle - .65); fill(c, "#53405a");
      disc(c, u, y, s, s * .66, angle); fill(c, body);
    }
  }
}
// A continuous, dimmer layer in the deep part of a sweep. It tiles on both axes.
function deep(c: Ctx) {
  c.fillStyle = "#29233c"; c.fillRect(0, 0, TILE, DEPTH);
  for (let i = 0; i < 860; i++) {
    const x = chance(93, i) * TILE, y = chance(86, i) * DEPTH;
    const k = .4 + chance(4, i);
    c.save(); c.translate(x, y); c.rotate(chance(71, i) * 1.2 - .6);
    disc(c, -k, -2 * k, 3 * k, 1.8 * k, .7); fill(c, "#55415b");
    disc(c, 0, 0, 4 * k, 2.5 * k); fill(c, i % 3 ? "#18162c" : "#3f314a");
    if (i % 5 === 0) {
      c.fillStyle = "#996433"; c.fillRect(-1.4 * k, -2.3 * k, 1.6 * k, 4.6 * k);
    }
    c.restore();
  }
}
function miniature(c: Ctx, side: number) {
  c.translate(7, 7); c.scale(side, 1);
  disc(c, -2, -2.7, 2.5, 1.6, .7); fill(c, "#b2d1e3");
  disc(c, 0, .5, 5.5, 3.2); fill(c, "#19192f");
  c.fillStyle = "#ffbe24"; c.fillRect(-3.7, -1.5, 1.6, 4);
  c.fillRect(-.7, -1.8, 1.9, 4.6);
}
function makeArt() {
  return {
    cloud: art(TILE, DEPTH, bank),
    deep: art(TILE, DEPTH, deep),
    mini: [-1, 1].map(side => art(14, 13, c => miniature(c, side))),
    bees: [-1, 1].flatMap(side => [0, .5, 1].map(wing => art(48, 42, c => bee(c, wing, side)))),
  };
}
let sheet: ReturnType<typeof makeArt> | undefined;

function front(v: View, r: Run, f: Frame) {
  const plan = r.streets[r.street], time = (r.streetTick + f.tick - r.tick) / TICKS_PER_SECOND;
  const edge = place(v, plan.reveal, 0, PERSON_HEIGHT + 10).y;
  if (f.reduced) return edge;
  const intro = time / (r.practice ? .8 : r.street === 0 ? 2 : 1);
  const end = !r.practice && r.street === r.streets.length - 1;
  const exit = end ? smooth((time - plan.seconds + 2) / 1.72) : 0;
  const wave = intro < 1 ? smooth(intro / .25) * (1 - smooth((intro - .25) / .75)) : 0;
  let space = 1;
  for (const p of r.people) {
    if (p.status === "waiting") {
      if (p.revealed) space = 0;
      else space = Math.min(space, smooth(((p.u - f.u - plan.reveal) / plan.speed - .52) / .55));
    } else space = Math.min(space, smooth((f.tick - p.since) / 32));
  }
  const sag = Math.pow(Math.max(0, Math.sin(time / plan.seconds * TAU * 3 - .9)), 2);
  return lerp(edge + space * sag * v.height * .087, v.height + 84, Math.max(wave, exit));
}

export function drawSwarmShadow(c: Ctx, v: View, r: Run, f: Frame): void {
  const line = front(v, r, f) + (PERSON_HEIGHT + 10) * v.scale;
  const fade = Math.max(40, -v.fy * v.scale * 120);
  c.save();
  const shade = c.createLinearGradient(0, line - fade * .28, 0, line + fade);
  shade.addColorStop(0, "rgba(23,16,49,.30)");
  shade.addColorStop(.38, "rgba(23,16,49,.24)");
  shade.addColorStop(1, "rgba(23,16,49,0)");
  c.fillStyle = shade;
  c.fillRect(0, 0, v.width, Math.max(0, line + fade));
  c.restore();
}

const flock = Array.from({length: 140}, (_, i) => ({
  x: (i + chance(305, i)) / 140, depth: chance(24, i), phase: TAU * chance(302, i),
  pace: 1.7 + 2.4 * chance(12, i), size: 8 + chance(412, i) * 12, side: chance(403, i) < .5 ? 0 : 3,
}));

export function drawSwarm(c: Ctx, v: View, r: Run, f: Frame): void {
  const { cloud, bees, mini, deep: background } = sheet ??= makeArt();
  const t = f.time * (f.reduced ? .065 : 1);
  const edge = front(v, r, f), k = unit(v);
  const plan = r.streets[r.street];
  // Before the reveal, the flailing silhouette is behind a thin curtain of restless bees.
  const near = r.people.find(p => !p.revealed && p.u - f.u <= plan.reveal + plan.speed * .5);
  const outline = near ? place(v, near.u - f.u, near.w, 58) : null;
  const last = !r.practice && r.street === r.streets.length - 1;
  const returning = last && r.streetTicks - r.streetTick < 120 && !f.reduced;
  c.save();
  const top = edge - DEPTH * k;

  const span = TILE * k;
  const offset = (t * 24) % span;
  for (let x = -offset; x < v.width; x += span) {
    for (let y = top; y > 0; y -= DEPTH * k) {
      c.drawImage(background, x, y - DEPTH * k, span + .65, DEPTH * k + 1);
    }
    c.drawImage(cloud, x, top, span + .65, DEPTH * k);
  }
  // All bright bees stay clear of a waiting face even at the instant of reveal.
  function stamp(x: number, y: number, size: number, side: number, phase: number) {
    const wing = f.reduced ? 1 : Math.round(1 + Math.sin(t * 15 + phase));
    c.drawImage(size < 25 ? mini[side ? 1 : 0] : bees[side + wing], x - size * .5, y - size * .5, size, size * .875);
  }
  for (const b of flock) {
    const a = t * b.pace + b.phase;
    const x = b.x * v.width + (Math.sin(a) * 11 + Math.cos(.7 * a) * 6) * k;
    const y = edge - (19 + b.depth * Math.max(62, edge / k - 12) + 9 * Math.sin(2 * a) + 6 * Math.sin(x / 24 + t)) * k;
    if (y < -16 || (outline && Math.abs(x - outline.x) < 25 * v.scale && y > outline.y - 64 * v.scale)) continue;
    stamp(x, Math.min(edge - 5, y), b.size * k, b.side, b.phase);
  }
  // Near bees have distinct flight paths, with a shallow bank as they change direction.
  const spacing = v.width / 6;
  for (let i = 0; i < 6; i++) {
    const a = t * (1.1 + i * .09) + i * 5.1;
    const x = spacing * (i + .5 + .28 * Math.sin(a));
    const y = edge - (i % 2 ? 19 : 33) * k + 11 * k * Math.sin(2 * a);
    if (outline && Math.abs(x - outline.x) < 42 * k) continue;
    c.save();
    c.translate(x, Math.min(edge - 14 * k, y));
    c.rotate(Math.sin(a * 2.5) * .24);
    stamp(0, 0, (i % 3 === 1 ? 47 : 37) * k, returning ? 0 : (i % 3 === 0 ? 3 : 0), a);
    c.restore();
  }
  for (const p of r.people) {
    const age = (f.tick - p.revealedAt) / TICKS_PER_SECOND;
    if (p !== near && (!p.revealed || age >= .35)) continue;
    const at = place(v, p.u - f.u, p.w, 60);
    const release = p.revealed ? clamp01(age / .35) : 0;
    const spread = f.reduced ? 0 : 1 - (1 - release) ** 2;
    c.save();
    c.globalAlpha *= 1 - smooth((release - .15) / .85);
    for (let i = 0; i < 22; i++) {
      const dir = i % 2 ? 1 : -1;
      const a = i * 2.4 + t * 3;
      const dx = dir * ((p.revealed ? 59 : 34) + 7 * Math.cos(a) + 54 * spread * chance(p.look, i));
      const dy = 51 * Math.sin(a) - 70 * spread;
      if (!p.revealed && i % 4 === 0) continue;
      stamp(at.x + dx * v.scale, at.y + dy * v.scale, (13 + (i % 3) * 3) * k, dir < 0 ? 0 : 3, a);
    }
    c.restore();
  }
  c.restore();
}
