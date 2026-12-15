import type { ConditionId } from "@/lib/epi-route/clinical";
import {
  blend, box, chance, clamp01, darker, disc, fill, INK, inked, lerp, lighter, polygon, smooth, spring, type Ctx,
} from "./ink";
import { lookFor, type Look } from "./looks";

/**
 * The people. Everything a player has to judge is visible here: skin, face, posture and breathing.
 * Figures are drawn in street units with their feet at the origin and y running up the page as
 * negative numbers; the caller sets the scale.
 */
export type Mood = "hurting" | "helped" | "toppled";

export type Figure = {
  condition: ConditionId;
  look: number;
  /** Which way the road is: they face it and lean toward it. */
  toward: -1 | 1;
  /** Seconds, for breathing and swaying. */
  time: number;
  mood: Mood;
  /** Seconds since the mood began. */
  since: number;
  /** Reduced motion: hold poses instead of shaking and bouncing. */
  calm?: boolean;
};

type Spot = [x: number, y: number];
type Eyes = "open" | "wide" | "pain" | "puffy" | "tired" | "dizzy" | "happy" | "lost";
type Mouth = "smile" | "grin" | "flat" | "ow" | "grimace" | "gasp" | "weak" | "puffed" | "swollen" | "wobble";

/** Where a hand goes, measured from a part of the body so it follows the body as it bends. */
type Reach = readonly [from: "hip" | "chest" | "throat" | "mouth" | "brow" | "ground", x: number, y: number];

type Pose = {
  /** Height of the hips: 36 standing, about 20 on the knees, about 9 sitting on the ground. */
  hips: number;
  /** 0 upright, 1 bent right over with the head in front of the chest. */
  bend: number;
  /** How hard the shoulders are working to breathe. */
  labor: number;
  sway: number;
  tilt: number;
  left: Reach;
  right: Reach;
  eyes: Eyes;
  mouth: Mouth;
};

type Signs = {
  hives: number;
  puffyFace: number;
  swollenLips: number;
  pale: number;
  lowOxygen: number;
  sweat: number;
  queasy: number;
};

const HEAD = 24;

const NO_SIGNS: Signs = { hives: 0, puffyFace: 0, swollenLips: 0, pale: 0, lowOxygen: 0, sweat: 0, queasy: 0 };

const SIGNS: Record<ConditionId, Partial<Signs>> = {
  "hives-vomiting": { hives: 1, queasy: 1, puffyFace: 0.35 },
  "hives-cramps": { hives: 1, puffyFace: 0.2 },
  "hives-wheeze": { hives: 1, puffyFace: 0.35, sweat: 0.4 },
  "throat-swelling": { hives: 0.55, puffyFace: 1, swollenLips: 1 },
  "hoarse-voice": { hives: 0.9, puffyFace: 0.4, swollenLips: 0.45 },
  breathless: { sweat: 1, pale: 0.2 },
  "blue-lips": { hives: 0.45, pale: 0.85, lowOxygen: 1, sweat: 0.6 },
  collapsing: { hives: 0.7, pale: 1, sweat: 1 },
  confused: { hives: 1, pale: 0.7, sweat: 0.4, puffyFace: 0.4 },
  "one-sting": {},
  "swollen-hand": {},
  startled: {},
  sunburn: {},
  beekeeper: {},
};

/** Welts on the face, in head units. Uneven sizes and spacing, or they read as freckles. */
const FACE_WELTS = [
  [-0.66, 0.26, 4.6], [0.62, 0.32, 4.8], [-0.3, -0.54, 4], [0.72, -0.08, 3], [-0.78, -0.12, 3.2],
  [0.32, -0.44, 3.2], [-0.52, 0.6, 3.2], [0.5, 0.64, 3], [0.02, 0.86, 2.8],
] as const;

const wave = (time: number, hertz: number, shift = 0) => Math.sin((time * hertz + shift) * Math.PI * 2);

/** Puts the arm nearest the road, or the one away from it, where it is wanted. */
function arms(toward: number, near: Reach, away: Reach) {
  return toward > 0 ? { left: away, right: near } : { left: near, right: away };
}

const HANGING: Reach = ["hip", 20, -2];

