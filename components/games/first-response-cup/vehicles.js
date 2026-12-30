// The Redline paint shop supplies both side panels. Build the remaining views
// and moving parts in one atlas so a full field fits into a mobile draw budget.
import * as THREE from "three";
import { rig } from "../redline/fleet.ts";
import { fleet } from "../redline/roster.ts";

// Roof identifiers for unnumbered entries use team initials, not invented units.
const trim = {
  millstadt: ["3935", "#242832"],
  f550: ["F550", "#21252c"],
  reserve: ["3926", "#10265a"],
  transit: ["3925", "#13295d"],
  braun: [fleet.braun[1].split(" ")[0].toUpperCase(), "#d64105"],
  green: ["147", "#113d30"],
  columbia: ["COL", "#073985"],
  dupo: ["4C13", "#761526"],
  mascoutah: ["MAS", "#65142e"],
  monroe: ["MCO", "#121a32"],
  ofallon: ["4", "#154196"],
  abbott: ["813", "#1a3972"],
  medstar: ["MS", "#811638"],
  mehlville: ["1747", "#181924"],
  highland: ["1541", "#600f14"],
  granite: ["4443", "#620924"],
  creve: ["2397", "#241826"],
  fenton: ["FFD", "#5c1323"],
  collinsville: ["1242", "#661024"],
  edwardsville: ["1342", "#481726"],
  university: ["UCFD", "#15172a"],
  stcharles: ["9427", "#101627"],
  metrowest: ["3327", "#0b2e96"],
  westcounty: ["3517", "#0b1938"],
  gerald: ["GEMS", "#13458c"],
  medic10: ["10", "#a90d23"],
  childrens: ["NICU 5", "#0b3472"],
  frontenac: ["2917", "#ad251d"],
  blackjack: ["37", "#101221"],
  francois: ["5144", "#0c44a2"],
  robertson: ["RFD", "#1d2230"],
  troy: ["2043", "#800017"],
  alton: ["70", "#0755a5"],
  christian: ["8418", "#092048"],
  cardinal: ["CG", "#9d0b23"],
  medic9: ["9", "#791529"],
  medic2: ["2", "#660921"],
};

