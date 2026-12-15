import { drawItem, drawPerson } from "./sprites";

// All blocking is in 224 × 288 stage pixels. Every pose is a function of
// the saved simulation frame, including the little background animations.
const ink = "#051126";
const white = "#fffae3";
const gold = "#ffbc39";
const red = "#ff475e";
const ice = "#87ebff";
const steel = "#496489";

const round = Math.round;
function ramp(frame: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (frame - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

class Stage {
  constructor(readonly ctx: CanvasRenderingContext2D, readonly frame: number, readonly reduced: boolean) {}
  rect(color: string, x: number, y: number, width: number, height: number) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(round(x), round(y), round(width), round(height));
  }

  // Stepped edges, including the moving fork and ladder.
  line(color: string, x: number, y: number, endX: number, endY: number, size = 1) {
    const n = Math.ceil(Math.max(1, Math.abs(endX - x), Math.abs(endY - y)));
    for (let i = 0; i <= n; i++) {
      this.rect(color, x + (endX - x) * i / n, y + (endY - y) * i / n, size, size);
    }
  }

  // Chamfered rectangle. Use opaque fills for the overlapping strips.
  panel(color: string, x: number, y: number, width: number, height: number, cut = 2) {
    this.rect(color, x + cut, y, width - 2 * cut, height);
    this.rect(color, x, y + cut, width, height - 2 * cut);
  }

  stamp(color: string, x: number, y: number, rows: string[], size = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "#") this.rect(color, x + size * i, y + size * j, size, size);
      }
    });
  }

  actor(who: Parameters<typeof drawPerson>[1], x: number, y: number, size: number,
        right: boolean, walking = false, eating = false) {
    drawPerson(this.ctx, who, round(x), round(y), size, walking ? this.frame : 0,
      right ? "right" : "left", eating ? "gulp" : "normal");
  }

  heart(x: number, y: number) {
    const rows = [".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."];
    this.stamp(ink, x - 9, y - 6, rows, 2);
    this.stamp(red, x - 9, y - 8, rows, 2);
    this.rect(white, x - 6, y - 5, 3, 3);
  }

  glint(x: number, y: number) {
    this.stamp(white, x - 3, y - 3, ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#..."]);
  }

  // Small-town lights across the rooftops.
  skyline(horizon: number, moon: number) {
    const r = this.rect.bind(this);
    ["#0a1632", "#142550", "#233666", "#3e477d", "#7d5682", "#e88680"].forEach((color, i) =>
      r(color, 0, horizon - 120 + i * 20, 224, 20));
    for (let i = 0; i < 34; i++) {
      const x = i * 89 % 220;
      const y = horizon - 46 - (i * 23 % 73);
      if (i % 8 === 0) this.glint(x, y);
      else r(i % 2 ? ice : steel, x, y, 1, 1);
    }
    this.panel("#324979", moon - 15, horizon - 88, 30, 30, 5);
    this.panel(white, moon - 11, horizon - 84, 22, 22, 4);
    r("#efe0b9", moon, horizon - 69, 5, 3);
    r("#efe0b9", moon - 7, horizon - 77, 3, 3);
    for (let i = 0; i < 14; i++) {
      const x = i * 17;
      const h = 13 + (i * 37 % 19);
      r("#1d2950", x, horizon - h, 17, h);
      r("#1d2950", x + 6, horizon - h - 3, 7, 3);
      r(ink, x + 3, horizon - h + 4, 14, h - 4);
      for (let j = 0; j < 6; j++) {
        const index = (i * 3 + j * 7) % 11;
        if (index < 7) r(index < 4 ? "#344d78" : "#ffa96c", x + 5 + j % 3 * 4, horizon - h + 6 + 5 * Math.floor(j / 3), 2, 3);
      }
    }
  }
}

