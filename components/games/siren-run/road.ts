import { line, oval, rand } from "./scenery";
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
