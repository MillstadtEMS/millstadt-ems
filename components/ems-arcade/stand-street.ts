import { at, box, dot, grad, limit, line, path, type Ctx, type Look } from "./stand-style";

export const horizon = 0.255;
export const landing = 0.7;
export const plowLead = 1.2;
export const project = (seconds: number) => 1 / (1 + 1.25 * seconds);
export const level = (h: number, scale: number) => h * (horizon + (landing - horizon) * scale);

function tower(c: Ctx, p: Look) {
  path(c, "M-15-63L-20 0M-7-63L-10 0M7-63L10 0M15-63L20 0M-18-30H18M0-54V0", "", p.violet, 2.8);
  path(c, "M-15-63L10 0M15-63L-10 0M-7-63L-20 0M7-63L20 0", "", p.porch, 1);
  dot(c, 0, -64, 15, 13, p.porch);
  box(c, -15, -93, 30, 29, grad(c, -93, -64, [p.ice, p.blue, p.violet]), 1, p.porch);
  path(c, "M-18-93L0-106L18-93Z", p.ice, p.porch);
  line(c, p.porch, 2, -17, -64, 17, -64);
  line(c, p.snow, 1, -10, -91, -10, -67);
  box(c, -6, -84, 12, 5, p.violet, 2);
}

function sky(c: Ctx, p: Look, w: number, h: number, time: number) {
  const night = limit((time - 6) / 32),
    morning = limit((time - 88) / 16);
  const y = h * (horizon + 0.052);
  box(c, 0, 0, w, y, grad(c, 0, y, p.dusk));
  if (night > 0) {
    c.globalAlpha = night;
    box(c, 0, 0, w, y, grad(c, 0, y, p.dark));
  }
  if (morning > 0) {
    c.globalAlpha = morning;
    box(c, 0, 0, w, y, grad(c, 0, y, p.dawn));
  }
  c.globalAlpha = (0.55 + 0.45 * night) * (1 - morning);
  for (let i = 0; i < 65; i++) {
    const x = (((i * 439) % 997) / 997) * w,
      sy = (((i * i * 7 + i * 67) % 293) / 293) * y;
    const size = i % 5 === 0 ? 2 : 1;
    box(c, x, sy, size, size, p.cream);
    if (i % 11 === 0) {
      box(c, x - 2, sy, 6, 1, p.cream);
      box(c, x, sy - 2, 1, 6, p.cream);
    }
  }
  const r = Math.min(w * 0.035, h * 0.034),
    moonX = w * 0.743,
    moonY = h * 0.155;
  if (morning < 1) {
    at(c, moonX, moonY, r);
    path(c, "M.62.78A1 1 0 1 1 .13-1A.92.92 0 0 0 .62.78Z", p.cream);
    c.restore();
  }
  c.globalAlpha = 1;
  if (time >= 100) {
    const sunY = h * (0.27 - 0.089 * limit((time - 100) / 5)) + r;
    const glow = c.createRadialGradient(w * 0.54, sunY, r, w * 0.54, sunY, r * 5);
    glow.addColorStop(0, p.sun + "aa");
    glow.addColorStop(1, p.sun + "00");
    dot(c, w * 0.54, sunY, r * 5, r * 5, glow);
    dot(c, w * 0.54, sunY, r, r, p.cream);
  }
  // Two banks of illuminated high clouds, quiet enough to sit behind text.
  c.globalAlpha = 0.11 + 0.1 * (1 - night);
  for (const sign of [-1, 1]) {
    at(c, sign === 1 ? 0 : w, h * (sign === 1 ? 0.127 : 0.185));
    c.scale(w * 0.0044 * sign, h * 0.0021);
    path(c, "M0 0H99Q84-4 67-3Q53-15 42-11Q32-22 15-9L0-8ZM27 9H75L54 12Z", p.cream);
    c.restore();
  }
  c.globalAlpha = 1;
  const skyline = c.createLinearGradient(0, h * 0.175, 0, h * 0.293);
  skyline.addColorStop(0, p.sun + "00");
  skyline.addColorStop(1, p.window + "60");
  c.globalAlpha = 1 - night;
  box(c, 0, 0.175 * h, w, h * 0.12, skyline);
  c.globalAlpha = 1;
  box(c, 0, 0.282 * h, w, h * 0.04, p.violet);
  // Low fields and the village skyline. Buildings stay on the horizon.
  const unit = Math.min(0.0011 * h, 0.0018 * w);
  for (let i = 0; i < 34; i++) {
    const x = ((i + 0.5) * w) / 34,
      sy = h * (0.27 - ((i * i) % 7) * 0.002);
    box(c, x - w / 60, sy, w / 30, h * 0.038, p.porch);
    if (i % 3) dot(c, x, sy + 2, 2, 1, p.window);
  }
  at(c, w * 0.315, h * 0.28, unit);
  tower(c, p);
  c.restore();
  at(c, w * 0.625, h * 0.28, unit);
  path(c, "M-21 0V-28L-9-38V-50L0-83L8-50V-38L24-27V0Z", p.porch);
  path(c, "M-22-28L0-45L25-27", "", p.blue, 3);
  box(c, -3, -49, 6, 9, p.window, 2);
  box(c, -3, -28, 6, 15, p.window, 2);
  c.restore();
  for (let i = 0; i < 40; i++) {
    const x = w * (i * 0.0249),
      sy = h * (0.286 + ((i * 7) % 9) * 0.0007);
    dot(c, x, sy, ((9 + ((i * 7) % 5)) * w) / 690, 4 + (i % 6), p.ink);
    box(c, x, sy, 3, 2, p.window);
  }
}