function dinner(s: Stage) {
  const f = s.frame;
  const r = s.rect.bind(s);
  r("#243957", 0, 0, 224, 288);
  for (let y = 21; y < 148; y += 16) r("#1d314c", 0, y, 224, 1);
  // Window, booth, clock at three and one very warm pool of light.
  r(ink, 11, 29, 147, 103);
  s.ctx.save();
  s.ctx.beginPath();
  s.ctx.rect(15, 33, 139, 92);
  s.ctx.clip();
  s.skyline(125, 41);
  s.ctx.restore();
  r("#0e1e3a", 66, 31, 4, 94);
  r("#0e1e3a", 125, 31, 4, 94);
  r("#0e1e3a", 15, 73, 140, 4);
  r(steel, 9, 126, 151, 3);
  s.panel(ink, 169, 45, 42, 42, 7);
  s.panel("#cbebea", 173, 49, 34, 34, 6);
  r(ink, 189, 53, 2, 14);
  r(ink, 189, 65, 10, 3);
  r(red, 188, 64, 4, 4);
  r("#152641", 0, 138, 224, 71);
  for (let x = 2; x < 224; x += 24) r("#324568", x, 141, 21, 53);
  r(ink, 0, 209, 224, 79);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
    r("#152847", 44 * x - 22 * (y % 2), 214 + 23 * y, 43, 22);
  }
  r(ink, 111, 0, 3, 28);
  s.panel("#9b4537", 99, 24, 27, 18, 4);
  s.panel("#ef6d41", 90, 32, 45, 13, 3);
  r(gold, 88, 42, 49, 4);
  r(white, 94, 46, 37, 3);
  for (let i = 0; i < 43; i++) r("#ffca5416", 92 - i, 49 + i * 3, 41 + i * 2, 3);
  s.panel(ink, 46, 119, 76, 99, 5);
  s.panel("#a23646", 50, 123, 68, 90, 4);
  r("#ea6460", 55, 125, 58, 3);
  const alarm = f >= 122 && f < 198;
  const nibble = !s.reduced && f >= 332 && f < 422 ? 2 * (1 - Math.cos((f - 332) * Math.PI / 15)) : 0;
  const entering = ramp(f, 228, 280);
  const medic = f < 225;
  const approach = medic ? ramp(f, 0, 50) : entering;
  const exit = ramp(f, 167, 224);
  const seated = medic ? ramp(f, 50, 68) - ramp(f, 122, 131) : ramp(f, 280, 298);
  const x = -49 + 127 * (approach - (medic ? exit : 0));
  const y = 115 + 13 * seated + nibble;
  // Only the upper half of each diner should be visible over the table.
  r(ink, x - 23, y + 18, 46, 39);
  r(medic ? "#263454" : "#d14a2a", x - 20, y + 20, 40, 36);
  r(medic ? gold : "#ff974b", x - 20, y + 24, 40, 10);
  r(ink, x - 20, y + 33, 40, 6);
  r("#7c97bc", x - 7, y + 34, 14, 4);
  r(ink, x - 2, y + 38, 4, 15);
  s.ctx.save();
  s.ctx.beginPath();
  s.ctx.rect(0, 0, 224, round(y) + 30);
  s.ctx.clip();
  s.actor(medic ? "medic" : "regular", x, y, 99, !medic || !exit, approach < 1 || (medic && exit > 0), !medic && nibble > 2);
  s.ctx.restore();

  // Folded napkin tucks under the chin.
  if (f >= 298) {
    const tuck = ramp(f, 298, 326);
    const nx = x - 51 + 29 * tuck;
    const ny = y + 41 - 28 * tuck;
    s.panel(ink, nx - 2, ny - 2, 39, 29);
    s.panel(white, nx, ny, 35, 25);
    r(red, nx, ny + 16, 35, 3);
    r(red, nx + 6, ny, 3, 25);
    for (let i = 0; i < 5; i++) r("#d3e1e8", nx + 11 + i * 5, ny + 4, 2, 11);
  }

  for (const leg of [29, 183]) {
    r(ink, leg, 214, 14, 49);
    r("#954734", leg + 3, 214, 8, 45);
  }
  s.panel(ink, 11, 169, 202, 60, 5);
  s.panel("#893e39", 14, 172, 196, 53, 3);
  s.panel("#e38c54", 14, 172, 196, 40, 3);
  r("#ffce7b", 17, 210, 190, 3);
  for (const i of [0, 1, 2]) r("#c86943", 15, 180 + i * 11, 194, 1);
  s.panel("#753b3a", 79, 178, 81, 24, 6);
  s.panel("#fdebbe", 81, 177, 77, 22, 6);
  s.panel("#b7c5ba", 87, 180, 65, 13, 4);
  const bites = Math.min(3, Math.max(0, Math.floor((f - 325) / 30)));
  if (bites < 3) {
    drawItem(s.ctx, 7, 121, 174 + 4 * bites, 62 - 15 * bites, f);
  } else {
    for (let i = 0; i < 5; i++) r("#a04a27", 100 + (i * 17 % 45), 183 + (i * 13 % 8), 2, 2);
    s.glint(135, 184);
    s.heart(133, 100 - 9 * ramp(f, 415, 453));
  }
  // Half a forkful, then the radio spoils it. The second diner is luckier.
  const lift = ramp(f, 73, 119) - ramp(f, 135, 156);
  const eating = f >= 332 && f < 422;
  const scoop = eating ? Math.sin((f - 332) * Math.PI / 30) ** 2 : 0;
  const fx = 105 - 22 * lift - 27 * scoop;
  const fy = 183 - 24 * lift - 46 * scoop;
  if (lift > 0 || eating) {
    const sleeve = medic ? "#2fbbe3" : "#ff974b";
    const elbow = x - 38 + 6 * (1 - seated);
    s.line(ink, x - 34, y + 15, elbow, y + 32, 14);
    s.line(ink, elbow, y + 32, fx - 34, fy + 6, 14);
    s.line(sleeve, x - 32, y + 17, elbow + 2, y + 34, 10);
    s.line(sleeve, elbow + 2, y + 34, fx - 32, fy + 8, 10);
    r(medic ? ice : "#ffde84", elbow + 2, y + 33, 10, 4);
  }
  s.line(ink, fx - 31, fy + 11, fx - 4, fy + 1, 5);
  s.line(ice, fx - 30, fy + 12, fx - 3, fy + 2, 3);
  r(ink, fx - 5, fy - 3, 14, 12);
  for (let i = 0; i < 3; i++) r(white, fx - 4, fy - 2 + 4 * i, 12, 2);
  if (lift > 0 || scoop > 0) s.panel("#f78c34", fx + 1, fy - 4, 10, 9);
  if (lift > 0 || eating) {
    s.panel(ink, fx - 35, fy + 5, 16, 15);
    s.panel("#ffcc8b", fx - 33, fy + 7, 12, 11);
  }

  r(ink, 187, 118, 4, 32);
  s.panel(ink, 164, 142, 31, 48);
  r(steel, 168, 146, 23, 39);
  r(ink, 170, 149, 19, 12);
  r(alarm ? gold : "#56dcac", 172, 151, 15, 8);
  for (let i = 0; i < 4; i++) r(ink, 171, 165 + i * 5, 17, 2);
  if (alarm) {
    const dy = s.reduced ? 0 : 3 * Math.sin((f - 122) / 7);
    for (const side of [-1, 1]) {
      const ax = 189 + side * 7;
      s.line(gold, ax, 128, ax + side * 10, 120 - dy, 3);
      s.line(gold, ax + side * 10, 120 - dy, ax + side * 4, 117 - dy, 3);
      s.line(gold, ax + side * 4, 117 - dy, ax + side * 14, 106 - dy, 3);
    }
    if (!exit) for (let i = -1; i <= 1; i++) s.line(gold, 75 + i * 15, 56, 75 + i * 10, 65, 3);
  }
}

