// District 39 • fictional adult portraits. The illustration and waveforms are
// game effects. No clinical recordings, patient photos or procedural frames.
const TWO_PI = 2 * Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
const wave = (x) => 0.5 - 0.5 * Math.cos(x);
const outline = "#102333";
const hairColors = [
  "#20212a",
  "#4a312e",
  "#503d34",
  "#a75832",
  "#cd9153",
  "#aba69e",
  "#dededb",
  "#694239",
  "#292738",
  "#673534",
];
// Cut, color, facial hair, width, length, jaw, brow, nose, eye spacing.
const faces = [
  ["swept", 1, "short", 1.03, 1.02, 88, 10, 24, 52],
  ["long", 3, "", 0.9, 1.04, 63, 6, 20, 49],
  ["bald", 5, "goatee", 1.05, 1.03, 86, 10, 26, 55],
  ["cloud", 0, "", 0.98, 0.94, 61, 7, 25, 54],
  ["part", 7, "moustache", 1, 1.05, 82, 10, 21, 52],
  ["bun", 1, "", 0.95, 0.99, 71, 6, 19, 54],
  ["coils", 8, "full", 1.06, 0.96, 89, 13, 25, 51],
  ["bob", 4, "", 1, 0.94, 72, 6, 23, 56],
  ["buzz", 0, "", 1.07, 0.98, 96, 12, 29, 49],
  ["wavy", 5, "", 0.94, 1.03, 68, 7, 24, 54],
  ["receding", 6, "moustache", 1.04, 1.06, 83, 9, 28, 53],
  ["long", 0, "", 1.01, 0.98, 70, 8, 25, 54],
  ["coils", 3, "goatee", 0.92, 1.05, 78, 10, 22, 47],
  ["bun", 5, "", 1.03, 1.02, 77, 8, 25, 52],
  ["part", 0, "", 0.93, 1.03, 78, 12, 19, 50],
  ["cloud", 9, "", 1.04, 1.02, 75, 6, 29, 53],
  ["bald", 1, "full", 1.02, 1.01, 87, 13, 27, 56],
  ["bob", 8, "", 0.92, 1.05, 65, 7, 22, 50],
  ["swept", 4, "", 0.97, 1.03, 84, 9, 20, 50],
  ["wavy", 7, "", 0.98, 0.96, 74, 6, 25, 56],
];
function mix(a, b, t) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) => {
        const x = parseInt(a.slice(i, i + 2), 16),
          y = parseInt(b.slice(i, i + 2), 16);
        return Math.round(x + (y - x) * clamp(t))
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
const shapes = new Map();
function drawing(c) {
  function get(s) {
    if (typeof s !== "string") return s;
    if (!shapes.has(s)) shapes.set(s, new Path2D(s));
    return shapes.get(s);
  }
  function line(s, color, width = 1) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(get(s));
  }
  function paint(s, color, edge = null, w = 1) {
    c.fillStyle = color;
    c.fill(get(s));
    if (edge) line(s, edge, w);
  }
  function rect(x, y, w, h, r, color, edge = null, sw = 1) {
    const s = new Path2D();
    s.roundRect(x, y, w, h, r);
    paint(s, color, edge, sw);
  }
  function oval(x, y, w, h, color, edge = null, sw = 1) {
    const s = new Path2D();
    s.ellipse(x, y, w, h, 0, 0, TWO_PI);
    paint(s, color, edge, sw);
  }
  function stops(g, colors) {
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  }
  const grad = (x, y, u, v, ...colors) => stops(c.createLinearGradient(x, y, u, v), colors);
  function glow(x, y, r, color) {
    const g = stops(c.createRadialGradient(x, y, 0, x, y, r), [color, color.slice(0, 7) + "00"]);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function label(text, x, y, size, color, align = "left") {
    c.font = "bold " + size + "px Arial, sans-serif";
    c.textAlign = align;
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  return { c, paint, line, rect, oval, grad, glow, label };
}
function bay(p) {
  const { rect, oval, line, paint, grad, glow } = p;
  rect(-800, -800, 2800, 2300, 0, grad(0, -40, 0, 730, "#133450", "#295875", "#122b47", "#061827"));
  for (const x of [-95, 196, 487, 778, 1069]) {
    rect(x, 19, 277, 148, 16, "#34526d", outline, 6);
    rect(x + 12, 25, 251, 129, 12, grad(0, 26, 0, 152, "#7691a1", "#486780", "#284c65"));
    rect(x + 96, 119, 80, 13, 6, "#172e45");
  }
  rect(-60, 179, 1420, 25, 5, "#172c3f");
  rect(-60, 182, 1420, 9, 4, "#96b7c4");
  glow(113, 42, 350, "#93cdec60");
  glow(1134, 517, 285, "#55a9c538");
  for (const u of [69, 741]) {
    rect(
      u - 15,
      211,
      30,
      535,
      13,
      grad(u - 15, 0, u + 15, 0, "#0d2a40", "#9db8ca", "#567483", "#263f54"),
      outline,
      4,
    );
    rect(u - 21, 202, 42, 51, 8, "#eda855", outline, 5);
  }
  rect(95, 75, 619, 708, 75, "#152e42", outline, 8);
  rect(104, 78, 601, 688, 71, grad(110, 90, 698, 460, "#597b8f", "#385672", "#213a53"));
  rect(287, 93, 240, 39, 17, "#19354e", outline, 6);
  rect(300, 100, 214, 9, 4, "#436882");
  paint(
    "M140 189 Q135 119 207 126 Q404 142 611 122 Q675 118 683 188 L723 513 Q731 572 645 574 L170 592 Q84 589 89 527Z",
    grad(113, 258, 656, 398, "#688697", "#b7cbd1", "#d8e5df", "#84a7b6", "#486882"),
    "#344c60",
    6,
  );
  paint(
    "M139 160 Q179 216 292 219 L169 202 L137 222Z M665 179 Q615 247 537 245 L658 213Z M116 496 Q181 401 337 420 L146 446Z M668 476 L548 411 Q652 420 682 462Z",
    "#4c768b62",
  );
  line("M136 189 Q132 119 218 129 Q463 136 600 122 Q655 119 675 161", "#daf3fbad", 7);
  oval(416, 324, 197, 216, "#0d304331");
  oval(401, 313, 172, 202, "#0d30433a");
}
function torso(p, skin, breath, seed) {
  const { c, paint, line, grad, rect, oval } = p;
  const base = ["#33738b", "#2b7881", "#496780", "#355e87"][seed % 4];
  c.save();
  c.translate(0, -breath);
  paint(
    "M-18 788 L49 620 Q60 559 136 538 L304 471 L503 474 L678 541 Q744 563 765 625 L817 785Z",
    grad(45, 511, 612, 788, mix(base, "#a0e2e8", 0.38), base, "#224861"),
    outline,
    7,
  );
  line("M103 556 Q212 610 163 764 M676 558 Q577 628 641 783", "#16355082", 13);
  line("M39 657 L140 720 M743 661 L655 722 M155 550 L210 577 M612 549 L570 575", "#c6e7e633", 9);
  paint(
    "M304 363 L503 361 L499 459 Q499 503 551 515 Q534 585 407 643 Q275 576 256 512 Q315 503 310 455Z",
    grad(277, 433, 497, 596, mix(skin, "#37182b", 0.44), skin, mix(skin, "#fee3ba", 0.11)),
    outline,
    5,
  );
  paint("M311 419 Q401 491 498 397 L498 452 Q427 541 311 462Z", "#4c1d354a");
  line("M255 512 Q281 582 409 646 Q529 584 552 514", "#18364b", 24);
  line("M250 514 Q279 588 409 653 Q533 583 556 518", "#70a7af", 9);
  for (const x of [254, 485]) {
    rect(x, 624, 69, 65, 19, "#edf6e1", outline, 4);
    oval(x + 34, 654, 20, 20, x > 400 ? "#53a6bf" : "#efc173", outline, 4);
    const wire = x > 400 ? "M519 654 C605 749 826 630 852 466" : "M288 654 C318 838 870 749 881 477";
    line(wire, outline, 10);
    line(wire, x > 400 ? "#5ab6c6" : "#e1bd6c", 5);
  }
  c.restore();
}
function curls(p, hair, light, large) {
  const n = large ? 14 : 19;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * ((i / (n - 1)) * 1.19 - 0.095),
      r = (large ? 34 : 18) * (1 + 0.14 * Math.cos(3.7 * i));
    const x = -(large ? 132 : 113) * Math.cos(a),
      y = -37 - (large ? 116 : 105) * Math.sin(a);
    p.oval(x, y, r, r, hair);
    p.oval(x - 5, y - 6, r * 0.68, r * 0.67, light);
    p.oval(x - 1, y + 1, r * 0.63, r * 0.64, hair);
  }
}
function head(p, profile, skin, face, t) {
  const [cut, color, beard, w, h, jaw, brow, nose, eyes] = face;
  const { c, paint, line, grad, oval, glow } = p;
  const hair = hairColors[color],
    highlight = mix(hair, "#fee9d0", 0.24),
    shade = mix(hair, outline, 0.58);
  const bright = mix(skin, "#fff2d8", 0.19),
    shadow = mix(skin, "#41162a", 0.37);
  const seed = profile.seed,
    age = profile.age ?? 40;
  const eyeInk = mix(hair, outline, 0.65);
  const full = ["long", "bob", "wavy", "bun"].includes(cut);
  const swell = clamp(profile.swelling || 0);
  const lean = (profile.angle || 0) * 0.11;
  c.save();
  c.translate(403, 300 + 1.3 * Math.sin(t * 2));
  c.rotate(lean);
  c.scale(w, h);
  if (cut === "bun") {
    oval(34, -158, 71, 49, hair, outline, 5);
    line("M-24 -164 Q13 -216 76 -174", highlight, 10);
    line("M-7 -155 Q36 -193 92 -155", highlight, 5);
  }
  if (full && cut !== "bun") {
    paint(
      "M-142 20 C-201 -281 194 -232 148 8 Q139 103 163 146 Q79 193 -3 146 Q-116 194 -171 148 Q-134 111 -142 20Z",
      grad(-151, 0, 149, 0, shade, hair, highlight, hair, shade),
      outline,
      6,
    );
    if (cut === "long") {
      for (const d of [-1, 1]) {
        c.save();
        c.scale(d, 1);
        paint(
          "M78 69 Q161 -61 156 63 Q143 156 196 197 Q180 242 100 222 Q160 198 78 160Z",
          hair,
          outline,
          5,
        );
        line("M131 56 Q114 137 172 197", highlight, 9);
        c.restore();
      }
    }
  }
  if (cut === "cloud") curls(p, hair, highlight, true);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    oval(119, 13, 23, 39, shadow, outline, 5);
    line("M120 17 Q136 -19 130 10 L123 26", bright, 6);
    if (full && cut !== "wavy") oval(127, 47, 7, 8, "#f3ce86", outline, 2);
    c.restore();
  }
  const shape = new Path2D();
  shape.moveTo(0, -155);
  shape.bezierCurveTo(108, -155, 137, -78, 119, 12);
  shape.quadraticCurveTo(116, 82, jaw, 115);
  shape.quadraticCurveTo(36, 163, 0, 162);
  shape.quadraticCurveTo(-38, 163, -jaw, 115);
  shape.quadraticCurveTo(-116, 82, -119, 12);
  shape.bezierCurveTo(-133, -78, -105, -155, 0, -155);
  paint(shape, grad(-125, -92, 117, 70, shadow, skin, bright, skin, shadow), outline, 5);
  glow(-12, -71, 71, "#fff4d618");
  if (beard === "full" || beard === "short") {
    c.save();
    c.clip(shape);
    c.globalAlpha = beard === "full" ? 1 : 0.46;
    paint("M-128 -8 Q-105 80 -47 80 C-21 60 22 62 49 80 Q105 74 125 -6 L125 151 L1 184 L-137 145Z", hair);
    oval(0, 95, 45, 19, skin);
    line("M-72 108 Q-17 163 25 141", highlight, 6);
    c.restore();
  }
  if (beard === "goatee")
    paint("M-55 90 Q-48 146 2 119 Q49 138 56 87 L48 144 Q7 176 -43 148Z", hair, shade, 3);
  if (cut === "buzz") {
    paint(
      "M-117 6 Q-150 -153 -2 -155 Q140 -149 119 2 L108 -47 Q90 -93 69 -92 Q0 -81 -61 -93 Q-104 -88 -117 6",
      shade,
    );
    for (let i = 0; i < 36; i++) {
      const x = ((i * 73) % 170) - 85;
      oval(x, -104 - (i % 4) * 5, 2, 3, highlight);
    }
  } else if (cut === "bald" || cut === "receding") {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      paint("M114 8 Q111 -42 94 -76 L88 -110 Q133 -79 114 8", hair, shade, 3);
      c.restore();
    }
    if (cut === "receding")
      paint("M-96 -108 Q-65 -181 26 -157 Q63 -156 94 -116 Q18 -156 -96 -108", hair, shade, 3);
  } else if (cut === "coils") {
    paint("M-112 -1 Q-130 -155 0 -156 Q127 -155 112 -1 Q72 -103 0 -89 Q-84 -97 -112 -1", hair, outline, 4);
    curls(p, hair, highlight, false);
    for (let i = 0; i < 10; i++) {
      const a = i / 9;
      oval(184 * a - 92, -92 + 22 * Math.cos(a * TWO_PI), 16, 15, hair);
    }
  } else if (cut !== "cloud") {
    const part = ["part", "bob", "wavy"].includes(cut);
    c.save();
    if (seed % 3 === 0) c.scale(-1, 1);
    const fringe = part
      ? "M-122 4 Q-162 -145 -28 -158 Q129 -185 125 -14 L111 10 Q112 -61 42 -106 Q-25 -53 -97 -66Z"
      : "M-121 9 Q-139 -50 -114 -107 L-134 -139 Q-95 -132 -74 -158 Q-27 -191 38 -166 Q138 -155 117 12 Q91 -95 70 -84 Q-34 -52 -93 -93Z";
    paint(fringe, grad(-120, 0, 115, 0, hair, highlight, hair, shade), outline, 5);
    if (part) {
      line("M-108 -80 Q-40 -73 26 -127 M-99 -106 Q-55 -142 -5 -141", highlight, 9);
      line("M50 -125 Q105 -102 112 -67", highlight, 6);
    } else {
      line("M-88 -116 Q-51 -87 35 -112 M-82 -131 Q-22 -168 38 -147", highlight, 7);
    }
    if (cut === "wavy") {
      line("M91 -114 Q160 -72 133 10 T145 120 M-108 -98 Q-147 -36 -132 20 T-149 112", hair, 30);
      line("M91 -114 Q160 -72 133 10 T145 120 M-108 -98 Q-147 -36 -132 20 T-149 112", highlight, 6);
    }
    c.restore();
  }
  if (age >= 53) {
    line("M-35 -55 Q-6 -49 34 -55 M-28 -46 Q3 -41 27 -47", shadow, 2.2);
    if (age >= 65) line("M-39 -64 Q7 -58 41 -64", shadow, 2);
  }
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.translate(eyes, 0);
    glow(6, 42, 42, "#d5585a35");
    oval(0, 5, 29, 12 + 7 * swell, shadow + "69");
    line("M-31 -22 Q-3 -41 33 -22", eyeInk, brow);
    line("M-22 -22 Q-4 -30 23 -24", hair, Math.max(2, brow - 5));
    line("M-25 6 Q1 20 26 5", outline, 5);
    if (brow <= 8) line("M19 10 L30 0 M14 13 L25 5", outline, 3);
    if (age >= 50) line("M-16 20 Q8 30 20 18 M28 10 L40 16 M29 13 L35 22", shadow, 2.1);
    if (age >= 58) line("M-19 57 Q2 70 -2 94", shadow, 2.5);
    if ([2, 8, 13, 19].includes(seed))
      for (let i = 0; i < 7; i++) oval(-24 + ((i * 13) % 55), 32 + ((i * 7) % 17), 1.8, 1.8, shadow);
    c.restore();
  }
  c.save();
  c.scale(nose / 24, 1);
  paint(
    "M-7 6 Q-10 28 -24 42 Q-34 52 -18 55 Q1 68 18 55 Q33 50 22 38 Q15 30 11 9Z",
    grad(-20, 16, 11, 56, "#ffffff00", bright, shadow),
  );
  line("M-21 53 Q-12 51 -6 58 M6 58 Q15 51 21 53", mix(shadow, outline, 0.35), 4);
  c.restore();
  paint("M-40 94 Q-16 76 0 83 Q15 76 40 94 Q1 120 -40 94", mix(skin, "#9f4653", 0.55));
  line("M-37 94 Q-14 92 0 95 Q17 91 37 94", mix(shadow, outline, 0.51), 4);
  line("M-14 101 Q0 105 16 101", bright, 3);
  if (beard && beard !== "short") {
    paint("M-47 94 Q-35 68 -2 70 Q32 66 49 94 Q24 93 -2 84 Q-21 93 -47 94", hair, shade, 3);
  }
  c.restore();
}

