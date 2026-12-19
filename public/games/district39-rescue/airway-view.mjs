// District 39 • original Canvas 2D artwork. Abstract game visualization, not
// a clinical simulator, procedural instruction or a placement check.
// Superior/anterior-up view follows the orientation in Western University's
// Schulich Otolaryngology Hoarseness Module, "Review: Laryngeal anatomy".
// Shapes, animation and colors are drawn here without patient photographs.
export const AIRWAY_LANDMARKS = Object.freeze(
  [
    { id: "epiglottis", label: "Epiglottis", number: 1 },
    { id: "arytenoids", label: "Arytenoids", number: 2 },
    { id: "false-cords", label: "False vocal folds", number: 3 },
    { id: "true-cords", label: "True vocal folds", number: 4 },
  ].map(Object.freeze),
);

const TAU = Math.PI * 2,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (x) => x * x * (3 - 2 * x);
const paths = new Map();
function path(s) {
  // Only static paths are cached. Animated paths are passed as Path2D objects.
  if (typeof s !== "string") return s;
  if (!paths.has(s)) paths.set(s, new Path2D(s));
  return paths.get(s);
}
function painter(c) {
  const paint = (s, color) => {
    c.fillStyle = color;
    c.fill(path(s));
  };
  const line = (s, color, width = 1) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path(s));
  };
  const oval = (x, y, w, h, rot = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, w, h, rot, 0, TAU);
    return p;
  };
  const stops = (g, colors) => {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const radial = (x, y, r, ...colors) => stops(c.createRadialGradient(x, y, 0, x, y, r), colors);
  const grad = (x, y, u, v, ...colors) => stops(c.createLinearGradient(x, y, u, v), colors);
  const box = (x, y, w, h, r) => {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return p;
  };
  return { paint, line, oval, grad, radial, box };
}
function backdrop(c, p, x, y, r, w, h) {
  c.fillStyle = p.radial(x, y, Math.max(w, h) * 0.67, "#1b3346", "#0b1e2c", "#08141f");
  c.fillRect(0, 0, w, h);
  const grid = Math.max(16, Math.round(r * 0.128));
  const edge = new Path2D();
  for (let a = x % grid; a < w; a += grid) {
    edge.moveTo(a, 0);
    edge.lineTo(a, h);
  }
  for (let b = y % grid; b < h; b += grid) {
    edge.moveTo(0, b);
    edge.lineTo(w, b);
  }
  p.line(edge, "#7392a511", 0.8);
  const halo = p.oval(x, y, r * 1.36, r * 1.36);
  p.paint(halo, p.radial(x, y, r * 1.36, "#58cbdb44", "#34739d32", "#4ec6dc00"));
  p.paint(
    p.oval(x, y, r * 1.048, r * 1.048),
    p.grad(x - r, y - r, x + r, y + r, "#537284", "#102333", "#315362", "#132e3a"),
  );
  p.paint(p.oval(x, y, r * 1.03, r * 1.03), "#050f19");
  for (let i = 0; i < 72; i++) {
    const a = (i * TAU) / 72,
      dx = Math.cos(a),
      dy = Math.sin(a),
      major = i % 9 === 0;
    const tick = new Path2D();
    tick.moveTo(x + r * dx * 1.065, y + r * dy * 1.065);
    tick.lineTo(x + r * dx * (major ? 1.109 : 1.077), y + r * dy * (major ? 1.109 : 1.077));
    p.line(tick, major ? "#a4e4e8a3" : "#94c5d361", Math.max(1, (major ? 0.008 : 0.003) * r));
  }
}
// The simulation profiles are visual art direction. No score or clinical
// finding is inferred here. Quiz targets reuse the same geometry as the folds.
const factor = (v, base = 0) => (Number.isFinite(v) ? clamp(v, 0, 1) : base);
function shapeFor(profile, wobble, time, freeze) {
  const active = !!profile,
    seed = clamp(Math.round(profile?.seed || 1), 1, 20);
  const wave = (n) => (active ? Math.sin(seed * n) : 0);
  const angle = Number.isFinite(profile?.angle) ? clamp(profile.angle, -1, 1) : 0;
  const sw = factor(profile?.swelling),
    narrow = factor(profile?.narrow),
    tone = factor(profile?.tone, 0.5);
  const motion = freeze ? 0 : wobble;
  const strain = motion * (0.66 + 0.34 * Math.sin(time * 0.016 + seed));
  const breath = freeze ? 0 : Math.sin(time * (0.0026 + 0.0019 * motion) + wave(1.66));
  const swelling = clamp(sw + strain * 0.08, 0, 1);
  const core = 1 - 0.285 * narrow - 0.205 * swelling + 0.043 * wave(3.38) - strain * 0.052;
  const folds = 1 - 0.175 * narrow - 0.125 * swelling + 0.042 * wave(2.19);
  const ridge = 1 + 0.15 * swelling + 0.035 * wave(2.66);
  const inset = 14 * swelling + 7 * narrow + wave(3.92) * 4;
  const rise = swelling * 6 + wave(1.82) * 3;
  const leafWidth = 1 + wave(0.79) * 0.083 - swelling * 0.04;
  const leafScale = 1 + swelling * 0.21 + wave(2.33) * 0.045;
  const leafDrop = 14 * swelling + wave(1.29) * 10 + 6 * strain;
  return {
    seed,
    swelling,
    narrow,
    angle,
    active,
    core,
    folds,
    ridge,
    inset,
    rise,
    leafWidth,
    leafScale,
    leafDrop,
    breath,
    tint: active ? (tone - 0.5) * 2 : 0,
    shiftX: wave(2.618) * 19 + angle * 8,
    shiftY: wave(1.624) * 14,
    roll: angle * 0.35 + wave(1.22) * 0.049,
    scaleX: 1 + 0.063 * wave(1.537),
    scaleY: 1 + 0.058 * wave(0.5),
    shiftSide: wave(2.04) * 0.045,
    pressure: strain,
  };
}
function heatRing(c, p, x, y, r, effort, settling) {
  const opacity = Math.max(effort, settling);
  if (opacity < 0.02) return;
  c.save();
  c.globalAlpha = Math.min(0.97, opacity);
  const ink = settling > effort ? "#75ecdb" : "#ffba61";
  for (const side of [-1, 1]) {
    const start = side < 0 ? Math.PI : 0,
      arc = new Path2D();
    arc.arc(x, y, r * 1.022, start - 0.42 * opacity, start + 0.42 * opacity);
    p.line(arc, ink, Math.max(2, r * 0.017));
  }
  c.restore();
}
function anatomy(c, p, partial, shape) {
  const { breath, core, folds, ridge, inset, rise, leafWidth, leafScale, leafDrop, swelling } = shape;
  const { paint, line, oval, grad, radial } = p;
  // Posterior pharynx, tongue base, recesses and posterior inlet.
  paint(oval(0, 0, 350, 350), radial(-36, -32, 310, "#efa08f", "#b75467", "#682d4b", "#1e1225"));
  paint(
    "M-290 -200 Q-10 -309 290 -210 L255 -55 Q158 -135 0 -103 Q-166 -147 -260 -14Z",
    grad(0, -234, 0, -94, "#803859", "#d57379", "#e89182", "#77314f"),
  );
  paint(
    "M-253 192 Q-153 87 -36 131 Q23 151 108 119 Q188 101 256 192 L245 287 H-260Z",
    grad(0, 111, 0, 225, "#733148", "#c46a72", "#ed9688", "#753349"),
  );
  paint(
    "M-121 121 Q-69 107 5 130 Q83 112 125 132 Q49 147 18 154 Q-33 163 -121 121Z",
    grad(0, 117, 0, 156, "#813748", "#331b32", "#7d314e"),
  );
  line("M-112 145 Q-21 179 103 147", "#ffccc15c", 3.5);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    paint(
      "M98 -116 C160 -111 171 -26 192 -14 Q270 73 185 151 C170 117 110 116 99 133 L80 73Z",
      radial(170, 54, 166, "#371a30", "#732f4a", "#a34762", "#ca7374"),
    );
    paint(
      "M170 -109 C214 -91 212 -17 281 -3 L295 172 Q230 195 169 126 C193 59 229 26 170 -109Z",
      grad(169, 0, 268, 9, "#873652", "#dd827e", "#b54d65", "#5e2c41"),
    );
    line("M194 -59 Q238 28 197 100", "#ffb5a958", 3.5);
    line("M194 -40 C206 -8 219 44 175 94", "#732d484d", 2.2);
    c.restore();
  }
  // Glottic lumen. The pair of true folds narrow slightly with breathing.
  paint(
    "M0 -135 C81 -125 153 -37 117 33 Q109 115 0 112 Q-124 105 -128 27 C-137 -34 -105 -107 0 -135Z",
    radial(0, -5, 139, "#231527", "#492336", "#a14b62", "#f6a18f"),
  );
  const glottis = "M0 -80 C-16 -55 -36 -2 -65 55 Q-45 78 0 81 Q47 76 65 55 C36 -1 15 -58 0 -80Z";
  c.save();
  c.scale(core, 1);
  paint(glottis, radial(0, 2, 92, "#090e1d", "#1b1427", "#3c2139", "#794056"));
  c.save();
  c.clip(path(glottis));
  for (let n = 0; n < 5; n++) {
    const a = 20 + n * 12;
    const ring = new Path2D();
    ring.ellipse(1, 14, a * 0.86, a * 0.9, 0, Math.PI * 0.98, Math.PI * 2.04);
    line(ring, "#ad778028", 4.8);
  }
  paint(oval(0, 9, 30, 37), radial(0, 11, 38, "#080d1c", "#0b0c1c00"));
  c.restore();
  c.restore();
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    if (s === -1) c.transform(1, -0.025, 0.015, 1, 0, 0);
    c.save();
    c.scale(core * (1 + breath * 0.024), 1);
    paint(
      "M1 -85 C37 -78 46 -31 85 23 Q97 54 68 69 C36 11 20 -36 1 -77Z",
      grad(24, 26, 82, -2, "#efd9c3", "#fff4dc", "#e5bfb7", "#9c6275"),
    );
    line("M3 -73 Q23 -22 65 58", "#fffce1", 4.1);
    line("M7 -82 Q49 -44 84 36", "#754155af", 5.2);
    line("M15 -66 Q41 -18 74 32", "#fffcdbc0", 1.5);
    c.restore();
    // False vocal folds are pink and lateral to true folds.
    c.save();
    c.scale(folds * (1 + s * shape.shiftSide), 1);
    if (swelling > 0.01 || shape.narrow > 0.01) {
      // Broad, smooth lateral ridges narrow the visible opening. Keep the
      // true folds separately visible, including during a landmark quiz.
      paint(
        "M10 -92 Q87 -104 135 -5 L129 63 Q97 79 69 30 C46 -16 31 -56 10 -92Z",
        grad(37, 13, 128, -19, "#67304e", "#c76171", "#ffa583", "#9b435d"),
      );
    }
    paint(
      "M9 -96 C45 -104 101 -80 123 -21 Q139 31 89 53 C76 -1 32 -51 9 -96Z",
      grad(51, 27, 118, -31, "#702744", "#bd5668", "#f9a897", "#df807d", "#9c465c"),
    );
    line("M23 -81 Q69 -41 94 27", "#ffc2ad82", 4.6);
    line("M34 -78 Q83 -48 98 -8", "#ffe6d584", 2);
    paint(
      "M39 -87 C107 -98 144 -43 136 7 Q129 50 98 61 L102 38 Q147 -26 39 -87Z",
      grad(101, -89, 126, 26, "#c16270", "#87354d", "#853852", "#c66974"),
    );
    c.restore();
    if (swelling > 0.01 || shape.narrow > 0.01) {
      const fullness = swelling * 0.81 + shape.narrow * 0.19;
      c.save();
      c.globalAlpha = Math.min(1, fullness * 1.45);
      c.translate(-22 * fullness, 0);
      c.rotate(s * shape.shiftSide * 0.77);
      paint(
        "M78 -59 C116 -74 142 -39 136 -9 Q121 27 113 53 C87 58 74 22 62 -8 Q48 -39 78 -59Z",
        radial(87, -26, 74, "#ffc3ab", "#ee888c", "#c15873", "#843452"),
      );
      line("M67 -37 Q71 -56 90 -51", "#ffdfca99", 3.3);
      line("M67 -31 Q72 -49 80 -47", "#ffe0ce7f", 1.2);
      paint(oval(82, -40, 5, 2, -0.35), "#fff3daaa");
      c.restore();
    }
    // Aryepiglottic ridge and posterolateral mounds.
    c.save();
    c.translate(-inset * 0.62, -rise);
    paint(
      "M82 -129 C188 -112 178 -42 148 32 Q121 96 90 112 L87 62 Q113 44 125 -13 Q135 -95 82 -129Z",
      grad(103, -27, 165, 3, "#7e3352", "#c46a76", "#ffc0a8", "#d97874", "#852f4c"),
    );
    line("M138 -67 Q158 -23 114 65", "#ffd7bd99", 3);
    paint(
      "M125 2 C157 5 157 55 133 80 Q112 100 94 101 Q118 61 125 2Z",
      radial(140, 29, 60, "#ffb19b", "#d97576", "#984658"),
    );
    c.restore();
    c.save();
    c.translate(76 - inset, 77 - rise);
    c.scale(ridge, ridge);
    c.translate(-76, -77);
    paint(
      "M109 45 C133 66 129 94 105 110 C80 135 32 129 21 101 Q10 74 38 61 Q53 51 60 32 Q92 25 109 45Z",
      radial(75, 60, 69, "#ffe5c9", "#f9b395", "#e98d82", "#b35065", "#70334a"),
    );
    paint(
      "M65 38 Q50 46 46 65 C37 90 63 90 82 77 Q114 54 88 37 Q78 32 65 38Z",
      radial(68, 50, 40, "#ffdebe", "#f4ab92", "#eb93841a"),
    );
    line("M48 72 Q52 49 64 47", "#ffe6c9a7", 3.1);
    line("M76 106 Q94 105 104 95", "#ffad9a65", 2.4);
    line("M46 99 Q28 88 41 73", "#ffefe365", 1.7);
    c.restore();
    c.restore();
  }
  paint(
    "M-41 88 C-12 75 10 74 45 89 Q28 111 0 111 Q-29 111 -41 88Z",
    grad(0, 80, 0, 112, "#7d344c", "#d27475", "#e68b7e", "#ae5063"),
  );
  line("M-29 91 Q0 82 29 91", "#ffc9b39c", 2);
  // Leaf-shaped epiglottis rolls down over part of the viewing field.
  c.save();
  c.translate(0, partial * 48 + leafDrop - 143);
  c.scale(leafWidth, leafScale + partial * 0.045);
  c.translate(0, 143);
  paint(
    "M-142 -67 Q-154 -184 -64 -176 Q-13 -174 20 -175 Q140 -187 154 -74 C128 -123 97 -118 81 -87 Q11 -53 -83 -89 Q-129 -121 -142 -67Z",
    grad(0, -177, 0, -66, "#cb776f", "#ad5360", "#81354c", "#472339"),
  );
  paint(
    "M-149 -63 C-176 -107 -144 -159 -93 -176 C-54 -190 -27 -170 5 -169 C46 -168 73 -191 113 -167 Q173 -125 149 -65 C118 -143 86 -107 30 -110 C-1 -112 -27 -105 -55 -114 Q-115 -136 -149 -63Z",
    grad(6, -181, -3, -76, "#ffe1bd", "#ffb694", "#da766d", "#9e4c5e", "#ac5765"),
  );
  line(
    "M-141 -112 Q-120 -163 -82 -164 Q-48 -166 -22 -156 Q-6 -152 36 -156 Q75 -168 102 -156 Q132 -144 144 -118",
    "#ffe8cb99",
    4.2,
  );
  line("M-117 -143 Q-98 -169 -58 -164", "#fff3d38f", 2);
  line("M-108 -125 Q-79 -136 -42 -125 T42 -124 Q91 -138 111 -122", "#e9917c95", 3);
  c.restore();
  for (const [x, y, rx, ry] of [
    [-134, -12, 2, 6],
    [98, -46, 2, 4],
    [72, 45, 5, 2],
    [-102, 78, 4, 2],
    [-111, 85, 2, 1.7],
    [-69 * leafWidth, -143 - 16 * leafScale + partial * 48 + leafDrop, 7, 1.5],
    [99 * leafWidth, -143 - 10 * leafScale + partial * 48 + leafDrop, 3, 2],
    [43, 89, 3.4, 1.5],
    [154, -79, 3, 1.2],
    [-162, 101, 2, 3],
  ]) {
    paint(oval(x, y, rx, ry, -0.4), "#fff7d8a8");
  }
  if (shape.active) {
    c.save();
    c.globalAlpha = 0.185 * Math.abs(shape.tint);
    paint(oval(0, 0, 350, 350), shape.tint > 0 ? "#b55283" : "#ffd38c");
    c.globalAlpha = swelling * 0.32;
    paint(oval(0, 0, 335, 335), radial(0, 8, 240, "#a22d5400", "#db5c7866", "#972550", "#751837"));
    c.restore();
  }
}
// Guide and curved-tube motifs are abstract game indicators. A shared
// quadratic lets the wider tube follow precisely the same illustrated path.
function guide(c, p, startX, startY, bendX, bendY, targetX, targetY, end) {
  const sample = (t) => {
    const u = 1 - t;
    return [
      startX * u * u + 2 * u * t * bendX + t * t * targetX,
      startY * u * u + 2 * u * t * bendY + t * t * targetY,
    ];
  };
  const [tx, ty] = sample(end),
    path = new Path2D();
  path.moveTo(startX, startY);
  path.quadraticCurveTo(startX + (bendX - startX) * end, startY + (bendY - startY) * end, tx, ty);
  c.save();
  c.translate(3, 5);
  p.line(path, "#1d122a76", 15);
  c.restore();
  p.line(path, "#553228", 13);
  p.line(path, "#e08c22", 10);
  p.line(path, "#ffd95f", 7);
  c.save();
  c.translate(-1.4, -1.4);
  p.line(path, "#fff4ba", 2.4);
  c.restore();
  for (let i = 1; i <= 5; i++) {
    const t = end - i * 0.115;
    if (t <= 0) break;
    const [x, y] = sample(t),
      [a, b] = sample(t + 0.013);
    const mark = new Path2D();
    mark.moveTo(x, y);
    mark.lineTo(a, b);
    p.line(mark, "#236176", 10);
  }
  if (end < 0.995) {
    p.paint(p.oval(tx, ty, 6, 6), "#fff2b0");
    p.paint(p.oval(tx, ty, 4, 4), "#f8c832");
  } else {
    p.paint(p.oval(tx, ty, 8, 8), p.radial(tx, ty, 9, "#0d1b29a3", "#0d1b2900"));
  }
}
function tube(c, p, route, variant, progress, time, secured, technique, wobble, shape) {
  if (progress <= 0) return;
  const { paint, line, oval, grad } = p;
  const gastric = route === "ng",
    nasal = route === "nasal";
  const posterior = gastric ? variant !== "airway" : variant === "esophageal";
  const miss = variant === "difficult" || variant === "miss";
  const stylet = technique === "stylet" && !gastric,
    bougie = technique === "bougie" && !gastric;
  const startX = nasal ? -210 : gastric ? 204 : 203;
  const startY = nasal || gastric ? -200 : 200,
    side = nasal ? -1 : 1;
  const targetX = miss ? 82 - shape.inset : posterior ? 14 : 0,
    targetY = miss ? 63 - shape.rise : posterior ? 139 : 18;
  const effort = wobble * Math.sin(Math.PI * progress);
  // Animated hesitation, then a smooth recovery as the skill beat resolves.
  const cycle = progress * TAU * 2.65 + shape.seed * 0.81;
  const driftX = effort * (Math.sin(cycle) * 20 + Math.cos(time * 0.018) * 6);
  const driftY = effort * (Math.cos(cycle) * 14 + Math.sin(time * 0.017) * 7);
  let travel = clamp(progress + effort * 0.082 * Math.sin(progress * TAU * 3.8), 0, 1);
  let f = ease(travel);
  let tx = startX + (targetX - startX) * f + side * Math.sin(travel * Math.PI) * 14 + driftX;
  let ty = startY + (targetY - startY) * f + (gastric ? 22 : -8) * Math.sin(travel * Math.PI) + driftY;
  let bendX = tx + (startX - tx) * 0.57 + side * 36;
  let bendY = ty + (startY - ty) * 0.34 + (nasal || gastric ? 45 : -12);
  if (stylet || bougie) {
    const guidedX = targetX + driftX,
      guidedY = targetY + driftY;
    const arcX = guidedX + side * (stylet ? 196 : 110);
    const arcY = guidedY + (nasal ? -1 : 1) * (stylet ? -66 : 10);
    if (bougie) {
      const end = ease(clamp(travel / 0.45, 0, 1));
      guide(c, p, startX, startY, arcX, arcY, guidedX, guidedY, end);
      travel = clamp((travel - 0.4) / 0.6, 0, 1);
      if (travel <= 0) return;
    }
    // Subdivide the shared quadratic to avoid jumps as the prop advances.
    const a = ease(travel),
      b = 1 - a;
    tx = b * b * startX + 2 * b * a * arcX + a * a * guidedX;
    ty = b * b * startY + 2 * b * a * arcY + a * a * guidedY;
    bendX = startX + (arcX - startX) * a;
    bendY = startY + (arcY - startY) * a;
  }
  const radius = gastric ? 7 : nasal ? 14 : 17;
  // Taper the foreground prop toward the lens center. Its distal end is
  // narrower than the section nearest the viewer, even at oblique angles.
  const profile = (t) => radius * (1 + (gastric ? 0.34 : 1.13) * (1 - t) ** 1.4);
  const samples = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26,
      u = 1 - t;
    const x = u * u * startX + 2 * u * t * bendX + t * t * tx,
      y = u * u * startY + 2 * u * t * bendY + t * t * ty;
    const a = Math.atan2((bendY - startY) * u + (ty - bendY) * t, (bendX - startX) * u + (tx - bendX) * t);
    samples.push([x, y, -Math.sin(a) * profile(t), Math.cos(a) * profile(t)]);
  }
  const band = (a, b, color) => {
    const shape = new Path2D();
    for (const [x, y, nx, ny] of samples) shape.lineTo(x + nx * a, y + ny * a);
    for (let i = samples.length - 1; i >= 0; i--) {
      const [x, y, nx, ny] = samples[i];
      shape.lineTo(x + nx * b, y + ny * b);
    }
    shape.closePath();
    paint(shape, color);
  };
  c.save();
  c.translate(5, 8);
  band(-1.23, 1.23, "#2d173e38");
  band(-1.07, 1.07, "#2a172e75");
  c.restore();
  band(-1.1, 1.1, gastric ? "#705226" : "#2c5872");
  band(-1, 1, gastric ? "#e9a43b" : "#5b97ac");
  band(-0.91, 0.87, gastric ? "#ffde82" : "#acd6dd");
  band(-0.64, 0.53, gastric ? "#ffedb5" : "#d5f1ed");
  band(-0.78, -0.6, gastric ? "#fff6cca6" : "#ffffffb8");
  band(0.43, 0.6, gastric ? "#956022" : "#1d6384");
  if (stylet || bougie) {
    // The gold core and white glint change with the bend and fade once
    // the round is done. They are intentionally distinct from quiz cues.
    c.save();
    c.globalAlpha = clamp((1 - progress) * 6, 0, 1);
    band(-0.21, 0.21, stylet ? "#6a4650" : "#9c702e");
    band(-0.14, 0.14, stylet ? "#ffae42" : "#ffe06b");
    band(-0.13, -0.06, stylet ? "#ffecc9" : "#fff6be");
    c.restore();
  }
  // Small bands and a soft bevel help separate the moving game prop from the scope.
  for (let i = 1; i <= 4; i++) {
    const t = i * 0.185,
      u = 1 - t;
    const x = u * u * startX + 2 * u * t * bendX + t * t * tx,
      y = u * u * startY + 2 * u * t * bendY + t * t * ty;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2((bendY - startY) * u + (ty - bendY) * t, (bendX - startX) * u + (tx - bendX) * t));
    const mark = new Path2D();
    mark.moveTo(0, -profile(t) * 0.84);
    mark.quadraticCurveTo(5, 0, 0, profile(t) * 0.84);
    line(mark, "#154258b3", gastric ? 1.3 : 2.5);
    c.restore();
  }
  if (travel < 0.91 || miss) {
    c.save();
    c.translate(tx, ty);
    c.rotate(Math.atan2(ty - bendY, tx - bendX));
    paint(oval(0, 0, radius * 0.58, radius * 0.96), "#c2e8e6");
    paint(oval(1, 0, radius * 0.42, radius * 0.75), gastric ? "#b78637" : "#33556b");
    if (stylet || bougie) paint(oval(0, 0, radius * 0.22, radius * 0.32), stylet ? "#ffac42" : "#ffe06b");
    c.restore();
  } else {
    // Fade into the selected opening at the end of the animated placement.
    const shade = posterior ? "#35182c" : "#130f21";
    c.save();
    c.translate(tx, ty);
    c.rotate(Math.atan2(ty - bendY, tx - bendX));
    const inset = oval(radius * 0.48, 0, radius * 1.7, radius * 1.19);
    paint(
      inset,
      grad(-radius * 1.18, 0, radius * 1.13, 0, shade + "00", shade + "95", shade + "f5", shade + "00"),
    );
    c.restore();
  }
  if (secured) {
    // Symbolic clasp, intentionally separate from real-world technique.
    const t = 0.41,
      u = 1 - t;
    const x = u * u * startX + 2 * u * t * bendX + t * t * tx,
      y = u * u * startY + 2 * u * t * bendY + t * t * ty;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2((bendY - startY) * u + (ty - bendY) * t, (bendX - startX) * u + (tx - bendX) * t));
    paint(p.box(-23, -26, 46, 52, 9), grad(0, -24, 0, 24, "#d7eff1", "#87b1bc", "#486c83"));
    paint(p.box(-12, -17, 24, 34, 5), "#2b5066");
    line("M-6 0 L-1 5 L7 -6", "#80f4d1", 3.8);
    c.restore();
  }
}
function glove(c, p, x, y, angle, flip) {
  const { paint, line, grad, radial, box } = p;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(flip, 1);
  // Original stylized nitrile glove. Fingers brace the training shell.
  paint(
    "M-43 -173 L-39 -141 Q-57 -120 -50 -92 Q-50 -81 -46 -67 L-39 -48 Q-32 -31 -23 -48 L-21 -42 Q-12 -27 -3 -40 L4 -31 Q13 -21 20 -36 Q24 -24 34 -28 Q43 -32 43 -43 L41 -69 Q57 -45 76 -46 Q88 -51 80 -62 L55 -89 Q49 -123 35 -130 L34 -167Z",
    radial(20, -81, 90, "#ffcf5d", "#ff9222", "#ec5c10", "#a03f19"),
  );
  paint(
    "M-46 -108 Q-43 -73 -32 -49 Q-28 -39 -24 -49 L-28 -88 Q-30 -109 -46 -108Z",
    grad(-46, -75, -25, -73, "#b83b16", "#ff922b", "#ec6811"),
  );
  paint(
    "M-29 -96 Q-30 -72 -22 -46 Q-15 -25 -5 -43 L-8 -79 Q-12 -104 -29 -96Z",
    grad(-29, -73, -6, -78, "#ca4812", "#ffaf3d", "#f57713"),
  );
  paint(
    "M-9 -96 Q-9 -69 -3 -42 Q7 -19 17 -34 L16 -83 Q10 -100 -9 -96Z",
    grad(-7, -75, 15, -74, "#de5918", "#ffb644", "#f98115"),
  );
  paint(
    "M14 -94 L18 -41 Q18 -25 30 -26 Q45 -27 42 -43 L38 -74 Q36 -95 14 -94Z",
    grad(16, -55, 42, -55, "#dd5516", "#ffbe4d", "#fb7618"),
  );
  paint(
    "M38 -103 Q52 -98 56 -86 L83 -59 Q87 -51 77 -47 Q59 -42 40 -69Z",
    grad(36, -58, 59, -85, "#b9450d", "#f87718", "#ffac37"),
  );
  line("M44 -86 Q63 -61 76 -57", "#ffcd6c", 3);
  line("M-19 -80 Q-17 -60 -14 -51 M2 -77 Q2 -59 7 -42 M26 -78 Q28 -57 29 -42", "#ffcd6587", 3.6);
  line("M-34 -111 Q-13 -123 22 -100 M-28 -118 Q-6 -122 6 -115", "#ffcf6366", 2.6);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-38 + 22 * i, -64 + 3 * i);
    line("M-5 0 Q1 -3 6 0 M-6 5 Q1 3 6 5", "#b53d163f", 1.5);
    c.restore();
  }
  paint(box(-43, -168, 80, 13, 5), grad(0, -168, 0, -155, "#f56213", "#ffb143", "#eb6315"));
  paint(
    "M-48 -162 L-57 -276 L44 -272 L42 -162Z",
    grad(-42, -196, 45, -193, "#355878", "#6ba1bb", "#385e7e"),
  );
  line("M-39 -174 Q-4 -179 31 -173", "#cee7f485", 3);
  c.restore();
}
// Separate equipment tray. The silhouettes show which kit the game assigned.
// The instruments stay on the tray, away from the intact training shell.
function gearTray(c, p, kit, x, y, r) {
  if (!["hook", "finger", "bougie", "trainer"].includes(kit)) return;
  const { paint, line, oval, box, grad, radial } = p;
  const k = r / 223;
  c.save();
  c.translate(Math.max(5, x - r - 111 * k), Math.max(5, y - r * 0.91));
  c.scale(k, k);
  paint(box(0, 0, 116, 155, 16), grad(10, 0, 96, 154, "#75959e", "#385161", "#87a5ae"));
  paint(box(3, 3, 110, 149, 14), grad(0, 0, 0, 150, "#1a394b", "#0a1c2c"));
  line(box(8, 8, 100, 139, 11), "#80a4b847", 1.9);
  const chrome = grad(28, 65, 70, 73, "#7794ac", "#dbeff0", "#759cb3");
  const cable = (d, width = 6) => {
    line(d, "#603b22", width + 3);
    line(d, "#ec9225", width + 1);
    line(d, "#ffd552", width - 1.5);
    c.save();
    c.translate(-1, -1);
    line(d, "#fff9bec9", 1.2);
    c.restore();
  };
  if (kit === "hook") {
    c.save();
    c.translate(6, -7);
    c.rotate(0.21);
    line("M66 82 V41 C66 16 38 22 41 39", "#0e2435", 10);
    line("M66 82 V41 C66 16 38 22 41 39", chrome, 6.8);
    line("M64 79 V42 C64 24 46 22 42 32", "#e0f3ed", 2);
    paint(box(54, 74, 24, 55, 7), grad(54, 78, 78, 80, "#1e577b", "#649cbd", "#124468"));
    for (let n = 0; n < 7; n++) line(box(54, 80 + n * 6, 24, 2, 1), "#b4d4da9a", 1);
    paint(box(52, 70, 28, 8, 4), "#d7e5df");
    c.restore();
  } else if (kit === "finger") {
    c.save();
    c.translate(63, 12);
    c.rotate(0.16);
    // Separate plastic safety guard covers the scalpel silhouette.
    paint(box(0, 22, 16, 80, 5), grad(0, 35, 16, 36, "#5985a3", "#b5d7db", "#7190ae"));
    paint(box(-2, 2, 20, 42, 7), "#c4f5f3");
    line("M4 8 L13 8 M4 13 L13 13", "#488e9b", 2.6);
    for (let n = 0; n < 6; n++) line(box(2, 63 + n * 5, 12, 1, 1), "#476982", 1.3);
    c.restore();
    cable("M77 131 Q106 78 89 38 L94 29", 5);
    c.save();
    c.translate(63, 145);
    c.rotate(-0.35);
    c.scale(0.36, 0.36);
    glove(c, p, 0, 0, 0, -1);
    c.restore();
  } else if (kit === "bougie") {
    cable(
      "M22 120 C-2 28 95 23 96 74 C98 132 26 135 32 81 C36 50 72 55 75 72 Q85 104 49 90 Q38 79 62 30 L72 22",
      7,
    );
    for (const [a, b] of [
      [20, 105],
      [23, 72],
      [49, 87],
      [54, 44],
      [81, 112],
      [88, 55],
    ]) {
      paint(oval(a, b, 4, 3), "#246b80");
    }
  } else {
    paint(box(26, 24, 65, 108, 18), grad(36, 29, 98, 120, "#ffdeaf", "#d38d6d"));
    for (let i = 0; i < 6; i++) line(oval(58, 45 + i * 14, 21, 6), "#995b4e9c", 1.9);
    paint(box(18, 65, 80, 27, 9), "#e8f5ee");
    paint(oval(58, 79, 24, 24), radial(54, 66, 40, "#f2ffff", "#4187a9", "#22445e"));
    paint(oval(58, 79, 16, 16), "#153f5b");
    line(oval(58, 79, 19, 19), "#76d1e8", 3);
  }
  c.restore();
}
function modelTint(hex, shape) {
  if (!shape.active || shape.tint === 0) return hex;
  const factor = shape.tint > 0 ? 0.64 * shape.tint : -0.37 * shape.tint;
  const target = shape.tint > 0 ? [73, 39, 34] : [255, 236, 209];
  return (
    "#" +
    target
      .map((v, i) => {
        const component = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
        return Math.round(component * (1 - factor) + v * factor)
          .toString(16)
          .padStart(2, "0");
      })
      .join("") +
    hex.slice(7)
  );
}
function manikin(c, p, progress, secured, miss, shape) {
  const profileTone = (hex) => modelTint(hex, shape);
  const { paint, line, oval, grad, radial, box } = p;
  // A reusable external trainer, based on descriptions of supplied mannequin
  // footage. No footage or identifiable face is present. The socket remains
  // closed and bloodless. Motions and port are symbolic game elements.
  paint(oval(0, 0, 300, 300), grad(0, -230, 0, 250, "#273d4f", "#517389", "#314b63"));
  for (let j = -6; j < 7; j++) paint(box(-250, j * 40, 500, 3, 1.5), "#08162828");
  paint(oval(114, 16, 168, 114), "#0c233e75");
  // White molded chest shell on the left, neck extending to the right.
  paint(
    "M-248 -216 Q-140 -234 -101 -180 Q-49 -180 -50 -110 Q-76 -53 -36 6 Q-71 77 -49 120 Q-54 193 -152 202 L-256 205Z",
    grad(-180, -158, -144, 186, "#9ab7c3", "#f9fbf3", "#e7ecdd", "#c2d3d3", "#7694a5"),
  );
  paint("M-242 -52 Q-123 -68 -73 -109 Q-95 -51 -67 -14 Q-128 -73 -242 -33Z", "#a0bbc27a");
  line("M-238 -41 Q-146 -61 -89 -81", "#ffffff90", 6);
  line("M-215 78 Q-168 62 -85 102 M-129 31 Q-103 12 -86 46", "#829eaa90", 5);
  paint(
    "M-137 -33 Q-91 -42 -85 -97 Q-60 -120 -11 -92 Q-9 -51 98 -67 L109 75 Q18 53 -5 88 Q-56 114 -84 78 Q-78 21 -137 34Z",
    grad(
      0,
      -97,
      1,
      95,
      profileTone("#915953"),
      profileTone("#c87d65"),
      profileTone("#f6af85"),
      profileTone("#ffd0a2"),
      profileTone("#edac85"),
      profileTone("#b06d5b"),
    ),
  );
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    paint("M-108 19 Q-12 67 74 53 L70 61 Q-19 68 -52 55Z", profileTone("#b06f5a55"));
    line("M-58 23 Q-24 41 25 41", profileTone("#ffe6b878"), 5);
    paint(
      oval(151, 86, 38, 17, -0.1),
      radial(145, 87, 34, profileTone("#b4665c"), profileTone("#e8987a"), profileTone("#f7b68f")),
    );
    line("M126 87 Q143 99 167 85", profileTone("#ffd2a1"), 4);
    c.restore();
  }
  // Simplified face of the training model, looking up.
  paint(
    "M48 -7 Q51 -42 100 -71 C160 -109 247 -95 266 -47 L273 60 C214 102 138 103 89 64 Q43 36 48 -7Z",
    radial(
      125,
      -16,
      146,
      profileTone("#ffdbb3"),
      profileTone("#f6b68f"),
      profileTone("#d1896e"),
      profileTone("#965552"),
    ),
  );
  paint(
    "M52 0 C54 -43 91 -67 114 -64 Q100 -41 103 0 Q103 39 118 62 Q71 64 52 0Z",
    radial(80, -13, 85, profileTone("#ffdab0"), profileTone("#f4b087"), profileTone("#c57b65")),
  );
  line("M58 -25 Q49 -10 57 18", profileTone("#ffd5a576"), 4);
  paint(
    oval(111, 0, 13, 30),
    grad(96, 0, 125, 0, profileTone("#dd8e6f"), profileTone("#bd6f5b"), profileTone("#edac88")),
  );
  line("M111 -26 Q105 0 111 26", profileTone("#7f4f4a"), 3.2);
  line("M116 -18 Q113 3 116 15", profileTone("#efb38c"), 2.2);
  paint(
    "M143 -18 Q136 0 146 17 Q158 27 168 12 L199 12 V-14 L164 -13 Q151 -25 143 -18Z",
    radial(
      153,
      -3,
      36,
      profileTone("#ffdfb6"),
      profileTone("#efaa84"),
      profileTone("#d48268"),
      profileTone("#f2b389"),
    ),
  );
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    paint(oval(149, 12, 4, 3), profileTone("#875046a8"));
    paint(
      oval(185, 40, 17, 26),
      radial(181, 44, 30, profileTone("#c17a5c"), profileTone("#eba57f"), profileTone("#ffcf9c00")),
    );
    line("M184 24 Q176 40 187 55", profileTone("#93554c"), 3);
    line("M195 22 Q202 40 198 57", profileTone("#f9c59b"), 4);
    c.restore();
  }
  // Peach service panel, closed training port and restrained blue trim.
  paint(
    box(-55, -40, 98, 80, 17),
    grad(0, -42, 0, 48, profileTone("#c27761"), profileTone("#ffcf9f"), profileTone("#d98969")),
  );
  line(box(-55, -40, 98, 80, 17), profileTone("#985251a6"), 1.6);
  for (let j = -2; j <= 2; j++) line(oval(-5 + 14 * j, 0, 5, 17), profileTone("#b9765d42"), 2.6);
  const glide = ease(clamp(progress * 1.55, 0, 1));
  if (secured) {
    paint(
      box(-26, -92, 40, 186, 9),
      grad(-26, -80, 16, -66, "#bea060", "#f4e2aa", "#fff1be", "#e2c486", "#c69f5d"),
    );
    for (const s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      for (let i = 0; i < 16; i++) line(oval(-20 + i * 1.82, 56, 1.1, 25), "#c6aa6b4d", 0.8);
      line("M-20 34 V85 M8 35 V86", "#fff5c8b0", 2);
      c.restore();
    }
  }
  if (progress > 0) {
    c.save();
    c.globalAlpha = ease(clamp(progress * 3, 0, 1));
    c.translate(-6 + (1 - glide) * 73 + (miss ? 25 : 0), (glide - 1) * 76 + (miss ? 21 : 0));
    paint(box(-20, -41, 40, 82, 13), grad(-20, -25, 24, 28, "#fffbe2", "#c2dae3", "#7494ae"));
    for (const s of [-1, 1]) paint(box(-9, s * 31 - 3, 18, 6, 3), "#486583");
    paint(oval(0, 0, 26, 26), radial(-9, -15, 42, "#f1ffff", "#b8dce4", "#658eaa"));
    line(oval(0, 0, 20, 20), "#2072af", 4);
    const tube = "M0 0 Q-26 1 -45 24 L-66 39";
    line(tube, "#48687d", 28);
    line(tube, "#b2d2dc", 25);
    line(tube, "#e9f4ed", 17);
    line("M-7 -5 Q-30 -1 -51 24", "#ffffffda", 3);
    paint(oval(-66, 39, 16, 20, -0.52), grad(-77, 24, -57, 56, "#a4d4e5", "#438ac1", "#21557a"));
    paint(oval(-69, 40, 11, 14, -0.52), radial(-71, 42, 15, "#10283b", "#49768e"));
    line(oval(-69, 40, 12, 15, -0.52), "#d6ebf2", 2.5);
    c.restore();
  }
  const fingers = shape.active ? Math.sin(shape.seed * 1.273) : 0;
  const reach = secured ? 0 : Math.sin(Math.PI * Math.pow(progress, 0.9)) * 0.92 + 0.04;
  glove(c, p, -25 + fingers * 12, -80 + reach * 71 + shape.pressure * 8, -0.26 + fingers * 0.1, 1);
  glove(
    c,
    p,
    2 + shape.shiftX * 0.6,
    90 - reach * 71 - shape.pressure * 8,
    Math.PI - 0.11 + shape.roll * 0.35,
    1,
  );
}
function mark(c, p, pos, chosen, labels, w, h, r, time) {
  const { paint, line, oval, box } = p;
  const { x, y, radius, number, label } = pos;
  const tint = chosen ? "#ffde83" : "#a6fff0";
  if (labels) {
    const fs = clamp(Math.min(h * 0.043, w * 0.032), 7, 80);
    c.font = "600 " + fs + "px system-ui,sans-serif";
    const width = c.measureText(label).width + fs * 1.3,
      height = fs * 1.91;
    const dir = number === 1 || number === 2 || number === 4 ? -1 : 1;
    const cy = h * [0, 0.125, 0.844, 0.252, 0.42][number],
      endX = dir < 0 ? width + 8 : w - width - 8;
    const boxX = dir < 0 ? 8 : w - width - 8;
    const connector = new Path2D();
    connector.moveTo(x, y);
    connector.lineTo(x + dir * r * 0.24, cy);
    connector.lineTo(endX, cy);
    line(connector, "#07172bdc", Math.max(2, fs * 0.23));
    line(connector, tint, Math.max(1, fs * 0.102));
    paint(box(boxX, cy - height * 0.5, width, height, height * 0.31), "#081c2df0");
    line(box(boxX, cy - height * 0.5, width, height, height * 0.31), "#8ee2dba7", Math.max(1, fs * 0.051));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#e9fbff";
    c.fillText(label, boxX + width / 2, cy);
    paint(oval(x, y, radius * 0.48, radius * 0.48), tint);
    line(oval(x, y, radius * 0.48, radius * 0.48), "#091927", Math.max(1.25, fs * 0.12));
    return;
  }
  if (chosen) {
    const pulse = radius * (1.05 + 0.31 * (1 + Math.sin(time * 0.006)));
    line(oval(x, y, pulse, pulse), "#ffdf8aa1", Math.max(1.1, radius * 0.13));
    line(oval(x, y, radius * 0.79, radius * 0.79), "#081325", Math.max(2, radius * 0.42));
    line(oval(x, y, radius * 0.79, radius * 0.79), tint, Math.max(1.3, radius * 0.23));
    paint(oval(x, y, radius * 0.17, radius * 0.17), tint);
  } else {
    paint(oval(x, y, radius * 0.97, radius * 0.97), "#0d293a");
    line(oval(x, y, radius * 0.97, radius * 0.97), tint, Math.max(1.1, radius * 0.13));
    c.font = "bold " + radius * 1.13 + "px system-ui,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#e8fffc";
    c.fillText(String(number), x, y + radius * 0.05);
  }
}