function hurtingPose(condition: ConditionId, t: number, toward: number, calm: boolean): Pose {
  const move = calm ? 0.25 : 1;
  const pose: Pose = {
    hips: 36, bend: 0, labor: 0.15, sway: 0, tilt: 0,
    left: HANGING, right: HANGING, eyes: "open", mouth: "flat",
  };
  switch (condition) {
    case "hives-vomiting": {
      const heave = Math.max(0, wave(t, 0.62)) ** 3 * move;
      return { ...pose, hips: 33, bend: 0.7 + heave * 0.3, left: ["mouth", 14, 17], right: ["mouth", 14, 17], eyes: "pain", mouth: "puffed" };
    }
    case "hives-cramps": {
      const rock = wave(t, 0.8) * move;
      return { ...pose, hips: 32, bend: 0.42 + rock * 0.05, sway: rock * 0.035, left: ["hip", 5, -9], right: ["hip", 6, -5], eyes: "pain", mouth: "grimace" };
    }
    case "hives-wheeze":
      return { ...pose, hips: 35, bend: 0.22, labor: 1, ...arms(toward, ["hip", 19, 13], ["chest", -3, 4]), eyes: "wide", mouth: "gasp" };
    case "throat-swelling":
      return { ...pose, labor: 0.5, left: ["throat", 6, 2], right: ["throat", 6, 3], eyes: "puffy", mouth: "swollen" };
    case "hoarse-voice":
      return { ...pose, labor: 0.35, ...arms(toward, ["throat", 2, 3], ["chest", 27, 2 + wave(t, 1.1) * 3 * move]), eyes: "open", mouth: "wobble" };
    case "breathless":
      return { ...pose, hips: 33, bend: 0.74, labor: 1.25, left: ["hip", 14, 13], right: ["hip", 14, 13], eyes: "wide", mouth: "gasp" };
    case "blue-lips":
      return { ...pose, hips: 19, bend: 0.2, labor: 0.9, sway: wave(t, 0.35) * 0.05 * move, tilt: toward * 0.1, ...arms(toward, ["ground", 27, -5], ["chest", 2, 6]), eyes: "tired", mouth: "weak" };
    case "collapsing": {
      const roll = wave(t, 0.42) * move;
      return { ...pose, hips: 12, bend: 0.12, sway: 0.1 * roll - toward * 0.1, tilt: 0.16 * roll, ...arms(toward, ["brow", 15, -3], ["ground", 29, -4]), eyes: "dizzy", mouth: "weak" };
    }
    case "confused":
      return { ...pose, hips: 24, bend: 0.2, sway: -toward * 0.05 + wave(t, 0.25) * 0.02 * move, tilt: toward * (0.28 + wave(t, 0.25) * 0.05 * move), left: ["hip", 27, 1], right: ["hip", 27, 1], eyes: "lost", mouth: "weak" };
    case "one-sting":
      return { ...pose, tilt: toward * 0.1, ...arms(toward, ["chest", 33, -13], ["chest", -10, 6]), eyes: "open", mouth: "ow" };
    case "swollen-hand":
      return { ...pose, ...arms(toward, ["chest", 33, -13], ["chest", -9, 8]), eyes: "open", mouth: "flat" };
    case "startled": {
      const bounce = wave(t, 1.3) * 3 * move;
      return { ...pose, left: ["brow", 33, -2 + bounce], right: ["brow", 33, -2 - bounce], eyes: "wide", mouth: "grin" };
    }
    case "sunburn":
      return { ...pose, ...arms(toward, ["chest", 27, 2], HANGING), eyes: "happy", mouth: "smile" };
    case "beekeeper":
      return { ...pose, ...arms(toward, ["brow", 37, 4 + wave(t, 1.4) * 4 * move], ["hip", 21, -8]), eyes: "happy", mouth: "smile" };
  }
}

function wellPose(t: number, toward: number, calm: boolean): Pose {
  return {
    hips: 36, bend: 0, labor: 0.15, sway: 0, tilt: 0,
    ...arms(toward, ["brow", 33, 2 + (calm ? 0 : wave(t, 1.5) * 4)], HANGING),
    eyes: "happy", mouth: "grin",
  };
}

const between = (a: Spot, b: Spot, t: number): Spot => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** The middle joint of a two-part limb, bent toward `side`. */
function joint(a: Spot, b: Spot, length: number, side: number): Spot {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const span = Math.max(0.01, Math.hypot(dx, dy));
  const out = Math.sqrt(Math.max(0, length * length - (span / 2) ** 2)) * side;
  return [a[0] + dx / 2 + (dy / span) * out, a[1] + dy / 2 - (dx / span) * out];
}

function trace(ctx: Ctx, points: readonly Spot[]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

function limb(ctx: Ctx, points: readonly Spot[], width: number, colour: string, outline = true) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  trace(ctx, points);
  if (outline) {
    ctx.lineWidth = width + 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.stroke();
}

function welt(ctx: Ctx, look: Look, x: number, y: number, size: number, strength: number) {
  if (strength <= 0.02) return;
  const { skin } = look;
  const s = size * (0.7 + strength * 0.3);
  ctx.globalAlpha *= strength;
  disc(ctx, x, y + 0.7, s + 1.1, s * 0.82 + 1.1);
  fill(ctx, skin.weltEdge);
  disc(ctx, x, y, s, s * 0.82);
  fill(ctx, skin.welt);
  disc(ctx, x - s * 0.18, y - s * 0.22, s * 0.55, s * 0.4);
  fill(ctx, skin.weltTop);
  ctx.globalAlpha /= strength;
}

function hairBehind(ctx: Ctx, look: Look, toward: number) {
  const { hair, hairStyle } = look;
  switch (hairStyle) {
    case "bob": box(ctx, -27, -22, 54, 42, [24, 24, 12, 12]); inked(ctx, hair); break;
    case "long": box(ctx, -27, -22, 54, 64, [24, 24, 14, 14]); inked(ctx, hair); break;
    case "sunhat": box(ctx, -25, -12, 50, 30, 12); inked(ctx, hair); break;
    case "pony": disc(ctx, -toward * 27, -2, 9, 17, toward * 0.35); inked(ctx, hair); break;
    case "pigtails":
      disc(ctx, -28, 3, 8, 11, 0.3); inked(ctx, hair);
      disc(ctx, 28, 3, 8, 11, -0.3); inked(ctx, hair);
      break;
    case "curls":
      for (const [x, y, r] of [[-22, -8, 12], [-14, -20, 13], [0, -25, 13], [14, -20, 13], [22, -8, 12]] as const) {
        disc(ctx, x, y, r + 1.6); fill(ctx, INK);
      }
      for (const [x, y, r] of [[-22, -8, 12], [-14, -20, 13], [0, -25, 13], [14, -20, 13], [22, -8, 12]] as const) {
        disc(ctx, x, y, r); fill(ctx, hair);
      }
      break;
    case "bun": disc(ctx, 0, -28, 10); inked(ctx, hair); break;
    case "scarf": disc(ctx, 0, 3, 29, 30); inked(ctx, look.trim === "#f4f1e8" ? "#7a63d2" : look.trim); break;
  }
}

function hairline(ctx: Ctx, dip: number) {
  ctx.beginPath();
  ctx.moveTo(-HEAD - 0.5, 0);
  ctx.bezierCurveTo(-HEAD - 2, -34, HEAD + 2, -34, HEAD + 0.5, 0);
  ctx.bezierCurveTo(HEAD - 5, -8, 12, -13, 3, dip);
  ctx.bezierCurveTo(-8, -15, -HEAD + 4, -8, -HEAD - 0.5, 0);
  ctx.closePath();
}

function hairInFront(ctx: Ctx, look: Look, toward: number) {
  const { hair, hairStyle } = look;
  switch (hairStyle) {
    case "bald":
      disc(ctx, -23.5, -1, 4.5, 7); inked(ctx, hair, 1.6);
      disc(ctx, 23.5, -1, 4.5, 7); inked(ctx, hair, 1.6);
      break;
    case "spikes":
      polygon(ctx, [[-24, -4], [-27, -17], [-18, -15], [-17, -29], [-7, -21], [0, -33], [7, -21], [17, -29], [18, -15], [27, -17], [24, -4], [12, -13], [0, -10], [-12, -13]]);
      ctx.lineJoin = "round";
      inked(ctx, hair);
      break;
    case "curls":
      hairline(ctx, -12); fill(ctx, hair);
      break;
    case "scarf": {
      const cloth = look.trim === "#f4f1e8" ? "#7a63d2" : look.trim;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 28, 0, 0, Math.PI * 2);
      ctx.ellipse(toward * 1.5, 4, 18.5, 19.5, 0, 0, Math.PI * 2, true);
      fill(ctx, cloth);
      disc(ctx, toward * 1.5, 4, 18.5, 19.5);
      ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
      break;
    }
    case "cap":
      ctx.beginPath();
      ctx.moveTo(-25, -6);
      ctx.bezierCurveTo(-25, -35, 25, -35, 25, -6);
      ctx.closePath();
      inked(ctx, look.trim);
      box(ctx, toward > 0 ? -2 : -36, -11, 38, 7, 4);
      inked(ctx, darker(look.trim, 0.18));
      break;
    case "sunhat":
      disc(ctx, 0, -11, 39, 10); inked(ctx, "#f0d9a0");
      ctx.beginPath();
      ctx.moveTo(-21, -13);
      ctx.bezierCurveTo(-20, -38, 20, -38, 21, -13);
      ctx.closePath();
      inked(ctx, "#f5e2b3");
      box(ctx, -21, -19, 42, 6, 3); fill(ctx, look.top);
      break;
    default:
      hairline(ctx, hairStyle === "pigtails" ? -9 : -12);
      inked(ctx, hair);
  }
}

