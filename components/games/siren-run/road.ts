import { line, oval, rand, sprite } from "./scenery";
import { moonRoute } from "@/lib/games/siren-run/routes";
import type { Run } from "@/lib/games/siren-run/run";

type C = CanvasRenderingContext2D;

// World space here uses meters, increasing right and DOWN.
function sign(c: C, x: number, y: number, number: number) {
  c.save();
  c.translate(x, y);
  line(c, 0, 0.4, 0, -2.8, 0.14, "#463125");
  line(c, -0.04, 0.3, -0.04, -2.8, 0.045, "#e9c599");
  const green = number === 0 || number % 250 === 0;
  const width = green ? 3.5 : 1.64;
  const label = number === 0 ? "Millstadt" : green ? number + " m" : number % 100 === 0 ? "163" : "158";
  c.beginPath();
  c.roundRect(-width / 2, -3.55, width, 1.54, 0.16);
  c.strokeStyle = "#142839";
  c.lineWidth = 0.18;
  c.stroke();
  c.fillStyle = green ? "#13704e" : "#fffde8";
  c.fill();
  c.strokeStyle = "#fffde8";
  c.lineWidth = 0.055;
  c.stroke();
  c.fillStyle = green ? "#fffde8" : "#1c2c42";
  c.font = "bold 14px Arial";
  c.textAlign = "center";
  c.scale(0.02, 0.02);
  c.fillText(green ? (number === 0 ? "WELCOME TO" : "CHECKPOINT") : "ILLINOIS", 0, -156);
  c.font = "bold 36px Arial";
  c.fillText(label, 0, -116, (width - 0.28) * 50);
  c.restore();
}

export function road(c: C, run: Run, start: number, end: number, bottom: number, winter: boolean) {
  const y = (x: number) => -run.height(x);
  const left = Math.floor(start) - 3,
    right = Math.ceil(end) + 3;
  c.lineJoin = "round";
  if (run.player.route === moonRoute) return moonRoad(c, y, left, right, bottom, end - start < 21);
  for (let i = Math.floor(left / 50); i <= Math.ceil(right / 50); i++) {
    if (i >= 0) {
      const compact = end - start < 21;
      const x = i ? i * 50 + (i % 5 && i % 2 ? 7 : 0) : compact ? -1.7 : -4.45;
      sign(c, x, y(x) - (!i && compact ? 1.32 : 0), i * 50);
    }
  }
  for (let x = left; x < right; x++) {
    const h = y(x);
    if (x % 2 === 0 && (x < 3 || (x + 6) % 32 < 12)) {
      const h2 = y(x + 2);
      for (const dy of [0.48, 0.92]) {
        line(c, x, h - dy, x + 2, h2 - dy, 0.19, "#724125");
        line(c, x, h - dy - 0.05, x + 2, h2 - dy - 0.05, 0.083, "#ffcc75");
      }
      if (winter) {
        for (let j = 0; j < 6; j++) {
          oval(c, x + j / 3, h - 1.03 + ((h2 - h) * j) / 6, 0.068, 0.092, ["#fa263a", "#fff69a", "#47e8ff"][j % 3]);
        }
      }
      for (const pos of [x, x + 2]) {
        line(c, pos, y(pos) - 1.22, pos, y(pos) + 0.48, 0.22, "#613b2b");
        line(c, pos - 0.05, y(pos) - 1.21, pos - 0.05, y(pos) + 0.1, 0.1, "#c78949");
        oval(c, pos, y(pos) - 1.23, 0.115, 0.06, "#ffdf94");
      }
    }
    for (let i = 0; i < 7; i++) {
      const k = x * 7 + i;
      const xx = x + i / 7;
      const yy = y(xx);
      const ht = 0.08 + rand(k * 273) ** 3 * 0.46;
      line(c, xx, yy, xx + 0.16, yy - ht, 0.085, i % 2 ? "#6ba41a" : "#b7cc28");
      if (rand(k * 239) > 0.965) oval(c, xx + 0.16, yy - ht, 0.08, 0.07, i % 2 ? "#fff6b8" : "#ff9040");
    }
  }
  const track = new Path2D();
  track.moveTo(left, y(left));
  for (let i = left * 6 + 1; i <= right * 6; i++) track.lineTo(i / 6, y(i / 6));
  const ground = new Path2D(track);
  ground.lineTo(right, bottom);
  ground.lineTo(left, bottom);
  ground.closePath();
  c.fillStyle = "#522d32";
  c.fill(ground);
  c.save();
  c.clip(ground);
  for (const [n, color] of ["#704032", "#8e4d33", "#ab6135"].entries()) {
    c.lineWidth = [10, 5.7, 3.4][n];
    c.strokeStyle = color;
    c.stroke(track);
  }
  for (let x = left; x < right; x++) {
    const h = y(x);
    for (let j = 0; j < 13; j++) {
      const k = x * 33 + j;
      const xx = x + rand(97 * k);
      const depth = rand(k * 81);
      const yy = h + 1 + depth ** 2 * 8;
      if (yy > bottom + 1) continue;
      const size = (0.07 + rand(k * 29) * 0.26) * (0.55 + depth);
      c.fillStyle = j % 2 ? "#33182c48" : "#f8ad5340";
      c.beginPath();
      c.moveTo(xx - size, yy);
      c.lineTo(xx - size * 0.42, yy - size * 0.65);
      c.lineTo(xx + size * 0.75, yy - size * 0.51);
      c.lineTo(xx + size, yy + size * 0.3);
      c.lineTo(xx - size * 0.7, yy + size * 0.48);
      c.fill();
      if (size > 0.2)
        line(c, xx - size * 0.42, yy - size * 0.66, xx + size * 0.72, yy - size * 0.51, 0.04, "#ffbe6945");
    }
  }
  for (const [thickness, color] of [
    [1.68, "#703b2c"],
    [1.46, "#a35328"],
    [1.24, "#e59233"],
    [1.06, "#47661a"],
    [0.84, "#76ab14"],
    [0.62, "#b5da1d"],
    [0.38, "#ffe161"],
    [0.27, "#de8f37"],
    [0.17, "#ffdc80"],
  ] as const) {
    c.lineWidth = thickness;
    c.strokeStyle = color;
    c.stroke(track);
  }
  for (let i = left * 5; i < right * 5; i++) {
    const x = i / 5,
      h = y(x);
    oval(c, x, h + 0.41, 0.13, 0.1 + 0.12 * rand(i), "#47661a");
    oval(c, x, h + 0.32, 0.12, 0.09 + 0.1 * rand(i), "#76ab14");
    oval(c, x, h + 0.205, 0.06, 0.035, "#dbf248");
  }
  if (run.player.route === 2) {
    c.fillStyle = "#0b0b3855";
    c.fill(ground);
  }
  c.restore();
}

