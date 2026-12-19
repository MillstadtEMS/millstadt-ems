// Original District 39 incident illustrations. All positions here are stage
// coordinates, separate from the street map and the incident simulation.
const TAU = Math.PI * 2,
  ink = "#122033",
  steel = "#c4d4d8";
const limit = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => limit(v) ** 2 * (3 - 2 * limit(v));
const wave = (v) => 0.5 + 0.5 * Math.sin(v);
function brushes(c) {
  function shape(points, close) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (close) c.closePath();
  }
  function polygon(color, ...points) {
    shape(points, true);
    c.fillStyle = color;
    c.fill();
  }
  function stroke(color, w, ...points) {
    shape(points, false);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function box(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(color, x, y, w, h = w) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function gradient(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function glow(color, x, y, r) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    box(g, x - r, y - r, 2 * r, 2 * r);
  }
  function group(x, y, k, draw) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    draw();
    c.restore();
  }
  function sign(color, label, x, y, size) {
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = "900 " + size + "px Arial, sans-serif";
    c.fillText(label, x, y);
  }
  return { c, polygon, stroke, box, oval, gradient, glow, group, sign };
}
function tree(p, x, y, k) {
  const { group, stroke, oval } = p;
  group(x, y, k, () => {
    stroke("#382c36", 11, 0, 0, 0, -83);
    stroke("#382c36", 6, -25, -90, 0, -48, 30, -88);
    for (const [a, b, w] of [
      [-24, -93, 37],
      [7, -124, 35],
      [32, -93, 33],
      [-4, -86, 34],
    ]) {
      oval("#163e44", a, b, w, w * 0.95);
      oval("#326059", a + 6, b - 9, w * 0.84, w * 0.73);
      oval("#658054", a + 10, b - 18, w * 0.6, w * 0.51);
      oval("#9a9b51", a + 11, b - 22, w * 0.38, w * 0.29);
    }
  });
}
function sky(p, t, kind) {
  const { box, gradient, glow, oval, polygon, stroke } = p;
  box(
    gradient(0, -60, 0, 330, "#123363", "#486a99", "#bb8492", "#ffc375", "#ffdc8b"),
    -500,
    -2000,
    2000,
    2400,
  );
  glow("#ffcd74dd", 768, 211, 229);
  oval("#fff1bd", 768, 211, 46);
  for (let i = 0; i < 13; i++) {
    const a = ((i * 281 + t * (2 + (i % 3))) % 1400) - 200,
      b = 35 + ((i * 83) % 207);
    const tint = b > 183 ? "#ffe5aeaf" : "#f5cad557";
    polygon(
      tint,
      a - 120,
      b,
      a - 5,
      b - 6,
      a + 15,
      b - 11,
      a + 63,
      b - 8,
      a + 88,
      b - 4,
      a + 150,
      b - 2,
      a + 62,
      b + 2,
    );
    stroke(tint, 2, a - 52, b + 6, a + 32, b + 6);
  }
  for (let i = 0; i < 3; i++) {
    const a = 667 + 25 * i + Math.sin(t * 0.25 + i) * 16,
      b = 89 + i * 17 + Math.cos(t * 0.45 + i) * 3;
    const flap = 3 * Math.sin(t * 3 + 2 * i);
    stroke("#475273", 1.8, a - 8, b - flap, a, b + 2, a + 8, b - flap);
  }
  polygon(
    "#917382",
    -150,
    319,
    78,
    251,
    230,
    280,
    424,
    236,
    611,
    275,
    790,
    252,
    1160,
    283,
    1160,
    361,
    -150,
    361,
  );
  polygon(
    "#5f6377",
    -150,
    316,
    50,
    274,
    200,
    259,
    430,
    300,
    660,
    267,
    758,
    285,
    1040,
    258,
    1150,
    372,
    -150,
    376,
  );
  for (let i = -6; i < 52; i++) {
    const x = i * 26,
      y = 295 + Math.sin(i * 0.6) * 9;
    oval("#374d59", x, y, 24, 17 + ((i * i) % 15));
    box("#374d59", x - 23, y, 47, 36);
  }
  if (kind !== "tower") {
    for (const d of [-1, 1]) stroke("#52536b", 4, 845 + d * 26, 309, 845 + d * 17, 215);
    stroke("#52536b", 2, 820, 298, 864, 231, 826, 231, 870, 298);
    polygon("#52536b", 815, 185, 845, 165, 875, 185, 873, 215, 845, 233, 817, 215);
    stroke("#ffbf83", 2, 815, 186, 845, 165, 875, 185);
    box("#745b68", 816, 210, 58, 4);
    box("#52536b", 844, 157, 2, 13);
    if (Math.cos(t * 3) > 0) oval("#ff8773", 845, 156, 2);
  }
  for (let i = -2; i < 10; i++) {
    const x = 128 * i,
      y = 302 + (i % 3) * 4;
    box("#3a4052", x, y, 108, 36);
    polygon("#393444", x - 10, y, x + 31, y - 26, x + 89, y - 26, x + 116, y);
    stroke("#c08c70", 2, x - 10, y, x + 31, y - 26, x + 89, y - 26);
    for (let j = 0; j < 4; j++) box((i + j) % 3 ? "#916858" : "#eaba72", x + 9 + j * 24, y + 9, 13, 9);
  }
  box(gradient(0, 320, 0, 450, "#94894b", "#556e48", "#2d5148"), -500, 320, 2000, 400);
  for (let i = 0; i < 95; i++) {
    const x = ((i * 157) % 1141) - 64,
      y = 328 + ((i * 31) % 113);
    box(i % 2 ? "#e5b35542" : "#10313845", x, y, 9 + ((i * 19) % 59), 1.4 + (i % 2));
  }
  if (kind !== "arch") {
    box("#697481", -500, 429, 2000, 12);
    box("#aab1a4", -500, 430, 2000, 3);
  }
  box(gradient(0, 441, 0, 609, "#464b58", "#303b50", "#182538"), -500, 441, 2000, 2000);
  box("#152536", -500, 441, 2000, 4);
  for (let x = -80; x < 1200; x += 196)
    polygon("#e3b456ac", x, 526, x + 102, 526, x + 100, 532, x - 4, 532);
  for (let x = -100; x < 1150; x += 48) {
    const y = 456 + Math.cos(x) * 53;
    box("#c4d2dc17", x, y + 46, 34, 2);
  }
  tree(p, -9, 369, 1.4);
  tree(p, 1021, 375, 1.54);
  tree(p, 936, 344, 0.92);
  tree(p, 66, 351, 0.95);
}
function light(p, x, y, t, color = "#ff364c") {
  const { box, glow } = p;
  box(ink, x - 10, y - 5, 20, 10);
  box(color, x - 9, y - 4, 18, 8);
  if (Math.sin(t * 8) > -0.3) {
    glow(color + "c9", x, y, 53);
    glow(color, x, y, 18);
    box("#fff7e5", x - 7, y - 2, 14, 4);
    box("#ffffff66", x - 34, y, 68, 1);
  }
}
function truck(p, x, y, k, t, medic = false) {
  const { group, box, polygon, stroke, oval, gradient, sign, glow } = p;
  group(x, y, k, () => {
    const paint = medic ? "#f7f0db" : "#c92d34",
      shade = medic ? "#90aabd" : "#87193a";
    oval("#0d152b91", 194, 0, 221, 19);
    box(ink, 13, -49, 366, 36);
    polygon(shade, 6, -116, 19, -129, 216, -129, 222, -43, 6, -26);
    box(paint, 18, -126, 201, 96);
    box(steel, 15, -127, 205, 5);
    if (medic) {
      box("#d92637", 18, -73, 201, 12);
      box("#e6ac39", 18, -58, 201, 4);
      sign(ink, "MILLSTADT", 140, -97, 19);
      sign("#a1152b", "AMBULANCE", 140, -80, 12);
      group(52, -98, 1, () => {
        for (let i = 0; i < 3; i++) {
          p.c.rotate(Math.PI / 3);
          box("#2373a9", -5, -19, 10, 38);
        }
        stroke("#fff", 2, 0, -11, 0, 11);
      });
    } else {
      for (let j = 0; j < 3; j++) {
        const a = 33 + j * 57;
        box("#661a2f", a, -113, 52, 72);
        box(gradient(a, -113, a, -41, "#52667b", "#a8babe", "#84969c"), a + 2, -111, 48, 66);
        for (let z = -106; z < -48; z += 6) box("#182c464f", a + 2, z, 48, 2);
        box(ink, a + 16, -56, 20, 6);
      }
      for (let j = 0; j < 2; j++) stroke(steel, 5, 16, -131 - 11 * j, 220, -131 - 11 * j);
      for (let a = 22; a < 218; a += 20) box(steel, a, -143, 3, 13);
      box("#f5b338", 17, -39, 201, 5);
      box("#475669", 194, -111, 26, 67);
      for (let j = 0; j < 3; j++) {
        oval(ink, 206, -96 + 19 * j, 9);
        oval(steel, 205, -97 + 19 * j, 5);
      }
    }
    polygon(paint, 225, -27, 225, -125, 336, -125, 365, -96, 371, -68, 387, -63, 389, -27);
    polygon("#faf1da", 225, -125, 334, -125, 362, -98, 369, -79, 225, -79);
    polygon("#143348", 288, -118, 335, -118, 360, -87, 288, -87);
    polygon("#44607a", 314, -118, 335, -118, 360, -87, 344, -87);
    box("#153248", 232, -118, 49, 31);
    polygon("#506781", 232, -118, 254, -118, 279, -87, 261, -87);
    stroke(ink, 2, 285, -120, 285, -39, 228, -39, 228, -120);
    box("#f1b540", 226, -48, 154, 6);
    box("#faf0d9", 226, -53, 154, 4);
    box(ink, 366, -78, 18, 12);
    box(steel, 371, -77, 10, 9);
    box(steel, 360, -38, 36, 14);
    box(ink, 369, -55, 13, 11);
    box("#fff6c1", 372, -54, 8, 8);
    glow("#ffeaabb2", 379, -50, 30);
    sign(medic ? ink : "#fff5d0", medic ? "3935" : "39", 258, -58, 20);
    box(shade, 18, -33, 297, 7);
    box(steel, 17, -27, 208, 7);
    for (const a of [80, 322]) {
      oval(ink, a, -23, 32);
      oval("#272936", a, -23, 26);
      oval(steel, a, -23, 18);
      oval("#4b6075", a, -23, 13);
      oval(steel, a, -23, 6);
      for (let i = 0; i < 6; i++)
        oval(ink, a + Math.cos((i * TAU) / 6) * 10, -23 + Math.sin((i * TAU) / 6) * 10, 2);
      stroke(steel, 4, a - 33, -26, a - 25, -49, a + 25, -49, a + 33, -26);
    }
    light(p, 251, -130, t);
    light(p, 303, -130, t + 0.4, "#ec4536");
    light(p, 25, -116, t + 0.25);
    light(p, 353, -70, t + 0.1, "#ff854c");
  });
}
function person(p, x, y, k, t, role = "fire", pose = "idle", tone = 0) {
  const { group, stroke, box, oval, polygon } = p;
  group(x, y, k, () => {
    const fire = role === "fire",
      civil = role === "civil";
    const coat = fire
      ? "#323144"
      : civil
        ? ["#ef9965", "#66c7a5", "#a298ef", "#b25955"][tone % 4]
        : role === "police"
          ? "#1e3656"
          : "#185376";
    const skin = ["#ffc69c", "#c8855a", "#915038", "#ffb27f"][tone % 4];
    if (pose !== "wave") oval("#11172578", 0, 0, 18, 3);
    const stride = pose === "walk" ? Math.sin(t * 11) * 5 : 0;
    for (let d = -1; d < 2; d += 2) {
      stroke(ink, 10, d * 5, -22, d * (7 + stride), -4);
      stroke(ink, 7, d * (7 + stride) - 3, -3, d * (7 + stride) + 4, -3);
      if (fire) stroke("#e7de50", 4, d * (6 + stride) - 4, -10, d * (6 + stride) + 4, -10);
    }
    p.c.translate(0, Math.sin(t * 3 + x) * 0.6);
    polygon(ink, -10, -42, 10, -42, 13, -17, -13, -17);
    box(coat, -10, -40, 20, 21);
    if (fire) {
      box("#eee43f", -11, -29, 22, 5);
      box("#fef8cf", -11, -28, 22, 2);
      box("#a2acb5", -14, -40, 6, 18);
    }
    if (!civil) box("#f9c53d", 3, -38, 5, 4);
    for (let d = -1; d < 2; d += 2) {
      const raised = pose === "wave" && d === 1;
      const u = pose === "hose" ? 21 : d * (raised ? 21 + 4 * Math.sin(t * 6) : 15);
      const v = pose === "hose" ? -31 : raised ? -52 : -21;
      stroke(ink, 10, 9 * d, -36, u, v);
      stroke(coat, 6, 9 * d, -36, u, v);
      oval(civil ? skin : ink, u, v, 4);
    }
    oval(ink, 0, -48, 11);
    oval(skin, 1, -48, 9);
    oval(ink, 5, -48, 1.35);
    oval(ink, -2, -48, 1.35);
    if (civil) polygon(ink, -10, -44, -11, -56, -6, -60, 7, -59, 10, -53, 6, -54, 0, -51, -7, -52);
    else {
      const helmet = fire ? "#ffc339" : role === "police" ? "#354c6d" : "#f5f2df";
      oval(ink, 0, -55, 12, 9);
      oval(helmet, 0, -56, 10, 7);
      box(ink, -14, -55, 29, 6);
      box(helmet, -13, -55, 27, 3);
      box(ink, 0, -62, 6, 7);
      box("#f5f1cf", 2, -60, 2, 4);
      if (fire) stroke("#90c7d2", 3, -9, -50, -8, -44, 8, -44, 10, -50);
    }
  });
}