function street(s: Stage) {
  const r = s.rect.bind(s);
  s.skyline(113, 24);
  r("#0b142b", 0, 113, 224, 175);
  r(steel, 0, 116, 224, 3);
  r("#213651", 0, 119, 224, 47);
  for (let i = 0; i < 6; i++) r("#f9cf7f", i * 43, 138, 23, 2);
  r("#6682a0", 0, 165, 224, 5);
  for (let i = 0; i < 6; i++) r("#36476b", i * 40, 171, 39, 9);
}

// The ambulance and ladder truck share a chassis. Origin at the front
// bumper's x and the tire contact patch's y, with both cabs facing left.
function rig(s: Stage, x: number, y: number, ladder: boolean) {
  s.ctx.save();
  s.ctx.translate(round(x), round(y));
  const r = s.rect.bind(s);
  const paint = ladder ? "#dc2849" : "#deebec";
  const stripe = ladder ? gold : red;
  s.panel(ink, 0, -17, 146, 19, 5);
  s.panel(ink, 2, -48, 141, 39, 4);
  s.panel(ink, 15, -63, 53, 36, 5);
  s.panel(ink, 64, -72, 81, 61);
  s.panel(paint, 18, -60, 47, 42);
  s.panel(paint, 67, -69, 75, 54);
  r(paint, 5, -39, 61, 25);
  r(paint, 11, -43, 9, 7);
  r("#164271", 20, -57, 41, 25);
  r("#4683ac", 21, -55, 38, 9);
  s.line(ice, 25, -54, 21, -47, 2);
  s.line(ice, 31, -54, 24, -43, 2);
  if (!ladder) {
    s.ctx.save();
    s.ctx.beginPath();
    s.ctx.rect(20, -57, 41, 25);
    s.ctx.clip();
    s.actor("medic", 42, -39, 39, true);
    s.ctx.restore();
    r(ink, 79, -58, 24, 22);
    r("#204473", 81, -56, 20, 18);
    r("#467097", 81, -56, 20, 7);
    s.line(ice, 94, -54, 85, -43, 2);
    r("#889fc3", 109, -59, 1, 41);
    r("#889fc3", 133, -59, 1, 41);
    r(ink, 126, -43, 4, 2);
  } else {
    for (let i = 0; i < 4; i++) {
      r(ink, 71 + i * 17, -57, 16, 37);
      r(steel, 72 + i * 17, -56, 14, 35);
      for (let j = 0; j < 6; j++) r("#8ca9c8", 72 + i * 17, -54 + j * 5, 14, 2);
    }
  }
  r(stripe, 5, -29, 137, 7);
  r(gold, 5, -21, 137, 2);
  r(ink, 57, -31, 6, 2);
  r(white, 5, -36, 7, 7);
  r(steel, 0, -20, 16, 6);
  r(steel, 130, -20, 17, 6);
  r(red, 138, -34, 5, 8);
  r(ink, 24, -67, 31, 6);
  for (let i = 0; i < 4; i++) {
    const color = i % 2 ? "#4595ff" : red;
    r(color, 26 + i * 7, -66, 6, 5);
    r(white, 26 + i * 7, -66, 5, 1);
  }
  for (let i = 0; i < 4; i++) {
    r(i % 2 ? "#4595ff" : red, 70 + i * 20, -67, 9, 5);
    r(white, 72 + i * 20, -67, 6, 1);
  }
  for (const tire of [30, 114]) {
    s.panel(ink, tire - 14, -28, 28, 28, 6);
    s.panel(steel, tire - 9, -23, 18, 18, 4);
    s.panel("#c3dfeb", tire - 6, -20, 12, 12, 2);
    r(ink, tire - 3, -17, 6, 6);
    const phase = x / 12;
    r(white, tire + 7 * Math.cos(phase), -15 + 7 * Math.sin(phase), 2, 2);
  }
  if (ladder) {
    const extension = ramp(s.frame, 105, 209);
    const n = 65 + 26 * extension;
    const slope = .09 + .28 * extension;
    for (let i = 0; i < n; i += 8) r(steel, 39 + i, -84 - slope * i, 3, 11);
    for (const top of [-85, -75]) {
      s.line(ink, 37, top, 38 + n, top - slope * n, 5);
      s.line("#c6e7f5", 38, top + 1, 38 + n, top - slope * n + 1, 2);
    }
  }
  s.ctx.restore();
}