/**
 * Render a full backing canvas in its own pixel coordinates. Returns the four
 * projected landmarks in those same coordinates for tapping/selecting.
 * route: oral | nasal | ng | cric. phase: view | insert | placed | verify |
 * secure | complete. progress: 0..1 during insert. time: milliseconds.
 * variant: clear | partial | difficult | esophageal | airway (NG error).
 * Optional profile: {seed:1..20, angle:-1..1, narrow, swelling, tone}
 * with other fields normalized 0..1. Optional technique: "stylet" or
 * "bougie". wobble: 0..1 controls hesitation and camera drift.
 * Optional cricKit: "hook", "finger", "bougie", or "trainer".
 * quiz: true shows 4 numbered markers, a landmark id shows one unlabeled
 * target. labels: true shows a compact review key. Either freezes the anatomy
 * and hides the moving tube. Either also selects anatomy in place of the
 * non-anatomic cric manikin, so a quiz is always answerable.
 */
export function renderAirway(ctx, options = {}) {
  const { width: w, height: h } = ctx.canvas;
  if (!(w > 0 && h > 0)) return { hotspots: [] };
  const { route = "oral", phase = "view", variant = "clear", quiz = false, labels = false } = options;
  const time = Number.isFinite(options.time) ? options.time : 0;
  const freeze = Boolean(quiz || labels),
    t = freeze ? 0 : time;
  const progress = freeze
    ? 0
    : ["placed", "verify", "secure", "complete"].includes(phase)
      ? 1
      : clamp(Number.isFinite(options.progress) ? options.progress : 0, 0, 1);
  const secured = phase === "secure" || phase === "complete";
  const isManikin = route === "cric" && !freeze;
  const x = w / 2,
    y = h / 2,
    r = Math.min(w, h) * 0.448;
  const strength = freeze ? 0 : factor(options.wobble);
  const clean = !["difficult", "miss", "airway", "esophageal"].includes(variant);
  const easing = clean ? ease(clamp((progress - 0.58) / 0.42, 0, 1)) : 0;
  const wobble = strength * (1 - easing);
  const shape = shapeFor(options.profile, wobble, t, freeze);
  const partial =
    (freeze ? 0 : variant === "partial" ? 1.35 : variant === "difficult" ? 0.67 : 0) +
    shape.pressure * 0.35;
  const sway = freeze
    ? 0
    : Math.sin(t * 0.0021) * 3.65 + wobble * (Math.sin(t * 0.008) * 7 + 3 * Math.sin(t * 0.019));
  const offset = -10 + sway + shape.shiftX,
    offsetY = sway * 0.45 + shape.shiftY + wobble * Math.cos(t * 0.012) * 5;
  const tilt =
    shape.roll +
    (freeze
      ? 0
      : (variant === "partial" ? 0.215 : route === "nasal" ? -0.063 : 0) +
        Math.sin(t * 0.00083) * 0.009 +
        wobble * Math.sin(t * 0.013) * 0.041);
  const size = r / 223;
  const p = painter(ctx);
  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash([]);
    backdrop(ctx, p, x, y, r, w, h);
    ctx.save();
    ctx.clip(p.oval(x, y, r, r));
    ctx.translate(x, y);
    ctx.scale(size, size);
    if (isManikin) {
      ctx.translate(shape.shiftX * 0.75 + shape.pressure * 4, shape.shiftY * 0.9);
      ctx.rotate(shape.roll * 0.51);
      ctx.scale(shape.scaleX, shape.scaleY * (1 + shape.swelling * 0.105 - 0.05 * shape.narrow));
      manikin(ctx, p, progress, secured, variant === "difficult" || variant === "miss", shape);
    } else {
      ctx.translate(offset, offsetY);
      ctx.rotate(tilt);
      ctx.scale(shape.scaleX, shape.scaleY);
      anatomy(ctx, p, partial, shape);
      const sheen = 0.024 * (1 + Math.sin(t * 0.0014));
      if (!freeze && sheen > 0) {
        ctx.save();
        ctx.globalAlpha = sheen;
        p.paint(p.oval(-19, -31, 270, 270), p.radial(-19, -55, 260, "#fff3e4", "#fcdbbe75", "#fffcef00"));
        ctx.restore();
      }
      tube(ctx, p, route, variant, progress, time, secured, options.technique, wobble, shape);
    }
    ctx.restore();
    p.paint(
      p.oval(x, y, r, r),
      p.radial(x, y, r, "#210e1a00", "#1f1b3300", "#37192900", "#2b192808", "#140d1f3f", "#080e1eb5"),
    );
    p.line(p.oval(x, y, r, r), "#93b4c475", Math.max(1, r * 0.005));
    if (isManikin) gearTray(ctx, p, options.cricKit, x, y, r);
    if (!isManikin && strength) heatRing(ctx, p, x, y, r, shape.pressure, strength * easing);
    const full = shape.swelling * 0.81 + shape.narrow * 0.19;
    const points = [
      [-14 * shape.leafWidth, -143 + partial * 48 + shape.leafDrop],
      [-76 + shape.inset, 77 - shape.rise],
      [full > 0.46 ? 87 - 22 * full : 91 * shape.folds * (1 + shape.shiftSide), -20],
      [-56 * shape.core * (1 + shape.breath * 0.024), 11],
    ];
    const hotspots = isManikin
      ? []
      : AIRWAY_LANDMARKS.map((landmark, i) => {
          const a = points[i][0] * shape.scaleX,
            b = points[i][1] * shape.scaleY,
            cs = Math.cos(tilt),
            sn = Math.sin(tilt);
          return {
            ...landmark,
            x: x + size * (a * cs - b * sn + offset),
            y: y + size * (a * sn + b * cs + offsetY),
            radius: Math.max(5, r * 0.089),
          };
        });
    if (freeze)
      for (const spot of hotspots) {
        if (labels || quiz === true || quiz === spot.id)
          mark(ctx, p, spot, quiz === spot.id, labels, w, h, r, time);
      }
    return { hotspots };
  } finally {
    ctx.restore();
  }
}