function pine(c: Ctx, p: Look) {
  box(c, -3, -18, 6, 21, p.wood);
  path(c, "M0-81L-21-45L-13-46L-31-22L-19-24L-36-3Q0 1 38-4L19-24L29-21L12-48L20-46Z", p.fir, p.ink, 2);
  path(
    c,
    "M0-81L-17-53L-7-58L-2-54L5-60L15-55ZM-13-46L-27-26L-16-33L-11-30L-1-35L7-30L10-33L23-27L13-44Q1-36-13-46M-20-22L-32-7L-20-14L-9-9L0-14L11-9L17-13L32-8L19-22Q2-15-20-22",
    p.ice,
  );
}

function porch(c: Ctx, p: Look, variant: number) {
  // A little depth on the road-facing end of each house.
  box(c, 44, -87, 13, 40, p.clay);
  box(c, 42, -89, 17, 5, p.snow, 2);
  path(c, "M0 0V-52L77-60V-9Z", variant % 2 ? p.clay : p.steel, p.ink);
  path(c, "M77-60L104-87L127-60V-13L77-9Z", p.violet, p.ink);
  path(c, "M-8-52L14-86L104-90L78-57Z", p.porch, p.ink, 2);
  path(c, "M-8-52L14-86L104-90L78-61L44-65L19-55Z", p.ice);
  path(c, "M-7-52L77-59L104-89L131-59", "", p.snow, 6);
  for (const x of [8, 53, 91, 109]) {
    const y = x < 80 ? -41 : -48;
    box(c, x, y, 12, 20, p.window, 1, p.ink);
    line(c, p.porch, 1.5, x + 6, y, x + 6, y + 20);
    line(c, p.porch, 1.5, x, y + 9, x + 12, y + 9);
    line(c, p.ice, 3, x - 1, y + 20, x + 13, y + 20);
  }
  box(c, 27, -38, 20, 35, p.navy, 2, p.ink);
  box(c, 32, -32, 10, 10, p.window, 1);
  dot(c, 42, -17, 1.7, 1.7, p.gold);
  line(c, p.ice, 4, 21, -39, 49, -41);
  dot(c, 25, -31, 9, 9, p.window + "50");
  dot(c, 25, -31, 3, 4, p.cream, p.wood);
  if (p.porchLights) {
    for (let i = 0; i < 14; i++) dot(c, i * 6, -49 - i * 0.5, 2.4, 2.4, p.lights[i % 4]);
    for (let i = 0; i < 9; i++) dot(c, i * 6 + 80, -82 + Math.abs(i - 4) * 6, 2.4, 2.4, p.lights[i % 4]);
  }
  path(c, "M-8 0Q4-11 19-6Q36-4 60-11Q91-16 106-9L128-13L128-4Z", p.ice);
}

