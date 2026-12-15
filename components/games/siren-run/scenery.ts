// Static roadside illustrations are drawn once per game at a higher resolution.
type C = CanvasRenderingContext2D;
export function sprite(w: number, h: number, paint: (ctx: C) => void) {
  const image = document.createElement("canvas");
  image.width = w * 2;
  image.height = h * 2;
  const c = image.getContext("2d")!;
  c.scale(2, 2);
  c.lineJoin = "round";
  c.lineCap = "round";
  paint(c);
  return image;
}

export function rand(i: number) {
  let n = Math.imul(i ^ (i >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function oval(c: C, x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  c.fill();
}

export function line(c: C, x: number, y: number, a: number, b: number, width: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}

function tinMan(c: C) {
  const steel = c.createLinearGradient(20, 0, 142, 0);
  ["#8397aa", "#ffd9a1", "#fffbed", "#edece5", "#aec0d6", "#7790b2", "#4e6483", "#8bb9d6"].forEach((col, i) =>
    steel.addColorStop(i / 7, col),
  );
  const ink = "#273e5e";
  c.fillStyle = steel;
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.fillRect(73, 88, 14, 230);
  c.strokeRect(73, 88, 14, 230);
  for (const y of [116, 180, 244]) {
    const x = 29 - (y - 116) * 0.117;
    for (const a of [x, 160 - x]) {
      line(c, a, y, 160 - a, y + 64, 1.7, "#4b6075");
      line(c, a, y, 160 - a, y, 3.4, ink);
      line(c, a, y - 1, 160 - a, y - 1, 1.3, "#ffdfa4");
    }
  }
  for (const x of [26, 53, 107, 134]) {
    const end = x + (x - 80) * 0.36;
    line(c, x, 97, end, 315, 7, ink);
    line(c, x, 97, end, 315, 4, "#8da1b6");
    line(c, x - 1, 97, end - 1, 315, 1.6, "#ffebc3");
  }
  c.strokeStyle = ink;
  c.fillStyle = steel;
  c.lineWidth = 2.3;
  const tank = new Path2D("M20 41Q80 30 140 41V96C140 171 20 171 20 96Z");
  c.fill(tank);
  c.stroke(tank);
  c.fillStyle = "#314e7366";
  c.fill(new Path2D("M20 94Q80 86 140 94L138 111Q80 98 22 110Z"));
  c.fillStyle = steel;
  const roof = new Path2D("M14 42L80 8L146 42Q80 31 14 42Z");
  c.fill(roof);
  c.stroke(roof);
  for (let x = 25; x <= 140; x += 15) line(c, 80, 9, x, 38, 1, "#38517588");
  line(c, 80, 9, 80, 2, 3, ink);
  oval(c, 80, 7, 4, 4, "#db5532");
  c.fillStyle = "#192d4c";
  c.textAlign = "center";
  c.font = "bold 9px Arial";
  c.fillText("V I L L A G E   O F", 80, 54);
  c.font = "bold 24px Georgia, serif";
  c.fillText("Millstadt", 80, 78, 109);
  for (let x = 13; x < 150; x += 8) line(c, x, 85 + (80 - x) ** 2 / 720, x, 96 + (80 - x) ** 2 / 720, 1.3, ink);
  for (const y of [85, 96]) {
    c.strokeStyle = ink;
    c.lineWidth = y === 85 ? 1.8 : 5;
    c.beginPath();
    c.moveTo(13, y + 6);
    c.quadraticCurveTo(80, y - 6, 149, y + 6);
    c.stroke();
    c.strokeStyle = "#fffbda";
    c.lineWidth = 1;
    c.stroke();
  }
}

function tree(c: C, orchard: boolean) {
  const trunk = "#53372a";
  line(c, 85, 84, 87, 217, 18, trunk);
  line(c, 81, 83, 82, 208, 4, "#b46b32");
  line(c, 81, 169, 40, 115, 9, trunk);
  line(c, 85, 177, 133, 107, 8, trunk);
  const leaves = orchard
    ? ["#782e32", "#b6431b", "#ed7520", "#ffad29", "#ffe36a"]
    : ["#103c3b", "#226035", "#519028", "#95bf29", "#e0e94a"];
  for (const [x, y, r] of [
    [58, 106, 39],
    [105, 103, 46],
    [88, 52, 40],
    [124, 77, 36],
    [44, 78, 34],
    [77, 90, 33],
  ]) {
    for (let j = 0; j < 5; j++) {
      const radius = r * (1 - j * 0.115);
      const cx = x - j * 2,
        cy = y - j * 5.7;
      oval(c, cx, cy, radius, radius * 0.92, leaves[j]);
      for (let k = 0; k < 17; k++) {
        const a = k * 0.37,
          size = rand(Math.floor(x * 63 + k + j * 122));
        oval(
          c,
          cx + radius * Math.cos(a) * 0.88,
          cy + radius * Math.sin(a) * 0.83,
          3 + size * 7,
          3 + size * 6,
          leaves[j],
        );
      }
    }
  }
  if (orchard)
    for (let i = 1; i < 19; i++) {
      const x = 35 + rand(i * 22) * 98,
        y = 53 + rand(i * 33) * 63;
      oval(c, x, y, 4, 4.6, "#b71716");
      oval(c, x - 1, y - 1, 2, 2, "#ff6449");
    }
}

// Keep a high-contrast outline over both the night sky and the village.
function starOfLife(c: C) {
  const outline = new Path2D(
    "M31 6H49V24L65 15L74 31L58 40L74 49L65 65L49 56V74H31V56L15 65L6 49L22 40L6 31L15 15L31 24Z",
  );
  c.strokeStyle = "#09164f";
  c.lineWidth = 10;
  c.stroke(outline);
  c.strokeStyle = "#ebffff";
  c.lineWidth = 6;
  c.stroke(outline);
  c.fillStyle = "#003dce";
  c.fill(outline);
  // Draw a fallback while the same agency art used by the HUD loads.
  line(c, 40, 15, 40, 66, 3, "white");
  c.strokeStyle = "white";
  c.lineWidth = 3;
  c.stroke(new Path2D("M45 22 C30 21 29 30 40 35 S52 46 40 51 Q31 56 38 60"));
  const image = new Image();
  image.onload = () => c.drawImage(image, 100, 100, 600, 600, 4, 4, 72, 72);
  image.src = "/images/millstadt-ems/star-of-life.png";
}

function fuel(c: C) {
  const body = new Path2D("M10 29L31 9H64Q72 9 72 17V69Q72 75 66 75H15Q8 75 8 68V33Z M37 24H64V17H44Z");
  c.strokeStyle = "#311a29";
  c.lineWidth = 5;
  c.stroke(body);
  c.fillStyle = "#d91c2b";
  c.fill(body, "evenodd");
  line(c, 12, 29, 32, 11, 3, "#ffb776");
  line(c, 33, 11, 66, 11, 3, "#ff8d68");
  line(c, 14, 18, 22, 11, 12, "#273144");
  line(c, 12, 16, 19, 10, 4, "#dbe3ee");
  c.fillStyle = "#ff4732";
  c.fillRect(12, 32, 55, 37);
  c.fillStyle = "#fffede";
  c.fill(new Path2D("M40 31Q13 62 40 65Q66 63 40 31"));
}

export function illustrations() {
  return {
    tower: sprite(160, 320, tinMan),
    trees: [sprite(174, 218, (c) => tree(c, false)), sprite(174, 218, (c) => tree(c, true))],
    star: sprite(80, 80, starOfLife),
    fuel: sprite(80, 80, fuel),
  };
}