function trace(p, x, y, width, amplitude, color, rate, t, kind) {
  const path = new Path2D(),
    cycle = rate / 60;
  const spike = (u, center, spread) => Math.exp(-(((u - center) / spread) ** 2));
  for (let i = 0; i <= width; i++) {
    const f = ((t + (3 * i) / width) * cycle) % 1;
    const waveValue =
      kind === "ecg"
        ? 0.16 * spike(f, 0.18, 0.042) -
          0.15 * spike(f, 0.31, 0.025) +
          spike(f, 0.34, 0.018) -
          0.26 * spike(f, 0.37, 0.024) +
          0.25 * spike(f, 0.61, 0.084)
        : kind === "pleth"
          ? Math.pow(f / 0.13, 2) * Math.exp(2 - (2 * f) / 0.13) + 0.21 * spike(f, 0.4, 0.081)
          : Math.min(clamp((f - 0.1) * 15), clamp((0.67 - f) * 19)) * (0.84 + f * 0.14);
    const yy = y - amplitude * waveValue;
    if (i === 0) path.moveTo(x, yy);
    else path.lineTo(x + i, yy);
  }
  p.line(path, color + "40", 8);
  p.line(path, color, 3);
}
function monitor(p, vitals, t, alarm) {
  const { rect, oval, line, label, grad, glow } = p;
  const { hr, sys, dia, spo2, co2 } = vitals;
  const active = alarm ? "#ffb34e" : "#5be3cf";
  rect(950, 452, 80, 380, 20, grad(948, 0, 1029, 0, "#274760", "#6895a2", "#213f54"), outline, 5);
  rect(883, 593, 232, 48, 12, "#152e43", outline, 6);
  rect(840, 66, 334, 121, 38, "#374c64", outline, 8);
  rect(878, 92, 255, 47, 21, "#122739", outline, 5);
  rect(766, 126, 477, 451, 36, "#0a2238", "#081a28", 10);
  rect(757, 116, 477, 447, 36, grad(753, 120, 1231, 576, "#a5c3c4", "#567891", "#294154"), outline, 7);
  rect(778, 140, 435, 373, 18, "#081724", outline, 7);
  rect(790, 152, 411, 44, 9, alarm ? "#703b24" : "#103741");
  oval(810, 173, 7, 7, active);
  label(alarm ? "TEAM ALERT" : "SIMULATION", 831, 181, 21, active);
  for (let i = 0; i < 4; i++) rect(1120 + i * 17, 161, 12, 23, 3, active);
  for (let i = 0; i < 24; i++) rect(791 + i * 17, 203, 1, 204, 0, "#31516146");
  for (let i = 0; i < 13; i++) rect(791, 205 + i * 17, 404, 1, 0, "#31516146");
  const display = (val) => (Number.isFinite(val) ? Math.round(val) : "—");
  const heart = Number.isFinite(hr) ? Math.max(0, hr) : 0;
  for (const [i, item] of [
    ["HR", hr, "#6de2a4", "ecg"],
    ["SpO₂", spo2, alarm ? "#ffbd59" : "#55d9ff", "pleth"],
    ["CO₂", co2, "#f6dd85", "co2"],
  ].entries()) {
    const [key, val, color, symbol] = item;
    const y = 248 + i * 71;
    const r = symbol === "co2" ? 14 : heart;
    const amp = symbol === "co2" ? 36 * clamp(val / 25) : 40;
    label(key, 790, y - 9, 21, color);
    label(display(val), 1193, y + 9, 50, color, "right");
    if (Number.isFinite(val) && val > 0 && r > 0) trace(p, 856, y, 235, amp, color, r, t, symbol);
    else rect(856, y, 235, 3, 1, color);
  }
  rect(792, 419, 403, 80, 9, "#142637");
  label("BP", 809, 468, 22, "#f5f0e7");
  label(display(sys) + " / " + display(dia), 1182, 478, 51, "#f5f0e7", "right");
  for (let i = 0; i < 4; i++) rect(804 + i * 47, 529, 30, 15, 5, "#234159", outline, 3);
  for (let i = 0; i < 3; i++)
    oval(1028 + i * 43, 537, 12, 12, ["#f6ba51", "#5792bd", "#addae2"][i], outline, 4);
  oval(1171, 538, 23, 23, "#24435b", outline, 4);
  oval(1171, 535, 15, 15, "#7699a5");
  line("M1171 521 L1171 529", outline, 4);
  rect(1093, 105, 91, 16, 6, active, outline, 4);
  if (alarm) {
    const light = wave(t * 5.6);
    glow(1138, 113, 60 + 65 * light, "#ff9b3696");
    rect(1097, 108, 83, 10, 5, "#fff5b5");
    line("M792 137 L1194 137", "#ffa849", 4);
  } else glow(1138, 113, 45, "#67ffd656");
}
function badge(p, phase, progress, t) {
  const { rect, oval, line, paint, grad, label, glow } = p;
  if (phase === "brief") return;
  const good = phase === "recovered",
    bag = phase === "bag";
  const accent = good ? "#5ff0c6" : bag ? "#7dddff" : "#ffbe61";
  const text = {
    igel: "i-gel • No seal",
    bag: "Bag support",
    alarm: "Team alert",
    recovered: "Airway secured",
  }[phase];
  if (!text) return;
  rect(748, 588, 494, 102, 22, "#081b2eee", accent, 3);
  oval(812, 639, 38, 38, accent + "2b", accent + "83", 2);
  if (good) line("M793 640 L806 654 L832 622", accent, 9);
  else if (bag) {
    rect(789, 626, 45, 26, 12, accent);
    rect(784, 634, 55, 10, 3, accent);
    line("M802 632 L802 646 M814 632 L814 646 M826 632 L826 646", outline, 3);
  } else {
    paint("M811 613 L838 660 L784 660Z", accent);
    line("M811 630 L811 642", outline, 6);
    oval(811, 652, 3, 3, outline);
  }
  label(text, 871, 649, 37, accent);
  if (phase === "igel") {
    // Device shown off-patient. An unsuccessful team attempt is communicated
    // by the result badge rather than by animating insertion.
    rect(28, 217, 172, 295, 26, "#0b2037eb", "#7395ae", 4);
    label("i-gel", 114, 264, 31, "#e2f6f4", "center");
    rect(98, 302, 32, 116, 11, grad(98, 0, 130, 0, "#57859e", "#d6f4ff", "#81aec4"), outline, 4);
    rect(91, 289, 46, 35, 8, "#70b6d1", outline, 4);
    line("M89 298 L138 298", "#c3f6f7", 5);
    paint(
      "M113 482 C35 428 80 368 112 369 C150 367 194 429 113 482Z",
      grad(77, 385, 154, 479, "#e6e5d8", "#799cad"),
      outline,
      5,
    );
    oval(113, 417, 17, 29, "#527588", "#d8f1ea", 6);
    const d = clamp(progress * 2 + 0.55);
    const mark = new Path2D();
    mark.moveTo(56, 473);
    mark.lineTo(56 + 116 * d, 473 - 173 * d);
    line(mark, "#ffb738", 11);
    glow(114, 395, 80, "#ffbc3933");
  }
  if (phase === "alarm") {
    rect(36, 589, 270, 90, 18, "#4b2c20f2", accent, 3);
    label("SpO₂", 60, 646, 36, accent);
    const y = wave(t * 5) * 6;
    const chevron = new Path2D();
    chevron.moveTo(191, 608 + y);
    chevron.lineTo(232, 645 + y);
    chevron.lineTo(269, 611 + y);
    line(chevron, accent, 10);
    glow(230, 635, 80, "#ff983744");
  }
}
function mask(p, t, angle, bag) {
  const { c, line, paint, oval, grad, rect, glow } = p;
  c.save();
  c.translate(403, 300 + Math.sin(t * 2));
  c.rotate(angle * 0.11);
  const seal =
    "M-80 108 Q-87 87 -52 48 Q-37 30 -24 21 Q0 -3 24 21 Q39 34 55 57 Q83 91 77 110 Q48 143 -5 142 Q-57 139 -80 108Z";
  paint(seal, grad(-65, 57, 67, 133, "#b4f5ff96", "#60c8e296", "#163c5bd9"), outline, 11);
  line(seal, "#c1d9e1", 7);
  line("M-62 75 Q-49 46 -17 27", "#f0ffffbc", 7);
  oval(0, 91, 38, 38, "#447798", outline, 5);
  oval(0, 91, 29, 29, "#dce9e7", "#a2cacf", 4);
  oval(0, 91, 18, 18, "#16405a");
  const tube = "M0 91 C-61 91 -70 143 -145 140";
  line(tube, outline, 32);
  line(tube, "#8ba9b5", 24);
  line(tube, "#d7e7df", 10);
  rect(-177, 115, 42, 48, 6, "#acc7ce", outline, 5);
  c.save();
  c.translate(-170, 140);
  c.save();
  c.translate(0, 23 * bag);
  // Far side of the glove behind the bulb.
  paint(
    "M-172 -31 Q-190 -85 -152 -88 L-72 -88 Q-38 -85 -44 -36Z",
    grad(-150, -79, -64, -30, "#74cdd8", "#3789ad"),
    outline,
    5,
  );
  c.restore();
  c.save();
  c.scale(1, 1 - 0.35 * bag);
  const bulb = "M1 -21 Q-44 -82 -122 -73 Q-190 -68 -217 -23 L-217 24 Q-177 80 -109 74 Q-48 78 1 24Z";
  paint(bulb, grad(0, -64, 0, 63, "#88dff2", "#339fd0", "#124977"), outline, 6);
  line("M-178 -32 Q-105 -76 -36 -35", "#a3e7ff91", 7);
  for (let i = 0; i < 6; i++) {
    const x = -61 - i * 20;
    line("M" + x + " -34 q-9 33 0 66", "#2c6883", 7);
    line("M" + (x + 3) + " -34 q-9 33 0 66", "#6bc9e2", 4);
  }
  rect(-242, -20, 28, 42, 6, "#afcdd2", outline, 4);
  c.restore();
  c.translate(-105, 63 - 24 * bag);
  paint(
    "M-141 254 L-105 62 Q-48 33 6 86 L-17 266Z",
    grad(-125, 209, 2, 192, "#173653", "#305879"),
    outline,
    6,
  );
  paint(
    "M-103 77 Q-78 31 -80 -4 C-89 -30 -72 -52 -51 -43 L4 -29 L55 6 Q61 55 1 75 L-8 109Z",
    grad(-88, 18, 4, 82, "#59c7d7", "#3095b9", "#1f5986"),
    outline,
    5,
  );
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-45 + 28 * i, -12 + 5 * Math.abs(i - 1));
    c.rotate(-0.23 + i * 0.03);
    rect(
      -14,
      -36 + i * 3,
      29,
      66 - i * 2,
      14,
      grad(-9, -30, 8, 20, "#9ce3ed", "#48bad0", "#3393b3"),
      outline,
      4,
    );
    line("M-7 -6 Q0 -10 7 -6", "#3193ad", 2.8);
    c.restore();
  }
  paint("M-86 87 Q-44 74 -6 111 L-1 89 Q-28 64 -83 60Z", "#64c7d5", outline, 4);
  line("M-74 84 Q-34 85 -11 105", "#d8f7f9", 4);
  c.restore();
  c.restore();
  glow(234, 431, 95, "#a8e7ff26");
}
function collar(p) {
  const { line, rect, oval, grad } = p;
  line("M309 501 Q410 535 500 501", outline, 35);
  line("M309 501 Q410 535 500 501", "#aacdd6", 27);
  rect(349, 482, 110, 75, 23, "#f2f1dd", "#739ba9", 4);
  rect(360, 501, 87, 38, 13, "#93cfdb", outline, 4);
  oval(405, 521, 29, 29, "#e5f5f5", outline, 4);
  const tube = "M405 521 C398 564 326 577 243 548 S88 506 -15 606";
  line(tube, outline, 32);
  line(tube, grad(40, 550, 407, 560, "#5c8ca2", "#afd3d8", "#84b5c7"), 25);
  p.c.save();
  p.c.lineCap = "butt";
  p.c.setLineDash([3, 10]);
  line(tube, "#eef7ee", 24);
  p.c.restore();
  oval(405, 521, 17, 17, "#497d94", "#bcdce0", 5);
}