function helicopter(s: Stage, x: number, y: number) {
  s.ctx.save();
  s.ctx.translate(round(x), round(y));
  const r = s.rect.bind(s);
  if (s.frame > 157) {
    const sweep = ramp(s.frame, 262, 388);
    for (let i = 0; i < 53 + round(41 * sweep); i++) {
      r("#fff5a422", -24 - (.54 - .36 * sweep) * i, 23 + 2 * i, 5 + i, 2);
    }
  }
  r(ink, -3, -28, 6, 15);
  const span = s.reduced ? 50 : 47 + 7 * Math.cos(s.frame / 6);
  s.panel(ink, -span, -30, 2 * span, 5);
  r("#b8d8ea", -span, -29, 2 * span, 2);
  r(ink, 25, -10, 58, 10);
  r(gold, 23, -8, 59, 6);
  r(ink, 74, -22, 11, 20);
  r(gold, 76, -20, 7, 17);
  s.panel(ink, 75, -18, 13, 13);
  r(red, 79, -14, 5, 5);
  r(ink, -16, 12, 4, 13);
  r(ink, 15, 12, 4, 13);
  r(ink, -29, 23, 54, 4);
  r(white, -30, 22, 55, 2);
  s.panel(ink, -34, -19, 69, 38, 8);
  s.panel(gold, -31, -16, 63, 32, 6);
  s.panel("#153560", -31, -12, 34, 23, 4);
  s.panel("#2e5b83", 9, -11, 16, 17);
  s.line(ice, 19, -10, 12, -2, 2);
  s.actor("flight", -13, -1, 26, false);
  r(red, -25, 10, 51, 4);
  r(white, -24, 17, 7, 6);
  s.ctx.restore();
}

