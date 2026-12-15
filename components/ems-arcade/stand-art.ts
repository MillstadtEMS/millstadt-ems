import { difficulty, inReach, radius, type Snowman, type Stand } from "@/lib/ems-arcade/sim/stand";
import { HZ } from "@/lib/ems-arcade/sim/core";
import type { View } from "./view";
import { at, box, dot, grad, label, limit, line, path, standLooks, type Ctx, type Look } from "./stand-style";
import { medic, plow, snow, trace } from "./stand-characters";
import { landing, level, plowLead, project, street } from "./stand-street";
import { standText as text } from "./copy";

const lane = 0.55;
const look = (winter: boolean) => (winter ? standLooks.winter : standLooks.normal);

// The touch judge subtracts 60 ms. Lighting a ring any earlier makes a
// quick tap on the first gold frame spend a charge without a rescue.
function lit(s: Stand, m: Snowman) {
  return s.step >= s.readyStep && inReach(s, m) && s.x - s.speed * 0.06 >= m.x - radius(s, m);
}

function cue(c: Ctx, p: Look, half: number, side: number, active: boolean, skip: boolean) {
  const unit = Math.min(1.35, half / 200);
  const color = skip ? p.teal : p.sun;
  if (active) {
    const wash = grad(c, -unit * 54, unit * 66, [color + "00", color + "44", color + "99", color + "00"]);
    dot(c, 0, unit * 6, half * 0.27, unit * 60, wash);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, half * 0.32);
    g.addColorStop(0, color + "d9");
    g.addColorStop(1, color + "00");
    dot(c, 0, 0, 0.33 * half, 0.33 * half, g);
  }
  dot(
    c,
    0,
    0,
    0.225 * half,
    unit * 21,
    active ? color + "7a" : p.shadow,
    active ? color : p.off,
    active ? 4 : 2,
  );
  dot(c, 0, 0, 0.17 * half, unit * 14, "", active ? p.cream : p.off + "97", 1.3);
  if (active && skip) {
    line(c, p.teal, 5, -0.105 * half, 0, 0.105 * half, 0);
  } else if (active) {
    line(c, p.sun, 4, -0.16 * half, unit * 32, 0, unit * 37, 0.16 * half, unit * 32);
    for (const s of [-1, 1]) {
      at(c, s * 0.255 * half, 0, unit);
      c.scale(s, 1);
      path(c, "M10-14L-3 0L10 14", "", color, 5);
      c.restore();
    }
  } else {
    at(c, 0, 0, unit);
    c.scale(side, 1);
    path(c, "M-11 0H11M5-6L11 0L5 6", "", p.off, 3.2);
    c.restore();
  }
}

function ticket(
  c: Ctx,
  p: Look,
  x: number,
  y: number,
  words: string,
  color: string,
  size: number,
  w: number,
) {
  const width = words.length * size * 0.64 + 15;
  const cx = Math.min(w - width / 2 - 4, Math.max(x, width / 2 + 4));
  box(c, cx - width / 2, y - size * 0.88, width, size * 1.76, p.ink, 7, color, 2);
  label(c, words, cx, y - 1, size, color);
}

function powder(c: Ctx, p: Look, t: number, size: number) {
  if (t <= 0 || t >= 1) return;
  c.save();
  c.globalAlpha = 1 - t * t;
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const r = t * size * (i % 2 === 0 ? 1.5 : 1);
    const b = (1 - t) * size * (0.12 + (i % 4) * 0.041);
    dot(c, r * Math.cos(a), r * Math.sin(a) - size * 0.45 * t, b, b, i % 2 ? p.snow : p.ice);
  }
  c.restore();
}