// Cache the small illustrations at high resolution. They share the same world
// coordinates as the physics surface, so they stay put during zoom and recoil.
function moonArt() {
  const rock = sprite(64, 44, (c) => {
    c.scale(0.65, 0.65);
    const shape = new Path2D("M3 50L14 23L40 5L70 10L94 37L90 55L63 64L20 61Z");
    c.fillStyle = "#526391";
    c.fill(shape);
    c.fillStyle = "#a6bce2";
    c.fill(new Path2D("M3 50L14 23L40 5L70 10L51 27L20 33Z"));
    c.fillStyle = "#e5f6ff";
    c.fill(new Path2D("M10 32L14 23L40 5L70 10L39 13Z"));
    c.fillStyle = "#7e94bc";
    c.fill(new Path2D("M20 33L51 27L63 64L20 61L10 53Z"));
    c.fillStyle = "#344071";
    c.fill(new Path2D("M51 27L94 37L90 55L63 64L73 47Z"));
    c.strokeStyle = "#1c2b53";
    c.lineWidth = 3;
    c.stroke(shape);
    oval(c, 38, 46, 6, 4, "#a0b5d7");
    oval(c, 38, 44, 6, 4, "#515c89");
  });
  const crater = sprite(80, 44, (c) => {
    c.scale(0.5, 0.5);
    oval(c, 80, 48, 76, 38, "#0c193e55");
    oval(c, 80, 42, 70, 36, "#8699c4");
    oval(c, 78, 39, 69, 35, "#cfdef1");
    oval(c, 81, 39, 60, 29, "#263863");
    oval(c, 91, 44, 48, 23, "#536692");
    oval(c, 92, 51, 39, 16, "#7185af");
    oval(c, 91, 53, 28, 11, "#526089");
    oval(c, 75, 48, 5, 2, "#26375e");
    oval(c, 125, 33, 4, 3, "#8598bf");
  });
  const quartz = sprite(120, 92, (c) => {
    const glow = c.createRadialGradient(60, 52, 5, 60, 52, 53);
    glow.addColorStop(0, "#65fffd9c");
    glow.addColorStop(1, "#21dbff00");
    c.fillStyle = glow;
    c.fillRect(0, 0, 120, 92);
    for (const [x, angle, size] of [
      [55, -0.66, 0.75],
      [69, 0.73, 0.7],
      [52, 0.14, 1],
      [64, -0.2, 0.58],
    ]) {
      c.save();
      c.translate(x, 84);
      c.rotate(angle);
      c.scale(size, size);
      const crystal = new Path2D("M-11 0L-14 -57L-2 -79L13 -59L10 -4Z");
      c.fillStyle = "#11bedb";
      c.fill(crystal);
      c.fillStyle = "#67fff8";
      c.fill(new Path2D("M-11 0L-14 -57L-2 -79L-5 -51L-4 -3Z"));
      c.fillStyle = "#1262b5";
      c.fill(new Path2D("M-4 0L-5 -51L13 -59L10 -4Z"));
      c.fillStyle = "#ecffff";
      c.fill(new Path2D("M-14 -57L-2 -79L-5 -51Z"));
      c.strokeStyle = "#063e78";
      c.lineWidth = 2;
      c.stroke(crystal);
      c.restore();
    }
    c.drawImage(rock, 26, 62, 39, 27);
    c.drawImage(rock, 56, 65, 35, 24);
  });
  const beacon = sprite(90, 124, (c) => {
    const glow = c.createRadialGradient(45, 38, 4, 45, 38, 39);
    glow.addColorStop(0, "#ffb438dd");
    glow.addColorStop(1, "#ff7a0000");
    c.fillStyle = glow;
    c.fillRect(0, 0, 90, 85);
    line(c, 45, 47, 45, 120, 16, "#132344");
    line(c, 44, 47, 44, 120, 9, "#a3b5d8");
    for (const y of [60, 78, 96]) line(c, 40, y, 49, y + 6, 8, "#f57932");
    line(c, 45, 36, 45, 47, 23, "#fe9020");
    line(c, 44, 34, 44, 42, 15, "#ffffcb");
    line(c, 32, 52, 58, 52, 7, "#283455");
    line(c, 29, 114, 61, 114, 13, "#30436f");
    line(c, 29, 110, 61, 110, 4, "#d4ecff");
  });
  return { rock, crater, quartz, beacon };
}
let lunar: ReturnType<typeof moonArt> | undefined;