function cat(s: Stage, x: number, y: number, walking: boolean) {
  s.ctx.save();
  s.ctx.translate(round(x), round(y));
  const r = s.rect.bind(s);
  const orange = "#ff9747";
  const stripe = "#b84628";
  const step = walking && Math.floor(s.frame / 8) % 2 ? 2 : 0;
  const wave = s.reduced ? 0 : 2 * Math.sin(s.frame / 11);
  s.line(ink, -9, -5, -16, -10 + wave, 5);
  s.line(ink, -16, -10 + wave, -15, -19 + wave, 5);
  s.line(orange, -8, -5, -15, -9 + wave, 3);
  s.line(white, -15, -9 + wave, -14, -18 + wave, 3);
  s.panel(ink, -11, -14, 19, 14, 3);
  s.panel(orange, -9, -12, 16, 10);
  r(stripe, -6, -12, 2, 5);
  r(white, -8 + step, -3, 6, 3);
  r(white, 3 - step, -4, 5, 4);
  s.panel(ink, -5, -23, 21, 16, 3);
  s.panel(orange, -3, -21, 17, 12);
  for (const ear of [-4, 9]) {
    r(ink, ear, -27, 6, 7);
    r(orange, ear + 1, -25, 4, 7);
    r("#ffada7", ear + 2, -23, 2, 4);
    r(ink, ear + 3, -17, 2, 4);
  }
  r(white, 4, -13, 6, 4);
  r(stripe, 6, -14, 3, 2);
  r(stripe, 4, -21, 2, 3);
  r(stripe, 8, -21, 2, 3);
  s.ctx.restore();
}

