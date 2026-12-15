import { at, box, dot, grad, line, path, type Ctx, type Look } from "./stand-style";

function mitten(c: Ctx, p: Look, color: string) {
  path(c, "M-6 3C-10 0 -10-11 -3-12Q5-13 5-6Q10-10 9-4Q9 0 5 3V6H-6Z", color, p.ink, 2.5);
  line(c, p.cream, 2, -5, 2, 4, 2);
}

function cap(c: Ctx, p: Look, style: string, color: string) {
  if (style === "santa") {
    path(c, "M-21 2Q-13-35 15-23Q32-20 30-5L18-12L21 2Z", p.cream, p.cream, 7);
    path(c, "M-21 1Q-13-35 15-23Q32-20 30-5L18-12L21 1Z", p.cherry, p.ink, 2.8);
    dot(c, 29, -5, 6.5, 6.5, p.cream, p.ink, 2);
    box(c, -23, -5, 46, 10, p.cream, 5, p.ink, 2.5);
  } else if (style === "bucket") {
    path(c, "M-19 3L-15-18H15L19 3Z", p.cream, p.cream, 7);
    path(c, "M-19 3L-15-18H15L19 3Z", p.blue, p.ink, 2.8);
    line(c, p.ice, 4, -10, -14, -11, -4);
    box(c, -23, -2, 46, 6, p.amber, 3, p.ink, 2.4);
  } else if (style === "antlers") {
    for (const s of [-1, 1]) {
      at(c, 0, 0);
      c.scale(s, 1);
      path(c, "M12 2L19-13L17-20M19-13L28-14L31-21M22-13L25-26", "", p.cream, 8);
      path(c, "M12 2L19-13L17-20M19-13L28-14L31-21M22-13L25-26", "", p.wood, 5);
      dot(c, 17, 0, 4, 4, p.cherry);
      c.restore();
    }
    path(c, "M-19 1Q0-9 19 1", "", p.cherry, 6);
  } else if (style === "elf") {
    path(c, "M-21 1Q-11-20 9-26L20 1Z", p.cream, p.cream, 7);
    path(c, "M-21 0L-34-7Q-29 8-20 9M21 0L34-7Q29 8 20 9", p.cheek, p.ink, 2.5);
    path(c, "M-20 0Q-11-20 9-26L20 0Z", p.leaf, p.ink, 2.5);
    dot(c, 9, -25, 4, 4, p.sun, p.ink);
    box(c, -22, -4, 44, 9, p.cherry, 4, p.ink);
  } else {
    path(c, "M-20 0Q-21-18 0-18Q20-19 20 0Z", p.cream, p.cream, 7);
    path(c, "M-20 0Q-21-18 0-18Q20-19 20 0Z", color, p.ink, 2.5);
    path(c, "M-10-1Q-10-13 0-18", "", p.cream, 2);
    if (style === "knit") {
      dot(c, 0, -19, 7, 7, color, p.ink, 2);
      box(c, -22, -5, 44, 10, p.sun, 4, p.ink, 2.5);
      for (let x = -17; x < 18; x += 7) line(c, p.amber, 1.4, x, -2, x, 2);
    } else {
      dot(c, 0, -18, 3, 2.5, p.sun, p.ink, 1.4);
      box(c, -29, -2, 49, 6, color, 3, p.ink, 2.5);
    }
  }
}

function carrot(c: Ctx, p: Look) {
  path(c, "M-3 1C-4-7 5-3 17 1Q-2 9-3 1Z", p.amber, p.rust, 1.5);
  line(c, p.sun, 1.2, 0, 0, 4, 0);
}

