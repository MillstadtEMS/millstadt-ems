import { blend, box, chance, choose, darker, disc, fill, INK, inked, lighter, type Ctx } from "./ink";
import type { Reach } from "./sprites";
import type { View } from "./view";

/**
 * Buildings and plants. A building's origin is the near corner of its front wall: the street runs
 * along `u`, the front faces +w, and everything behind the front has a negative `w`.
 */
type Corner = readonly [u: number, w: number, h: number];

function path(ctx: Ctx, view: View, corners: readonly Corner[]) {
  ctx.beginPath();
  corners.forEach(([u, w, h], i) => {
    const x = u * view.fx + w * view.rx;
    const y = u * view.fy + w * view.ry - h;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.lineJoin = "round";
}

const solid = (ctx: Ctx, view: View, corners: readonly Corner[], colour: string, line = 2) => {
  path(ctx, view, corners);
  if (line) inked(ctx, colour, line); else fill(ctx, colour);
};

/** How far a building reaches on screen for this camera. */
export function buildingReach(view: View, length: number, depth: number, height: number, porch = 46): Reach {
  return {
    left: depth * view.rx + 20,
    right: length * view.fx + porch * view.rx + 24,
    up: length * -view.fy + depth * view.ry + height + 20,
    down: porch * view.ry + 24,
  };
}

type Paint = { wall: string; trim: string; roof: string; door: string; shutter: string };

const PAINTS: readonly Paint[] = [
  { wall: "#f3e3c3", trim: "#ffffff", roof: "#8a5a4a", door: "#2f6fd8", shutter: "#4b7b6a" },
  { wall: "#bcd9e8", trim: "#ffffff", roof: "#56607c", door: "#e08a3c", shutter: "#3a5a86" },
  { wall: "#f6f1e4", trim: "#dfe3ea", roof: "#4a6a5c", door: "#8a4b9a", shutter: "#4a6a5c" },
  { wall: "#f2c98f", trim: "#fff7e6", roof: "#6b5566", door: "#2fa37c", shutter: "#8a5a3c" },
  { wall: "#c9dcae", trim: "#ffffff", roof: "#7a5648", door: "#f2b632", shutter: "#5f7d4a" },
  { wall: "#d9c9e6", trim: "#ffffff", roof: "#4e5878", door: "#3f7fd8", shutter: "#6a5a94" },
  { wall: "#c9755c", trim: "#f6ead6", roof: "#4d5266", door: "#1f3a5c", shutter: "#f6ead6" },
];

function frontWindow(ctx: Ctx, view: View, u: number, h: number, width: number, height: number, paint: Paint, shutters = true) {
  if (shutters) {
    solid(ctx, view, [[u - 7, 0, h], [u - 1, 0, h], [u - 1, 0, h + height], [u - 7, 0, h + height]], paint.shutter, 1.3);
    solid(ctx, view, [[u + width + 1, 0, h], [u + width + 7, 0, h], [u + width + 7, 0, h + height], [u + width + 1, 0, h + height]], paint.shutter, 1.3);
  }
  solid(ctx, view, [[u, 0, h], [u + width, 0, h], [u + width, 0, h + height], [u, 0, h + height]], "#9fd0e6", 1.8);
  solid(ctx, view, [[u + 1, 0, h + height * 0.45], [u + width - 1, 0, h + height * 0.75], [u + width - 1, 0, h + height - 1], [u + 1, 0, h + height - 1]], "#c9ecf7", 0);
  solid(ctx, view, [[u + width / 2 - 0.9, 0, h], [u + width / 2 + 0.9, 0, h], [u + width / 2 + 0.9, 0, h + height], [u + width / 2 - 0.9, 0, h + height]], paint.trim, 0);
  solid(ctx, view, [[u, 0, h + height / 2 - 0.9], [u + width, 0, h + height / 2 - 0.9], [u + width, 0, h + height / 2 + 0.9], [u, 0, h + height / 2 + 0.9]], paint.trim, 0);
}

function sideWindow(ctx: Ctx, view: View, w: number, h: number, width: number, height: number, paint: Paint) {
  solid(ctx, view, [[0, w, h], [0, w - width, h], [0, w - width, h + height], [0, w, h + height]], "#86bdd6", 1.8);
  solid(ctx, view, [[0, w - width / 2 + 0.9, h], [0, w - width / 2 - 0.9, h], [0, w - width / 2 - 0.9, h + height], [0, w - width / 2 + 0.9, h + height]], paint.trim, 0);
}

function siding(ctx: Ctx, view: View, length: number, height: number, colour: string) {
  ctx.strokeStyle = darker(colour, 0.1);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let h = 8; h < height; h += 8) {
    ctx.moveTo(0, -h);
    ctx.lineTo(length * view.fx, length * view.fy - h);
  }
  ctx.stroke();
}

function shingles(ctx: Ctx, view: View, from: Corner, to: Corner, up: Corner, colour: string) {
  ctx.strokeStyle = darker(colour, 0.16);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    for (const [end, start] of [[from, true], [to, false]] as const) {
      const x = (end[0] + up[0] * t) * view.fx + (end[1] + up[1] * t) * view.rx;
      const y = (end[0] + up[0] * t) * view.fy + (end[1] + up[1] * t) * view.ry - end[2] - up[2] * t;
      if (start) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

function shrub(ctx: Ctx, x: number, y: number, size: number, colour: string, bloom?: string) {
  for (const pass of [0, 1]) {
    for (const [dx, dy, r] of [[-0.6, 0, 0.62], [0.6, 0, 0.62], [0, -0.4, 0.8]] as const) {
      disc(ctx, x + dx * size, y + dy * size, r * size + (pass ? 0 : 1.6)); fill(ctx, pass ? colour : INK);
    }
  }
  disc(ctx, x - size * 0.2, y - size * 0.65, size * 0.4, size * 0.26); fill(ctx, lighter(colour, 0.22));
  if (!bloom) return;
  for (let i = 0; i < 6; i += 1) {
    disc(ctx, x + (chance(i, 3) - 0.5) * size * 2, y - chance(i, 5) * size * 0.95, 1.9); fill(ctx, bloom);
  }
}

export const HOUSE = { length: 188, depth: 132 } as const;

/**
 * Three family homes in seven paints, with porches, because people should have come out of them.
 * `rear` is for the far side of the street, where the wall the camera sees is the back of the house.
 */
export function drawHouse(ctx: Ctx, view: View, variant: number, rear = false) {
  const paint = PAINTS[variant % PAINTS.length];
  const style = variant % 3;
  const { length: L, depth: D } = HOUSE;
  const H = style === 2 ? 108 : 74;
  const R = style === 1 ? 54 : 46;
  const side = darker(paint.wall, 0.14);
  const roofSide = darker(paint.roof, 0.16);

  ctx.globalAlpha = 0.16;
  solid(ctx, view, [[-8, -D, 0], [-8, 10, 0], [L + 4, 10, 0], [L + 4, -D, 0]], "#101a2c", 0);
  ctx.globalAlpha = 1;

  if (style === 1) {
    // Gable facing the street.
    solid(ctx, view, [[0, 0, 0], [0, -D, 0], [0, -D, H], [0, 0, H]], side, 2.2);
    sideWindow(ctx, view, -26, 26, 24, 28, paint);
    sideWindow(ctx, view, -80, 26, 24, 28, paint);
    solid(ctx, view, [[L + 9, 9, H - 9], [L / 2, 9, H + R], [L / 2, -D - 8, H + R], [L + 9, -D - 8, H - 9]], lighter(paint.roof, 0.08), 2.2);
    solid(ctx, view, [[0, 0, 0], [L, 0, 0], [L, 0, H], [L / 2, 0, H + R - 4], [0, 0, H]], paint.wall, 2.2);
    ctx.save(); path(ctx, view, [[0, 0, 0], [L, 0, 0], [L, 0, H], [L / 2, 0, H + R - 4], [0, 0, H]]); ctx.clip(); siding(ctx, view, L, H + R, paint.wall); ctx.restore();
    frontWindow(ctx, view, 24, 24, 30, 32, paint);
    frontWindow(ctx, view, L - 56, 24, 30, 32, paint);
    frontWindow(ctx, view, L / 2 - 11, H + 4, 22, 24, paint, false);
    solid(ctx, view, [[-9, 9, H - 9], [L / 2, 9, H + R], [L / 2, -D - 8, H + R], [-9, -D - 8, H - 9]], paint.roof, 2.2);
    shingles(ctx, view, [-9, 9, H - 9], [-9, -D - 8, H - 9], [L / 2 + 9, 0, R + 9], paint.roof);
  } else {
    // Ridge along the street.
    solid(ctx, view, [[0, 0, 0], [0, -D, 0], [0, -D, H], [0, -D / 2, H + R], [0, 0, H]], side, 2.2);
    sideWindow(ctx, view, -28, 26, 24, 28, paint);
    sideWindow(ctx, view, -82, 26, 24, 28, paint);
    if (style === 2) sideWindow(ctx, view, -54, 74, 24, 24, paint);
    solid(ctx, view, [[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], paint.wall, 2.2);
    siding(ctx, view, L, H, paint.wall);
    frontWindow(ctx, view, 20, 24, 30, 32, paint);
    frontWindow(ctx, view, L - 50, 24, 30, 32, paint);
    if (style === 2) for (const u of [20, L / 2 - 13, L - 50]) frontWindow(ctx, view, u, 72, 26, 26, paint);
    const chimney = L * 0.72;
    solid(ctx, view, [[chimney, -D / 2 - 18, H + 10], [chimney, -D / 2 - 2, H + 10], [chimney, -D / 2 - 2, H + R + 24], [chimney, -D / 2 - 18, H + R + 24]], "#8f5748", 1.8);
    solid(ctx, view, [[chimney, -D / 2 - 2, H + 10], [chimney + 16, -D / 2 - 2, H + 10], [chimney + 16, -D / 2 - 2, H + R + 24], [chimney, -D / 2 - 2, H + R + 24]], "#a8685a", 1.8);
    solid(ctx, view, [[-10, 11, H - 8], [L + 10, 11, H - 8], [L + 10, -D / 2, H + R], [-10, -D / 2, H + R]], paint.roof, 2.2);
    shingles(ctx, view, [-10, 11, H - 8], [L + 10, 11, H - 8], [0, -D / 2 - 11, R + 8], paint.roof);
    solid(ctx, view, [[-10, 11, H - 8], [-10, -D / 2, H + R], [-10, -D / 2, H + R - 7], [-10, 11, H - 15]], roofSide, 1.6);
  }

  if (rear) {
    backStep(ctx, view, L, paint);
    return;
  }
  porch(ctx, view, L, paint, style);
  const bloom = choose(variant, 7, ["#f7a8c4", "#ffd75e", "#ffffff", "#c9a3ee"] as const);
  for (const u of [26, 48, L - 44, L - 22]) {
    const x = u * view.fx + 16 * view.rx;
    const y = u * view.fy + 16 * view.ry;
    shrub(ctx, x, y - 4, 9, "#4f9a4c", bloom);
  }
}

function backStep(ctx: Ctx, view: View, L: number, paint: Paint) {
  solid(ctx, view, [[L / 2 - 11, 0, 6], [L / 2 + 11, 0, 6], [L / 2 + 11, 0, 48], [L / 2 - 11, 0, 48]], paint.trim, 2);
  solid(ctx, view, [[L / 2 - 7, 0, 26], [L / 2 + 7, 0, 26], [L / 2 + 7, 0, 44], [L / 2 - 7, 0, 44]], "#9fd0e6", 1.4);
  solid(ctx, view, [[L / 2 - 15, 0, 6], [L / 2 + 15, 0, 6], [L / 2 + 15, 14, 6], [L / 2 - 15, 14, 6]], "#e6dac2", 1.6);
  solid(ctx, view, [[L / 2 - 15, 14, 0], [L / 2 + 15, 14, 0], [L / 2 + 15, 14, 6], [L / 2 - 15, 14, 6]], "#cfc1a8", 1.6);
}

function porch(ctx: Ctx, view: View, L: number, paint: Paint, style: number) {
  const a = L / 2 - 32;
  const b = L / 2 + 32;
  const out = 34;
  const roofline = 56;
  solid(ctx, view, [[a, 0, 8], [a, out, 8], [a, out, 0], [a, 0, 0]], "#b9ab93", 1.8);
  solid(ctx, view, [[a, out, 8], [b, out, 8], [b, out, 0], [a, out, 0]], "#cfc1a8", 1.8);
  solid(ctx, view, [[a, 0, 8], [b, 0, 8], [b, out, 8], [a, out, 8]], "#e6dac2", 1.8);
  solid(ctx, view, [[L / 2 - 12, 0, 8], [L / 2 + 12, 0, 8], [L / 2 + 12, 0, 50], [L / 2 - 12, 0, 50]], paint.door, 2);
  solid(ctx, view, [[L / 2 - 7, 0, 30], [L / 2 + 7, 0, 30], [L / 2 + 7, 0, 44], [L / 2 - 7, 0, 44]], "#c9ecf7", 1.4);
  const knobX = (L / 2 + 8) * view.fx; const knobY = (L / 2 + 8) * view.fy - 25;
  disc(ctx, knobX, knobY, 1.6); fill(ctx, "#ffe27a");
  for (const u of [a + 4, b - 4]) {
    const x = u * view.fx + (out - 4) * view.rx;
    const y = u * view.fy + (out - 4) * view.ry;
    box(ctx, x - 2.6, y - roofline, 5.2, roofline - 8, 1); inked(ctx, paint.trim, 1.6);
  }
  if (style === 1) {
    solid(ctx, view, [[a - 5, 0, roofline + 16], [b + 5, 0, roofline + 16], [b + 5, out + 4, roofline - 2], [a - 5, out + 4, roofline - 2]], paint.roof, 2);
  } else {
    solid(ctx, view, [[a - 5, 0, roofline + 2], [a - 5, out + 4, roofline - 2], [a - 5, out + 4, roofline - 7], [a - 5, 0, roofline - 3]], paint.trim, 1.6);
    solid(ctx, view, [[a - 5, 0, roofline + 14], [b + 5, 0, roofline + 14], [b + 5, out + 4, roofline - 2], [a - 5, out + 4, roofline - 2]], lighter(paint.roof, 0.1), 2);
  }
  // Steps.
  solid(ctx, view, [[L / 2 - 14, out + 12, 4], [L / 2 + 14, out + 12, 4], [L / 2 + 14, out, 4], [L / 2 - 14, out, 4]], "#d9ccb4", 1.6);
  solid(ctx, view, [[L / 2 - 14, out + 12, 0], [L / 2 + 14, out + 12, 0], [L / 2 + 14, out + 12, 4], [L / 2 - 14, out + 12, 4]], "#b9ab93", 1.6);
}

export const SHOP = { length: 176, depth: 120, height: 104 } as const;

const SHOPS = [
  { name: "BAKERY", wall: "#b7654e", awning: "#f2b632" },
  { name: "HARDWARE", wall: "#8c6a56", awning: "#3f7fd8" },
  { name: "DINER", wall: "#d8c7a2", awning: "#2fa37c" },
  { name: "BOOKS", wall: "#7f8aa6", awning: "#e08a3c" },
  { name: "FLOWERS", wall: "#c98a63", awning: "#7a63d2" },
] as const;

/** Main Street shop fronts. The names are generic on purpose. */
export function drawShop(ctx: Ctx, view: View, variant: number, rear = false) {
  const shop = SHOPS[variant % SHOPS.length];
  const { length: L, depth: D, height: H } = SHOP;
  solid(ctx, view, [[0, 0, 0], [0, -D, 0], [0, -D, H], [0, 0, H]], darker(shop.wall, 0.16), 2.2);
  solid(ctx, view, [[0, 0, H], [L, 0, H], [L, -D, H], [0, -D, H]], "#6f7486", 2.2);
  solid(ctx, view, [[0, 0, 0], [L, 0, 0], [L, 0, H + 12], [0, 0, H + 12]], shop.wall, 2.2);
  ctx.strokeStyle = darker(shop.wall, 0.12); ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let h = 6; h < H + 10; h += 7) {
    ctx.moveTo(0, -h); ctx.lineTo(L * view.fx, L * view.fy - h);
    for (let u = (h % 2) * 9 + 8; u < L; u += 18) {
      ctx.moveTo(u * view.fx, u * view.fy - h); ctx.lineTo(u * view.fx, u * view.fy - h - 7);
    }
  }
  ctx.stroke();
  solid(ctx, view, [[-3, 4, H + 12], [L + 3, 4, H + 12], [L + 3, 4, H + 20], [-3, 4, H + 20]], lighter(shop.wall, 0.4), 2);
  const plain: Paint = { wall: shop.wall, trim: "#fff7e6", roof: "#4d5266", door: shop.awning, shutter: shop.awning };
  for (const u of [18, L / 2 - 13, L - 44]) frontWindow(ctx, view, u, 72, 26, 24, plain, false);
  if (rear) {
    backStep(ctx, view, L, plain);
    return;
  }
  solid(ctx, view, [[8, 0, 10], [L / 2 - 18, 0, 10], [L / 2 - 18, 0, 46], [8, 0, 46]], "#a9d8ee", 2);
  solid(ctx, view, [[L / 2 + 18, 0, 10], [L - 8, 0, 10], [L - 8, 0, 46], [L / 2 + 18, 0, 46]], "#a9d8ee", 2);
  solid(ctx, view, [[L / 2 - 12, 0, 0], [L / 2 + 12, 0, 0], [L / 2 + 12, 0, 46], [L / 2 - 12, 0, 46]], shop.awning, 2);
  solid(ctx, view, [[L / 2 - 7, 0, 18], [L / 2 + 7, 0, 18], [L / 2 + 7, 0, 41], [L / 2 - 7, 0, 41]], "#c9ecf7", 1.4);
  for (let i = 0; i < 10; i += 1) {
    const u0 = 4 + ((L - 8) * i) / 10; const u1 = 4 + ((L - 8) * (i + 1)) / 10;
    solid(ctx, view, [[u0, 0, 64], [u1, 0, 64], [u1, 26, 49], [u0, 26, 49]], i % 2 ? "#fff7e6" : shop.awning, 1.4);
  }
  solid(ctx, view, [[14, 2, 62], [L - 14, 2, 62], [L - 14, 2, 78], [14, 2, 78]], "#22335c", 2);
  ctx.save();
  ctx.transform(view.fx, view.fy, 0, 1, (L / 2) * view.fx + 2 * view.rx, (L / 2) * view.fy + 2 * view.ry - 69.5);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "900 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(shop.name, 0, 0.5);
  ctx.restore();
}

export const TREE_REACH: Reach = { left: 50, right: 50, up: 128, down: 14 };

export function drawTree(ctx: Ctx, variant: number) {
  ctx.globalAlpha = 0.2; disc(ctx, -5, 1, 34, 11); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
  box(ctx, -6, -44, 12, 46, 4); inked(ctx, "#8a6242", 2.2);
  if (variant % 4 === 3) {
    for (const [y, half, high] of [[-26, 34, 46], [-52, 27, 42], [-76, 19, 40]] as const) {
      ctx.beginPath(); ctx.moveTo(-half, y); ctx.quadraticCurveTo(0, y + 8, half, y); ctx.lineTo(0, y - high); ctx.closePath();
      ctx.lineJoin = "round"; inked(ctx, "#3f8a58", 2.2);
    }
    return;
  }
  const leaf = choose(variant, 2, ["#5fae52", "#4f9f5a", "#79b84a"] as const);
  const blobs = [[-20, -60, 23], [20, -60, 23], [-10, -84, 23], [14, -86, 21], [0, -66, 27]] as const;
  for (const [x, y, r] of blobs) { disc(ctx, x, y, r + 2.2); fill(ctx, INK); }
  for (const [x, y, r] of blobs) { disc(ctx, x, y, r); fill(ctx, leaf); }
  for (const [x, y, r] of [[-15, -78, 12], [10, -93, 10], [16, -66, 9]] as const) { disc(ctx, x, y, r, r * 0.72); fill(ctx, lighter(leaf, 0.2)); }
  if (variant % 4 === 1) {
    for (let i = 0; i < 9; i += 1) { disc(ctx, (chance(i, 8) - 0.5) * 62, -50 - chance(i, 9) * 50, 3); inked(ctx, "#f2b632", 1.2); }
  }
}

export const WATER_TOWER_REACH: Reach = { left: 70, right: 70, up: 280, down: 20 };

/** The silver tower you can see from anywhere in town. */
export function drawWaterTower(ctx: Ctx) {
  ctx.globalAlpha = 0.2; disc(ctx, 0, 2, 58, 16); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
  ctx.lineCap = "round";
  for (const [width, colour] of [[8, INK], [4.4, "#b9c3d4"]] as const) {
    ctx.lineWidth = width; ctx.strokeStyle = colour;
    ctx.beginPath();
    for (const x of [-38, -13, 13, 38]) { ctx.moveTo(x * 1.1, 0 + Math.abs(x) * -0.12); ctx.lineTo(x * 0.78, -176); }
    ctx.moveTo(-36, -62); ctx.lineTo(36, -62); ctx.moveTo(-33, -118); ctx.lineTo(33, -118);
    ctx.stroke();
  }
  box(ctx, -5, -178, 10, 178, 3); inked(ctx, "#a7b2c6", 2);
  ctx.beginPath();
  ctx.moveTo(-48, -220); ctx.lineTo(-48, -186); ctx.quadraticCurveTo(0, -152, 48, -186); ctx.lineTo(48, -220); ctx.closePath();
  inked(ctx, "#dfe6f0", 2.6);
  ctx.beginPath(); ctx.moveTo(-50, -219); ctx.lineTo(0, -262); ctx.lineTo(50, -219); ctx.quadraticCurveTo(0, -206, -50, -219); ctx.closePath();
  inked(ctx, "#b3bed0", 2.6);
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(-40, -214, 7, 26);
  ctx.fillStyle = "#1f2f4f"; ctx.font = "900 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("MILLSTADT", 0, -196);
  disc(ctx, 0, -265, 4); inked(ctx, "#e2483c", 1.8);
}

export function drawBarn(ctx: Ctx, view: View) {
  const L = 150; const D = 170; const H = 66; const R = 58;
  solid(ctx, view, [[0, 0, 0], [0, -D, 0], [0, -D, H], [0, 0, H]], "#8f3a32", 2.2);
  solid(ctx, view, [[L + 8, 8, H - 6], [L / 2, 8, H + R], [L / 2, -D, H + R], [L + 8, -D, H - 6]], "#737d93", 2.2);
  solid(ctx, view, [[0, 0, 0], [L, 0, 0], [L, 0, H], [L * 0.76, 0, H + R * 0.66], [L / 2, 0, H + R - 3], [L * 0.24, 0, H + R * 0.66], [0, 0, H]], "#b5473c", 2.2);
  solid(ctx, view, [[L / 2 - 26, 0, 0], [L / 2 + 26, 0, 0], [L / 2 + 26, 0, 52], [L / 2 - 26, 0, 52]], "#9c3a31", 2);
  ctx.strokeStyle = "#f6ead6"; ctx.lineWidth = 3; ctx.lineJoin = "round";
  path(ctx, view, [[L / 2 - 26, 0, 0], [L / 2 + 26, 0, 0], [L / 2 + 26, 0, 52], [L / 2 - 26, 0, 52]]); ctx.stroke();
  path(ctx, view, [[L / 2 - 26, 0, 0], [L / 2 + 26, 0, 52], [L / 2 - 26, 0, 52], [L / 2 + 26, 0, 0]]); ctx.stroke();
  solid(ctx, view, [[-8, 8, H - 6], [L / 2, 8, H + R], [L / 2, -D, H + R], [-8, -D, H - 6]], "#8b95aa", 2.2);
}

export const FIELD = { along: 64, across: 52 } as const;

/** A patch of crop; fields are made of many copies. */
export function drawCrop(ctx: Ctx, view: View, kind: "corn" | "sunflowers" | "garden", variant: number) {
  const tall = kind === "garden" ? 15 : kind === "corn" ? 40 : 36;
  for (let u = 3; u >= 0; u -= 1) {
    for (let w = 0; w < 3; w += 1) {
      const slot = u * 3 + w + variant * 12;
      const x = (u * 16 + chance(slot, 1) * 5) * view.fx + (w * 17 + chance(slot, 2) * 4) * view.rx;
      const y = (u * 16 + chance(slot, 1) * 5) * view.fy + (w * 17 + chance(slot, 2) * 4) * view.ry;
      const h = tall * (0.86 + chance(slot, 3) * 0.28);
      if (kind === "garden") {
        shrub(ctx, x, y - 5, 8, "#5aa14d", choose(slot, 4, ["#f7a8c4", "#ffd75e", "#ffffff", "#c9a3ee", "#ff9d5c"] as const));
        continue;
      }
      ctx.lineCap = "round";
      ctx.strokeStyle = "#2f6b3a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
      ctx.strokeStyle = "#57a24b"; ctx.lineWidth = 2.8; ctx.stroke();
      for (const [dy, dx] of [[0.35, 11], [0.6, -11], [0.82, 9]] as const) {
        ctx.beginPath(); ctx.moveTo(x, y - h * dy); ctx.quadraticCurveTo(x + dx * 0.7, y - h * dy - 9, x + dx, y - h * dy - 1);
        ctx.strokeStyle = blend("#57a24b", "#8fcf5f", chance(slot, 5)); ctx.lineWidth = 3.2; ctx.stroke();
      }
      if (kind === "corn") {
        ctx.strokeStyle = "#e9c75a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y - h - 8); ctx.stroke();
      } else {
        disc(ctx, x, y - h - 3, 8.6); inked(ctx, "#ffcb33", 1.6);
        disc(ctx, x, y - h - 3, 3.8); fill(ctx, "#6b3f22");
      }
    }
  }
}

export function drawShrub(ctx: Ctx, variant: number) {
  ctx.globalAlpha = 0.18; disc(ctx, 0, 1, 19, 7); fill(ctx, "#101a2c"); ctx.globalAlpha = 1;
  shrub(ctx, 0, -6, 13, choose(variant, 1, ["#4f9a4c", "#5aa14d", "#3f8a58"] as const), choose(variant, 2, [undefined, "#f7a8c4", "#ffd75e", "#ffffff"] as const));
}