function moonMarker(c: C, x: number, y: number, distance: number, compact: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(0.02, 0.02);
  const top = !distance && compact ? -214 : -138;
  for (const dx of [-47, 47]) {
    line(c, dx, top + 46, dx, 80, 10, "#14234a");
    line(c, dx - 1, top + 46, dx - 1, 80, 4, "#adc3e8");
    line(c, dx, top + 58, 0, top + 96, 5, "#6576a2");
  }
  c.translate(0, top);
  const shape = new Path2D("M-63 0H63L74 11V53L63 64H-63L-74 53V11Z");
  c.lineWidth = 8;
  c.strokeStyle = "#152345";
  c.stroke(shape);
  c.fillStyle = "#17356b";
  c.fill(shape);
  c.strokeStyle = "#9af9ff";
  c.lineWidth = 3;
  c.stroke(shape);
  c.textAlign = "center";
  c.font = "bold 15px Arial";
  c.fillStyle = "#81f9ff";
  c.fillText(distance ? "CHECKPOINT" : "MILLSTADT", 0, 22);
  c.font = "bold 34px Arial";
  c.fillStyle = "#ffffff";
  c.fillText(distance ? distance + " m" : "MOON", 0, 54, 129);
  for (const dx of [-62, 62]) oval(c, dx, 15, 3.6, 3.6, "#ffb441");
  c.restore();
}