function smoke(p, x, y, k, t) {
  const { c, oval } = p;
  c.save();
  for (let i = 20; i >= 0; i--) {
    const f = (i / 21 + t * 0.36) % 1;
    c.globalAlpha = 0.76 * (1 - f * f);
    const a = x + (Math.sin(i * 6.9 + t * 1.5) * 14 + 144 * f * f) * k,
      b = y - 218 * f * k;
    const w = k * (14 + 44 * f);
    oval("#403440", a, b, w, w);
    oval("#60515b", a + w * 0.24, b - w * 0.18, w * 0.82, w * 0.76);
    oval("#b58a77", a + w * 0.43, b - w * 0.35, w * 0.57, w * 0.48);
  }
  c.restore();
}
function flame(p, x, y, k, t) {
  const { glow, polygon, oval } = p;
  glow("#ff7f15cb", x, y - 12, 93 * k);
  for (let i = 0; i < 8; i++) {
    const a = x + k * (i - 3.5) * 8,
      b = y - 4 * Math.sin(i);
    const h = k * (24 + 31 * wave(6 * t + i * 5) + 17 * wave(t * 12 + i * 4));
    const d = Math.sin(8 * t + i) * 7;
    polygon(
      "#f54420",
      a - k * 10,
      b,
      a - 9 * k + d,
      b - h * 0.5,
      a + 3,
      b - h * 0.7,
      a + d,
      b - h,
      a + 10 * k,
      b - h * 0.53,
      a + 14 * k,
      b,
    );
    polygon("#ffab18", a - k * 9, b, a - 3 * k + d, b - h * 0.37, a + d, b - h * 0.78, a + 10 * k, b);
    polygon("#fff8a0", a - k * 6, b, a + d, b - h * 0.46, a + 8 * k, b);
    const f = (i / 8 + t * 0.7) % 1;
    oval("#ffe771", a + d + f * f * 39, b - k * (31 + 86 * f), 2.7 * (1 - f), 4 * (1 - f));
  }
}
function house(p, s, t, action, f) {
  const { box, stroke, polygon, oval, gradient, glow, c } = p;
  const { fire, people } = s;
  const theme = Math.abs(Math.floor(s.location?.x ?? 0)) % 4;
  const base = ["#cdc0a4", "#d28d65", "#76a5b4", "#c0c4b0"][theme];
  tree(p, 160, 376, 1.72);
  tree(p, 804, 367, 1.26);
  polygon("#26323db2", 57, 418, 233, 344, 761, 353, 652, 410);
  polygon("#677277", 582, 154, 720, 199, 720, 358, 582, 394);
  for (let i = 0; i < 2; i++) {
    polygon(ink, 634, 203 + 81 * i, 677, 215 + 81 * i, 677, 252 + 81 * i, 634, 248 + 81 * i);
    stroke(
      steel,
      3,
      634,
      203 + 81 * i,
      677,
      215 + 81 * i,
      677,
      252 + 81 * i,
      634,
      248 + 81 * i,
      634,
      203 + 81 * i,
    );
  }
  box("#535265", 601, 74, 38, 106);
  box("#454450", 594, 72, 52, 10);
  box(steel, 594, 72, 52, 3);
  box(ink, 172, 167, 436, 230);
  box(base, 178, 169, 424, 215);
  for (let i = 0; i < 20; i++) {
    box("#371f282b", 178, 182 + 10 * i, 422, 2);
    if (theme === 1)
      for (let j = 0; j < 14; j++) box("#371f282b", 181 + 30 * j + 15 * (i % 2), 184 + 10 * i, 2, 8);
  }
  polygon("#453d4c", 143, 182, 251, 83, 574, 83, 745, 201, 693, 199, 601, 182);
  polygon("#343040", 142, 182, 249, 83, 510, 83, 614, 182);
  for (let i = 0; i < 6; i++)
    stroke("#fbcbb425", 2, 157 + i * 15, 169 - i * 14, 598 - i * 16, 169 - i * 14);
  stroke("#ffc38e", 3, 248, 84, 573, 84, 744, 200);
  stroke("#fff5d9", 8, 150, 182, 606, 182, 736, 204);
  for (const center of theme === 1 ? [264, 500] : [theme === 2 ? 445 : 317]) {
    const apex = theme === 3 ? 99 : 78;
    polygon(base, center - 113, 190, center, apex, center + 111, 190);
    stroke("#352e3e", 18, center - 122, 185, center, apex, center + 122, 185);
    stroke("#f5e1ba", 8, center - 122, 185, center, apex, center + 122, 185);
    oval(ink, center, 145, 24);
    oval("#a0b2b0", center, 145, 19);
    oval("#304054", center, 145, 15);
    stroke(steel, 3, center, 130, center, 160);
    stroke(steel, 3, center - 15, 145, center + 15, 145);
  }
  box("#595b6d", 155, 272, 473, 17);
  box("#f1dab7", 155, 284, 473, 6);
  box("#41404e", 177, 290, 425, 12);
  for (const x of [178, 454, 588]) {
    box("#ab9b8e", x, 291, 14, 97);
    box("#f8e0bc", x, 291, 7, 97);
  }
  box("#847770", 162, 383, 453, 14);
  box("#c7ad96", 162, 381, 453, 6);
  for (let i = 0; i < 3; i++) {
    box("#686373", 325 - i * 10, 395 + i * 8, 110 + i * 20, 9);
    box("#ddcdb9", 325 - i * 10, 395 + i * 8, 110 + i * 20, 3);
  }
  polygon("#a79c91", 310, 419, 449, 419, 430, 430, 282, 430);
  for (const x of [152, 594, 681, 721]) {
    oval("#224743", x, 392, 42, 19);
    oval("#59804b", x + 6, 384, 31, 16);
    oval("#8d9e4b", x + 15, 376, 17, 9);
  }
  const origin = (i) => [254 + (i % 3) * 130, i < 3 ? 368 : 259];
  const rooms = fire?.rooms ?? [];
  if (fire?.stage >= 4) {
    const roof = fire.stage === 5 ? [253, 330, 409, 487, 558] : [330, 409];
    for (const x of roof) smoke(p, x, 133, 1.2, t + x);
    for (const x of roof) flame(p, x, 133, 1.2, t + x);
  }
  for (const [i, r] of rooms.entries()) {
    const [x, y] = origin(i);
    const active = action.endsWith(":" + r.id);
    const personIndex = people.findIndex(
      (a) => a.roomId === r.id && ["trapped", "located"].includes(a.status),
    );
    const resident = people[personIndex];
    const h = i === 1 ? 68 : 55;
    box(ink, x - 44, y - h - 9, 88, h + 19);
    box(r.checked ? "#6af3d3" : "#f8e6bd", x - 41, y - h - 6, 82, h + 12);
    box(r.burning ? "#391f28" : gradient(0, y - h, 0, y, "#193142", "#426682"), x - 35, y - h, 70, h);
    if (!resident || resident.status === "trapped") {
      box(steel, x - 2, y - h, 4, h);
      box(steel, x - 36, y - h * 0.55, 72, 4);
    }
    if (i === 1) {
      box("#392735", x - 36, y - 22, 72, 37);
      oval("#ffe778", x + 29, y - 8, 3);
    }
    if (r.burning) {
      const scale = action === "contain:" + r.id ? 1 - 0.8 * f : 1;
      smoke(p, x + 12, y - h, 0.49 * scale, t + i);
      if (resident?.status === "located") {
        glow("#fda652a8", x, y - h, 79 * scale);
        flame(p, x + 28, y - 4, 0.38 * scale, t + i);
      } else flame(p, x, y - 2, 0.93 * scale, t + i);
    }
    if (active) {
      glow("#ffeac787", x, y - 25, 73);
      if (action.startsWith("check:")) {
        const u = x - 34 + 68 * f;
        polygon("#fff6bc52", 100, 404, u - 24, y - 53, u + 20, y - 53, u + 21, y - 4, u - 19, y - 4);
        glow("#fff6bdba", u, y - 27, 42);
      }
    }
    if (resident?.status === "located") {
      person(p, x - 9, y, 0.87, t, "civil", "wave", personIndex);
      stroke("#f1edc5", 4, x - 11, y + 8, x - 68, 409);
      stroke("#f1edc5", 4, x + 17, y + 8, x - 40, 409);
      for (let b = y + 16; b < 409; b += 15) {
        const a = x - 11 - (57 * (b - y - 8)) / (409 - y - 8);
        stroke("#f1edc5", 3, a, b, a + 28, b);
      }
      if (action === "escort:" + resident.id)
        person(p, x - 53 + 55 * f, 407 - (405 - y) * f, 0.88, t, "fire", "walk");
    }
    box("#f3d3a6", x - 47, y, 94, 5);
    if (r.checked && !resident) stroke("#44e8cb", 5, x + 11, y - 21, x + 18, y - 14, x + 31, y - 33);
  }
  if (fire?.stage) glow("#ff812942", 390, 365, 233);
  const tick = fractionalTick(c, s, t);
  for (const [i, a] of people.entries()) {
    if (a.status === "safe") {
      const assist = a.exit !== "player" && a.assistAt != null && !s.complete;
      const [site] = origin(
        Math.max(
          0,
          rooms.findIndex((r) => r.id === a.roomId),
        ),
      );
      const d = assist ? ease((s.elapsed + tick - a.assistAt) / 2) : 1;
      const u = site - 50 + (204 + i * 54 - site) * d;
      const pose = d === 1 ? "idle" : "walk";
      person(p, u, 416 + (61 + (i % 2) * 9) * d, 0.95, t, "civil", pose, i);
      if (a.exit === "officer" || a.exit === "neighbor" || a.exit === "firefighter")
        person(
          p,
          u + 27,
          410 + (53 + (i % 2) * 9) * d,
          0.91,
          t,
          a.exit === "officer" ? "police" : a.exit === "neighbor" ? "civil" : "fire",
          pose,
          i + 1,
        );
    } else if (a.status === "escorted") {
      const [x] = origin(
        Math.max(
          0,
          rooms.findIndex((r) => r.id === a.roomId),
        ),
      );
      const d = action === "guide:" + a.id ? f : 0;
      const u = x + (154 + i * 54 - x) * d;
      person(p, u, 419 + 58 * d, 0.92, t, "civil", "walk", i);
      person(p, u - 33, 424 + 58 * d, 0.95, t, "fire", "walk");
    }
  }
  const arrival = s.arrived ? 1 : action === "respond" ? f : 0;
  if (arrival) {
    truck(p, 634 + 425 * (1 - arrival), 490, 0.88, t);
    if (!s.arrived) return;
    c.beginPath();
    c.moveTo(650, 465);
    c.bezierCurveTo(635, 508, 561, 476, 510, 493);
    c.quadraticCurveTo(451, 517, 436, 450);
    c.lineWidth = 11;
    c.strokeStyle = "#292837";
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = "#ecb24b";
    c.stroke();
    person(p, 566, 451, 1.1, t, "fire", "idle", 2);
    person(p, 415, 486, 1.2, t, "fire", "hose");
    person(p, 100, 461, 1, t, "fire", "idle", 1);
    if (action.startsWith("contain:")) {
      const idx = rooms.findIndex((r) => action.endsWith(":" + r.id));
      const [x, b] = origin(Math.max(0, idx));
      const occupied = people.some((a) => a.roomId === rooms[idx]?.id && a.status === "located");
      const a = x + (occupied ? 31 : 0);
      c.beginPath();
      c.moveTo(441, 448);
      c.quadraticCurveTo(occupied ? a + 75 : (441 + a) / 2, b - 110, a, b - 19);
      c.lineWidth = 8;
      c.strokeStyle = "#7bdeff";
      c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = "#ecffff";
      c.save();
      c.setLineDash([16, 19]);
      c.lineDashOffset = -t * 230;
      c.stroke();
      c.restore();
      for (let j = 0; j < 22; j++)
        oval(
          "#ccf6ff",
          a + (occupied ? 14 : 30) * Math.cos(9 * j + t * 9),
          b - 19 + 29 * Math.sin(j * 5 + t * 17),
          2.2,
        );
    }
  }
}