// Decal bounds in the original 1100 px Redline artwork. Only lettering
// changes direction on the opposite flank. Door joints, wheel arches and the
// slope of each stripe must stay in the same place on the body.
const lettering = {
  millstadt: [
    [165, 53, 396, 204],
    [416, 227, 550, 265],
    [732, 229, 821, 322],
  ],
  transit: [
    [365, 84, 613, 131],
    [347, 143, 620, 175],
    [819, 233, 908, 261],
    [1001, 282, 1060, 302],
  ],
  reserve: [
    [286, 52, 542, 90],
    [239, 91, 589, 131],
    [233, 141, 523, 184],
    [726, 223, 834, 260],
  ],
  braun: [
    [243, 68, 419, 95],
    [239, 157, 434, 187],
  ],
  green: [[725, 213, 787, 242]],
  columbia: [
    [201, 39, 494, 110],
    [273, 163, 416, 199],
    [217, 227, 515, 249],
  ],
  dupo: [
    [123, 44, 459, 95],
    [40, 253, 131, 280],
    [548, 253, 642, 280],
  ],
  mascoutah: [
    [135, 66, 404, 161],
    [151, 204, 387, 238],
  ],
  monroe: [
    [163, 24, 511, 56],
    [231, 94, 410, 192],
    [186, 236, 312, 253],
  ],
  ofallon: [
    [258, 73, 436, 160],
    [48, 266, 156, 344],
  ],
  abbott: [
    [254, 64, 535, 165],
    [717, 246, 833, 277],
    [899, 229, 950, 248],
  ],
  medstar: [
    [210, 54, 424, 117],
    [700, 249, 849, 270],
  ],
  mehlville: [
    [148, 28, 420, 178],
    [724, 283, 825, 307],
  ],
  highland: [
    [196, 37, 481, 222],
    [378, 244, 495, 262],
    [543, 88, 660, 110],
    [903, 211, 985, 236],
  ],
  granite: [
    [123, 58, 362, 194],
    [154, 222, 332, 246],
    [567, 72, 644, 92],
    [734, 222, 817, 318],
  ],
  creve: [
    [208, 61, 470, 153],
    [570, 67, 637, 90],
  ],
  fenton: [
    [163, 52, 380, 117],
    [215, 135, 411, 172],
    [212, 204, 344, 222],
  ],
  collinsville: [
    [94, 52, 410, 132],
    [139, 163, 355, 226],
    [902, 214, 985, 243],
  ],
  edwardsville: [
    [159, 58, 404, 132],
    [53, 261, 128, 315],
    [373, 319, 514, 337],
    [183, 180, 380, 215],
    [555, 70, 654, 103],
    [736, 236, 821, 291],
  ],
  university: [[150, 94, 453, 199]],
  stcharles: [
    [151, 40, 542, 134],
    [563, 81, 645, 109],
    [357, 250, 506, 278],
    [535, 251, 623, 278],
  ],
  metrowest: [
    [244, 53, 464, 144],
    [217, 158, 490, 185],
    [566, 73, 649, 98],
    [349, 210, 451, 253],
    [350, 311, 544, 334],
  ],
  westcounty: [
    [177, 70, 493, 153],
    [550, 55, 630, 81],
    [706, 290, 841, 305],
  ],
  gerald: [[146, 50, 416, 185]],
  medic10: [
    [44, 69, 411, 126],
    [422, 227, 538, 321],
  ],
  childrens: [
    [174, 91, 377, 165],
    [231, 187, 334, 205],
    [459, 315, 540, 342],
    [713, 224, 829, 247],
  ],
  frontenac: [[135, 44, 503, 111]],
  blackjack: [
    [196, 55, 486, 103],
    [48, 259, 151, 327],
  ],
  francois: [
    [234, 64, 456, 150],
    [876, 208, 975, 232],
  ],
  robertson: [
    [139, 57, 430, 122],
    [37, 263, 135, 315],
    [723, 224, 827, 300],
  ],
  troy: [
    [143, 58, 386, 184],
    [49, 279, 118, 320],
    [894, 203, 960, 220],
  ],
  alton: [
    [193, 54, 403, 170],
    [187, 214, 409, 243],
    [43, 261, 169, 340],
    [407, 280, 529, 341],
  ],
  christian: [
    [252, 62, 492, 201],
    [465, 37, 539, 59],
    [422, 222, 647, 251],
    [915, 214, 983, 240],
  ],
  cardinal: [
    [39, 68, 164, 115],
    [715, 258, 863, 305],
  ],
  medic9: [
    [77, 54, 545, 177],
    [44, 225, 214, 259],
  ],
  medic2: [
    [42, 80, 412, 138],
    [433, 232, 533, 327],
  ],
};

const W = 1664,
  H = 1024,
  ink = "#101726",
  silver = "#cedbe7";