type RoadView = {
  w: number;
  h: number;
  half: number;
  unit: number;
  time: number;
  reduced: boolean;
  headroom: number;
};
function target(c: Ctx, p: Look, v: RoadView, m: Snowman, step: number, teach?: boolean) {
  const { w, h, half, unit, time, reduced } = v;
  const z = (m.at - step) / HZ,
    since = (step - m.resolvedStep) / HZ;
  const hit = m.result === "perfect" || m.result === "hit";
  const denied = m.result === "refused";
  if (z > 2.25 || (m.result && since > 1.08) || (!hit && !denied && z < -0.42)) return;
  const fixed = hit || denied;
  const progress = fixed ? limit((since - 0.18) / 0.21) : 0;
  const scale = project(fixed ? 0 : Math.max(-0.31, z));
  const split = m.fine ? 0 : limit((plowLead - z) / 0.09) * (1 - progress);
  const height = unit * (0.19 + 0.81 * Math.min(1.06, scale)),
    lead = plowLead - z;
  // A neighbor waits on the shoulder before hopping into this lane.
  // Their position remains visible beyond the cab even in close pairs.
  const outside = 0.19 * limit(-lead / 0.4);
  const hop = reduced ? 0 : Math.sin(Math.PI * limit((0.46 + lead) / 0.46));
  const jump = reduced ? 0 : Math.sin(Math.PI * limit((since - 0.18) / 0.39));
  const drift = fixed ? limit((since - 0.24) / 0.72) : 0;
  const x = w * 0.5 + m.side * half * (lane * Math.min(1.17, scale) + drift * 0.075 + outside);
  const y = level(h, scale) + drift * unit * 62 - hop * unit * 25 - outside * h * 0.155;
  const lifespan = fixed ? Math.max(0.43, Math.min(1.06, v.headroom)) : 0.27;
  const faint = limit((2.25 - z) * 3) * (m.result ? limit((lifespan - since) / 0.25) : 1);
  if (faint === 0) return;
  c.save();
  c.globalAlpha = faint;
  // The two separate wires meet the same snowman. Draw them behind the torso.
  if (hit && since < 0.21) {
    for (const side of [-1, 1]) {
      const tx = x + side * unit * 14;
      const ty = y + side * unit * 7;
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.765);
      c.quadraticCurveTo((w * 0.5 + tx) / 2, h * 0.795, tx, ty);
      c.strokeStyle = side === 1 ? p.sun : p.ice;
      c.lineWidth = 2.5;
      c.stroke();
    }
  }
  dot(c, x, y + height * 16, height * 34, height * 9, p.shadow);
  if (hit && !reduced && since > 0.22 && since < 0.53) {
    at(c, x, y - 13 * height);
    powder(c, p, (since - 0.22) / 0.31, unit * 59);
    c.restore();
  }
  at(c, x, y - jump * height * 28, height, denied ? 0.18 : 0);
  snow(c, p, {
    id: m.id,
    wave: m.fine ? (reduced ? 1.8 : 0.9 + Math.sin(time * 10)) : 0,
    split,
    pads: hit && since < 0.22,
    gag: progress > 0.48 ? m.variant : -1,
    offended: denied,
  });
  c.restore();
  const font = Math.max(12, Math.min(18, w * 0.036));
  if (hit || denied) {
    const declined = hit && m.variant === 4 && since > 0.36;
    const words = denied
      ? text.refused
      : declined
        ? text.declined
        : since < 0.26
          ? text.clear
          : m.result === "perfect"
            ? text.perfect
            : "";
    if (words)
      ticket(
        c,
        p,
        x,
        y - (split > 0.6 ? 65 : 93) * height - jump * height * 28,
        words,
        denied ? p.teal : p.sun,
        font,
        w,
      );
  } else if (m.result === null) {
    const band = Math.max(0.56, Math.min(1.2, height));
    const ty = y - (91 - split * 26) * height;
    if (m.fine || split === 1) {
      at(c, x, ty, band);
      trace(c, p, m.fine);
      c.restore();
    }
    // Preview the side, then give the actual command only on a playable frame.
    if (teach !== undefined && !m.fine && split === 1 && (z >= 0 || teach)) {
      const prompt = m.side < 0 ? (teach ? "Tap left" : "Left") : (teach ? "Tap right" : "Right");
      const size = Math.max(15, Math.min(h * 0.05, font + 2));
      ticket(c, p, x, ty - 15 * band - size - 3, prompt, teach ? p.sun : p.ice, size, w);
    }
    if (m.fine && lead > 0.18) ticket(c, p, x, ty - 16 * band - font, text.fine, p.teal, font, w);
    if (!m.fine && !reduced && lead > 0 && lead < 0.32) {
      at(c, x, y - height * 21);
      powder(c, p, lead / 0.32, height * 56);
      c.restore();
    }
  }
  c.restore();
}