function face(c: Ctx, p: Look, id: number, gag: number, offended: boolean, hat = true) {
  const style = p.hats[id % 3],
    color = p.scarf[(id + 2) % 6];
  dot(c, 0, 0, 24, 21, p.ice, p.cream, 6);
  dot(c, 0, 0, 23.5, 21, p.ice, p.ink, 3);
  dot(c, 0, -3, 22, 16, p.snow);
  for (const side of [-1, 1]) {
    dot(c, side * 15, 5, 4.5, 2.7, p.cheek);
    dot(c, side * 8, -3, 4.1, 5.9, p.ink);
    dot(c, side * 8 - 1, -5, 1.6, 1.8, p.snow);
    if (offended) line(c, p.ink, 3, side * 4, -9, side * 14, -14);
    if (gag === 8) dot(c, side * 23, 0, 7, 7, p.ink, p.gold, 3);
  }
  dot(c, 0, 10, 3.8, 4, p.ink);
  if (gag === 1) {
    at(c, 22, 0, 1, -0.28);
    carrot(c, p);
    c.restore();
  } else carrot(c, p);
  if (gag === 7) {
    at(c, 0, 1);
    c.scale(-1, 1);
    carrot(c, p);
    c.restore();
  }
  if (gag === 5) path(c, "M0 7Q-5 14-15 8L-17 5M0 7Q5 14 15 8L17 5", "", p.wood, 3.1);
  if (!hat) return;
  if (gag === 10) {
    path(c, "M-22-10L-17-25L-8-19L0-29L9-20L19-26L22-10Z", color, p.ink, 2.5);
    line(c, p.sun, 4, -18, -12, 18, -12);
  } else {
    at(c, gag === 0 ? 12 : 0, gag === 0 ? 17 : -12, gag === 0 ? 0.7 : 1, gag === 0 ? Math.PI - 0.27 : -0.1);
    cap(c, p, style, color);
    c.restore();
  }
}
function pad(c: Ctx, p: Look, x: number, y: number, angle: number) {
  at(c, x, y, 1, angle);
  box(c, -7, -9, 14, 18, p.sun, 3.5, p.ink, 2);
  box(c, -5, -7, 10, 14, p.cream, 2);
  path(c, "M2-6L-4 1H0L-2 6L4-1H1Z", p.ink);
  c.restore();
}
type Pose = {
  id: number;
  wave?: number;
  split?: number;
  pads?: boolean;
  gag?: number;
  offended?: boolean;
};
// Body centre is the origin and timing target. Keeping the chest facing
// the viewer also keeps its anatomical right on screen left in both lanes.
export function snow(
  c: Ctx,
  p: Look,
  { id, wave = 0, split = 0, pads = false, gag = -1, offended = false }: Pose,
) {
  const color = p.scarf[id % 6],
    size = gag === 9 ? 0.72 : 1;
  for (const side of [-1, 1]) {
    at(c, side * 17, -5, 1);
    c.scale(side, 1);
    c.rotate(gag === 2 ? 1.2 : (side === 1 ? -wave * 0.43 : 0) + split * 0.83);
    line(c, p.ink, 6, 0, 0, 13, -3, 21, -14);
    line(c, p.wood, 3, 0, 0, 13, -3, 21, -14);
    if (gag === 4 && side === -1) {
      box(c, 10, -28, 25, 34, p.wood, 2, p.ink);
      box(c, 13, -25, 19, 28, p.cream, 2);
      box(c, 17, -30, 11, 7, p.blue, 2, p.ink);
      for (let i = 0; i < 3; i++) line(c, p.steel, 1.5, 16, -18 + i * 4, 28, -18 + i * 4);
      line(c, p.leaf, 2.5, 18, -5, 21, -2, 27, -8);
    } else if (gag !== 11) {
      at(c, 21, -14, 1, 0.25);
      mitten(c, p, color);
      c.restore();
    } else line(c, p.wood, 3, 16, -9, 25, -10);
    c.restore();
    if (gag === 11) {
      at(c, side * 13, 19, 1.3, side * 1.9);
      mitten(c, p, color);
      c.restore();
    }
  }
  at(c, 0, 0, size);
  dot(c, 0, 0, 28, 24, p.ice, p.cream, 6);
  dot(c, 0, 0, 28, 24, p.ice, p.ink, 3.1);
  dot(c, -1, -4, 25, 18, p.snow);
  for (let i = -8; i <= 10; i += 9) dot(c, 0, i, 2.6, 2.6, p.ink);
  if (pads) {
    path(c, "M-10-6Q-13 18-8 24M9 24Q18 18 18 7", "", p.navy, 1.8);
    pad(c, p, -11, -7, 0.1);
    pad(c, p, 18, 7, 0.5);
  }
  c.restore();
  at(c, 5 * split, -17 - split * 5, 1, -0.15 + split * 0.22);
  if (!split) {
    path(c, "M9 1L25 4L22 23L13 19Z", color, p.ink, 2.6);
    line(c, p.cream, 3, 15, 13, 22, 15);
  }
  box(c, -23, -5, 46, 11, color, 5, p.ink, 2.5);
  line(c, p.cream, 3, -12, -3, -12, 3, -8, 3, -8, -3);
  c.restore();
  if (split > 0.5) {
    at(c, 34 * split, -21 * split, 0.81, 0.74 * split);
    cap(c, p, p.hats[id % 3], p.scarf[(id + 2) % 6]);
    c.restore();
  }
  at(
    c,
    -44 * split,
    -38 + split * 17,
    gag === 9 ? 1.22 : 1 - 0.2 * split,
    gag === 6 ? Math.PI : -0.48 * split,
  );
  face(c, p, gag === 3 ? id + 1 : id, gag, offended, split <= 0.5);
  if (gag === 3) {
    at(c, 23, -12, 0.6, 0.39);
    face(c, p, id, -1, false);
    c.restore();
  }
  c.restore();
}