// Cache the stationary house/pine drawings at high resolution. At most
// eight lazily-created textures, independent of run or viewport length.
const sprites = new Map<number, HTMLCanvasElement>();
function roadside(c: Ctx, p: Look, id: number) {
  const key = id + (p.porchLights ? 4 : 0);
  let sprite = sprites.get(key);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = 360;
    sprite.height = 216;
    const ctx = sprite.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.translate(40, 102);
    if (id === 3) {
      ctx.translate(26, 0);
      pine(ctx, p);
    } else porch(ctx, p, id);
    if (id === 0 || id === 2) {
      line(ctx, p.ink, 3, -12, 0, -12, -72, -17, -76, -28, -76);
      dot(ctx, -28, -72, 12, 12, p.window + "37");
      box(ctx, -32, -76, 9, 9, p.sun, 2, p.ink);
      dot(ctx, -28, -72, 3, 3, p.cream);
    }
    dot(ctx, -2, 0, 21, 6, p.snow);
    sprites.set(key, sprite);
  }
  c.drawImage(sprite, -40, -102, 180, 108);
}

function backdrop(c: Ctx, p: Look, w: number, h: number, half: number, time: number) {
  sky(c, p, w, h, time);
  const top = h * 0.29,
    far = level(h, project(plowLead));
  box(c, 0, top, w, h - top, grad(c, top, h, [p.ice, p.blue, p.steel]));
  // Snow drifts and a second line of distant pines separate the flat fields
  // from the moving trees, lit porches and fence on the near shoulder.
  for (const sign of [-1, 1]) {
    at(c, w * 0.5, top);
    c.scale(w * sign, h);
    path(c, "M.02 0Q.17 .02 .26 .015Q.39 .01 .51 .004L.51 .044Q.20 .023 .02 .015Z", p.blue);
    path(c, "M.1 .04Q.35 .02 .51 .032L.51 .08Q.32 .04 .1 .04Z", p.snow);
    path(c, "M.11 .075Q.35 .088 .51 .066L.51 .09Q.25 .103 .11 .075Z", p.ice);
    c.restore();
    for (let i = 0; i < 12; i++) {
      const f = ((i * 53) % 23) / 22;
      const x = w * 0.5 + w * sign * (0.12 + i * 0.035);
      const y = top + h * (0.035 + f * 0.015);
      const scale = Math.min(h / 1400, w / 1200) * (0.6 + 0.5 * f);
      at(c, x, y, scale);
      path(c, "M0-81L-24-39L-13-43L-31-19L-19-21L-36 0H36L19-21L29-19L12-43L21-39Z", p.steel);
      path(c, "M0-81L-18-52L-5-59L2-50L7-57L18-53Z", p.ice);
      c.restore();
    }
  }
  const surface = grad(c, level(h, 0.4), h, [p.road, p.road, p.asphalt]);
  at(c, w * 0.5, h * horizon);
  c.scale(half, h * (landing - horizon));
  path(c, "M-.08 .08L-.4 .4H.4L.08 .08Z", p.snow);
  c.restore();
  const low = 1.675 * half;
  c.beginPath();
  c.moveTo(w * 0.5 - 0.4 * half, far);
  c.lineTo(w * 0.5 + 0.4 * half, far);
  c.lineTo(w * 0.5 + low, h);
  c.lineTo(w * 0.5 - low, h);
  c.closePath();
  c.fillStyle = surface;
  c.fill();
  // Road markings and wheel grooves converge at the same point.
  for (const sign of [-1, 1]) {
    at(c, w * 0.5, h * horizon);
    c.scale(half * sign, h * (landing - horizon));
    path(c, "M.39 .4L.38 .4L1.85 2H1.9Z", p.ice);
    path(c, "M.06 .4L.085 .4L.475 2H.31Z", p.ink + "36");
    path(c, "M.37 .4L.26 .4L1.27 2H1.91Z", p.lane + "44");
    path(c, "M.08 .08L.096 .08L2.6 2H1.93Z", p.snow);
    path(c, "M.40 .4L.44 .4L2.29 2H2Z", p.ice);
    path(c, "M.07 .4L.078 .4L.38 2H.35Z", p.lane + "4a");
    path(c, "M.33 .4L.34 .4L1.7 2H1.64Z", p.lane + "4a");
    c.restore();
  }
}