// Fast sections have two clear lanes. Linear time along the dark section
// keeps successive beats separated instead of piling them up at the plow.
function highway(c: Ctx, p: Look, s: Stand, v: RoadView, intensity: number) {
  const { w, h, unit, reduced } = v;
  const top = h * 0.38;
  const goal = h * landing;
  const exit = Math.min(w * 0.3, h * 0.615);
  const entry = Math.min(w * 0.13, h * 0.2);
  const middle = w / 2;
  const size = Math.min(unit, h / (w > h ? 630 : 800));
  const reach = s.targets[s.next];

  // Persistent inset rails and a fixed contact line never strobe. Only the
  // approaching neighbor carries a gold halo through the actual reach window.
  for (const side of [-1, 1]) {
    const x = middle + side * exit;
    const start = middle + side * entry;
    c.save();
    c.globalAlpha = intensity;
    const ribbon = grad(c, top, goal, [p.ink + "66", p.ink + "df", p.navy, p.ink + "e0"]);
    const dx = (side * (exit - entry) * size * 35) / (goal - top);
    c.beginPath();
    c.moveTo(start - size * 29, top);
    c.lineTo(start + size * 29, top);
    c.lineTo(x + size * 64 + dx, goal + 35 * size);
    c.lineTo(x - size * 64 + dx, goal + 35 * size);
    c.closePath();
    c.fillStyle = ribbon;
    c.fill();
    for (const edge of [-1, 1]) {
      line(c, p.ice + "77", 1.5, start + size * edge * 29, top, x + size * edge * 64 + dx, goal + size * 35);
    }
    dot(c, x, goal, size * 63, size * 30, p.shadow, p.off, 2);
    line(c, p.cream, 2.5, x - size * 62, goal, x + size * 62, goal);
    for (const edge of [-1, 1]) {
      at(c, x + size * edge * 64, goal, size);
      c.scale(edge, 1);
      path(c, "M9 -12L-5 0L9 12", "", p.ice, 4);
      c.restore();
    }
    c.restore();
  }

  // A successful tap sends both pads and the response down and out of its
  // lane. Draw these first so even the shortest same-side pair stays visible.
  for (let i = Math.max(0, s.next - 4); i < s.next; i++) {
    const m = s.targets[i];
    const age = (s.step - m.resolvedStep) / HZ;
    if (age >= 0.51 || m.result === "passed") continue;
    const hit = m.result === "perfect" || m.result === "hit";
    const refused = m.result === "refused";
    const slide = limit(age / 0.21);
    const x = middle + m.side * (exit + size * slide * 18);
    const y = goal + size * (66 * slide + 8);
    const scale = size * (0.84 - slide * 0.27);
    c.save();
    c.globalAlpha = limit((0.51 - age) / 0.18);
    if (hit && age < 0.145) {
      for (const j of [-1, 1]) {
        c.beginPath();
        c.moveTo(middle, h * 0.764);
        c.quadraticCurveTo((middle + x) / 2, h * 0.8, x + j * 14 * scale, y + j * 7 * scale);
        c.strokeStyle = j < 0 ? p.ice : p.sun;
        c.lineWidth = 2;
        c.stroke();
      }
    }
    at(c, x, y, scale, refused ? 0.15 : 0);
    snow(c, p, {
      id: m.id,
      split: m.fine ? 0 : hit ? limit((0.22 - age) / 0.08) : 1,
      pads: hit && age < 0.145,
      gag: hit && age > 0.18 ? m.variant : -1,
      offended: refused,
    });
    c.restore();
    if (hit || refused) {
      const words = refused
        ? text.refused
        : age < 0.18
          ? text.clear
          : m.variant === 4
            ? text.declined
            : m.result === "perfect"
              ? text.perfect
              : "";
      if (words)
        ticket(c, p, x, y + 25 * scale + 10, words, refused ? p.teal : p.sun, Math.min(14, 10 + size * 2), w);
    }
    c.restore();
  }

  for (let i = s.targets.length - 1; i >= s.next; i--) {
    const m = s.targets[i];
    const remaining = (m.at - s.step) / HZ;
    if (remaining > 1.39) continue;
    const travel = 1 - remaining / plowLead;
    const shoulder = limit(-travel / 0.26);
    const x = middle + m.side * (entry + Math.max(0, travel) * (exit - entry) + shoulder * size * 70);
    const y = top + (goal - top) * travel;
    const chosen = m === reach && lit(s, m);
    const split = m.fine ? 0 : limit((plowLead - remaining) / 0.07);
    // Near-vertical phone lanes need extra clearance between two mittens.
    // Move the rhythm to the upper shoulder only on close same-side pairs.
    let j = i + 1;
    while (j < s.targets.length && s.targets[j].side !== m.side) j++;
    const gap = j < s.targets.length ? (s.targets[j].at - m.at) / HZ : 1;
    const close = gap < 0.49;
    const tight = close && w < h;
    const scale = size * (0.44 + (tight && m.fine ? 0.24 : 0.49) * limit(travel));
    const color = m.fine ? p.teal : p.sun;
    c.save();
    c.globalAlpha = limit((1.39 - remaining) / 0.18);
    if (chosen && !m.fine) {
      const glow = c.createRadialGradient(x, y, scale * 17, x, y, scale * 77);
      glow.addColorStop(0, p.sun + "ec");
      glow.addColorStop(1, p.sun + "00");
      dot(c, x, y, scale * 78, scale * 78, glow);
      dot(c, x, y - scale * 9, scale * 63, scale * 39, p.gold + "77", p.sun, 5);
      dot(c, x, y - scale * 9, scale * 59, scale * 35, "", p.cream, 1.5);
    }
    if (!reduced && !m.fine && remaining < plowLead && remaining > plowLead - 0.22) {
      at(c, x, y, scale);
      powder(c, p, (plowLead - remaining) / 0.22, 54);
      c.restore();
    }
    at(c, x, y, scale);
    snow(c, p, { id: m.id, wave: m.fine ? 1.5 + (reduced ? 0 : Math.sin(v.time * 10)) : 0, split });
    c.restore();
    const band = Math.max(0.43, scale * 0.8);
    const ty = y - scale * (close ? 77 - 24 * split : 90 - 32 * split);
    const tx = x + (close ? m.side * scale * 46 : 0);
    if (m.fine || split === 1) {
      at(c, Math.max(band * 37, Math.min(w - band * 37, tx)), ty, band);
      trace(c, p, m.fine);
      c.restore();
    }
    if (m.fine && remaining < 1) {
      ticket(c, p, x + m.side * (scale * 40 + 24), y - scale * 32, text.fine, color, 11, w);
    }
    c.restore();
  }
}