function livery(id, hero) {
  const [name, unit, type, paint] = fleet[id];
  const [identifier, band] = trim[id] || ["EMS", ink];
  const localUnit = unit.startsWith("Unit ");
  const code = localUnit ? unit.slice(5) : unit === "550 Concept" ? "550" : identifier;
  const yellow = id === "millstadt" || id === "f550";
  const paper = document.createElement("canvas");
  const scale = hero ? 1 : 0.5;
  paper.width = W * scale;
  paper.height = H * scale;
  const g = paper.getContext("2d", { alpha: false });
  g.scale(scale, scale);
  g.fillStyle = paint;
  g.fillRect(0, 0, W, H);
  // Artist coordinates are relative to a floor at y=426. Keep the F-550 lift.
  const side = document.createElement("canvas");
  side.width = 1100 * scale;
  side.height = 470 * scale;
  const ctx = side.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 1100, 470);
  rig(ctx, id, 0, id === "f550" ? 470 : 426, 1100);
  g.drawImage(side, 0, 0, 1100, 470);
  g.save();
  g.translate(0, 476);
  g.scale(0.8, 0.8);
  g.drawImage(side, 0, 0, 1100, 470);
  const patches = localUnit
    ? [
        [139, 82, 520, 171],
        [725, 232, 822, 264],
      ]
    : lettering[id === "f550" ? "millstadt" : id] || [];
  for (const [x, y, right, bottom] of patches) {
    const w = right - x,
      h = bottom - y;
    g.save();
    g.translate(right, y);
    g.scale(-1, 1);
    g.drawImage(side, x * scale, y * scale, w * scale, h * scale, 0, 0, w, h);
    g.restore();
  }
  g.restore();
  side.width = 1;
  const grad = (y, h, ...palette) => {
    const ramp = g.createLinearGradient(0, y, 0, y + h);
    palette.forEach((col, i) => ramp.addColorStop(i / (palette.length - 1), col));
    return ramp;
  };
  const chrome = (y, h) => grad(y, h, "#fff", "#71829b", "#eef7ff", "#5f6a79", "#334256", "#e9f3ff");
  const box = (x, y, w, h, col, r = 0, line = 0, edge = ink) => {
    g.fillStyle = col;
    if (!r && !line) {
      g.fillRect(x, y, w, h);
      return;
    }
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else g.rect(x, y, w, h);
    g.fill();
    if (line) {
      g.lineWidth = line;
      g.strokeStyle = edge;
      g.stroke();
    }
  };
  function label(text, x, y, size, width, color = "#fff", outline = 0, edge = ink) {
    g.font = "italic 900 " + size + "px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (outline) {
      g.lineWidth = outline;
      g.strokeStyle = edge;
      g.strokeText(text, x, y, width);
    }
    g.fillStyle = color;
    g.fillText(text, x, y, width);
  }
  function led(x, y, w, h, red = true) {
    box(x, y, w, h, chrome(y, h), 7, 3);
    box(
      x + 5,
      y + 5,
      w - 10,
      h - 10,
      red ? grad(y, h, "#ffbc99", "#ff1939", "#8f021e") : grad(y, h, "#e1faff", "#369bff", "#122a87"),
      4,
      2,
    );
    for (let i = 10; i < w - 8; i += 9) box(x + i, y + h * 0.34, 4, h * 0.28, "#fffbdfdd", 1);
    box(x + 8, y + 7, w - 16, 2, "#ffffff9c");
  }
  function star(x, y, r) {
    g.save();
    g.translate(x, y);
    g.scale(r / 50, r / 50);
    const outline = new Path2D(
      "M-14 -48H14V-24L35 -36L49 -12L28 0L49 12L35 36L14 24V48H-14V24L-35 36L-49 12L-28 0L-49 -12L-35 -36L-14 -24Z",
    );
    g.fillStyle = yellow ? ink : "#104691";
    g.strokeStyle = "#fff";
    g.lineWidth = 4;
    g.fill(outline);
    g.stroke(outline);
    g.stroke(new Path2D("M0 -37V37M7 -27C-13 -36 -11 -17 3 -11C21 -4 -19 5 -3 14S0 24 -3 26"));
    g.restore();
  }
  function glass(x, y, w, h) {
    box(x, y, w, h, grad(y, h, "#091728", "#315579", "#15335a", "#0f192d"), 12, 10);
    g.save();
    g.beginPath();
    g.rect(x + 2, y + 2, w - 4, h - 4);
    g.clip();
    g.transform(1, 0, -0.57, 1, x + h * 0.38, y);
    box(0, 0, w * 0.18, h, "#b4e3ff3b");
    box(w * 0.22, 0, w * 0.06, h, "#b9e8ff27");
    box(w * 0.83, 0, w * 0.45, h, "#ffffff0d");
    g.restore();
    box(x + 8, y + 4, w - 16, 2, "#c9deee75");
  }
  // Rear module. The chevrons, split doors, light bezels and glass remain
  // readable at chase distance, even with flag lights disabled.
  g.save();
  g.translate(1110, 6);
  box(0, 0, 548, 546, paint);
  const chevron = yellow
    ? "#e6202e"
    : paint.startsWith("#fff") || id === "columbia" || id === "metrowest"
      ? band
      : "#f8ed65";
  g.save();
  g.beginPath();
  g.rect(0, 300, 548, 246);
  g.clip();
  for (let i = 160; i < 570; i += 88) {
    g.beginPath();
    g.moveTo(-2, i + 142);
    g.lineTo(274, i);
    g.lineTo(550, i + 142);
    g.strokeStyle = chevron;
    g.lineWidth = 38;
    g.stroke();
  }
  g.restore();
  box(0, 0, 548, 140, band);
  box(0, 130, 548, 4, "#ffffffcd");
  box(0, 0, 548, 8, chrome(0, 8));
  label(name.toUpperCase(), 274, 99, 43, 499, "#fff", 3);
  for (const x of [18, 454]) led(x, 18, 76, 42, x === 18);
  for (const x of [111, 366]) led(x, 22, 71, 35, x === 366);
  for (const x of [215, 260, 305]) led(x, 13, 28, 19);
  box(229, 44, 90, 16, chrome(44, 16), 4, 2);
  box(263, 47, 22, 13, ink, 4);
  box(52, 148, 444, 390, "#00132b0a", 6, 5);
  for (const x of [61, 283]) {
    box(x, 156, 204, 372, "#ffffff09", 5, 2, "#fff9");
    glass(x + 15, 170, 174, 120);
    star(x + 102, 230, 43);
    box(x + 14, 299, 176, 50, band, 3, 2, "#edf8ff");
    if (x === 61) label("AMBULANCE", x + 102, 327, 28, 156);
    else label(code, x + 102, 328, 43, 154);
  }
  box(271, 150, 7, 391, ink);
  box(278, 154, 3, 376, "#ffffffce");
  box(286, 361, 36, 85, chrome(361, 85), 4, 3);
  box(292, 369, 24, 68, ink, 3);
  box(297, 370, 6, 64, "#d6deeb");
  for (const x of [4, 502]) {
    box(x, 159, 42, 80, chrome(159, 80), 7, 3);
    led(x + 2, 165, 38, 66, x === 4);
    box(x, 335, 42, 169, chrome(335, 169), 5, 3);
    for (const [y, color] of [
      [342, "#ff1638"],
      [396, "#ff911e"],
      [450, "#fff7de"],
    ]) {
      box(x + 4, y, 34, 45, grad(y, 45, "#fffee5", color, "#591630"), 5, 2);
      for (let j = 0; j < 3; j++) box(x + 10, y + 9 + j * 11, 22, 4, "#fff7");
    }
    for (const y of [154, 278, 472]) box(x === 4 ? 45 : 482, y, 21, 41, chrome(y, 41), 3, 2);
  }
  box(0, 0, 548, 546, grad(0, 546, "#ffffff13", "#fbffff00", "#0a0c174a"));
  box(0, 525, 548, 21, chrome(525, 21));
  box(0, 0, 7, 546, silver);
  box(541, 0, 7, 546, silver);
  g.restore();

  // Roof, seen from the elevated chase camera. Air unit and perimeter markers.
  g.save();
  g.translate(6, 786);
  g.scale(1, 0.45);
  box(0, 0, 870, 500, paint);
  box(0, 0, 870, 500, grad(0, 500, "#7b858c42", "#fff4", "#ffffff08", "#75869756"));
  for (const y of [8, 481]) {
    box(0, y, 870, 8, "#212f4d88");
    box(0, y + 3, 870, 3, "#fff9");
  }
  g.translate(310, 250);
  g.rotate(Math.PI / 2);
  label(code, 0, 0, 187, 394, "#fff", 23, band);
  label(code, 0, 0, 187, 394, band, 8, "#fff");
  g.restore();
  for (const x of [609, 710, 811]) for (let y = 0; y < 13; y++) box(x, 855 + 6.75 * y, 48, 4, "#06172e55", 2);
  // White atlas sample used for solid vertex colors.
  box(906, 485, 164, 154, "#fff");
  // Mechanical front, windshield, hood & ambulance name board.
  g.save();
  g.translate(1110, 564);
  box(0, 0, 548, 452, paint);
  box(0, 0, 548, 86, band);
  label(name.toUpperCase(), 274, 50, 46, 455, "#fff", 3);
  glass(19, 98, 510, 121);
  for (const x of [45, 290]) {
    g.beginPath();
    g.moveTo(x, 211);
    g.lineTo(x + 170, 192);
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.stroke();
  }
  box(0, 228, 548, 70, grad(228, 70, "#0003", "#fff2", "#fff7", "#0003"));
  box(0, 298, 548, 156, chrome(298, 156));
  box(101, 306, 346, 120, ink, 11, 4);
  const teeth = type === "international" ? 14 : 0;
  if (teeth) for (let i = 0; i < teeth; i++) box(111 + i * 24, 311, 10, 108, silver, 3);
  else for (let i = 0; i < 5; i++) box(112, 314 + i * 22, 324, 10, chrome(314 + i * 22, 10), 3);
  box(227, 342, 94, 42, band, 16, 4, silver);
  label(code, 274, 366, 25, 77);
  for (const x of [8, 454]) {
    box(x, 308, 86, 106, ink, 9);
    box(x + 7, 315, 72, 51, grad(315, 51, "#acdcff", "#fff", "#fff8ca"), 4);
    for (let i = 0; i < 3; i++) box(x + 14 + i * 20, 321, 11, 39, "#fff");
    box(x + 7, 370, 72, 13, "#ff962c");
    box(x + 7, 387, 72, 20, "#edfaff");
  }
  g.restore();
  // Soft contact shadow and lamp bloom. Alpha comes from the red channel.
  for (const [cy, w, stops] of [
    [749, 88, ["#fff", "#fff", "#a3a3a3", "#000"]],
    [930, 80, ["#fff", "#694a44", "#120700", "#000"]],
  ]) {
    const radial = g.createRadialGradient(981, cy, 0, 981, cy, w);
    stops.forEach((c, i) => radial.addColorStop([0, 0.45, 0.81, 1][i], c));
    box(981 - w, cy - w, w * 2, w * 2, radial);
  }
  const texture = new THREE.CanvasTexture(paper);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = hero ? 4 : 2;
  return texture;
}