// The sky changes over many seconds, while the near field moves every frame.
// Keep just one backdrop. Size, light and season changes invalidate it.
let cache: { scenery: HTMLCanvasElement; light: number; look: Look; w: number; h: number } | undefined;
export function street(
  c: Ctx,
  p: Look,
  w: number,
  h: number,
  half: number,
  time: number,
  distance: number,
  speed: number,
) {
  const light = time < 6 ? 0 : time >= 38 && time < 88 ? 38 : Math.floor(Math.min(time, 105) * 8) / 8;
  if (!cache || cache.w !== w || cache.h !== h) {
    const scenery = document.createElement("canvas");
    const density = Math.min(2, Math.max(1, c.getTransform().a), Math.sqrt(1800000 / (w * h)));
    scenery.width = Math.max(1, Math.round(w * density));
    scenery.height = Math.max(1, Math.round(h * density));
    cache = { scenery, light: -1, look: p, w, h };
  }
  const { scenery } = cache;
  if (cache.light !== light || cache.look !== p) {
    const ctx = scenery.getContext("2d")!;
    ctx.setTransform(scenery.width / w, 0, 0, scenery.height / h, 0, 0);
    ctx.lineJoin = ctx.lineCap = "round";
    backdrop(ctx, p, w, h, half, light);
    cache.light = light;
    cache.look = p;
  }
  c.drawImage(scenery, 0, 0, w, h);
  const far = level(h, project(plowLead));
  const endIndex = Math.floor(distance / 14);
  for (let i = endIndex + 12; i >= endIndex - 3; i--) {
    const z = (i * 14 - distance) / speed;
    if (z < -0.37 || z > plowLead) continue;
    const k = project(z),
      y = level(h, k),
      next = level(h, project(z + 4.5 / speed));
    box(
      c,
      w * 0.5 - half * 0.011 * k,
      Math.max(far, next),
      0.022 * half * k,
      y - Math.max(far, next),
      p.window,
      2,
    );
  }
  // Small salt streaks move consistently with the surface under the cot.
  for (let i = 0; i < 26; i++) {
    const z = ((((i * 17 + 53 - distance) % 53) + 53) % 53) / speed - 0.33;
    if (z > 1.14) continue;
    const k = project(z),
      y = level(h, k);
    const x = w * 0.5 + half * k * (((i * 47) % 121) / 68 - 0.89);
    line(c, p.lane + "66", 1, x, y, x + (x - w * 0.5) * 0.025 * k, y + 2 * k * k);
  }
  const index = Math.floor(distance / 40);
  for (let i = index + 14; i >= index - 2; i--) {
    for (const sign of [-1, 1]) {
      const z = (i * 40 + (sign === 1 ? 15 : 0) - distance) / speed;
      if (z < -0.32 || z > 7) continue;
      const k = project(z),
        y = level(h, k);
      const x = half * k * 1.2;
      if (x > w * 0.58) continue;
      const scale = Math.min(half * 0.009, h * 0.0027) * k;
      if (z < 2.5) {
        dot(c, w * 0.5 + sign * (x + scale * 30), y + scale * 2, scale * 46, scale * 8, p.blue);
        if (x + 130 * scale < w * 0.54) {
          at(c, w * 0.5 + sign * (x + 150 * scale), y + scale * 5, scale * 1.16);
          roadside(c, p, 3);
          c.restore();
        }
      }
      at(c, w * 0.5 + sign * x, y, scale);
      c.scale(sign, 1);
      const id = Math.abs(i + (sign === 1 ? 2 : 0)) % 4;
      roadside(c, p, id);
      c.restore();
      if (z < 2.2) {
        const k2 = project(z + 11 / speed),
          x1 = w * 0.5 + sign * half * k * 1.065;
        const x2 = w * 0.5 + sign * half * k2 * 1.065,
          y2 = level(h, k2);
        const post = scale * 13;
        line(c, p.porch, scale * 3, x1, y - post * 0.72, x2, y2 - (post * 0.72 * k2) / k);
        const post2 = (post * k2) / k;
        line(c, p.porch, scale * 4, x2, y2, x2, y2 - post2);
        dot(c, x2, y2 - post2, scale * 2, scale * 1.6, p.snow);
        line(c, p.porch, scale * 4, x1, y, x1, y - post);
        dot(c, x1, y - post, scale * 3, scale * 2, p.snow);
      }
    }
  }
}