// A coarse, continually irregular trace for the pieces. Intact neighbors
// instead have a repeating P–QRS–T trace and a raised mitten.
export function trace(c: Ctx, p: Look, fine: boolean) {
  const color = fine ? p.teal : p.sun;
  box(c, -36, -12, 72, 24, p.ink, 7, color, 2);
  const d = fine
    ? "M-30 2L-28 2Q-25-3-23 2H-19L-17 4L-15-8L-12 7L-10 2H-7Q-3-5 0 2H3Q6-3 8 2H11L13 4L15-8L18 7L20 2H23Q27-5 30 2"
    : "M-30 1L-27-4L-23 7L-21-7L-18-4L-15 5L-12-2L-8 4L-5-7L-1-3L1 5L4-8L9 7L11 1L13-2L16 4L20-7L23 3L26-4L30 5";
  path(c, d, "", color, 2.3);
}

function truck(c: Ctx, p: Look) {
  for (const side of [-1, 1]) {
    at(c, 0, 0);
    c.scale(side, 1);
    box(c, 23, -30, 20, 32, p.ink, 5);
    for (let y = -20; y < -2; y += 7) line(c, p.lane, 3, 27, y, 38, y - 3);
    path(c, "M37-50L68-44Q60-30 69-21H37Z", p.amber, p.ink, 3);
    line(c, p.sun, 4, 43, -46, 65, -42);
    line(c, p.rust, 4, 44, -26, 63, -25);
    line(c, p.ink, 3, 36, -69, 49, -72);
    box(c, 46, -81, 9, 18, p.blue, 3, p.ink, 3);
    c.restore();
  }
  box(c, -41, -88, 82, 58, p.amber, 12, p.ink, 4);
  box(c, -35, -82, 70, 28, p.ink, 6);
  path(c, "M2-79H32L31-61H18Z", p.steel);
  path(c, "M-36-85Q-41-92-22-91Q-13-98 0-93Q25-96 35-88L38-84Z", p.ice, p.ink, 2.4);
  // An apologetic glance over the driver's shoulder.
  at(c, -16, -65, 1, -0.18);
  dot(c, 0, 0, 11, 11, p.skin, p.wood);
  path(c, "M-11-3Q-10-18 7-11L13-4Z", p.teal, p.ink);
  for (const x of [-4, 4]) dot(c, x, 0, 1.7, 2.5, p.ink);
  path(c, "M-3 7Q0 3 3 7", "", p.ink, 1.8);
  c.restore();
  box(c, -46, -53, 92, 39, grad(c, -54, -15, [p.sun, p.amber, p.rust]), 5, p.ink, 4);
  for (const y of [-43, -35, -27]) line(c, p.rust, 3, -32, y, 32, y);
  box(c, -47, -23, 94, 11, p.navy, 3, p.ink);
  for (const x of [-38, 38]) box(c, x - 5, -21, 10, 6, p.cherry, 2);
  for (let x = -22; x <= 18; x += 14) line(c, p.sun, 4, x, -16, x + 4, -20);
  if (p.plow) {
    dot(c, 0, -38, 15, 15, p.fir, p.ink);
    dot(c, 0, -38, 8, 8, p.amber);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      dot(c, Math.cos(a) * 12, -38 + Math.sin(a) * 12, 2.5, 2.5, p.lights[i % 4]);
    }
    path(c, "M0-49L-11-54L-9-44ZM0-49L10-55L11-44Z", p.cherry);
    for (let i = 0; i < 9; i++) dot(c, i * 10 - 40, -53, 3, 3, p.lights[i % 4]);
  }
  // Snow pushed to the shoulders by the blade.
  for (const sign of [-1, 1]) {
    at(c, 0, 0);
    c.scale(sign, 1);
    path(c, "M48-21Q61-25 59-37Q76-31 82-39Q88-30 98-28Q97-15 74-12Z", p.ice);
    path(c, "M60-29Q69-36 78-33Q88-50 94-36Q103-37 104-29Q72-23 60-29", p.snow);
    dot(c, 78, -43, 3, 3, p.snow);
    dot(c, 96, -48, 5, 5, p.ice);
    c.restore();
  }
}