function tower(p, s, t, action, f) {
  const { box, stroke, polygon, oval, gradient, sign, glow } = p;
  tree(p, 170, 386, 1.21);
  tree(p, 746, 373, 0.96);
  oval("#1e2a4199", 388, 412, 214, 25);
  box("#847d71", 290, 407, 325, 18);
  box("#d9c9a1", 290, 407, 325, 6);
  for (const side of [-1, 1]) {
    const a = 457 + side * 105,
      b = 457 + side * 136;
    stroke("#2c3f57", 18, a, 176, b, 407);
    stroke("#bcc8c5", 7, a - 5, 176, b - 5, 407);
    stroke("#4f6171", 5, 457 + side * 97, 193, 457 - side * 120, 301, 457 + side * 136, 404);
    box("#f9dfb7", b - 18, 395, 36, 14);
  }
  box("#39465c", 433, 197, 48, 210);
  box("#738299", 437, 197, 16, 210);
  for (const a of [331, 401, 456, 510, 580]) box("#465163", a, 48 + (a % 3) * 6, 4, 81);
  stroke("#5e6070", 4, 317, 59, 596, 59);
  polygon("#2e425a", 322, 154, 591, 154, 557, 191, 493, 223, 421, 223, 354, 191);
  polygon("#8599ac", 377, 179, 562, 181, 488, 217, 456, 217);
  const paint = gradient(304, 0, 607, 0, "#708fa4", "#c7dad7", "#fff1ca", "#a3b9c3");
  box(paint, 316, 77, 281, 96);
  oval(paint, 456, 172, 140, 22);
  polygon("#5b7995", 299, 80, 457, 23, 613, 80);
  polygon("#adbdc4", 385, 79, 457, 23, 570, 79);
  stroke("#ffe2a3", 4, 457, 23, 611, 80);
  stroke("#324657", 5, 302, 80, 611, 80);
  stroke(ink, 4, 456, 21, 456, 6);
  oval("#fe5457", 456, 8, 5);
  if (Math.sin(t * 4) > 0) glow("#ff6754", 456, 8, 25);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) oval("#53657477", 332 + 50 * i, 90 + j * 32, 1.5);
  sign("#2c465c", "MILLSTADT", 457, 130, 38);
  sign("#5c5a53", "I L L I N O I S", 457, 151, 14);
  stroke("#314158", 9, 308, 182, 607, 182);
  stroke(steel, 3, 309, 178, 607, 178);
  for (const x of [328, 352]) stroke(ink, 5, x, 179, x, 404);
  for (let i = 0; i < 21; i++) stroke(steel, 3, 328, 189 + i * 10, 352, 189 + i * 10);
  const platform =
    { "Upper catwalk": 183, "Mid-level platform": 265, "Lower walkway": 343 }[s.tower?.level] ?? 183;
  const stage = s.tower?.stage;
  const moving = action === "tower-return" ? f : 0;
  const aboard = stage === "escorting";
  if (stage !== "clear" && !aboard)
    person(
      p,
      629 + (action === "tower-reach" ? 51 * f : 0),
      platform,
      0.86,
      t,
      "civil",
      action === "tower-reach" ? "walk" : "wave",
    );
  for (const y of [183, 265, 343]) {
    box(ink, 560, y, 98, 7);
    box(steel, 560, y, 98, 3);
    stroke("#304c61", 4, 560, y, 560, y - 24, 658, y - 24, 658, y);
    for (let x = 560; x < 658; x += 25) box("#425975", x, y - 24, 3, 24);
    stroke("#455467", 5, 563, y + 39, 627, y + 7);
    if (y === platform && stage !== "clear") {
      box("#f6c630", 561, y + 2, 96, 4);
      glow("#ffe88369", 639, y - 33, 48 + wave(t * 4) * 14);
    }
  }
  if (s.arrived || action === "respond") {
    const h = action === "tower-team" ? f : stage === "team" || aboard ? 1 - moving : 0;
    const x = 754 - 58 * h,
      y = 410 - (410 - platform) * h;
    if (h > 0 || stage === "team" || aboard) {
      stroke(ink, 14, 870, 395, 830, 111, 696, 91);
      stroke("#ecbf50", 9, 870, 395, 830, 111, 696, 91);
      for (const side of [-1, 1]) {
        stroke(ink, 3, 696 + side * 14, 91, x + side * 38, y - 21);
        stroke("#d0d8d2", 1, 696 + side * 14, 91, x + side * 38, y - 21);
      }
      oval(ink, 696, 91, 9);
      oval("#ffbd2f", 696, 91, 5);
      person(p, x + 13, y, 0.84, t, "fire", action === "tower-reach" ? "wave" : "idle", 2);
      if (aboard) person(p, x - 16, y, 0.82, t, "civil");
      box("#d84a30", x - 40, y - 8, 80, 12);
      stroke(ink, 4, x - 39, y - 5, x - 39, y - 25, x + 39, y - 25, x + 39, y - 5);
      for (let i = 0; i < 4; i++) stroke("#ffd333", 3, x - 36 + 21 * i, y - 25, x - 36 + 21 * i, y - 4);
    }
    truck(p, 16 - 402 * (action === "respond" ? 1 - f : 0), 486, 0.97, t);
    truck(p, 766, 484, 0.84, t + 0.2);
    person(p, 496, 453, 1.2, t, "fire", action === "tower-contact" ? "wave" : "idle");
    person(p, 555, 441, 1, t, "fire", "idle", 1);
  }
  if (stage === "clear") {
    person(p, 660, 442, 1, t, "civil");
    person(p, 704, 446, 1, t, "fire");
  }
}
function helicopter(p, x, y, k, t, open) {
  const { group, stroke, polygon, oval, box, sign, gradient, glow } = p;
  group(x, y, k, () => {
    stroke(ink, 7, -93, -8, -80, -36, 38, -36, 59, -7);
    stroke(ink, 8, -134, -12, -123, -6, 88, -6);
    stroke("#d7d8c8", 3, -134, -14, -123, -8, 88, -8);
    polygon(ink, 34, -99, 246, -90, 239, -132, 255, -132, 283, -77, 267, -45, 249, -46, 243, -70, 40, -45);
    polygon(
      "#b62937",
      35,
      -93,
      252,
      -87,
      244,
      -128,
      253,
      -128,
      278,
      -77,
      264,
      -48,
      254,
      -48,
      245,
      -74,
      52,
      -54,
    );
    polygon("#fff1d0", 35, -82, 254, -81, 246, -77, 36, -66);
    polygon("#a82036", 145, -86, 197, -106, 211, -104, 190, -84);
    box(ink, -32, -142, 14, 40);
    box(steel, -30, -137, 4, 34);
    box("#2d4257", -100, -120, 152, 39);
    oval("#1d3145", 42, -106, 34, 15);
    box("#b33336", -68, -133, 83, 14);
    polygon(
      ink,
      -165,
      -47,
      -160,
      -67,
      -117,
      -109,
      -75,
      -120,
      64,
      -114,
      104,
      -92,
      94,
      -51,
      44,
      -22,
      -103,
      -22,
      -153,
      -32,
    );
    polygon(
      gradient(0, -117, 0, -24, "#fffbe7", "#e3e8de", "#bfced5"),
      -160,
      -48,
      -155,
      -64,
      -115,
      -105,
      -72,
      -116,
      64,
      -110,
      99,
      -88,
      88,
      -54,
      44,
      -27,
      -104,
      -27,
      -152,
      -36,
    );
    polygon("#e12d40", -159, -54, -101, -48, 40, -49, 95, -80, 92, -64, 45, -30, -103, -30, -152, -37);
    polygon("#122740", -150, -62, -114, -102, -84, -109, -94, -62);
    polygon("#5284a3", -142, -65, -113, -99, -93, -103, -107, -92);
    polygon("#132d41", -85, -62, -74, -109, -38, -109, -38, -63);
    polygon("#45738f", -77, -72, -71, -104, -41, -104);
    stroke("#324356", 2, -31, -106, 46, -106, 46, -30, -31, -30, -31, -106);
    if (open) {
      box(ink, -30, -105, 75, 74);
      box("#415a63", -25, -84, 63, 49);
      box("#9dcecb", -23, -46, 58, 6);
      box("#c68831", -20, -40, 51, 4);
    } else {
      box("#143347", -24, -101, 63, 38);
      polygon("#3d6177", -22, -99, 33, -99, -22, -75);
      sign("#fff5df", "AIR MED", 7, -35, 11);
    }
    sign("#fff8de", "ARCH", -77, -34, 15);
    group(65, -85, 0.85, () => {
      for (let i = 0; i < 3; i++) {
        p.c.rotate(Math.PI / 3);
        box("#175693", -4, -15, 8, 30);
      }
      box("white", -1, -9, 2, 18);
    });
    oval("#25324952", -24, -142, 212, 10);
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + t * 14;
      stroke("#132338", 4, -24, -142, -24 + 205 * Math.cos(a), -142 + 8 * Math.sin(a));
    }
    oval("#2d4056", -24, -143, 15, 5);
    oval("#ede8e979", 264, -80, 25);
    group(264, -80, 1, () => {
      p.c.rotate(t * 21);
      for (let j = 0; j < 2; j++) {
        p.c.rotate(Math.PI / 2);
        stroke(ink, 4, -26, 0, 26, 0);
      }
    });
    oval(steel, 264, -80, 5);
    if (Math.sin(t * 7) > 0.1) {
      glow("#ff4f4f", 250, -129, 27);
      oval("#fff", 250, -129, 3);
    }
    glow("#ffebb7b4", -146, -38, 35);
  });
}
// Interpolate the whole-second dispatch clock without advancing gameplay.
// Different split-screen canvases keep independent animation clocks.
const clocks = new WeakMap();
function fractionalTick(ctx, s, t) {
  let clock = clocks.get(ctx);
  if (
    !clock ||
    clock.id !== s.id ||
    clock.second !== s.elapsed ||
    clock.stage !== s.arch?.stage ||
    clock.t > t
  ) {
    clock = { id: s.id, second: s.elapsed, stage: s.arch?.stage, t };
    clocks.set(ctx, clock);
  }
  return limit(t - clock.t);
}
function landing(p, s, t, action, f) {
  const { oval, box, polygon, stroke, glow } = p;
  const a = s.arch ?? {};
  const level = a.lzStep || 0;
  if (level || action.startsWith("lz:")) {
    oval("#10364669", 564, 383, 302, 51);
    oval("#607649", 564, 381, 288, 45);
    stroke("#f2db98", 8, 496, 357, 458, 409);
    stroke("#f2db98", 8, 610, 357, 648, 409);
    stroke("#f2db98", 7, 483, 379, 623, 379);
    for (let i = 0; i < 4; i++) {
      if (action === "lz:1" ? f < i / 4 : level < 2) continue;
      const x = [321, 748, 251, 842][i],
        y = i < 2 ? 348 : 412;
      box(ink, x - 16, y - 2, 32, 5);
      polygon("#ff6516", x - 11, y - 2, x - 2, y - 32, x + 2, y - 32, x + 11, y - 2);
      box("#fff1ca", x - 6, y - 17, 12, 6);
      if (level === 3) glow("#ffce3ca8", x, y - 32, 20 + wave(5 * t) * 10);
    }
  }
  if (a.position && a.stage !== "complete") {
    const eta = a.eta - fractionalTick(p.c, s, t);
    const h =
      a.stage === "landing"
        ? limit(eta / 6)
        : a.stage === "departing"
          ? limit((10 - eta) / 4)
          : limit(a.position.height / 100);
    const d =
      a.stage === "inbound" ? limit(1 - eta / a.flightTime) : a.stage === "departing" ? limit(eta / 6) : 1;
    const x = 574 + (1 - d) * 515,
      y = 381 - h * 181 + h * Math.sin(t * 2) * 3;
    oval("#14152d6e", x, 381, 171 * d + 35, 23);
    if (d > 0.86) {
      for (let i = 0; i < 22; i++) {
        const v = (i / 22 + t * 0.73) % 1;
        const u = x + (i % 2 ? 1 : -1) * (96 + 221 * v);
        const b = 369 + 31 * Math.cos(i * 6.9) + v * 12;
        stroke("#f7e8b446", 2, u, b, u + (i % 2 ? 1 : -1) * 67 * v, b - 5 * v);
      }
    }
    helicopter(p, x, y, 0.21 + d * 0.85, t, a.stage === "landed");
  }
  if (s.arrived || action === "respond") {
    truck(p, 4 - 391 * (action === "respond" ? 1 - f : 0), 489, 0.86, t, true);
    person(p, 903, 438, 1.13, t, "fire", action.startsWith("lz:") ? "wave" : "idle", 2);
  }
  if ((a.careStep || 0) < 4) {
    const moving = action === "handoff";
    const walk = a.careStep >= 3 ? 1 : action === "care:2" ? f : 0;
    const x = 443 + 96 * walk,
      y = 470 - 24 * walk - (moving ? 65 * f : 0);
    if (a.careStep > 0 || action === "care:0")
      person(
        p,
        x - 41 + (action === "care:0" ? -50 * (1 - f) : 0),
        y + 3,
        1,
        t,
        "ems",
        moving || action === "care:2" ? "walk" : "idle",
        1,
      );
    if (a.stage === "landed") person(p, 710, 422, 1, t, "ems", "idle", 2);
    if (a.careStep === 2 || action === "care:1") {
      box(ink, x - 23, y - 65, 39, 29);
      stroke(
        "#6bfbc0",
        2,
        x - 19,
        y - 51,
        x - 8,
        y - 51,
        x - 4,
        y - 60,
        x + 2,
        y - 43,
        x + 6,
        y - 51,
        x + 12,
        y - 51,
      );
    }
    oval(ink, x + 22, y - 3, 5);
    oval(ink, x + 77, y - 3, 5);
    stroke("#edab27", 5, x + 22, y - 3, x + 77, y - 24);
    stroke("#edab27", 5, x + 22, y - 24, x + 77, y - 3);
    box(ink, x, y - 26, 100, 6);
    box("#e0ece6", x + 1, y - 34, 98, 7);
    oval("#f4bd91", x + 14, y - 42, 10);
    oval("#1d2b39", x + 9, y - 47, 7, 5);
    polygon("#63bfc2", x + 24, y - 32, x + 26, y - 46, x + 51, y - 47, x + 94, y - 38, x + 97, y - 32);
    stroke(steel, 4, x + 22, y - 30, x + 22, y - 40, x + 78, y - 40, x + 78, y - 30);
    person(p, x + 113, y + 3, 1, t, "ems", moving || action === "care:2" ? "walk" : "idle");
  }
}