function rescue(s: Stage) {
  const f = s.frame;
  const r = s.rect.bind(s);
  street(s);
  r("#17394c", 0, 180, 224, 108);
  for (let i = 0; i < 58; i++) {
    const x = i * 79 % 224;
    const y = 183 + (i * 39 % 104);
    r("#31655e", x, y, 2, 3);
    r("#31655e", x + 2, y + 2, 3, 2);
  }
  rig(s, -166 + 116 * ramp(f, 12, 107), 155, true);
  helicopter(s, 314 - 178 * ramp(f, 64, 160), 48 + (s.reduced ? 0 : 3 * Math.sin(f / 16)));

  // The entire response gathers around a tree shorter than the crew.
  const crowd = ["nurse", "doctor", "police", "supervisor", "student", "fire", "bystander", "billing", "medic", "dog"] as const;
  crowd.forEach((who, i) => {
    const fromLeft = i % 4 < 2;
    const row = Math.floor(i / 4);
    const target = [22, 64, 160, 202][i % 4];
    const start = fromLeft ? -78 : 301;
    const move = ramp(f, 65 + i * 13, 130 + i * 13);
    const x = start + move * (target - start);
    const y = 141 + row * 46;
    s.panel(ink, x - 18, y + 15, 36, 9, 3);
    s.actor(who, x, y, 44, fromLeft, move < 1);
  });

  s.panel(ink, 90, 212, 46, 10, 4);
  r(ink, 106, 179, 11, 38);
  r("#a26136", 108, 181, 7, 34);
  r("#f9a74a", 108, 184, 2, 31);
  s.line("#a26136", 111, 204, 123, 195, 4);
  s.panel(ink, 86, 171, 52, 22, 5);
  s.panel(ink, 95, 164, 32, 19, 5);
  s.panel("#279674", 88, 174, 48, 16, 5);
  s.panel("#51d992", 97, 166, 28, 17, 4);
  r("#b7f289", 101, 169, 11, 3);
  r("#b7f289", 92, 178, 6, 3);

  const arrive = ramp(f, 194, 264);
  const regular = 268 - arrive * 79;
  s.panel(ink, regular - 27, 252, 54, 11, 4);
  s.actor("regular", regular, 229, 68, false, arrive < 1);
  const climb = ramp(f, 258, 288);
  const down = ramp(f, 291, 318);
  const walk = ramp(f, 326, 400);
  const hop = s.reduced ? 0 : 5 * Math.sin(climb * Math.PI) + 7 * Math.sin(down * Math.PI);
  const catX = 111 + 10 * climb + 5 * down + 10 * walk;
  const catY = 164 + 31 * climb + 21 * down + 38 * walk - hop;
  s.panel(ink, catX - 11, catY - 3, 22, 5);
  cat(s, catX, catY, f >= 258 && f < 400);
  if (f > 400) s.heart(123, 237 - 11 * ramp(f, 400, 442));
}

// The bubbles make the four conflicting hand signals readable on phones.
function signal(s: Stage, x: number, y: number, turn: number) {
  const stop = turn < 0;
  const r = s.rect.bind(s);
  s.panel(ink, x - 21, y - 20, 42, 40, 5);
  r(ink, x - 5, y + 20, 10, 4);
  s.panel(stop ? "#cc2445" : white, x - 18, y - 17, 36, 34, 5);
  if (stop) {
    for (let i = 0; i < 4; i++) {
      const h = [13, 17, 15, 11][i];
      r(white, x - 8 + 5 * i, y + 3 - h, 4, h);
    }
    s.panel(white, x - 8, y, 19, 11);
    r(white, x - 5, y + 10, 13, 4);
    s.line(white, x - 14, y - 3, x - 7, y + 5, 4);
  } else {
    s.ctx.save();
    s.ctx.translate(round(x), round(y));
    s.ctx.rotate(turn * Math.PI / 2);
    r(ink, -13, -3, 22, 6);
    s.line(ink, 0, -12, 10, -2, 5);
    s.line(ink, 0, 8, 10, -2, 5);
    s.ctx.restore();
  }
}