function cot(c: Ctx, p: Look, stopped: boolean, cast: number) {
  for (const side of [-1, 1]) {
    at(c, 0, 0);
    c.scale(side, 1);
    path(c, "M30-45L44-52Q41-32 57 2Q62 11 51 12L39 12Z", p.gold, p.ink, 3.7);
    line(c, p.sun, 3, 44, -21, 51, 7);
    line(c, p.ink, 6, 30, -42, 45, 1, 43, -40, 33, -5);
    line(c, p.ice, 3, 30, -42, 45, 1, 43, -40, 33, -5);
    c.restore();
  }
  path(c, "M-33-68L-44-29H44L33-68Z", p.ice, p.ink, 3);
  box(c, -45, -34, 90, 15, p.amber, 4, p.ink, 3);
  box(c, -32, -90, 64, 53, p.navy, 16, p.cream, 6);
  box(c, -32, -90, 64, 53, p.navy, 16, p.ink, 2);
  line(c, p.sun, 9, -29, -58, 29, -58);
  line(c, p.cream, 3, -29, -58, 29, -58);
  for (const side of [-1, 1]) {
    // Keep hands visibly clear of the adhesive pads during a pulse.
    const arm = cast ? 38 : 49;
    const lift = cast ? 23 : 0;
    at(c, 0, 0);
    c.scale(side, 1);
    for (const [ink, w] of [
      [p.cream, 23],
      [p.ink, 19],
      [p.navy, 14],
    ] as const)
      line(c, ink, w, 22, -76, 35, -62, arm, -75 - lift);
    line(c, p.sun, 5, cast ? 29 : 35, -72, cast ? 44 : 46, cast ? -71 : -62);
    at(c, arm + 1, -78 - lift, 1.26, 0.45);
    mitten(c, p, p.glove);
    c.restore();
    line(c, p.ink, 8, 36, -54, 43, -34, 43, -20);
    line(c, p.ice, 4, 36, -54, 43, -34, 43, -20);
    c.restore();
  }
  // Jammed brake lever finally engages as the parade begins.
  at(c, 37, -21, 1, stopped ? 0.5 : 1.7);
  line(c, p.ink, 5, 0, 0, 0, -21);
  dot(c, 0, -22, 6, 6, p.cherry, p.ink);
  c.restore();
  dot(c, 0, -94, 25, 24, p.hair, p.cream, 6);
  at(c, 0, -101, 1.25);
  cap(c, p, p.medic, p.teal);
  c.restore();
  path(c, "M-23-79Q1-69 23-79L26-69Q6-61-26-68Z", p.steel, p.ink);
  if (p.garland) {
    path(c, "M-43-33Q-19-8 0-30Q20-8 43-33", "", p.fir, 8);
    for (const x of [-21, 21]) {
      dot(c, x, -20, 6, 6, p.sun, p.rust);
      line(c, p.ink, 1.7, x - 3, -18, x + 3, -18);
    }
  }
  box(c, -17, -43, 34, 27, p.gold, 5, p.ink, 3);
  box(c, -12, -39, 24, 19, p.ink, 3);
  path(c, "M3-38L-8-28H-2L-4-21L7-31H1Z", p.sun);
}

// The two vehicles share only a handful of poses. Cache their own drawings,
// not a frame, so the driver's wave and the road motion stay smooth.
const poses = new Map<number, HTMLCanvasElement>();
function pose(c: Ctx, p: Look, index: number, draw: (ctx: Ctx) => void) {
  const key = index + (p.plow ? 8 : 0);
  let sprite = poses.get(key);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = 460;
    sprite.height = 344;
    const ctx = sprite.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.translate(115, 150);
    draw(ctx);
    poses.set(key, sprite);
  }
  c.drawImage(sprite, -115, -150, 230, 172);
}
export function plow(c: Ctx, p: Look, apology: number) {
  pose(c, p, 0, (ctx) => truck(ctx, p));
  if (apology > 0) {
    at(c, -39, -55, 1, -0.6 + Math.sin(apology * 14) * 0.45);
    line(c, p.navy, 9, 0, 0, -9, -19);
    at(c, -9, -22, 1.25);
    mitten(c, p, p.sun);
    c.restore();
    c.restore();
  }
}
export function medic(c: Ctx, p: Look, stopped: boolean, cast: number) {
  pose(c, p, 1 + (stopped ? 2 : 0) + (cast ? 1 : 0), (ctx) => cot(ctx, p, stopped, cast));
}