function parade(c: Ctx, p: Look, s: Stand, v: RoadView, elapsed: number) {
  const { w, h, unit, reduced } = v;
  // Keep the actual faces and the original gag for each point. The final
  // three are deliberately askew, even for a score of zero.
  const line = s.targets
    .filter((m) => m.result === "perfect" || m.result === "hit")
    .concat(s.targets.filter((m) => m.result === "miss" || m.result === "refused"));
  const stride = Math.max(64, unit * 102);
  const travelled = elapsed * stride * 2.4;
  const first = Math.max(0, Math.floor((travelled - w) / stride) - 1);
  for (let i = first; i < line.length; i++) {
    const x = travelled - stride * (i + 0.45);
    if (x < -stride) break;
    const m = line[i],
      rebuilt = i >= s.score;
    const wave = reduced ? 0 : Math.sin(elapsed * 10 + i * 3);
    const y = h * 0.718 - Math.abs(wave) * unit * 14;
    dot(c, x, h * 0.72 + unit * 17, unit * 26, unit * 6, p.shadow);
    at(c, x, y, unit * 0.81, rebuilt ? (i % 2 ? 0.21 : -0.21) : 0.04 * wave);
    snow(c, p, { id: m.id, wave: 1 + wave, gag: rebuilt ? -1 : m.variant });
    c.restore();
  }
}