function drawEyes(ctx: Ctx, kind: Eyes, t: number, puffy: number, look: Look) {
  const blink = kind === "open" && (t * 0.31 + chance(Math.round(look.size * 100), 4)) % 1 > 0.97;
  for (const side of [-1, 1]) {
    const x = side * 9.2;
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    if (kind === "happy" || blink) {
      ctx.beginPath();
      if (blink) { ctx.moveTo(x - 4, 1); ctx.lineTo(x + 4, 1); } else ctx.arc(x, 3, 4.6, Math.PI * 1.12, Math.PI * 1.88);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (kind === "pain") {
      ctx.beginPath();
      ctx.moveTo(x - side * 4.6, 0.6); ctx.lineTo(x + side * 3.4, -3.4);
      ctx.moveTo(x - side * 4.6, 0.6); ctx.lineTo(x + side * 3.4, 4);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (kind === "dizzy") {
      ctx.beginPath();
      for (let i = 0; i <= 16; i += 1) {
        const a = i * 0.72 + t * 3 * side;
        const r = i * 0.37;
        ctx.lineTo(x + Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.lineWidth = 1.7;
      ctx.stroke();
    } else {
      const wide = kind === "wide";
      const lost = kind === "lost";
      disc(ctx, x, 0, wide ? 6 : 5, wide ? 7 : 6);
      inked(ctx, "#ffffff", 1.5);
      const look2 = lost ? side * 2.1 : 0;
      disc(ctx, x + look2, lost ? 1.6 : 0.6, wide ? 2.4 : 3);
      fill(ctx, INK);
      if (!lost) { disc(ctx, x + 1.1, -0.9, 1); fill(ctx, "#ffffff"); }
      const lid = kind === "tired" || lost ? 0.5 : 0;
      if (lid) {
        ctx.save();
        disc(ctx, x, 0, 5.8, 6.8); ctx.clip();
        ctx.fillStyle = look.skin.shade; ctx.fillRect(x - 7, -8, 14, 7.6);
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(x - 5.4, -0.4); ctx.lineTo(x + 5.4, -0.4); ctx.lineWidth = 2; ctx.stroke();
      }
    }
    if (puffy > 0.05 && kind !== "happy") {
      // Swollen lids: fat, shiny and nearly closed over the eye.
      const heavy = kind === "puffy" ? 1 : 0.55;
      ctx.globalAlpha *= puffy;
      disc(ctx, x, -4.2, 7.6, 4.6 * heavy + 1.2); inked(ctx, look.skin.flush, 1.3, look.skin.weltEdge);
      disc(ctx, x, 5.6, 7, 3.8 * heavy + 0.8); inked(ctx, look.skin.flush, 1.3, look.skin.weltEdge);
      ctx.globalAlpha /= puffy;
    }
  }
}

function drawBrows(ctx: Ctx, kind: Eyes, look: Look) {
  const worried = kind === "wide" || kind === "puffy" || kind === "tired" || kind === "lost";
  const tight = kind === "pain";
  const lift = kind === "wide" ? -11.5 : kind === "happy" ? -8 : -9.5;
  ctx.strokeStyle = look.hairStyle === "bald" || look.hairStyle === "scarf" ? darker(look.skin.shade, 0.5) : darker(look.hair, 0.15);
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 5, lift + (worried ? -2.2 : tight ? 2.4 : 0));
    ctx.lineTo(side * 13, lift + (worried ? 1.6 : tight ? -1.2 : 0.4));
    ctx.stroke();
  }
}

function drawMouth(ctx: Ctx, kind: Mouth, t: number, look: Look, signs: Signs) {
  const lips = signs.lowOxygen > 0.4 ? look.skin.lowOxygen : look.skin.lips;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  switch (kind) {
    case "smile": ctx.beginPath(); ctx.arc(0, 9, 7.5, 0.22, Math.PI - 0.22); ctx.stroke(); break;
    case "grin":
      ctx.beginPath(); ctx.arc(0, 8.5, 8, 0, Math.PI); ctx.closePath(); inked(ctx, "#8e2f35", 2);
      ctx.save(); ctx.clip(); ctx.fillStyle = "#ffffff"; ctx.fillRect(-9, 7, 18, 4.4); ctx.restore();
      break;
    case "flat": ctx.beginPath(); ctx.moveTo(-5, 13); ctx.quadraticCurveTo(0, 11.6, 5.5, 13.6); ctx.stroke(); break;
    case "ow": disc(ctx, 0, 13, 4.2, 3.4); inked(ctx, "#8e2f35", 2); break;
    case "grimace":
      box(ctx, -8.5, 9.4, 17, 7.6, 3.4); inked(ctx, "#ffffff", 2);
      ctx.beginPath();
      for (const x of [-4, 0, 4]) { ctx.moveTo(x, 9.6); ctx.lineTo(x, 16.8); }
      ctx.moveTo(-8, 13.2); ctx.lineTo(8, 13.2);
      ctx.lineWidth = 1.2; ctx.stroke();
      break;
    case "gasp":
    case "weak": {
      const open = kind === "gasp" ? 6.2 + Math.max(0, wave(t, 1.7)) * 1.8 : 4.6;
      if (signs.lowOxygen > 0.4) {
        // The colour of the lips is the whole message here, so they are drawn extra full.
        disc(ctx, 0, 14, 10.4, 8); inked(ctx, lips, 1.8);
        disc(ctx, -3.4, 18.6, 3.6, 1.3); fill(ctx, lighter(lips, 0.5));
        disc(ctx, 0, 13.6, 5.2, 3.4 + Math.max(0, wave(t, 1.2)) * 1.2); fill(ctx, "#3d2440");
        break;
      }
      disc(ctx, 0, 14, kind === "gasp" ? 6.6 : 6, open + 2.4); inked(ctx, lips, 1.8);
      disc(ctx, 0, 14, kind === "gasp" ? 4 : 3.4, open); fill(ctx, "#5c1f2a");
      break;
    }
    case "puffed":
      for (const side of [-1, 1]) { disc(ctx, side * 12, 11, 7.6, 6.4); fill(ctx, blend(look.skin.base, "#9ab85a", 0.35)); }
      ctx.beginPath(); ctx.moveTo(-4, 13); ctx.quadraticCurveTo(0, 10.5, 4, 13); ctx.stroke();
      break;
    case "swollen": {
      const s = 0.45 + signs.swollenLips * 0.55;
      disc(ctx, 0, 10, 10.5 * s, 5.2 * s); inked(ctx, lips, 1.8);
      disc(ctx, 0, 17, 9.8 * s, 5.8 * s); inked(ctx, lips, 1.8);
      disc(ctx, 0, 13.2, 6 * s, 1.9 * s); fill(ctx, "#5c1f2a");
      disc(ctx, 0.5, 14.6, 4.6 * s, 2.5 * s); fill(ctx, "#e98c8c");
      disc(ctx, -3.6 * s, 8.2, 3 * s, 1.2 * s); fill(ctx, lighter(lips, 0.5));
      disc(ctx, -3.2 * s, 16.6, 3.2 * s, 1.4 * s); fill(ctx, lighter(lips, 0.5));
      break;
    }
    case "wobble":
      if (signs.swollenLips > 0.2) { disc(ctx, 0, 13, 9, 5.4); inked(ctx, lips, 1.6); }
      ctx.beginPath();
      ctx.moveTo(-6.5, 13);
      for (let i = 1; i <= 4; i += 1) ctx.quadraticCurveTo(-6.5 + (i - 0.5) * 3.2, 13 + (i % 2 ? -3 : 3), -6.5 + i * 3.2, 13);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      break;
  }
}

function drawHead(ctx: Ctx, figure: Figure, look: Look, pose: Pick<Pose, "eyes" | "mouth" | "bend">, signs: Signs, ill: number) {
  const { toward, time, condition } = figure;
  const { skin } = look;
  const face = blendSkin(look, condition, signs, ill);
  const wide = 1 + signs.puffyFace * 0.09;

  hairBehind(ctx, look, toward);
  if (look.hairStyle !== "scarf") {
    for (const side of [-1, 1]) { disc(ctx, side * HEAD * wide, 2, 5, 6.4); inked(ctx, face, 1.8); }
  }
  ctx.beginPath();
  ctx.moveTo(-HEAD, -4);
  ctx.bezierCurveTo(-HEAD, -32, HEAD, -32, HEAD, -4);
  ctx.bezierCurveTo(HEAD * wide + signs.puffyFace * 2, 16, 13 + signs.puffyFace * 4, 25, 0, 25);
  ctx.bezierCurveTo(-13 - signs.puffyFace * 4, 25, -HEAD * wide - signs.puffyFace * 2, 16, -HEAD, -4);
  ctx.closePath();
  inked(ctx, face, 2.2);

  ctx.save();
  ctx.clip();
  if (signs.pale < 0.5) {
    ctx.globalAlpha = 0.16 + signs.puffyFace * 0.4 + signs.hives * 0.22;
    for (const side of [-1, 1]) { disc(ctx, side * 15 + toward * 2, 8, 8, 6); fill(ctx, skin.flush); }
    ctx.globalAlpha = 1;
  }
  if (signs.queasy > 0) {
    ctx.globalAlpha = signs.queasy * 0.4;
    ctx.fillStyle = "#a9c266";
    ctx.fillRect(-30, 2, 60, 26);
    ctx.globalAlpha = 1;
  }
  if (condition === "sunburn") {
    // The tell-tale pale mask where the sunglasses were.
    ctx.globalAlpha = ill;
    disc(ctx, -9.2, 0, 9.6, 8.6); fill(ctx, skin.base);
    disc(ctx, 9.2, 0, 9.6, 8.6); fill(ctx, skin.base);
    ctx.fillStyle = skin.base; ctx.fillRect(-26, -3.4, 52, 4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.save();
  ctx.translate(toward * 3, pose.bend * 2);
  drawEyes(ctx, pose.eyes, time, signs.puffyFace, look);
  drawBrows(ctx, pose.eyes, look);
  ctx.beginPath(); ctx.arc(toward * 1.5, 6, 2.6, toward > 0 ? -0.5 : Math.PI - 0.9, toward > 0 ? 0.9 : Math.PI + 0.5);
  ctx.strokeStyle = darker(skin.shade, 0.35); ctx.lineWidth = 1.8; ctx.stroke();
  if (look.beard) {
    ctx.beginPath();
    ctx.moveTo(-18, 6); ctx.quadraticCurveTo(-16, 27, 0, 26); ctx.quadraticCurveTo(16, 27, 18, 6);
    ctx.quadraticCurveTo(10, 9, 0, 7.5); ctx.quadraticCurveTo(-10, 9, -18, 6);
    ctx.globalAlpha = 0.92; fill(ctx, look.hair); ctx.globalAlpha = 1;
  }
  drawMouth(ctx, pose.mouth, time, look, signs);
  if (look.glasses && pose.eyes !== "puffy") {
    ctx.strokeStyle = "#3a4468"; ctx.lineWidth = 1.8;
    disc(ctx, -9.2, 0.5, 8.4, 8); ctx.stroke();
    disc(ctx, 9.2, 0.5, 8.4, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1.2, 0); ctx.lineTo(1.2, 0); ctx.stroke();
  }
  ctx.restore();

  for (const [x, y, size] of FACE_WELTS.slice(0, Math.round(3 + signs.hives * 6))) {
    if (signs.hives > 0.02) welt(ctx, look, x * HEAD + toward, y * HEAD + 1, size, Math.min(1, signs.hives * 1.4));
  }
  hairInFront(ctx, look, toward);
  if (condition === "sunburn") {
    box(ctx, -17, -24, 15, 9, 4); inked(ctx, "#27314d", 1.6);
    box(ctx, 2, -24, 15, 9, 4); inked(ctx, "#27314d", 1.6);
  }
  if (signs.sweat > 0.1) {
    ctx.globalAlpha = signs.sweat;
    for (let i = 0; i < 3; i += 1) {
      const drop = (time * 0.7 + i * 0.37) % 1;
      const x = (i - 1) * 19 + toward * 2;
      const y = -14 + drop * 18 + (i === 1 ? -6 : 0);
      ctx.globalAlpha = signs.sweat * (1 - drop * 0.7);
      ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.quadraticCurveTo(x + 4.4, y + 2, x, y + 3); ctx.quadraticCurveTo(x - 4.4, y + 2, x, y - 5);
      inked(ctx, "#9fd8f5", 1, "#3f7aa3");
    }
    ctx.globalAlpha = 1;
  }
}

function blendSkin(look: Look, condition: ConditionId, signs: Signs, ill: number) {
  const { skin } = look;
  if (condition === "sunburn" && ill > 0.02) return blend(skin.base, "#f0604f", Math.round(ill * 60) / 100);
  if (signs.pale > 0.02) return blend(skin.base, skin.pale, Math.round(signs.pale * 20) / 20);
  return skin.base;
}

function drawArm(ctx: Ctx, look: Look, side: number, shoulder: Spot, hand: Spot, colour: string) {
  // Elbows point down and out, whichever way the hand goes.
  const elbow = joint(shoulder, hand, 18, hand[1] < shoulder[1] ? -side : side);
  const long = look.topStyle === "cardigan" || look.topStyle === "suit";
  limb(ctx, [shoulder, elbow, hand], 8.6, long ? look.top : colour);
  if (look.topStyle !== "tank" && !long) {
    const cuff: Spot = [lerp(shoulder[0], elbow[0], 0.72), lerp(shoulder[1], elbow[1], 0.72)];
    limb(ctx, [shoulder, cuff], 9.8, look.topStyle === "overalls" ? look.trim : look.top, false);
  }
  return elbow;
}

function drawTorso(ctx: Ctx, look: Look, shoulderY: number, hipY: number) {
  const top = look.topStyle === "overalls" ? look.trim : look.top;
  ctx.beginPath();
  ctx.moveTo(-15, shoulderY + 3);
  ctx.quadraticCurveTo(-14, shoulderY - 5, -5, shoulderY - 5);
  ctx.lineTo(5, shoulderY - 5);
  ctx.quadraticCurveTo(14, shoulderY - 5, 15, shoulderY + 3);
  ctx.lineTo(14, hipY + 3);
  ctx.quadraticCurveTo(0, hipY + 7, -14, hipY + 3);
  ctx.closePath();
  inked(ctx, top, 2.2);
  ctx.save();
  ctx.clip();
  const mid = (shoulderY + hipY) / 2;
  switch (look.topStyle) {
    case "stripes":
      ctx.fillStyle = look.trim;
      for (let y = shoulderY + 3; y < hipY + 6; y += 10) ctx.fillRect(-20, y, 40, 4.6);
      break;
    case "apron":
      ctx.fillStyle = look.trim;
      ctx.fillRect(-9, shoulderY + 2, 18, 60);
      ctx.fillRect(-16, mid + 2, 32, 40);
      break;
    case "overalls":
      ctx.fillStyle = look.bottom;
      ctx.fillRect(-10, mid - 5, 20, 60); ctx.fillRect(-16, mid + 8, 32, 40);
      ctx.fillRect(-10, shoulderY - 6, 4, 22); ctx.fillRect(6, shoulderY - 6, 4, 22);
      disc(ctx, -8, mid - 4, 1.7); fill(ctx, "#f2d24c");
      disc(ctx, 8, mid - 4, 1.7); fill(ctx, "#f2d24c");
      break;
    case "cardigan":
      ctx.fillStyle = "#f4f1e8"; ctx.fillRect(-4.5, shoulderY - 6, 9, 60);
      break;
    case "number":
      ctx.fillStyle = look.trim;
      ctx.font = "900 19px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("7", 0, mid + 2);
      break;
    case "suit":
      ctx.strokeStyle = look.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(0, hipY + 6); ctx.stroke();
      ctx.fillStyle = look.trim; ctx.fillRect(4, mid - 4, 8, 7);
      break;
  }
  ctx.restore();
}

function drawLegs(ctx: Ctx, look: Look, hipY: number, colour: string, signs: Signs) {
  const low = clamp01((36 + hipY) / 28);
  const skirt = look.bottomStyle === "skirt" && low < 0.35;
  const long = look.bottomStyle === "pants" || (look.bottomStyle === "skirt" && !skirt);
  for (const side of [-1, 1]) {
    const hip: Spot = [side * 6.6, hipY + 2];
    const foot: Spot = [side * (8.5 + low * 5), -3];
    const knee = joint(hip, foot, 17.2 + low * 1.5, side);
    limb(ctx, [hip, knee, foot], 9.4, long ? look.bottom : colour);
    if (look.bottomStyle === "shorts") {
      limb(ctx, [hip, [lerp(hip[0], knee[0], 0.8), lerp(hip[1], knee[1], 0.8)]], 11, look.bottom, false);
    }
    box(ctx, foot[0] - 7 + side * 1.5, -5.4, 14, 7.4, [5, 5, 3, 3]); inked(ctx, look.shoes, 2);
    if (signs.hives > 0.05 && !long) {
      welt(ctx, look, lerp(knee[0], foot[0], 0.35) + side, lerp(knee[1], foot[1], 0.35), 2.9, signs.hives);
      welt(ctx, look, lerp(knee[0], foot[0], 0.72) - side, lerp(knee[1], foot[1], 0.7), 2.2, signs.hives);
    }
  }
  if (skirt) {
    polygon(ctx, [[-13, hipY - 2], [13, hipY - 2], [19, hipY + 17], [-19, hipY + 17]]);
    ctx.lineJoin = "round";
    inked(ctx, look.bottom, 2.2);
  } else {
    box(ctx, -14, hipY - 3, 28, 10, 5); fill(ctx, look.bottom);
  }
}

/** Wide enough to show on both sides of someone slumped in it. */
function drawLawnChair(ctx: Ctx) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  box(ctx, -31, -74, 62, 56, 9); inked(ctx, "#58b7d6", 2.2);
  ctx.save(); ctx.clip();
  ctx.fillStyle = "#f4f1e8";
  for (const x of [-29, -13, 5, 21]) ctx.fillRect(x, -76, 8, 60);
  ctx.restore();
  for (const [width, colour] of [[6.4, INK], [3, "#dfe6f2"]] as const) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-31, 0); ctx.lineTo(-31, -32); ctx.lineTo(-22, -32);
    ctx.moveTo(31, 0); ctx.lineTo(31, -32); ctx.lineTo(22, -32);
    ctx.moveTo(-31, -16); ctx.lineTo(31, -16);
    ctx.stroke();
  }
}

/** A comic-strip sound: several of the signs are things you hear. */
export function drawSound(ctx: Ctx, text: string, x: number, y: number, size: number, colour: string, turn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.font = `italic 900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.34;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = colour;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function puffs(ctx: Ctx, time: number, x: number, y: number, toward: number, strength: number) {
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i += 1) {
    const t = (time * 1.1 + i / 3) % 1;
    ctx.globalAlpha = strength * (1 - t) * 0.95;
    const px = x + toward * (8 + t * 24);
    const py = y + (i - 1) * 8 - t * 4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.bezierCurveTo(px + toward * 4, py - 5, px + toward * 8, py + 5, px + toward * 13, py - 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = "#e9f6ff"; ctx.lineWidth = 2.6; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function bucket(ctx: Ctx, y: number, time: number, heaving: boolean) {
  ctx.save();
  ctx.translate(0, y);
  if (heaving) {
    for (let i = 0; i < 5; i += 1) {
      const t = (time * 2.2 + i * 0.21) % 1;
      disc(ctx, (i - 2) * 7 * (0.6 + t), -6 - Math.sin(t * Math.PI) * 12, 2.6 * (1 - t * 0.5));
      inked(ctx, "#a8c957", 1.3, "#4d6420");
    }
  }
  disc(ctx, 0, 0, 14.5, 4.6); inked(ctx, "#6d7c96", 2);
  polygon(ctx, [[-14.5, 0], [14.5, 0], [11, 19], [-11, 19]]);
  ctx.lineJoin = "round";
  inked(ctx, "#8fb3d9", 2.2);
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-10, 3, 4, 14);
  disc(ctx, 0, 0, 12, 3); fill(ctx, "#a8c957");
  ctx.restore();
}

function props(ctx: Ctx, { condition, time }: Figure, front: Spot, back: Spot, forearm: Spot, ill: number) {
  if (condition === "sunburn") {
    box(ctx, front[0] - 5.5, front[1] - 13, 11, 16, [2, 2, 4, 4]); inked(ctx, "#ffe27a", 1.8);
    ctx.beginPath(); ctx.moveTo(front[0] + 1, front[1] - 12); ctx.lineTo(front[0] + 5, front[1] - 22);
    ctx.strokeStyle = "#f4f1e8"; ctx.lineWidth = 2.2; ctx.stroke();
  }
  if (condition === "beekeeper") {
    box(ctx, back[0] - 6, back[1] - 4, 12, 16, 3); inked(ctx, "#a9b1c2", 1.8);
    for (let i = 0; i < 3; i += 1) {
      const t = (time * 0.5 + i / 3) % 1;
      ctx.globalAlpha = (1 - t) * 0.55;
      disc(ctx, back[0] + Math.sin(t * 5 + i) * 4, back[1] - 8 - t * 24, 4 + t * 5); fill(ctx, "#f4f6fb");
    }
    ctx.globalAlpha = 1;
  }
  if (condition === "one-sting" && ill > 0.02) {
    ctx.globalAlpha = ill;
    const [x, y] = forearm;
    disc(ctx, x, y, 4.2, 3.6); inked(ctx, "#f2776b", 1.4, "#8f1d1d");
    disc(ctx, x - 0.8, y - 1, 1.7, 1.2); fill(ctx, "#ffc9bf");
    const pulse = (time * 0.9) % 1;
    ctx.globalAlpha = ill * (1 - pulse) * 0.9;
    disc(ctx, x, y, 6 + pulse * 8); ctx.strokeStyle = "#ff8a7d"; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawVeil(ctx: Ctx) {
  disc(ctx, 0, -13, 37, 10); inked(ctx, "#efe6cf", 2);
  ctx.beginPath(); ctx.moveTo(-20, -15); ctx.bezierCurveTo(-19, -37, 19, -37, 20, -15); ctx.closePath(); inked(ctx, "#f6efdc", 2);
  box(ctx, -27, -10, 54, 40, [4, 4, 14, 14]);
  ctx.globalAlpha = 0.2; fill(ctx, "#27314d"); ctx.globalAlpha = 1;
  ctx.save(); ctx.clip();
  ctx.strokeStyle = "rgba(27,34,56,.35)"; ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let x = -30; x < 32; x += 6) { ctx.moveTo(x, -12); ctx.lineTo(x, 34); }
  for (let y = -8; y < 34; y += 6) { ctx.moveTo(-30, y); ctx.lineTo(30, y); }
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; box(ctx, -27, -10, 54, 40, [4, 4, 14, 14]); ctx.stroke();
}

function resolve(reach: Reach, side: number, hipY: number, shoulderY: number, headY: number): Spot {
  const [from, x, y] = reach;
  const base = from === "hip" ? hipY
    : from === "chest" ? shoulderY + 12
      : from === "throat" ? headY + 27
        : from === "mouth" ? headY + 13
          : from === "brow" ? headY - 8 : 0;
  return [side * x, base + y];
}

/** Draws one person at the origin. */
export function drawPerson(ctx: Ctx, figure: Figure) {
  const { condition, toward, time, mood, since, calm = false } = figure;
  const look = lookFor(condition, figure.look);

  // `ill` runs from 1 (as they were found) to 0 (better) and drives every sign at once.
  const better = mood === "helped" ? smooth(since / (calm ? 0.5 : 0.75)) : 0;
  const ill = 1 - better;
  const signs = { ...NO_SIGNS };
  for (const key of Object.keys(SIGNS[condition]) as (keyof Signs)[]) signs[key] = (SIGNS[condition][key] ?? 0) * ill;

  let pose = hurtingPose(condition, time, toward, calm);
  let target = wellPose(since, toward, calm);
  let blendTo = better;

  let fall = 0;
  let jitter = 0;
  if (mood === "toppled") {
    fall = calm ? smooth(since / 0.4) : since < 0.42 ? 0 : spring((since - 0.42) / 0.5);
    jitter = !calm && since < 0.42 ? Math.sin(since * 95) * 2.4 : 0;
    const thumb = since > 1.55;
    const shocked: Pose = { ...target, left: ["brow", 30, -6], right: ["brow", 30, -6], eyes: "wide", mouth: "gasp" };
    const flat: Pose = {
      ...target,
      ...arms(toward, thumb ? ["chest", 34, -6] : ["hip", 27, -4], ["hip", 27, -4]),
      eyes: thumb ? "happy" : "dizzy", mouth: thumb ? "grin" : "weak",
    };
    pose = shocked;
    target = flat;
    blendTo = clamp01(fall);
  }
  const hop = mood === "helped" && !calm ? Math.max(0, Math.sin(clamp01((since - 0.35) / 0.5) * Math.PI)) * 13 : 0;

  const hips = lerp(pose.hips, target.hips, blendTo);
  const bend = lerp(pose.bend, target.bend, blendTo);
  const labor = lerp(pose.labor, target.labor, blendTo);
  const face = blendTo > 0.5 ? target : pose;
  const breath = wave(time, 0.35 + labor * 1.1) * labor * (calm ? 1 : 2.4);
  const hipY = -hips;
  const shoulderY = hipY - 31 + bend * 11 - Math.max(0, breath);
  const headY = shoulderY - 21 + bend * 17 + breath * 0.35;
  const reach = (side: -1 | 1): Spot => {
    const part = side < 0 ? "left" : "right";
    return between(
      resolve(pose[part], side, hipY, shoulderY, headY),
      resolve(target[part], side, hipY, shoulderY, headY),
      blendTo,
    );
  };
  const hands = { [-1]: reach(-1), [1]: reach(1) };
  const colour = blendSkin(look, condition, signs, ill);

  ctx.save();
  ctx.scale(look.size, look.size);

  // Shadow: shrinks with a hop, stretches when they are on the ground.
  ctx.globalAlpha = 0.2;
  disc(ctx, -toward * fall * 46, 1, 20 + fall * 34 - hop * 0.4, 7 - hop * 0.12); fill(ctx, "#101a2c");
  ctx.globalAlpha = 1;

  ctx.translate(jitter, -hop);
  if (condition === "confused") drawLawnChair(ctx);
  ctx.rotate(lerp(pose.sway, 0, blendTo) - toward * fall * 1.5);

  drawLegs(ctx, look, hipY, colour, signs);
  drawTorso(ctx, look, shoulderY, hipY);

  const swollen = condition === "swollen-hand" ? ill : 0;
  const elbows = { [-1]: [0, 0] as Spot, [1]: [0, 0] as Spot };
  const drawArms = () => {
    for (const side of [-1, 1] as const) {
      const hand = hands[side];
      const elbow = drawArm(ctx, look, side, [side * 13.5, shoulderY + 1], hand, colour);
      elbows[side] = elbow;
      if (signs.hives > 0.05 && look.topStyle !== "cardigan") {
        welt(ctx, look, lerp(elbow[0], hand[0], 0.25), lerp(elbow[1], hand[1], 0.25), 3, signs.hives);
        welt(ctx, look, lerp(elbow[0], hand[0], 0.6) + side, lerp(elbow[1], hand[1], 0.6), 2.4, signs.hives);
      }
    }
  };
  const drawHands = () => {
    for (const side of [-1, 1] as const) {
      const [x, y] = hands[side];
      const big = side === toward ? swollen : 0;
      const tone = look.topStyle === "suit" ? "#e0b45f"
        : big ? blend(look.skin.base, look.skin.flush, Math.round(big * 10) / 10)
          : signs.lowOxygen > 0.4 ? blend(colour, look.skin.lowOxygen, 0.5) : colour;
      const size = 5.4 + big * 6.2;
      for (let i = 0; i < 4 && big > 0.1; i += 1) {
        const a = -Math.PI / 2 + (i - 1.5) * 0.5 + toward * 0.2;
        disc(ctx, x + Math.cos(a) * size * 1.05, y + Math.sin(a) * size * 1.05, 3.4 * big + 1, 4.4 * big + 1, a + Math.PI / 2);
        inked(ctx, tone, 1.8);
      }
      const thumbsUp = side === toward && (mood === "toppled" ? since > 1.7 : better > 0.9);
      if (thumbsUp) { box(ctx, x - 2.4, y - 12, 4.8, 9, 2.4); inked(ctx, tone, 1.6); }
      disc(ctx, x, y, size, size * 0.95); inked(ctx, tone, 2);
      if (big > 0.1) { disc(ctx, x - 3, y - 3, 3.4, 2); fill(ctx, lighter(tone, 0.45)); }
    }
  };

  // Someone bent over has their head in front of their arms; everyone else has it behind them.
  const bentOver = bend > 0.35;
  if (bentOver) drawArms();
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(lerp(pose.tilt, 0, blendTo));
  drawHead(ctx, figure, look, { eyes: face.eyes, mouth: face.mouth, bend }, signs, ill);
  if (condition === "beekeeper") drawVeil(ctx);
  ctx.restore();
  if (!bentOver) drawArms();
  if (condition === "hives-vomiting" && mood === "hurting") bucket(ctx, headY + 26, time, bend > 0.8);
  drawHands();

  const near = elbows[toward];
  const forearm: Spot = [lerp(near[0], hands[toward][0], 0.5), lerp(near[1], hands[toward][1], 0.5)];
  props(ctx, figure, hands[toward], hands[toward > 0 ? -1 : 1], forearm, ill);

  // A sting mark for someone whose skin is otherwise clear.
  if (condition === "breathless" && ill > 0.05) {
    ctx.globalAlpha = ill;
    const arm = elbows[toward];
    disc(ctx, arm[0], arm[1] - 2, 3.6, 3.2); inked(ctx, "#f2776b", 1.3, "#8f1d1d");
    ctx.globalAlpha = 1;
  }

  if (mood === "hurting") drawAura(ctx, figure, headY, hipY);
  ctx.restore();
}

/** The parts of a sign that hang in the air: breath, pain lines, dizziness and sounds. */
function drawAura(ctx: Ctx, { condition, time, toward, calm }: Figure, headY: number, hipY: number) {
  const beat = calm ? 0.6 : Math.max(0, wave(time, 0.8));
  const mouthX = toward * 10;
  switch (condition) {
    case "hives-vomiting":
      drawSound(ctx, "BLEH!", toward * 34, headY - 20, 13 + beat * 2, "#c9e07a", toward * 0.14);
      break;
    case "hives-cramps":
      ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        const x = side * (25 + beat * 4); const y = hipY - 8;
        ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + side * 5, y - 3); ctx.lineTo(x - side, y + 1); ctx.lineTo(x + side * 5, y + 7);
        ctx.strokeStyle = INK; ctx.lineWidth = 5.4; ctx.stroke();
        ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 2.6; ctx.stroke();
      }
      break;
    case "hives-wheeze":
    case "breathless":
      puffs(ctx, time, mouthX, headY + 14, toward, 1);
      drawSound(ctx, "WHEEZE", toward * 42, headY - 14, 12 + beat * 2, "#bfe8ff", toward * 0.12);
      break;
    case "hoarse-voice":
      drawSound(ctx, "rasp", toward * 38, headY + 4, 12 + beat, "#f1e2c0", toward * 0.1);
      break;
    case "throat-swelling":
      drawSound(ctx, "hkk!", toward * 36, headY + 2, 12 + beat, "#f1e2c0", toward * 0.1);
      break;
    case "collapsing":
      for (let i = 0; i < 4; i += 1) {
        const a = time * (calm ? 0.8 : 2.6) + (i * Math.PI) / 2;
        const x = Math.cos(a) * 24; const y = headY - 31 + Math.sin(a) * 6;
        star(ctx, x, y, 5); inked(ctx, "#ffe27a", 1.6);
      }
      break;
    case "confused":
      drawSound(ctx, "?", toward * 25, headY - 26 - beat * 3, 19, "#ffe27a", toward * 0.2);
      drawSound(ctx, "?", -toward * 21, headY - 29 + beat * 3, 15, "#ffe27a", -toward * 0.2);
      break;
  }
}

export function star(ctx: Ctx, x: number, y: number, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? size * 0.46 : size;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}