function garage(s: Stage) {
  const f = s.frame;
  const r = s.rect.bind(s);
  street(s);
  // Bay door, steel frame and the stack of spare cardboard boxes.
  r(ink, 81, 0, 143, 139);
  r("#425f7c", 85, 0, 139, 34);
  r("#1e304e", 88, 38, 118, 97);
  r("#47688a", 88, 38, 118, 14);
  for (let i = 0; i < 4; i++) r("#334d71", 88, 38 + i * 4, 118, 1);
  r("#506686", 88, 54, 8, 78);
  r("#506686", 199, 54, 8, 78);
  r(steel, 209, 34, 15, 106);
  for (let i = 0; i < 6; i++) s.line(gold, 210, 39 + i * 17, 219, 46 + i * 17, 5);
  r(ink, 113, 15, 68, 13);
  r(white, 115, 18, 64, 7);
  r(gold, 116, 25, 62, 2);
  r("#567090", 0, 142, 224, 146);
  for (let i = 0; i < 4; i++) {
    const x = -49 + i * 108;
    s.line("#405675", 111, 139, x, 288, 2);
  }
  for (const y of [164, 203, 257]) r("#405675", 0, y, 224, 2);
  r(gold, 0, 150, 224, 3);

  const approach = ramp(f, 3, 161) * .71 + ramp(f, 175, 231) * .29;
  const bump = ramp(f, 231, 244);
  const spring = ramp(f, 244, 268);
  const crush = 13 * bump - 3 * spring;
  const x = -89 + 123 * approach + crush;
  for (const y of [95, 115]) {
    r(ink, 181 + crush, y, 27 - crush, 21);
    r("#d99049", 183 + crush, y + 2, 23 - crush, 17);
    r("#ffd894", 192 + crush / 2, y + 2, 5, 7);
    s.line("#764234", 183 + crush, y + 10, 183 + 1.3 * crush, y + 4, 2);
  }
  rig(s, x, 140, false);
  if (f >= 232 && f <= 291) {
    const radius = 13 + 20 * ramp(f, 232, 246) - 12 * ramp(f, 268, 291);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const reach = radius * (i % 2 ? 1 : 1.45);
      s.line("#ff7f37", 187, 106, 187 + reach * Math.cos(a), 106 + reach * Math.sin(a), 5);
      s.line(gold, 188, 107, 188 + .83 * reach * Math.cos(a), 107 + .83 * reach * Math.sin(a), 3);
    }
    s.panel(white, 179, 98, 20, 20, 5);
  }

  const crew = ["nurse", "police", "fire", "regular"] as const;
  crew.forEach((who, i) => {
    const cx = 28 + 56 * i;
    const stop = who === "regular";
    const blame = f >= 311 + 14 * i;
    const dir = blame ? [0, 2, 2, -1][i] : [0, 3, 2, -1][i];
    const flinch = s.reduced || stop ? 0 : 5 * Math.sin(Math.PI * ramp(f, 232, 265));
    const cy = 228 - flinch;
    s.panel("#192944", cx - 23, 251, 46, 9, 4);
    s.actor(who, cx, cy, 62, dir === 0 || dir === 3);
    if (f < 24 + 16 * i) return;
    if (f >= 232 && !blame && !stop) {
      for (const dx of [-1, 0, 1]) {
        s.line(gold, cx + dx * 12, cy - 50, cx + dx * 8, cy - 42, 3);
      }
      return;
    }
    const wave = s.reduced || stop || blame ? 0 : 2 * Math.sin((f + 7 * i) / 7);
    const side = dir === 2 || stop ? -1 : 1;
    const handY = cy + wave + (dir === 3 || stop ? -10 : 6);
    const handX = cx + 21 * side;
    s.line(ink, cx + side * 15, cy + 9, handX, handY, 6);
    s.panel(white, handX - 2, handY - 2, 9, 9);
    if (stop || dir === 3) r(white, handX - 1, handY - 7, stop ? 7 : 3, 6);
    else r(white, handX + side * 5, handY - 1, 6, 3);
    signal(s, cx, 171 + wave, dir);
  });
  if (f > 382) {
    s.glint(171, 150);
    s.glint(219, 179);
    s.glint(175, 193);
  }
}

export function drawScene(ctx: CanvasRenderingContext2D, level: number, frame: number, reduced: boolean) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(3, 3);
  const stage = new Stage(ctx, frame, reduced);
  if (level === 2) dinner(stage);
  else if (level === 5) rescue(stage);
  else garage(stage);
  ctx.restore();
}