export function drawStand(c: Ctx, s: Stand, v: View) {
  const { w, h, reduced } = v;
  const p = look(v.winter);
  const half = Math.min(w * 0.545, h * 0.8);
  const unit = Math.min(half * 0.00455, h * 0.00166);
  const title = v.t < 0;
  const time = title ? 0 : s.step / HZ;
  const fast = !title && !s.done && difficulty(s) > 0;
  const road = { w, h, half, unit, time, reduced, headroom: 1.06 };
  const stopped = s.done ? limit(v.endTime / 0.46) : 0;
  const coast = s.speed * 0.46 * (stopped - 0.5 * stopped * stopped);
  c.save();
  c.lineJoin = c.lineCap = "round";
  street(c, p, w, h, half, time, s.x + coast, s.speed);
  const truckScale = Math.min(0.0033 * half, h * 0.00144);
  const ahead = level(h, project(plowLead));
  const near = s.targets[s.next];
  let apology = title ? 0.1 : 0;
  for (let i = s.next; i < s.targets.length; i++) {
    const m = s.targets[i];
    const since = plowLead - (m.at - s.step) / HZ;
    if (since < 0) break;
    if (!m.fine && since < 0.63) apology = reduced ? 0.1 : since;
  }
  dot(c, w * 0.5, ahead, truckScale * 57, truckScale * 9, p.shadow);
  at(c, w * 0.5, ahead, truckScale);
  plow(c, p, apology);
  c.restore();
  const reach = near && lit(s, near);
  const age = (s.step - s.actionStep) / HZ;
  if (!s.done && !fast) {
    for (const side of [-1, 1]) {
      at(c, w * 0.5 + side * half * lane, h * landing);
      cue(
        c,
        p,
        half,
        side,
        title ? side === -1 : reach && near.side === side,
        !!near?.fine && !title,
      );
      c.restore();
    }
  }
  const sway = reduced || s.done || title ? 0 : Math.sin(time * 5.6) * unit * 1.8;
  const seat = h * 0.787 + sway;
  dot(c, w * 0.5, seat + unit * 6, unit * 71, unit * 12, p.shadow);
  at(c, w * 0.5, seat, unit * 1.08);
  medic(
    c,
    p,
    s.done,
    age < 0.29 && (s.lastAction === "perfect" || s.lastAction === "hit") ? s.actionSide : 0,
  );
  c.restore();
  if (title) {
    // A still example of both choices before the first run begins.
    const sample: Snowman = {
      id: 1,
      at: 0,
      x: 0,
      side: -1,
      result: null,
      resolvedStep: -1,
      variant: 0,
      fine: false,
    };
    target(c, p, road, sample, 0);
    target(c, p, road, { ...sample, id: 2, side: 1, at: 30, fine: true }, 0);
  } else if (s.done) {
    parade(c, p, s, road, v.endTime);
  } else if (fast) {
    highway(c, p, s, road, s.expert ? 1 : limit((time - 50) * 2));
  } else {
    // Draw back-to-front over the plow so the next side is never hidden.
    for (let i = s.targets.length - 1; i >= Math.max(0, s.next - 5); i--) {
      const m = s.targets[i];
      const next = s.targets[i + 1];
      // A quick pair takes priority over the preceding celebration.
      road.headroom = next && next.side === m.side ? (next.at - m.resolvedStep) / HZ : 1.06;
      target(c, p, road, m, s.step, m === near && m.id < 3 ? reach : undefined);
    }
    if (s.lastAction === "empty" && age < 0.42) {
      ticket(c, p, w * 0.5 + s.actionSide * half * lane, h * 0.757, text.empty, p.cream, 13, w);
    }
  }
  if (!title && !s.done && s.misses) {
    // Keep the feedback visible above the lane even after the pieces slide
    // off-screen or a second input arrives. Only inspect the last few beats.
    for (let i = s.next - 1; i >= Math.max(0, s.next - 4); i--) {
      const m = s.targets[i];
      if (s.step - m.resolvedStep > HZ * 0.62) break;
      if (m.result !== "miss") continue;
      // Stay off the next snowman and his instruction on short screens.
      const x = w * 0.5 + m.side * (h < 480 ? w * 0.36 : half * lane);
      const size = Math.max(15, Math.min(22, w * 0.04, h * 0.05));
      ticket(c, p, x, Math.max(80, h * 0.21), "Missed", p.cheek, size, w);
      break;
    }
  }
  c.restore();
}

// Same sprite and background code used by the game. CSS pixels: 850 by 770.
export function drawStandAtlas(c: Ctx, winter: boolean) {
  const p = look(winter);
  c.save();
  c.lineJoin = c.lineCap = "round";
  box(c, 0, 0, 850, 770, p.ink);
  text.atlas.forEach((words, i) => {
    const x = (i % 6) * 139 + 77,
      y = Math.floor(i / 6) * 147 + 94;
    box(c, x - 65, y - 85, 130, 139, p.road, 12);
    at(c, x, y, i === 0 ? 0.62 : i === 1 ? 0.59 : 0.84);
    if (i === 0) plow(c, p, 0.16);
    else if (i === 1) medic(c, p, false, 0);
    else {
      snow(c, p, {
        id: i,
        gag: i < 6 ? -1 : i - 6,
        wave: i === 2 ? 1.8 : 0,
        split: i === 3 || i === 4 ? 1 : 0,
        pads: i === 4,
      });
      if (i === 2 || i === 3) {
        at(c, 0, i === 2 ? -85 : -73, 0.93);
        trace(c, p, i === 2);
        c.restore();
      }
    }
    c.restore();
    label(c, words, x, y + 38, 12, p.cream);
  });
  text.street.forEach((word, i) => {
    at(c, 13 + i * 277, 461);
    c.beginPath();
    c.rect(0, 0, 270, 267);
    c.clip();
    c.scale(0.5, 0.5);
    street(c, p, 540, 534, 320, [0, 60, 110][i], 8, 28);
    c.restore();
    label(c, word, 148 + i * 277, 748, 16, p.cream);
  });
  c.restore();
}
