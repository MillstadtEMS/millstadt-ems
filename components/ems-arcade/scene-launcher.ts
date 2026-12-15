import { launchCrew } from "./scene-crew";
import { stamp, type Ink } from "./scene-ink";

// Paint the little carnival ride in the town's palette. The narrow bands
// reflect the pale sky above the enamel and the warm horizon below it.
function finish(a: Ink, y0: number, y1: number, ...colors: string[]) {
  const paint = a.c.createLinearGradient(0, y0, 0, y1);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

function brass(a: Ink, top: number, bottom: number) {
  const p = a.p;
  return finish(a, top, bottom, p.brown, p.lemon, p.white, p.gold, p.pumpkin, p.brown, p.lemon, p.cocoa);
}

function rivet(a: Ink, x: number, y: number, r: number) {
  const p = a.p;
  a.oval(x, y + 0.6, r, r, p.black);
  a.oval(x, y, r * 0.87, r * 0.87, p.gold);
  a.oval(x - 0.26 * r, y - 0.4 * r, 0.58 * r, 0.37 * r, p.white);
}

function wheel(a: Ink, x: number) {
  const p = a.p;
  a.push(x, -16);
  const chrome = finish(a, -11, 11, p.paper, p.ice, p.steel, p.grey, p.white);
  a.oval(0, 0, 17.1, 17.1, finish(a, -17, 17, p.steel, p.navy, p.black, p.dark), p.dark, 1.8);
  a.oval(0, 0, 14.2, 14.2, p.black, p.pavement, 0.8);
  for (let i = 0; i < 20; i++) {
    a.push(0, 0, 1, (i * Math.PI) / 10);
    a.line(-1.2, -16.8, 0.3, -15.1, p.dark, 1.4);
    a.pop();
  }
  a.oval(0, 0, 10.8, 10.8, p.navy, chrome, 2.8);
  a.oval(0, 0, 8.8, 8.8, p.dark, p.steel, 0.65);
  for (let i = 0; i < 6; i++) {
    a.push(0, 0, 1, (i * Math.PI) / 3);
    a.path("M-2 -3L-1 -10H2L1 -3Z", p.slate);
    a.line(-0.9, -4, 0, -9.7, p.ice, 1.3);
    a.pop();
  }
  a.oval(0, 0, 5.3, 5.3, chrome, p.outline, 1.1);
  a.oval(0, 0, 3.5, 3.5, brass(a, -4, 4), p.brown, 0.65);
  a.pop();
}

function carriage(a: Ink) {
  const p = a.p;
  const frame =
    "M-49 -21H-33L-17 -42Q-6 -51 5 -42L28 -21H48Q52 -21 52 -17V-12Q51 -9 47 -9H-49Q-53 -9 -53 -14V-17Q-53 -21 -49 -21Z";
  a.path(frame, p.outline, p.white, 4.5);
  for (const x of [-32, 32]) a.oval(x, -16, 18.3, 18.3, p.outline, p.white, 3.6);
  a.path(frame, finish(a, -45, -8, p.rose, p.red, p.redLow, p.red, p.redLow), p.dark, 2.5);
  a.path("M-38 -20H-31L-16 -40Q-6 -48 4 -40L27 -20H43", undefined, p.melon, 1.8);
  a.rect(-50, -19, 100, 3.5, brass(a, -19, -15), 1.5);
  a.rect(-48, -13, 96, 3, p.cocoa, 1.4);
  for (const x of [-11, 1, 10]) rivet(a, x, -19, 1.5);
  const ring = finish(a, -49, -22, p.ice, p.white, p.steel, p.navy, p.ice);
  a.oval(-6, -35, 13, 13, ring, p.dark, 2);
  a.oval(-6, -35, 10.3, 10.3, finish(a, -44, -25, p.blue, p.navy, p.dark), p.outline, 1);
  a.path(
    "M-6 -44L-3.5 -38L2.5 -37.5L-2 -33L-0.8 -27L-6 -30L-11.2 -27L-10 -33L-14.5 -37.5L-8.5 -38Z",
    brass(a, -44, -27),
    p.lemon,
    0.8,
  );
  wheel(a, -32);
  wheel(a, 32);
}

function shell(a: Ink) {
  const p = a.p;
  const shape = "M-6 -25Q22 -24 56 -25L58 25Q12 24 -6 25C-38 23 -38 -23 -6 -25Z";
  const enamel = finish(a, -25, 25, p.navy, p.blue, p.sky, p.blue, p.blueLow, p.outline, p.blueLow, p.dark);
  a.path(shape, p.white, p.white, 6);
  a.path(shape, enamel, p.dark, 2.5);
  a.path("M-26 -3Q-22 -23 -3 -23H48Q5 -20 -7 -18Q-20 -15 -26 -3Z", p.ice + "99");
  a.path("M-21 -9Q-16 -16 -5 -16L49 -17V-14L-7 -14Q-15 -14 -21 -9Z", p.paper + "bc");
  a.path("M-25 6Q-17 19 4 19H51V23H-5Q-22 22 -25 6Z", p.sky + "63");
  const band = "M18 -24C10 -15 10 15 18 24H37C30 14 30 -15 37 -24Z";
  a.path(band, finish(a, -24, 24, p.redLow, p.rose, p.red, p.redLow, p.cocoa, p.red), p.dark, 3);
  a.path("M18 -24C10 -15 10 15 18 24M37 -24C30 -15 30 14 37 24", undefined, brass(a, -24, 24), 3.2);
  a.path("M22 -10L30 0L22 10H17L24 0L17 -10Z", p.white);
  a.path("M45 -24C39 -15 39 15 45 24", undefined, p.dark, 3);
  a.path("M49 -24C42 -14 42 14 49 24", undefined, p.shadow, 5);
  for (const y of [-15, 0, 15]) rivet(a, y === 0 ? 44 : 46, y, 1.55);

  // The rear and front edges of the rolled lip catch the sunset differently.
  const rim = "M56 -29H70C86 -28 86 28 70 29H56C42 28 42 -28 56 -29Z";
  a.path("M56 -29H70C86 -28 86 28 70 29H56", undefined, p.white, 6);
  a.path(rim, brass(a, -30, 30), p.outline, 2.7);
  a.oval(70, 0, 9, 24.6, finish(a, -25, 25, p.blueLow, p.black, p.dark, p.steel), p.cocoa, 1.6);
}

function frontLip(a: Ink) {
  const p = a.p;
  a.path("M56 -29H70C57 -25 57 25 70 29H56C42 28 42 -28 56 -29Z", brass(a, -29, 29), p.dark, 2);
  a.path("M64 -28C52 -25 52 25 64 28", undefined, p.cocoa, 1.4);
  a.path("M61 -28C49 -25 49 25 61 28", undefined, p.white + "aa", 1.2);
  a.path("M49 -14Q50 -23 56 -26", undefined, p.white, 2.3);
}

// Seat the flyer along the barrel axis. A small lean keeps the face turned
// toward the sky, especially at low angles. The brass lip never moves with them.
export function riderTilt(tilt: number) {
  return (Math.PI / 2 - tilt) * 0.63;
}

export function cannon(a: Ink, angle: number, role: number, bob: number, recoil: number, settle = 0) {
  const tilt = (angle * Math.PI) / 180;
  a.oval(0, 0, 66, 8, a.p.shadow);
  a.oval(-2, 0, 50, 4, a.p.shadow);
  // The illustrated base conceals the back curve as it bobs downward.
  a.push(0, 0);
  a.c.beginPath();
  a.c.rect(-112, -250, 260, 239);
  a.c.clip();
  a.push(-6, -36, 1, -tilt);
  a.push(-recoil, 0);
  shell(a);
  if (role >= 0) {
    a.push(70, 0);
    // The near half of the same opening conceals the waist. Outside the
    // opening there is room for raised hands on either side of the rim.
    a.c.beginPath();
    a.c.moveTo(0, -25);
    a.c.bezierCurveTo(-12, -25, -12, 25, 0, 25);
    a.c.lineTo(0, 68);
    a.c.lineTo(104, 68);
    a.c.lineTo(104, -68);
    a.c.lineTo(0, -68);
    a.c.closePath();
    a.c.clip();
    a.push(0, 0, 0.76, riderTilt(tilt) + tilt);
    a.push(0, 35 + bob + settle);
    launchCrew(a, role, bob);
    a.pop();
    a.pop();
    a.pop();
  }
  frontLip(a);
  a.pop();
  a.pop();
  a.pop();
  stamp(a, "carnival-carriage", 120, 66, carriage);
}