/** Original animation for an adult-only fictional ED scenario.
 * time is milliseconds. Vitals are supplied by the game state. */
export function renderPatient(
  ctx,
  { profile = {}, phase = "brief", progress = 0, time = 0, vitals = {} } = {},
) {
  const { width, height } = ctx.canvas;
  if (!width || !height) return;
  const p = drawing(ctx),
    k = Math.min(width / 1280, height / 720);
  const seed = Math.min(20, Math.max(1, Math.floor(profile.seed) || 1));
  const t = time * 0.001;
  const tone = Number.isFinite(profile.tone) ? clamp(profile.tone) : ((seed * 11) % 19) / 18;
  const skin = tone < 0.5 ? mix("#ffdab1", "#c1825e", tone * 2) : mix("#c1825e", "#643c34", tone * 2 - 1);
  const bag = wave(t * 1.68) ** 3;
  const breath =
    phase === "bag" ? 6 * bag : phase === "recovered" ? 8 * wave(t * 1.58) : 3 * wave(t * 2.52);
  ctx.save();
  try {
    ctx.setTransform(k, 0, 0, k, width / 2 - 640 * k, height / 2 - 360 * k);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    bay(p);
    torso(p, skin, breath, seed);
    head(p, { ...profile, seed }, skin, faces[seed - 1], t);
    if (phase === "bag") mask(p, t, profile.angle || 0, bag);
    if (phase === "recovered") collar(p);
    monitor(p, vitals, t, phase === "alarm");
    badge(p, phase, progress, t);
  } finally {
    ctx.restore();
  }
}