function moonRoad(c: C, y: (x: number) => number, left: number, right: number, bottom: number, compact: boolean) {
  const { rock, crater, quartz, beacon } = (lunar ??= moonArt());
  const track = new Path2D();
  const heights = [y(left)];
  track.moveTo(left, heights[0]);
  let base = Math.max(bottom, heights[0] + 1);
  let top = heights[0];
  for (let i = left * 6 + 1; i <= right * 6; i++) {
    const h = y(i / 6);
    heights.push(h);
    base = Math.max(base, h + 1);
    top = Math.min(top, h);
    track.lineTo(i / 6, h);
  }
  if (top > bottom + 3) return;
  // Sample each point only once, then share it between the tire line,
  // the strata below and props resting on the tangent of the grade.
  function place(index: number) {
    c.translate(left + index / 6, heights[index]);
    c.rotate(Math.atan((heights[index + 1] - heights[index - 1]) * 3));
  }
  for (let i = Math.floor(left / 250); i <= Math.ceil(right / 250); i++) {
    const x = i === 0 ? (compact ? -1.94 : -4.48) : i * 250;
    if (i >= 0 && x > left - 2 && x < right + 2) moonMarker(c, x, y(x), i * 250, compact);
  }
  for (let i = left + 1; i < right; i++) {
    if (i > 0 && i % 25 === 18) c.drawImage(beacon, i - 0.54, heights[(i - left) * 6] - 1.39, 1.08, 1.49);
    const size = 0.19 + rand(i * 317 + 43) ** 3 * 0.76;
    c.save();
    place((i - left) * 6 + Math.floor(rand(i * 21 + 77) * 5) - 2);
    c.drawImage(rock, -size * 0.5, -size * 0.41, size, size * 0.7);
    if (size > 0.67) c.drawImage(rock, 0.12, -0.2, 0.47, 0.33);
    if (i % 13 === 4) {
      const width = 0.79 + rand(i * 91) * 0.58;
      c.drawImage(quartz, -width * 0.5, -width * 0.63, width, width * 0.77);
    }
    c.restore();
  }
  const ground = new Path2D(track);
  ground.lineTo(right, base);
  ground.lineTo(left, base);
  ground.closePath();
  c.fillStyle = "#6b81ac";
  c.fill(ground);

  // Broken volcanic strata below the continuous tire line.
  for (const [depth, color] of [
    [1.1, "#526593"],
    [1.85, "#2e3c6e"],
    [2.6, "#34467b"],
    [3.4, "#22345f"],
    [4.7, "#17264b"],
    [7.5, "#101932"],
  ] as const) {
    if (top + depth * 0.8 > bottom) break;
    c.beginPath();
    c.moveTo(left, base);
    for (let i = left * 2; i <= right * 2; ++i) {
      const x = i * 0.5;
      const ripple = 0.11 * Math.sin(x * 1.3 + depth) + 0.12 * rand(i + 311);
      c.lineTo(x, heights[(i - left * 2) * 3] + depth * (1 + ripple) - 0.13);
    }
    c.lineTo(right, base);
    c.fillStyle = color;
    c.fill();
  }
  c.save();
  c.clip(ground);
  for (let i = left; i < right; i++) {
    const h = heights[(i - left) * 6];
    for (let j = 0; j < 9; j++) {
      const k = i * 53 + j + 573;
      const x = i + rand(k * 31),
        z = rand(k * 51);
      const depth = 0.68 + z * z * 7.8;
      if (depth + h > bottom + 1) continue;
      const size = (0.14 + rand(k * 71) * 0.56) * (z + 0.48);
      if (size < 0.15) continue;
      c.globalAlpha = 0.49 - 0.35 * z;
      c.drawImage(rock, x, h + depth, size, size * 0.53);
    }
    c.globalAlpha = 1;
    if (Math.abs(i + 4) % 13 === 0) {
      const size = 1.13 + rand(i * 31) * 0.89;
      c.save();
      c.translate(i, h + 2.1 + rand(i * 147) * 1.5);
      c.rotate((rand(i * 431) - 0.5) * 1.1);
      c.scale(size, size);
      oval(c, 0, 0, 0.52, 0.35, "#142249a6");
      c.drawImage(quartz, -0.5, -0.48, 1, 0.77);
      c.drawImage(rock, -0.45, 0.09, 0.38, 0.24);
      c.drawImage(rock, 0.15, 0.15, 0.25, 0.17);
      c.restore();
    }
  }
  for (const [width, color] of [
    [1.48, "#293d6a"],
    [1.29, "#7f98c2"],
    [1.09, "#a8bfdb"],
    [0.51, "#c8e0f5"],
    [0.15, "#f6ffff"],
  ] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(track);
  }
  for (let i = left * 2 + 1; i < right * 2; i++) {
    const size = 0.1 + rand(i * 201 + 7) ** 2 * 0.46;
    c.save();
    place((i - left * 2) * 3 + Math.floor(rand(i * 87 + 27) * 2));
    c.drawImage(crater, -size * 0.5, 0.14 + rand(i * 418 + 1) * 0.16, size, size * 0.53);
    if (i % 5 === 1 && rand(i * 92) > 0.25) {
      const width = 0.65 + rand(i * 611) * 0.63;
      const depth = 0.8 + rand(i * 228) * 0.64;
      c.globalAlpha = 0.76;
      c.drawImage(crater, -width * 0.5, depth, width, width * 0.54);
      c.drawImage(crater, width * 0.33, depth + width * 0.4, width * 0.38, width * 0.21);
    }
    c.restore();
  }
  c.restore();
}