// Canvas size is controlled by the caller. Extra height extends the sky or
// roadway and very wide displays retain the tower, rotors and rescue party.
export function renderIncident(ctx, snapshot, { time = 0, action = null, progress = 0 } = {}) {
  const { width, height } = ctx.canvas;
  if (!width || !height || !snapshot) return;
  const id = typeof action === "string" ? action : (action?.id ?? "");
  const a = snapshot.arch;
  const zone =
    snapshot.kind === "arch" ||
    id.startsWith("lz:") ||
    id.startsWith("care:") ||
    id === "handoff" ||
    (a?.requested && (snapshot.phase === "flight" || snapshot.phase === "handoff" || snapshot.complete));
  const kind = zone ? "arch" : snapshot.kind;
  const k = Math.min(width / 1000, height / 500);
  const offset = kind === "tower" ? 249 : 274;
  const t = time * 0.001,
    f = ease(progress),
    p = brushes(ctx);
  ctx.save();
  try {
    ctx.setTransform(k, 0, 0, k, width / 2 - 500 * k, height / 2 - offset * k);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    sky(p, t, kind);
    if (zone) landing(p, snapshot, t, id, f);
    else if (kind === "tower") tower(p, snapshot, t, id, f);
    else if (kind === "house") house(p, snapshot, t, id, f);
    else truck(p, 280, 465, 1.15, t);
  } finally {
    ctx.restore();
  }
}
