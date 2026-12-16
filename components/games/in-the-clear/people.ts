import { ink, gold, white, aqua, box, line, dot, pic, grad, label, type C, type Art } from "./ink";
import { lines } from "@/lib/games/in-the-clear/copy";
import type { Game, Mover } from "@/lib/games/in-the-clear/rules";

export const X = (x: number) => x * 100 + 50,
  Y = (row: number) => 1380 - row * 100;
const colors = [
  "#162952",
  "#172957",
  "#0fbbb4",
  "#9763ea",
  "#ff6357",
  "#14b8ab",
  "#9357c3",
  "#d24082",
  "#489bab",
  "#ffb57c",
];
const hands = [
  "#f6ab71",
  "#ffd1a6",
  "#a45b36",
  "#c37a46",
  "#f9c592",
  "#7a4228",
  "#ffb87a",
  "#b46a3b",
  "#b87139",
  "#ffc68a",
];
const portraits = ["kenny", "jen", ...Array.from({ length: 8 }, (_, i) => "head" + i)];
export function face(c: C, a: Art, id: number, x: number, y: number, w: number) {
  const h = w * (id < 2 ? 1.04 : 1.07);
  pic(c, a[portraits[id]], x - w / 2, y - h / 2, w, h);
}
export function paper(c: C, x: number, y: number) {
  box(c, x - 16, y - 18, 32, 36, 3, white, ink, 3);
  for (let i = 0; i < 3; i++) line(c, "#6291bb", 2, x - 10, y - 9 + 7 * i, x + 8, y - 9 + 7 * i);
}
function limb(c: C, color: string, size: number, ...p: number[]) {
  line(c, ink, size + 6, ...p);
  line(c, color, size, ...p);
}
export function wheel(c: C, x: number, y: number, r = 10) {
  dot(c, x, y, r, r, "#334869", ink, 3);
  dot(c, x, y, r * 0.64, r * 0.64, "#cdeafa");
  dot(c, x, y, r * 0.3, r * 0.3, ink);
}
export function burger(c: C, x: number, y: number, w = 1) {
  c.save();
  c.translate(x, y);
  c.scale(w, w);
  box(c, -25, -4, 50, 16, 8, "#ffab23", ink, 3);
  box(c, -27, -9, 54, 13, 7, "#85331d", ink, 3);
  line(c, "#a8e546", 6, -25, -9, -17, -6, -8, -10, 11, -5, 24, -10);
  box(c, -26, -25, 52, 16, 9, "#ffa72e", ink, 3);
  line(c, "#ffe697", 3, -17, -19, -5, -21, 6, -21);
  c.restore();
}
// Feet at the origin. Skin, build, clothes and props share one articulated pose.
export function person(
  c: C,
  a: Art,
  id: number,
  x: number,
  y: number,
  dir: number,
  phase: number,
  scale = 1,
  g?: Game,
  prop = "",
  look = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(dir * scale, scale);
  const medic = id < 2,
    skin = hands[id],
    uniform = g?.uniform ?? 0;
  const shirt = medic && uniform >= 2 ? "#32b6cc" : colors[id],
    pants = medic && uniform < 3 ? "#152444" : shirt;
  const stride = Math.sin(phase),
    bounce = Math.abs(stride),
    hip = -37 - bounce * 4;
  const build = id === 3 || id === 7 ? 1.16 : id === 4 ? 0.86 : 1;
  for (const side of [-1, 1]) {
    const v = stride * side,
      kx = side * 8 + 5 + v * 15,
      ky = hip + 17 - (medic ? 13 : 4) * Math.max(0, v);
    const fx = side * 9 + v * 17,
      fy = -8 - (medic ? 21 : 11) * Math.max(0, v);
    limb(c, pants, 14, side * 9, hip, kx, ky, fx, fy);
    box(c, fx - 9, fy - 5, 24, 13, 6, medic ? ink : white, ink, 3);
    line(c, medic ? "#6483ad" : aqua, 3, fx - 5, fy + 4, fx + 11, fy + 4);
  }
  c.translate(0, hip);
  c.scale(build, 1);
  const arm = medic ? 17 : 10;
  const push = prop === "push";
  for (const s of [1, -1]) {
    const elbow = s * (28 + stride * 7),
      hx = push ? 32 : elbow + s * (5 + arm * stride),
      hy = push ? -19 : medic ? -30 + stride * s * 18 : -4 + stride * s * 6;
    limb(c, skin, 10, s * 14, -36, elbow, -20, hx, hy);
    limb(c, shirt, 15, s * 15, -36, elbow * 0.86, -27);
    dot(c, hx, hy, 7, 7, skin, ink, 2.5);
  }
  box(c, -20, -48, 42, 50, 11, grad(c, -48, 52, shirt, shirt, "#071d41"), ink, 4);
  line(c, white, 3, -8, -45, 0, -34, 9, -45);
  if (medic && uniform < 2) {
    box(c, -20, -23, 42, 12, 2, gold);
    line(c, white, 3, -19, -17, 20, -17);
    box(c, -23, -5, 49, 8, 3, ink);
    box(c, 9, -38, 9, 10, 2, gold);
    box(c, -26, -14, 12, 20, 3, "#334e6b", ink, 3);
  }
  if (!medic || uniform) {
    const swing = Math.sin(phase - 0.5) * 6;
    line(c, medic ? gold : "#313455", 3, -12, -44, swing, -18, 12, -44);
    box(c, swing - 9, -19, 19, 20, 3, white, ink, 2);
    box(c, swing - 7, -16, 15, 5, 1, medic ? "#f55b54" : "#3ab2ff");
    if (medic) {
      label(c, lines.badge.split(" ")[0], swing, -8, 6, ink, 18);
      label(c, lines.badge.split(" ")[1], swing, -2, 6, ink, 18);
    }
  }
  c.scale(1 / build, 1);
  c.save();
  c.translate(3 + stride * 2, -69);
  c.rotate(stride * 0.055);
  c.scale(look, 1);
  if (prop === "sky") c.rotate(-0.4);
  face(c, a, id, 0, 0, medic ? 69 : 61);
  if (medic) {
    // Pupils sit over the crew portraits. Look toward the nearest footfall.
    for (const side of [-1, 1]) {
      const px = (id ? -7 : -1) + side * (id ? 8.6 : 10.5),
        py = id ? -6 : -8;
      dot(c, px, py, 3.6, 2.2, white);
      dot(c, px + 1.25, py + (prop === "sky" ? -1 : 0), 2.2, 2.2, "#352724");
      dot(c, px + 1, py - 1, 0.72, 0.72, white);
    }
  }
  c.restore();
  if (prop === "clip" || prop === "poster") {
    c.rotate(stride * 0.12);
    box(c, 9, -41, 32, 43, 4, "#ce6c27", ink, 4);
    paper(c, 24, -19);
    box(c, 16, -43, 16, 7, 2, "#80abc6", ink, 2);
    if (prop === "poster") label(c, lines.poster, 25, -21, 9, ink, 31);
  }
  if (prop === "coffee" || prop === "chat") {
    c.save();
    c.translate(30, -22);
    c.rotate(stride * 0.23);
    box(c, -10, -22, 20, 27, 5, white, ink, 3);
    box(c, -10, -14, 20, 10, 0, "#cc6b36");
    dot(c, 0, -22, 12, 5, "#542023", white, 2);
    dot(c, 7, -27 - stride * 4, 3, 3, "#9a5524");
    c.restore();
  }
  if (prop === "banana") {
    line(c, ink, 16, 27, -80, 38, -70, 39, -53, 30, -42);
    line(c, gold, 10, 27, -80, 38, -70, 39, -53, 30, -42);
  }
  if (prop === "wave") limb(c, skin, 11, 17, -32, 38, -47, 40 + stride * 9, -76);
  if (prop === "pen") limb(c, gold, 5, 15, -10, 39, -45);
  if (g?.forms) for (let i = 0; i < 7 - g.maxRow; i++) paper(c, 11 + i * 3, -12 - i * 7);
  c.restore();
}
export function bed(c: C, x: number, y: number, w: number, pad = "", sheet = false) {
  c.save();
  c.translate(x, y);
  for (const s of [-1, 1]) {
    const off = (w / 2 - 18) * s;
    limb(c, "#acc1e4", 6, off, -10, -off, -41);
    wheel(c, off, -7, 9);
  }
  box(c, -w / 2 + 6, -17, w - 12, 7, 3, "#9db3dc", ink, 2);
  box(c, -w / 2, -48, w, 15, 6, "#ffac2a", ink, 4);
  box(c, -w / 2 + 2, -71, w - 4, 27, 10, grad(c, -70, 25, white, "#a7cceb"), ink, 3);
  if (pad) box(c, -w * 0.32, -72, w * 0.64, 28, 7, pad, white, 3);
  box(c, -w / 2 + 2, -83, w * 0.26, 16, 8, white, ink, 3);
  if (sheet) box(c, -w * 0.31, -79, w * 0.76, 35, 12, grad(c, -79, 43, white, "#85c6f0"), ink, 3);
  line(c, white, 4, -w * 0.37, -49, w * 0.4, -49);
  c.restore();
}
export function patrol(c: C, a: Art, m: Mover, t: number) {
  const r = m.row,
    dir = m.v > 0 ? 1 : -1,
    w = m.len * 100,
    p = m.stop ? 0 : t * Math.abs(m.v) * 7 + m.id,
    y = Y(r);
  c.save();
  c.translate(X(m.x), y);
  c.scale(dir, 1);
  dot(c, 0, -4, w / 2, 12, "#10295766");
  if (r === 3) bed(c, 26, -2, w - 54);
  if (r === 5) person(c, a, 4, 39, -2, 1, p + 0.6, 0.89, undefined, "chat", m.back ? -1 : 1);
  person(
    c,
    a,
    r,
    r === 3 ? -w / 2 + 33 : r === 5 ? -37 : r === 6 ? -29 : 0,
    0,
    1,
    p,
    1,
    undefined,
    r === 2 ? "clip" : r === 4 ? "coffee" : r === 5 ? "chat" : "push",
    m.back ? -1 : 1,
  );
  if (r === 6) {
    wheel(c, 19, -7);
    wheel(c, 59, -7);
    limb(c, "#93aacc", 8, 14, -16, 58, -16, 37, -16, 37, -60);
    box(c, 3, -59, 69, 10, 4, white, ink, 3);
    box(c, 15, -100, 49, 37, 6, ink, ink, 4);
    box(c, 18, -97, 43, 30, 3, "#44dafa");
    line(c, white, 4, 23, -90, 50, -90);
    line(c, white, 4, 23, -80, 38, -80);
  }
  if (m.stop) paper(c, 20, -44);
  c.restore();
}
export function ride(c: C, a: Art, m: Mover, t: number, amber: boolean) {
  const row = m.row,
    w = m.len * 100,
    dir = m.v > 0 ? 1 : -1;
  c.save();
  c.translate(X(m.x), Y(row));
  c.scale(dir, 1);
  dot(c, 0, -5, w / 2, 12, "#0b245888");
  person(c, a, 8, -w / 2 + 13, -1, 1, t * Math.abs(m.v) * 7, 0.82, undefined, "push");
  c.translate(17, 0);
  const len = w - 34,
    half = len / 2;
  if (row === 9) bed(c, 0, 0, len, m.pad ? (amber ? "#ffac12" : "#008bff") : "");
  else if (row === 10) {
    limb(c, "#bbd5fa", 7, -half, -80, -half + 8, -80, -half + 20, -35, half - 12, -35, half, -12);
    box(c, -half + 7, -75, 21, 50, 7, "#713ba5", ink, 4);
    box(c, -half + 11, -48, len - 24, 22, 6, "#b27de8", ink, 3);
    wheel(c, half - 9, -10, 10);
    wheel(c, -half + 29, -27, 28);
    dot(c, -half + 29, -27, 13, 13, "#8b56b8", ink, 3);
  } else {
    for (const s of [-1, 1]) wheel(c, (half - 16) * s, -9);
    const body = row === 11 ? "#7eabdc" : row === 8 ? "#50d3da" : "#de74af";
    box(c, -half, -67, len, 54, 9, grad(c, -67, 55, white, body, body, "#345584"), ink, 4);
    if (row === 8)
      for (let j = 0; j < 3; j++) box(c, -half + 7, -68 - 8 * j, len - 14, 12, 6, white, "#5f8dbb", 2);
    if (row === 12) {
      box(c, -half + 4, -57, len - 8, 38, 8, "#9a4384");
      for (let x = -half + 15; x < half - 12; x += 18) line(c, "#65256b", 7, x, -46, x, -31);
    }
    if (row === 11)
      for (let i = -1; i <= 1; i++) {
        const x = i * len * 0.29;
        box(c, x - len * 0.128, -60, len * 0.256, 42, 4, "#688fc1", ink, 2);
        line(c, white, 3, x - 8, -48, x + 8, -48);
        dot(c, x, -71, 20, 14, "#d7e6ed", ink, 3);
        dot(c, x, -86, 5, 4, gold, ink, 2);
      }
    box(c, -half, -70, len, 9, 4, body, ink, 3);
    if (row === 8)
      for (let i = 0; i < 3; i++) box(c, -half + 12, -61 + i * 14, len - 24, 11, 5, "#c4ebef", "#268b9d", 1);
  }
  line(c, "#aaffff", 4, -half + 4, -2, half - 3, -2);
  c.restore();
}
export function hide(c: C, a: Art, id: number, row: number, x: number, y: number) {
  c.save();
  c.translate(x, y);
  if (row === 8) {
    for (let j = 0; j < 2; j++) box(c, 22 + j * 14, -99, 17, 25, 5, ink, white, 2);
    box(c, -49, -109, 83, 40, 18, grad(c, -109, 40, white, "#97c4ea"), ink, 4);
    line(c, "#cce3ff", 6, -37, -96, -12, -100, 9, -90);
  } else if (row === 12) {
    face(c, a, id, 0, -67, 59);
    box(c, -37, -69, 74, 40, 7, "#c25092", ink, 3);
    line(c, "#ffb0e4", 7, -34, -64, 34, -64);
    for (const s of [-1, 1]) dot(c, s * 24, -68, 7, 6, hands[id], ink, 2);
  } else {
    face(c, a, id, 0, -89, 59);
    const color = row === 9 ? "#81cdff" : row === 10 ? "#6755ab" : "#437599";
    box(c, -38, -68, 76, 35, 11, grad(c, -68, 38, white, color), ink, 3);
    if (row === 10) {
      for (const s of [-1, 1]) box(c, s * 12 - 11, -98, 23, 16, 5, ink, white, 1.5);
      line(c, ink, 4, -3, -92, 3, -92);
    }
    if (row === 11) {
      dot(c, 0, -110, 33, 16, "#b2cae1", ink, 3);
      dot(c, 0, -126, 6, 5, gold, ink);
      line(c, white, 5, -33, -107, 32, -107);
    }
  }
  c.restore();
}
