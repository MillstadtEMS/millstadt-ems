import { sceneText as copy } from "./copy";
import { stamp, type Ink } from "./scene-ink";
import type { View } from "./view";

// Most detail is baked once per palette at twice the design resolution.
// Buildings share a ground line at y=0, so the same art fits the review sheet.
function ramp(a: Ink, x: number, y: number, X: number, Y: number, ...colors: string[]) {
  const g = a.c.createLinearGradient(x, y, X, Y);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function halo(a: Ink, x: number, y: number, r: number, tint: string, strength = 1, squash = 1) {
  a.push(x, y);
  a.c.scale(1, squash);
  const g = a.c.createRadialGradient(0, 0, 0, 0, 0, r);
  a.c.globalAlpha *= strength;
  g.addColorStop(0, tint + "cb");
  g.addColorStop(0.3, tint + "62");
  g.addColorStop(1, tint + "00");
  a.rect(-r, -r, r * 2, r * 2, g);
  a.pop();
}
function bricks(a: Ink, x: number, y: number, w: number, h: number) {
  const p = a.p;
  a.rect(x, y, w, h, ramp(a, x, y, x + w * 0.3, y + h, p.facade, p.brick, p.facade), 0, p.navy, 1.4);
  a.push(0, 0);
  a.c.beginPath();
  a.c.rect(x, y, w, h);
  a.c.clip();
  for (let row = 0; row < Math.ceil(h / 3); row++) {
    const ry = y + row * 3;
    a.line(x, ry, x + w, ry, p.trim + "45", 0.45);
    for (let u = x + (row % 2) * 4; u < x + w; u += 8) {
      a.line(u, ry, u, ry + 3, p.trim + "44", 0.4);
      if ((u + row * 3) % 7 === 0) a.rect(u + 0.5, ry + 0.3, 7.5, 2.5, p.outline + "25");
    }
  }
  a.rect(x, y, w, 5, p.navy + "55");
  a.pop();
}
function windowPane(a: Ink, x: number, y: number, w: number, h: number) {
  const p = a.p;
  a.rect(x - 2, y - 2, w + 4, h + 4, p.cocoa, 1, p.trim, 1);
  a.rect(x, y, w, h, ramp(a, 0, y, 0, y + h, p.glass, p.lit, p.trim, p.pumpkin), 0.4, p.navy, 1);
  for (let i = 0; i < w - 2; i += 14) a.line(x + i + 1, y + 1, x + i + 1, y + h - 1, p.white + "7f", 0.7);
  a.line(x + w / 2, y, x + w / 2, y + h, p.facade, 1.5);
  a.line(x, y + h * 0.43, x + w, y + h * 0.43, p.facade, 1.5);
  a.rect(x - 3, y + h, w + 6, 3, p.cocoa);
  a.rect(x - 3, y + h, w + 6, 1.4, p.trim);
  halo(a, x + w / 2, y + h * 0.52, w, p.glass, 0.26, h / w);
}

function gable(a: Ink, x: number, y: number, scale: number) {
  const p = a.p;
  a.push(x, y, scale);
  a.path("M-49 0L0 -33L49 0Z", ramp(a, 0, -34, 0, 0, p.steel, p.roof, p.navy), p.dark, 2);
  a.path("M-42 -3L0 -29L41 -3Z", p.facade);
  a.path("M-34 -5L0 -26L34 -5Z", p.brick);
  a.path("M-49 0H49M-49 -2L0 -35L49 -2", undefined, p.trim, 3);
  if (p.winter) {
    a.path("M-50 -4L0 -38L50 -4L29 -13L12 -26L0 -30L-22 -17L-33 -12Z", p.paper);
    a.push(-48, 0, 1, -0.59);
    a.lights(0, 0, 57, 7, 3, 2.5);
    a.pop();
    a.push(0, -32, 1, 0.59);
    a.lights(0, 0, 57, 7, 3, 2.5);
    a.pop();
  }
  a.pop();
}

function tinMan(a: Ink) {
  const p = a.p;
  a.path(
    "M-37 -146L19 0M-17 -146L-43 0M37 -146L-19 0M17 -146L43 0M-42 -67H42M-39 -67L-17 -146M39 -67L17 -146M-42 0L39 -67M42 0L-39 -67",
    undefined,
    p.steel,
    1.5,
  );
  a.rect(-4, -133, 8, 133, ramp(a, -4, 0, 4, 0, p.steel, p.white, p.grey, p.steel), 1, p.steel, 1);
  const silver = ramp(a, -32, 0, 32, 0, p.steel, p.slate, p.ice, p.paper, p.grey, p.steel, p.trim);
  a.oval(0, -146, 32, 26, ramp(a, 0, -146, 0, -119, p.navy, p.steel, p.slate, p.trim), p.roof, 1.3);
  for (const d of [-1, 1]) {
    for (const x of [14, 33]) {
      a.line(x * d, -145, x * d * 1.29, 0, p.roof, 5);
      a.line(x * d - 0.8, -145, x * d * 1.29 - 0.8, 0, p.grey, 2.5);
      a.line(x * d + 0.3, -145, x * d * 1.29 + 0.3, 0, p.white, 0.7);
      a.rect(x * d * 1.29 - 4, -6, 8, 6, p.slate, 1, p.navy, 1);
    }
  }
  a.rect(-32, -210, 64, 66, silver, 2, p.roof, 1.5);
  a.rect(-36, -148, 72, 4, p.steel, 1, p.roof, 1.2);
  a.path("M-36 -210L0 -229L36 -210Z", silver, p.roof);
  a.path("M-30 -211L0 -228L13 -211Z", p.ice);
  a.line(0, -230, 0, -236, p.navy, 3);
  a.oval(0, -237, 2, 2, p.melon);
  if (p.winter) a.path("M-34 -211L0 -231L34 -211Q22 -214 22 -211L0 -220Q-18 -208 -34 -211Z", p.paper);
  for (let y = -205; y < -150; y += 6) a.line(-30, y, -27, y, p.steel, 0.8);
  a.path("M-30 -151V-206M-27 -151V-206", undefined, p.steel, 0.8);
  a.label(copy.tower, 1, -192, 7, p.navy);
  a.label(copy.village, 1, -180, 11, p.navy, 54);
  a.path("M-36 -151H36M-36 -156H36", undefined, p.steel, 1.2);
  for (let x = -36; x <= 36; x += 6) a.line(x, -156, x, -148, p.steel, 1);
  a.lights(-34, -144, 68, 8, 5, 2.5);
}

function station(a: Ink) {
  const p = a.p;
  // Cross the apron to a lit service bay. One parked rig sits under the
  // overhead shutter, with the second shutter rolled all the way down.
  a.path(
    "M41 0L69 -5V-43L55 -64L41 -48Z",
    ramp(a, 41, -31, 69, -31, p.facade, p.brick, p.cocoa),
    p.navy,
    1.5,
  );
  bricks(a, -66, -47, 110, 47);
  a.path("M-70 -46L-45 -71H56L70 -46Z", ramp(a, 0, -71, 0, -45, p.ice, p.fir, p.roof), p.dark, 1.6);
  a.path("M-70 -46L-45 -70H31L47 -46Z", ramp(a, 0, -70, 0, -46, p.steel, p.roof, p.navy));
  for (let x = 0; x <= 12; x++) a.line(-67 + 9.2 * x, -46, -44 + 6.2 * x, -70, p.ice + "59", 0.7);
  a.path("M46 -47L32 -69L55 -69L70 -48Z", p.roof + "85");
  a.line(-69, -46, 69, -46, p.navy, 4);
  a.line(-68, -47, 69, -47, p.trim, 1.5);
  if (p.winter) {
    a.path("M-70 -45L-47 -72Q-23 -74 -10 -72H56L71 -47L55 -66L33 -65L18 -68L-43 -66Z", p.paper);
    a.path(
      "M-70 -49Q-41 -52 -9 -49Q29 -52 69 -49V-45L52 -46L43 -42L41 -46L-58 -46L-61 -43L-64 -46H-70Z",
      p.ice,
    );
  }
  a.rect(-31, -66, 42, 19, p.navy, 2, p.white, 1.1);
  a.rect(-29, -64, 38, 15, p.tealLow, 1);
  a.label(copy.bay, -10, -56, 13, p.white);
  a.rect(51, -31, 12, 29, p.navy, 1, p.slate, 1);
  a.rect(53, -29, 8, 13, p.glass);
  a.line(53, -22, 61, -22, p.cocoa, 1);
  a.oval(60, -12, 0.9, 0.9, p.gold);
  for (const x of [-60, -8]) {
    a.rect(x - 2, -39, 48, 39, p.ice, 0.5, p.cocoa, 1.1);
    a.rect(x, -37, 44, 37, ramp(a, 0, -37, 0, 0, p.dark, p.navy, p.facade, p.glass), 0.5, p.navy, 1.3);
    a.rect(x + 1, -36, 42, x < -10 ? 5 : 35, ramp(a, x, -35, x + 16, 0, p.grey, p.ice, p.slate, p.steel));
    if (x < -10) {
      a.push(x + 22, -1);
      a.rect(-18, -27, 36, 24, p.paper, 2, p.navy, 1.4);
      a.rect(-18, -20, 36, 6, p.redLow);
      a.rect(-15, -26, 30, 2, p.white);
      for (const dir of [-1, 1]) {
        a.rect(dir * 14 - 2.5, -26, 5, 3, dir === 1 ? p.red : p.blue, 0.7);
        a.rect(dir * 17 - 2, -16, 4, 6, p.navy, 1);
      }
      a.path("M-15 -4L-13 -21H13L15 -4Z", p.paper, p.navy, 1);
      a.path("M-11 -20H11L13 -12H-13Z", ramp(a, 0, -20, 0, -12, p.steel, p.navy), p.navy, 1);
      a.path("M-10 -13L-4 -19H1L-6 -13Z", p.ice + "5c");
      a.rect(-16, -10, 32, 8, p.white, 1);
      for (const d of [-1, 1]) {
        a.rect(d * 12 - 3, -6, 6, 7, p.dark, 1.3);
        a.rect(d * 11 - 3, -10, 6, 4, p.glow, 1, p.steel, 0.7);
      }
      a.rect(-8, -10, 16, 6, p.navy, 1, p.grey, 1);
      a.line(-6, -7, 6, -7, p.slate, 1);
      a.rect(-16, -4, 32, 2, p.steel, 0.5);
      a.pop();
    } else {
      for (let j = 1; j < 5; j++) {
        a.line(x + 1, -37 + j * 7, x + 43, -37 + j * 7, p.fir, 0.8);
        a.line(x + 1, -36 + j * 7, x + 43, -36 + j * 7, p.paper + "b8", 0.6);
      }
      for (let j = 0; j < 3; j++) {
        a.rect(x + 4 + j * 12, -24, 10, 7, ramp(a, 0, -24, 0, -17, p.lit, p.glass), 1, p.navy, 1);
        a.rect(x + 5 + j * 12, -23, 8, 1, p.paper);
      }
    }
    halo(a, x + 22, -41, 18, p.glass, 0.86);
    a.oval(x + 22, -41, 4.5, 1.4, p.white);
    a.oval(x + 22, -42, 5, 0.8, p.dark);
  }
  for (const x of [-64, -12, 40]) {
    a.rect(x, -10, 2.6, 10, p.gold, 0.8, p.cocoa, 0.6);
    a.rect(x, -8, 2.6, 1.6, p.dark);
  }
  for (const x of [-66, -12, 42]) a.lights(x, -46, x === 42 ? 25 : 54, x === 42 ? 4 : 8, 1.5, 1.65);
}

export function place(a: Ink, id: number) {
  const p = a.p;
  if (id === 0) return station(a);
  if (id === 4) return tinMan(a);
  if (id === 3) {
    a.rect(-43, -49, 86, 49, ramp(a, -43, 0, 43, 0, p.grey, p.white, p.ice, p.white, p.trim), 1, p.facade);
    for (let i = -48; i < 0; i += 4) a.line(-42, i, 42, i, p.steel + "50", 0.8);
    gable(a, 0, -49, 1);
    a.rect(-12, -99, 24, 99, ramp(a, -12, 0, 12, 0, p.slate, p.white, p.white, p.trim), 1, p.steel);
    a.path("M-15 -98L0 -146L15 -98Z", ramp(a, -15, 0, 15, 0, p.ice, p.roof, p.navy, p.steel), p.roof, 1.5);
    a.path("M-8 -79V-90Q0 -100 8 -90V-79Z", p.facade);
    for (let y = -89; y < -80; y += 3) a.line(-6, y, 6, y, p.trim, 0.7);
    a.path("M-7 0V-25Q0 -35 7 -25V0", p.brown, p.cocoa, 1);
    a.oval(0, -52, 7, 7, p.glass, p.facade, 1.8);
    a.line(0, -46, 0, -58, p.navy, 1.2);
    a.line(-6, -52, 6, -52, p.navy, 1.2);
    for (const x of [-33, 20]) windowPane(a, x, -38, 13, 26);
    if (p.winter) a.line(-14, -100, -1, -142, p.paper, 3);
    return;
  }
  if (id === 2) {
    bricks(a, -40, -83, 80, 83);
    a.rect(-14, -119, 28, 35, p.trim, 2, p.facade);
    windowPane(a, -7, -113, 14, 19);
    gable(a, 0, -119, 0.4);
    gable(a, 0, -81, 0.94);
    for (const x of [-31, -6, 19]) windowPane(a, x, -71, 12, 17);
    a.path(
      "M-26 0V-29Q-26 -46 0 -46T26 -29V0Z",
      ramp(a, 0, -46, 0, 0, p.cocoa, p.redLow, p.brick),
      p.trim,
      4,
    );
    for (let i = 0; i < 8; i++) a.line(-21 + i * 6, -35, -21 + i * 6, -2, p.cocoa, 1);
    for (const x of [-20, 4]) windowPane(a, x, -30, 16, 12);
    a.line(0, -43, 0, 0, p.facade, 3);
    a.oval(0, -95, 6, 6, p.trim, p.cocoa, 1.5);
    a.path("M0 -100V-95L3 -93", undefined, p.navy, 1.3);
    return;
  }
  bricks(a, -49, -75, 98, 75);
  for (const x of [-39, -16, 6, 29]) windowPane(a, x, -65, 12, 17);
  a.rect(-52, -82, 104, 7, p.roof, 2, p.facade);
  for (let x = -45; x <= 45; x += 6) a.rect(x, -81, 3, 6, p.slate);
  a.line(-52, -82, 52, -82, p.trim, 3);
  a.rect(-44, -24, 88, 24, p.navy);
  windowPane(a, -39, -26, 48, 20);
  windowPane(a, 18, -26, 18, 26);
  for (let i = 0; i < 12; i++) {
    const x = -48 + i * 8;
    a.rect(x, -40, 8, 13, i % 2 ? p.white : p.red, 2);
    a.oval(x + 4, -29, 4, 3, i % 2 ? p.trim : p.redLow);
  }
  if (p.winter) a.rect(-53, -86, 106, 6, p.paper, 3);
  a.lights(-47, -75, 94, 10, 5, 2);
}
// A static paint texture, separate from every source of game randomness.
function fleck(index: number) {
  let t = Math.imul(index, 0x45d9f3b);
  t = Math.imul(t ^ (t >>> 16), 0x45d9f3b);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

function fir(a: Ink, x: number, y: number, h: number) {
  const p = a.p;
  a.push(x, y, h / 100);
  a.oval(-5, -2, 33, 3, p.shadow);
  a.rect(-3, -23, 6, 23, p.navy);
  for (let i = 0; i < 7; i++) {
    a.push(0, -72 + i * 10, 0.34 + i * 0.102);
    a.path(
      "M0 -44Q-8 -22 -19 -19L-14 -18L-28 -8L-20 -8L-34 0L-24 -1L-30 5L-11 1L-13 5L-1 2L12 6L10 1L27 5L22 -1L32 2L22 -9L29 -8L15 -19L20 -17Q3 -31 0 -44Z",
      ramp(a, -30, 0, 30, 0, p.navy, p.pine, p.tree, p.fir),
    );
    a.path("M0 -42L7 -21L17 -17L13 -17L23 -7L15 -9L30 1L10 -6L13 -3L1 -10L5 -10Z", p.slate + "5c");
    if (p.winter) {
      a.path(
        "M0 -45L8 -23L18 -18L11 -17L23 -10L9 -12L17 -5L6 -7L-1 -14L-12 -7L-8 -12L-26 -9L-16 -16L-12 -18L-19 -18L-7 -25Z",
        ramp(a, -21, 0, 21, 0, p.steel, p.ice, p.paper),
      );
    }
    a.pop();
  }
  a.pop();
}

function wisps(a: Ink) {
  const p = a.p;
  a.push(-310, 0);
  for (let i = 1; i <= 21; i++) {
    const x = 72 + fleck(i) * 470;
    const y = -24 - fleck(41 + i) * 93;
    const len = 45 + fleck(i + 73) * 105;
    a.push(x, y, len / 148);
    a.c.scale(1, 0.36 + fleck(125 + i));
    a.c.globalAlpha *= 0.32 + fleck(i * 13) * 0.5;
    const bank = ramp(a, 0, -15, 0, 3, p.distance + "08", p.rose + "ab", p.trim + "ac");
    a.path(
      "M-74 1Q-42 -2 -37 -5Q-27 -8 -24 -7Q-12 -15 -4 -12L8 -14Q23 -10 26 -7Q32 -7 37 -5Q60 -4 77 0L28 0L4 2Z",
      bank,
    );
    a.path("M-52 1Q-4 0 69 -1L20 2L-13 3ZM-69 6L23 5L-9 7Z", p.rose + "6a");
    a.pop();
  }
  a.pop();
}

function sky(a: Ink, v: View, horizon: number, x: number) {
  const { w, h } = v,
    p = a.p;
  const night = Math.min(1, x / 4300);
  const sky = a.c.createLinearGradient(0, 0, 0, horizon);
  const dark = a.c.createLinearGradient(0, 0, 0, horizon);
  [0, 0.44, 0.74, 1].forEach((stop, i) => {
    sky.addColorStop(stop, p.dusk[i]);
    dark.addColorStop(stop, p.night[i]);
  });
  a.rect(0, 0, w, horizon + 1, sky);
  a.c.globalAlpha = night;
  a.rect(0, 0, w, horizon + 1, dark);
  a.c.globalAlpha = 0.18 + night * 0.82;
  for (let i = 1; i <= 48 + Math.floor(96 * night); i++) {
    const cx = w * ((i * 0.754877666) % 1),
      cy = horizon * 0.88 * ((i * i * 0.56984029) % 1);
    if (i % 11 === 0) {
      a.push(cx, cy, 0.7);
      a.path("M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z", p.white);
      a.pop();
    } else a.rect(cx, cy, i % 4 === 0 ? 2 : 1, 1.5, p.white);
  }
  const sunX = w * 0.837,
    r = Math.min(h * 0.052, w * 0.072),
    sunY = horizon - r * 1.88 + night * r * 3;
  a.c.globalAlpha = 1 - night;
  halo(a, sunX, sunY, r * 8, p.melon, 0.81, 0.54);
  halo(a, sunX, sunY, r * 4.8, p.glass, 1);
  halo(a, sunX, sunY, r * 2, p.glow, 0.88);
  a.oval(sunX, sunY, r, r, ramp(a, 0, sunY - r, 0, sunY + r, p.paper, p.glow, p.trim));
  const period = Math.min(840, Math.max(475, w * 0.95));
  a.c.globalAlpha = 0.67 - 0.55 * night;
  for (let i = 0; i * period - ((x * 0.05) % period) < w; i++) {
    a.push(i * period + period / 2 - ((x * 0.05) % period), horizon, period / 620);
    stamp(a, "wisps", 620, 162, wisps);
    a.pop();
  }
  if (night > 0.48) {
    a.c.globalAlpha = (night - 0.48) * 1.7;
    const mx = w * 0.73,
      my = horizon * 0.48;
    halo(a, mx, my, r * 3, p.ice, 0.4);
    a.push(mx, my, r / 29);
    a.path("M12 -18A21 21 0 1 0 21 9A20 20 0 0 1 12 -18Z", p.white);
    a.pop();
  }
  a.c.globalAlpha = 1;
}

// A repeating 640-unit strip of silhouette trees, a grain farm and furrows.
// Draw it into the shared sprite cache with its bottom on the roadside.
function prairie(a: Ink) {
  const p = a.p;
  a.push(-320, -49);
  a.path("M0 -12Q81 -26 147 -16T322 -15Q421 -29 511 -14T640 -12V28H0Z", p.distance + "9c");
  for (let j = 0; j < 2; j++) {
    const color = j ? p.tree : p.distance;
    for (let i = 0; i <= 112; i++) {
      const h = 1 + fleck(i + j * 91) * 5;
      const y = (j ? 3 : -3) + Math.sin(i * 0.19) * 3;
      a.oval(i * 5.85, y, 5 + h * 0.5, h, color);
    }
  }
  a.path("M0 1Q130 -4 302 2T640 1V60H0Z", ramp(a, 0, 0, 0, 50, p.field, p.drift, p.bank));
  a.path("M0 4Q160 20 318 6Q456 -3 640 4L640 9Q370 6 276 15Q10 12 0 10Z", p.trim + "53");
  for (let i = -17; i <= 17; i++) {
    a.line(317 + i * 17, 14, 317 + i * 36, 54, p.navy + "30", 1.4);
    a.line(318 + i * 17, 14, 322 + i * 36, 54, p.trim + "26", 1);
  }
  a.push(551, 9);
  a.path(
    "M-57 0V-19L-51 -32L-36 -41H-5L9 -30L13 -17V0Z",
    ramp(a, -54, 0, 13, 0, p.facade, p.brick, p.navy),
    p.tree,
    1,
  );
  a.path("M-36 -41H-3L11 -32L16 -17H-15L-23 -31Z", p.roof);
  a.path("M-58 -18L-52 -32L-36 -41H-1", undefined, p.winter ? p.ice : p.trim, 2);
  a.rect(-45, -18, 18, 18, p.tree);
  a.path("M-45 -18L-27 0M-27 -18L-45 0M-36 -18V0", undefined, p.slate, 0.9);
  a.rect(-40, -30, 7, 6, p.lit);
  for (const x of [22, 45]) {
    const h = x === 22 ? 47 : 34;
    a.rect(x, -h, 18, h, ramp(a, x, 0, x + 18, 0, p.fir, p.slate, p.trim, p.steel));
    a.oval(x + 9, -h, 9, 6, p.roof);
    if (p.winter) a.oval(x + 9, -h - 3, 8, 2, p.ice);
    for (let y = -h + 4; y < 0; y += 5) a.line(x, y, x + 18, y, p.navy + "99", 0.8);
  }
  a.pop();
  a.pop();
}

function grove(a: Ink) {
  const p = a.p;
  a.push(-260, 0);
  for (const [x, size] of [
    [15, 37],
    [39, 63],
    [87, 44],
    [106, 59],
    [227, 80],
    [250, 51],
    [381, 46],
    [445, 80],
    [464, 55],
    [498, 38],
  ])
    fir(a, x, -1, size);
  a.rect(0, -17, 520, 3, p.tree);
  a.rect(0, -10, 520, 2, p.tree);
  for (let x = 8; x < 520; x += 40) {
    a.rect(x, -21, 4, 21, p.roof);
    a.rect(x + 3, -21, 1, 20, p.slate);
    if (p.winter) a.rect(x - 1, -22, 6, 2, p.paper, 1);
  }
  if (p.winter) a.path("M0 -18Q56 -22 150 -18T340 -18T520 -18V-16H0Z", p.ice);
  for (let i = 0; i < 65; i++) {
    const x = i * 8 + 5,
      y = -4 - fleck(i + 11) * 5;
    a.oval(x, y, 9, 3 + fleck(i) * 3, p.winter ? p.drift : p.tree);
    a.oval(x, y - 2, 6 + fleck(i * 3) * 3, 2, p.winter ? p.paper : p.surface);
  }
  a.pop();
}

function streetlight(a: Ink) {
  const p = a.p;
  a.path("M0 0V-95Q0 -115 18 -115H27", undefined, p.navy, 4);
  a.path("M1 0V-95Q1 -115 18 -115H27", undefined, p.slate, 1.2);
  a.rect(-5, -20, 10, 20, p.navy, 2);
  a.rect(-4, -19, 4, 16, p.steel, 1);
  a.path("M20 -112L-18 2H80L38 -112Z", ramp(a, 0, -112, 0, 2, p.glass + "6c", p.lamp, p.glass + "02"));
  a.oval(29, -112, 12, 4, p.glow, p.roof, 1.6);
  halo(a, 29, -110, 37, p.glass, 0.99);
  a.oval(29, -110, 8, 2, p.glow);
}

function roadTexture(a: Ink) {
  const p = a.p;
  for (let i = 0; i < 640; i++) {
    const x = (fleck(i) - 0.5) * 360,
      y = -99 + fleck(i + 121) * 102;
    a.rect(x, y, 1 + fleck(i + 33) * 4, 0.6 + fleck(i + 4), i % 3 ? p.dark + "35" : p.ice + "23");
  }
  a.path(
    "M-179 -30L-118 -31L-88 -29L-46 -30L-13 -23L22 -24M-46 -30L-23 -33L61 -33M95 -88L85 -76L89 -75L54 -71L50 -62L26 -60",
    undefined,
    p.dark + "56",
    1.4,
  );
}
export function town(a: Ink, v: View, x: number, ground: number, ft: number, focus: number) {
  const { w, h } = v,
    p = a.p;
  const s = Math.min(h / 475, w / 350, 1.65);
  const curb = ground - 32 * s,
    horizon = curb - 49 * s;
  sky(a, v, horizon, x);
  a.rect(0, horizon, w, ground - horizon, p.field);
  const strip = (
    name: string,
    width: number,
    height: number,
    anchor: number,
    speed: number,
    paint: (ink: Ink) => void,
  ) => {
    const offset = (x * speed) % width;
    for (let i = 0; (i * width - offset) * s < w; i++) {
      a.push((width * (i + 0.5) - offset) * s, anchor, s);
      stamp(a, name, width, height, paint);
      a.pop();
    }
  };
  const quality = a.c.imageSmoothingQuality;
  a.c.imageSmoothingQuality = "low";
  strip("prairie", 640, 140, curb, 0.09, prairie);
  strip("grove", 520, 115, curb, 0.44, grove);
  a.rect(0, horizon, w, curb - horizon, ramp(a, 0, horizon, 0, curb, p.trim + "42", p.fade));
  if (x > 0) {
    a.c.globalAlpha = Math.min(0.56, x / 6200);
    a.rect(
      0,
      horizon - 80 * s,
      w,
      130 * s,
      ramp(a, 0, horizon - 80 * s, 0, horizon + 10 * s, p.fade, p.navy),
    );
    a.c.globalAlpha = 1;
  }
  // A small, shallow curb leaves a clear dark backdrop for the obstacles.
  a.rect(0, curb, w, 10 * s, ramp(a, 0, curb, 0, curb + 10 * s, p.surface, p.bank, p.curb, p.navy));
  a.rect(
    0,
    curb + 10 * s,
    w,
    h - curb,
    ramp(a, 0, curb + 10 * s, 0, ground + 90 * s, p.navy, p.road, p.road, p.pavement, p.road),
  );
  strip("asphalt", 360, 112, ground + 78 * s, ft / s, roadTexture);
  a.c.imageSmoothingQuality = quality;
  a.rect(0, curb + 14 * s, w, 1.5 * s, p.ice + "55");
  a.rect(0, ground + 17 * s, w, 1.2 * s, p.dark + "6a");
  a.c.globalAlpha = 0.46 * Math.max(0, 1 - x / 2500);
  halo(a, w * 0.837, ground + 7 * s, 95 * s, p.trim, 0.58, 0.32);
  a.c.globalAlpha = 1;
  const speed = Math.min(s * 1.73, ft * 0.73);
  for (const [at, id, u] of [
    [100, 0, 1.18],
    [384, 1, 1.12],
    [665, 2, 0.93],
    [1000, 4, 0.75],
    [1410, 3, 0.95],
  ]) {
    const cx = focus + (at - x) * speed;
    if (cx < -130 * s || cx > w + 130 * s) continue;
    a.push(cx, curb, s * u);
    a.oval(0, 0, id === 0 ? 78 : 60, 4, p.shadow);
    if (id === 0) {
      a.path("M-61 -2H43L62 11H-78Z", ramp(a, 0, -2, 0, 11, p.steel, p.slate, p.road));
      a.path("M-36 0L-42 10M15 0L16 10", undefined, p.navy + "4a", 1);
      for (const dx of [-37, 13]) halo(a, dx, 3, 27, p.glass, 0.81, 0.22);
    }
    stamp(a, "town" + id, id === 0 ? 154 : 116, id === 4 ? 256 : 166, (ink) => place(ink, id));
    a.pop();
  }
  for (const at of [490, 920, 1350, 1780, 2210, 2640]) {
    const lx = focus + (at - x) * speed;
    if (lx < -90 * s || lx > w + 35 * s) continue;
    a.push(lx, curb + 4 * s, s);
    a.push(27, 0);
    stamp(a, "lamp", 128, 168, (ink) => {
      ink.push(-27, 0);
      streetlight(ink);
      ink.pop();
    });
    a.pop();
    halo(a, 30, 8, 59, p.glass, 0.54, 0.15);
    a.pop();
  }
  for (let i = -1; i < w / ft / 50 + 1; i++) {
    const dx = (i * 50 - (x % 50)) * ft;
    a.rect(dx, ground + 25 * s, 22 * ft, 3.2 * s, p.gold, 0.6);
    a.rect(dx, ground + 25 * s, 22 * ft, 1 * s, p.lemon);
    a.rect(dx + 14 * ft, ground + 6 * s, 6 * ft, 0.8 * s, p.pavement);
    a.rect(dx + 32 * ft, ground + 38 * s, 9 * ft, 1 * s, p.pavement);
  }
  const fade = a.c.createLinearGradient(0, ground, 0, h);
  fade.addColorStop(0, p.fade);
  fade.addColorStop(0.72, p.night[1]);
  fade.addColorStop(1, p.night[0]);
  a.rect(0, ground, w, h - ground, fade);
}