// Indexed quads keep all chassis pieces and independently spinning hubs in a
// single draw. UV entries are atlas pixels ordered TL, TR, BR, BL.
function batch() {
  const positions = [],
    indices = [],
    uv = [],
    colors = [];
  const color = new THREE.Color();
  function quad(a, b, c, d, fill = "#fff", u = 974, v = 542, w = 0, h = 0, shade = 1) {
    const first = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    color.set(fill).multiplyScalar(shade);
    for (let i = 0; i < 4; i++) colors.push(color.r, color.g, color.b);
    uv.push(u / W, 1 - v / H, (u + w) / W, 1 - v / H, (u + w) / W, 1 - (v + h) / H, u / W, 1 - (v + h) / H);
    return first;
  }
  function mesh(material) {
    const geo = new THREE.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    return new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: true, ...material }),
    );
  }
  return { quad, mesh, uv };
}

export function makeRig(id, hero = false) {
  const [name, , type, paint] = fleet[id];
  const tall = type === "international",
    lift = id === "f550",
    van = type === "van",
    transit = id === "transit";
  const vintage = type === "braun" || type === "green",
    integral = vintage || transit;
  const extended = id === "cardinal" || id === "childrens";
  const map = livery(id, hero);
  const group = new THREE.Group();
  group.name = name + " " + fleet[id][1];
  const hull = batch(),
    { quad } = hull;
  const k = 7.4 / 1100,
    z = (s) => (550 - s) * k,
    y = (v) => (lift ? 470 - v : 426 - v) * k;
  const bw = transit ? 1.06 : vintage ? 1.12 : 1.26,
    cw = integral ? bw : tall ? 1.17 : 1.09;
  const rx = integral ? 47 : 25,
    back = z(rx),
    top = vintage ? 45 : 14;
  const edge = integral ? 710 : 669,
    base = y(354),
    height = y(top),
    half = bw - 0.055;
  const dark = "#0b1120",
    steel = "#657992",
    bright = "#ebf6ff";
  const flat = (ax, bx, ay, by, pz, col, ...uv) =>
    quad([ax, ay, pz], [bx, ay, pz], [bx, by, pz], [ax, by, pz], col, ...uv);
  function part(x0, y0, z0, width, h, d, col) {
    const a = x0 - width / 2,
      b = x0 + width / 2,
      u = y0 + h / 2,
      v = y0 - h / 2,
      l = z0 - d / 2,
      r = z0 + d / 2;
    flat(a, b, u, v, r, col, 974, 542, 0, 0, 0.75);
    flat(a, b, u, v, l, col, 974, 542, 0, 0, 0.8);
    quad([a, u, l], [b, u, l], [b, u, r], [a, u, r], col);
    for (const x of [a, b]) quad([x, u, l], [x, u, r], [x, v, r], [x, v, l], col, 974, 542, 0, 0, 0.59);
    if (hero) quad([a, v, l], [b, v, l], [b, v, r], [a, v, r], col, 974, 542, 0, 0, 0.31);
  }

  // Stitch the roof and shaped flanks. UVs for the two flanks address
  // separate panels in the atlas, with a smaller copy for the driver side.
  function flank(a, b, projection = false) {
    const [s, t, r, l] = a,
      [p, q, m, n] = b;
    const low = integral ? 346 : projection ? 352 : 332;
    for (const sign of [-1, 1]) {
      const x = sign * r,
        X = sign * m,
        L = sign * l,
        N = sign * n;
      const offset = lift && !projection ? -16 : 0;
      const mul = sign > 0 ? 1 : 0.8,
        v = sign > 0 ? 0 : 476;
      const f = quad(
        [x, y(t), z(s)],
        [X, y(q), z(p)],
        [N, y(248), z(p)],
        [L, y(248), z(s)],
        "#fff",
        s * mul,
        v + (t + offset) * mul,
        (p - s) * mul,
        (248 - t) * mul,
        0.92,
      );
      hull.uv[2 * f + 3] = 1 - (v + (q + offset) * mul) / H;
      quad(
        [L, y(248), z(s)],
        [N, y(248), z(p)],
        [N, y(low), z(p)],
        [L, y(low), z(s)],
        "#fff",
        s * mul,
        v + (248 + offset) * mul,
        (p - s) * mul,
        (low - 248) * mul,
        0.86,
      );
    }
  }
  const rear = [rx, top, half, bw],
    front = [edge, top, half, bw];
  flank(rear, front, true);
  // Rear edge of the roof is the left edge of the atlas strip.
  quad(
    [-half, height, back],
    [-half, height, z(edge)],
    [half, height, z(edge)],
    [half, height, back],
    "#fff",
    8,
    788,
    866,
    221,
  );
  // End cap, bumper, frame and illuminated door surround.
  quad(
    [-half, height, back],
    [half, height, back],
    [bw, base, back],
    [-bw, base, back],
    "#fff",
    1111,
    7,
    546,
    543,
    0.95,
  );
  part(0, base - 0.003, back + 0.06, bw * 2 + 0.015, 0.13, 0.21, silver);
  part(0, base - 0.095, back + 0.033, bw * 2 - 0.06, 0.09, 0.27, dark);
  part(0, base - 0.121, back + 0.17, 1.48, 0.05, 0.16, steel);
  part(0, base - 0.065, 0, cw * 1.72, 0.26, 6.86, dark);
  for (const dir of [-1, 1]) {
    part(dir * (bw - 0.03), base + 0.022, (z(edge) + back) / 2, 0.048, 0.058, back - z(edge), silver);
    part(dir * (half - 0.02), height + 0.012, (z(edge) + back) / 2, 0.043, 0.03, back - z(edge), bright);
    if (hero) {
      part(dir * 0.99, base - 0.17, back - 0.38, 0.12, 0.1, 0.99, steel);
      part(dir * 0.99, base - 0.17, back + 0.12, 0.084, 0.069, 0.03, ink);
      for (const f of [0.775, 0.46, 0.115])
        part(dir * 0.88, base + f * (height - base), back + 0.021, 0.067, 0.17, 0.04, silver);
    }
  }
  if (hero) part(0.145, base + (height - base) * 0.27, back + 0.04, 0.057, 0.221, 0.08, dark);
  // Raised condenser with cooling fins and a low light bar visible from above.
  const acZ = z(edge - 136);
  part(0, height + 0.049, acZ, 1.06, 0.099, 0.65, steel);
  part(0, height + 0.099, acZ, 1, 0.055, 0.59, bright);
  for (let i = -3; i <= 3; i++) part(i * 0.112, height + 0.13, acZ, 0.049, 0.012, 0.42, steel);

  const hoodX = van ? 904 : tall ? 882 : transit ? 946 : vintage ? 883 : 889;
  const roofX = van ? 790 : tall ? 814 : transit ? 760 : vintage ? 807 : 776;
  const roofY = van ? 105 : tall ? 62 : transit ? 22 : vintage ? 110 : 122;
  const hoodY = van || transit ? 201 : tall ? 191 : 197,
    noseY = tall ? 244 : vintage ? 215 : van ? 229 : 225;
  const noseX = vintage ? 1060 : transit ? 1056 : 1069;
  const cab = [
    [edge, integral ? top : roofY, integral ? half : cw - 0.13, cw],
    [roofX, roofY, cw - 0.136, cw],
    [hoodX, hoodY, cw - 0.033, cw],
    [noseX, noseY, cw - 0.065, cw],
  ];
  if (!integral) {
    flat(bw, -bw, height, base, z(edge), paint, 974, 542, 0, 0, 0.69);
    flat(half, -half, height, Math.max(y(roofY), height - 0.5), z(edge) - 0.007, "#fff", 1111, 565, 546, 84);
    part(0, height - 0.035, z(edge) - 0.068, 1.89, 0.108, 0.17, dark);
    for (let i = -2; i < 3; i++)
      part(
        i * 0.364,
        height - 0.015,
        z(edge) - 0.109,
        0.335,
        0.092,
        0.123,
        i === 0 ? bright : i < 0 ? "#fa2439" : "#055aff",
      );
  }
  for (let i = 0; i < 3; i++) {
    const a = cab[i],
      b = cab[i + 1];
    flank(a, b);
    const [s, t, r] = a,
      [p, q, m] = b;
    const tex = i === 0 ? [paint] : i === 1 ? ["#fff", 1111, 652, 546, 139] : ["#fff", 1111, 793, 546, 66];
    quad([r, y(t), z(s)], [-r, y(t), z(s)], [-m, y(q), z(p)], [m, y(q), z(p)], ...tex);
  }
  const nose = z(noseX);
  flat(cw, -cw, y(noseY), y(332), nose, "#fff", 1111, 864, 546, 150);
  part(0, y(334), nose - 0.041, cw * 2 + 0.01, 0.158, 0.172, silver);
  part(0, y(351), nose + 0.046, cw * 1.91, 0.119, 0.195, dark);
  for (const dir of [-1, 1]) {
    part(dir * cw, y(342), z(758), 0.17, 0.091, 1.18, silver);
    part(dir * (cw + 0.13), y(181), z(831), 0.41, 0.045, 0.084, dark);
    part(dir * (cw + 0.26), y(176), z(831), 0.17, 0.33, 0.135, ink);
    if (hero) part(dir * (cw + 0.26), y(176), z(831) + 0.071, 0.138, 0.262, 0.02, "#6a94b4");
  }

  if (vintage) {
    part(0, height + 0.045, z(650), 1.23, 0.09, 0.23, dark);
    for (const sign of [-1, 1]) part(0.387 * sign, height + 0.128, z(650), 0.38, 0.14, 0.196, "#ed2130");
  }
  if (id === "millstadt" || lift || id === "cardinal" || id === "creve") {
    const rail = id === "millstadt" || lift ? silver : dark;
    for (const sign of [-1, 1]) part(sign * 0.658, y(281), nose - 0.095, 0.055, 0.725, 0.091, rail);
    part(0, y(231), nose - 0.124, 2.136, 0.055, 0.076, rail);
    part(0, y(309), nose - 0.139, 2.136, 0.089, 0.098, rail);
  }
  // Rotate the rim texture in place. Keep all wheels in the chassis geometry,
  // with tire shoulders and tread strips rendered across the full axle width.
  const rearAxle = extended ? 213 : transit ? 277 : id === "braun" ? 236 : id === "green" ? 264 : 258;
  const frontAxle = van ? 944 : transit ? 925 : id === "braun" ? 920 : id === "green" ? 915 : 954;
  const hubV = lift ? 378 : transit ? 360 : 350;
  const radius = (lift ? 92 : transit ? 66 : 76) * k,
    segments = hero ? 24 : 12,
    rims = [];
  for (const ax of [rearAxle, frontAxle]) {
    const wheelZ = z(ax),
      width = (ax === rearAxle ? bw : cw) + 0.015;
    const wheel = (a, x, r = radius) => [x, radius + Math.cos(a) * r, wheelZ + Math.sin(a) * r];
    const uvR = (radius / k) * 0.94;
    for (const dir of [-1, 1]) {
      const outer = dir * width,
        inner = outer - dir * 0.321;
      part(dir * (width - 0.11), radius - 0.02, wheelZ + 0.59, 0.23, 0.38, 0.035, dark);
      for (let i = 0; i < segments; i++) {
        const a = (i * 2 * Math.PI) / segments,
          b = ((i + 1) * 2 * Math.PI) / segments;
        quad(wheel(a, outer), wheel(b, outer), wheel(b, inner), wheel(a, inner), i % 2 ? ink : "#151824");
        const f = quad(
          wheel(a, outer),
          wheel(b, outer),
          wheel(b, outer, 0),
          wheel(a, outer, 0),
          "#fff",
          ax,
          hubV,
          0,
          0,
          0.92,
        );
        for (const [v, angle] of [
          [f, a],
          [f + 1, b],
        ]) {
          rims.push([v, ax, uvR * Math.cos(angle), uvR * Math.sin(angle)]);
        }
        quad(wheel(a, inner), wheel(b, inner), wheel(b, inner, 0), wheel(a, inner, 0), dark);
      }
    }
  }

  const body = hull.mesh({ map });
  const rimUV = body.geometry.attributes.uv;
  rimUV.setUsage(THREE.DynamicDrawUsage);
  const lights = batch(),
    lamps = [];
  function lamp(x, h, pz, w, color, phase) {
    const i = lights.quad(
      [x - w, h + w, pz],
      [x + w, h + w, pz],
      [x + w, h - w, pz],
      [x - w, h - w, pz],
      color,
      901,
      850,
      160,
      160,
    );
    lamps.push([i, phase]);
  }
  for (const dir of [-1, 1]) {
    lamp(dir * bw * 0.823, height - 0.15, back + 0.026, 0.34, dir < 0 ? "#ff3722" : "#229dff", dir);
    lamp(dir * bw * 0.91, base + (height - base) * 0.33, back + 0.03, 0.29, "#ff0d08", 0);
    lamp(dir * cw * 0.8, y(noseY) - 0.17, nose - 0.021, 0.25, "#ffefd9", 2);
  }
  const glow = lights.mesh({
    alphaMap: map,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  });
  const lightColors = glow.geometry.attributes.color,
    lens = lightColors.array.slice();
  lightColors.setUsage(THREE.DynamicDrawUsage);
  const shadow = batch();
  shadow.quad([-2, 0.014, -5], [2, 0.014, -5], [2, 0.014, 5], [-2, 0.014, 5], "#040913", 893, 661, 176, 176);
  const ground = shadow.mesh({
    alphaMap: map,
    transparent: true,
    opacity: 0.77,
    depthWrite: false,
    forceSinglePass: true,
  });
  group.add(ground, body, glow);
  let last,
    angle = 0,
    previous = -1;
  const phaseOffset = id.charCodeAt(0) / 7;
  group.userData.tick = (time, speed, braking) => {
    const elapsed = last == null ? 0 : Math.max(0, Math.min(0.12, time - last));
    last = time;
    if (speed || previous < 0) {
      angle = (angle - (elapsed * speed) / radius) % (2 * Math.PI);
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      for (const [i, x, a, b] of rims)
        rimUV.setXY(i, (x + a * sin - b * cos) / W, 1 - (hubV - a * cos - b * sin) / H);
      rimUV.needsUpdate = true;
    }
    const pulse = Math.floor((time + phaseOffset) * 6) % 6;
    const state = pulse + (braking ? 6 : 0);
    if (state !== previous) {
      previous = state;
      for (const [i, phase] of lamps) {
        const power =
          phase === 2 ? 0.45 : phase === 0 ? (braking ? 1.85 : 0.15) : pulse === (phase === 1 ? 0 : 3) ? 1.58 : 0;
        for (let k = i * 3; k < i * 3 + 12; k++) lightColors.array[k] = lens[k] * power;
      }
      lightColors.needsUpdate = true;
    }
  };
  group.userData.tick(0, 0, false);
  return group;
}
