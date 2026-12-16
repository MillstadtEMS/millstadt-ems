// Lunar panoramas are painted only on the first visit. Each strip scrolls
// in metres, so a player can brake, reverse and revisit the same outpost.
import { line, oval, rand, sprite } from "./scenery";

type C = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const navy = "#101942";

function gradient(g: CanvasGradient, ...stops: string[]) {
  stops.forEach((stop, i) => g.addColorStop(i / (stops.length - 1), stop));
  return g;
}

function path(c: C, d: string, fill: Paint, edge?: string, width = 1) {
  const p = new Path2D(d);
  c.fillStyle = fill;
  c.fill(p);
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(p);
  }
}

function glow(c: C, x: number, y: number, radius: number, color: string) {
  oval(
    c,
    x,
    y,
    radius,
    radius,
    gradient(c.createRadialGradient(x, y, 0, x, y, radius), color, color.slice(0, 7) + "00"),
  );
}

function earth(c: C) {
  c.translate(205, 205);
  glow(c, -12, -12, 190, "#2a89ffdd");
  const halo = c.createRadialGradient(0, 0, 125, 0, 0, 196);
  oval(c, 0, 0, 196, 196, gradient(halo, "#95ffff", "#00beff70", "#267bff26", "#2f4ffa0c", "#3647ee00"));
  c.save();
  c.beginPath();
  c.arc(0, 0, 128, 0, Math.PI * 2);
  c.clip();
  const water = gradient(
    c.createRadialGradient(-90, -100, 12, 0, 0, 153),
    "#c9ffff",
    "#37e8f6",
    "#119fee",
    "#1565dc",
    "#0f3496",
  );
  c.fillStyle = water;
  c.fillRect(-130, -130, 260, 260);
  // The Americas, seen over the eastern Pacific.
  const land = gradient(
    c.createLinearGradient(-70, -93, 30, 82),
    "#d8ffc5",
    "#8ed975",
    "#e6db71",
    "#48d57c",
    "#28b599",
  );
  const north =
    "M-130 -52L-97 -98L-44 -123L-35 -112L-8 -120L10 -109L1 -101L24 -95L23 -84L33 -78L21 -76L6 -84L2 -72L9 -65L21 -64L24 -59L33 -64L29 -74L48 -69L61 -56L54 -54L51 -47L42 -48L35 -42L39 -38L30 -38L19 -26L16 -18L19 -7L15 -8L10 -18L-2 -20L-11 -15L-10 -7L-4 -4L4 -9L5 -5L-1 -1L5 4L8 9L18 10L18 14L7 13L-3 6L-13 3L-25 -5L-37 -27L-30 -8L-34 -10L-46 -33L-48 -52L-55 -68L-65 -74L-71 -82L-84 -74L-99 -64L-96 -72L-105 -75Z";
  const south =
    "M13 11L18 6L23 9L31 6L56 16L60 21L66 26L81 30L77 42L72 45L70 58L57 65L52 78L46 79L42 89L38 90L32 103L33 111L42 116L30 115L25 109L27 99L26 90L25 82L28 71L26 59L24 50L17 47L8 33L10 26L8 22Z";
  const greenland = "M36 -102L49 -108L74 -97L88 -88L76 -84L73 -81L61 -82L57 -74L50 -77L47 -91L40 -96Z";
  for (const d of [north, south, greenland]) {
    path(c, d, land, "#41f1ed", 4);
    path(c, d, land, "#308d84", 0.9);
  }
  path(
    c,
    "M-77 -84L-56 -91L-43 -84L-50 -78L-30 -58L-36 -58L-23 -26L-32 -37L-27 -14L-45 -47L-43 -60Z M13 22L22 39L33 45L34 66L27 82L27 57L11 32Z",
    "#bfad65aa",
  );
  path(
    c,
    "M-13 -44L-4 -49L1 -46L5 -42L11 -45L14 -42L6 -39L4 -32L1 -38L-3 -43Z M16 -1L25 1L30 5L23 4Z",
    "#47bced",
  );
  path(c, "M9 -3L18 -4L26 0L17 -1L12 -1Z M29 0L35 2L34 4L29 3Z M37 4L41 5L42 6L39 6Z", land);
  path(c, greenland, "#dbfcff");
  path(
    c,
    "M-22 -116L-11 -127L29 -122L21 -113L7 -114L1 -110L-8 -111L-5 -105L-17 -104Z M-70 112L-39 112L-30 118L-8 117L5 122L28 120L52 117L50 130H-60Z",
    "#edfdff",
  );
  // Wind-swept bands and cloud banks follow the curvature of the planet.
  for (let j = 1; j <= 25; j++) {
    const y = rand(j * 31) * 232 - 116,
      x = (rand(j * 19) - 0.5) * 220;
    c.save();
    c.translate(x, y);
    c.rotate(-x * 0.003 - 0.14);
    c.scale(0.35 + rand(j) * 1.2, 0.3 + rand(j * 12) * 0.8);
    const cloud =
      "M-49 4Q-32 -1 -22 1Q-18 -3 -10 -2Q-5 -9 1 -4Q10 -5 18 -2Q4 -2 2 3Q-12 0 -23 4Q-31 2 -49 4ZM-4 7Q12 1 32 3L19 5L16 8Z";
    path(c, cloud, j % 3 ? "#faffffba" : "#e7ffff6f");
    c.restore();
  }
  path(
    c,
    "M-117 -4Q-89 -32 -65 -20Q-47 -10 -67 -2Q-80 1 -77 -9Q-76 -4 -70 -7Q-65 -14 -78 -15Q-90 -15 -117 -4M-84 -13Q-103 12 -52 4Q-90 19 -93 2Q-95 -6 -84 -13",
    "#ffffffcc",
  );
  const light = gradient(
    c.createRadialGradient(-61, -64, 60, -38, -58, 180),
    "#a3ecff00",
    "#3394ff06",
    "#1857ac33",
    "#11276bcd",
    "#080e45",
  );
  oval(c, 0, 0, 131, 131, light);
  const limb = gradient(c.createRadialGradient(0, 0, 108, 0, 0, 128), "#88caff00", "#92dbff22", "#78cfff96");
  oval(c, 0, 0, 130, 130, limb);
  c.restore();
  c.strokeStyle = gradient(c.createLinearGradient(-70, -113, 104, 77), "#f3ffff", "#79eaff", "#2655d7");
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 128, 0, Math.PI * 2);
  c.stroke();
  glow(c, -89, -92, 32, "#eaffffe0");
}

function stars(c: C) {
  // Soft dust lane across the fixed stars.
  for (let i = 1; i < 160; i++) {
    const x = rand(i * 27) * 800,
      y = 200 + Math.sin((x * Math.PI) / 400) * 92 + (rand(i * 2) - 0.5) * 120;
    const size = 25 + rand(i * 50) * 46;
    const color = i % 4 ? "#5951e615" : "#0a8ffc21";
    glow(c, x, y, size, color);
    if (x + size > 800) glow(c, x - 800, y, size, color);
    if (x < size) glow(c, x + 800, y, size, color);
  }
  for (let i = 1; i <= 1180; i++) {
    const x = rand(551 + i * 17) * 798 + 1;
    const y = rand(378 + i * 199) * 399;
    const s = 0.25 + rand(992 + i * 71) ** 5 * 1.1;
    const color = ["#83a2ef96", "#b6fafee6", "#bfc3ff84", "#ffffff", "#ffedb6"][i % 5];
    if (s > 1.25) {
      glow(c, x, y, 8, "#52a5ffb0");
      if (i % 3 === 0) {
        path(c, `M${x} ${y - 6}l1 5 4 1 -4 1 -1 5 -1 -5 -4 -1 4 -1Z`, "#baecff");
      }
    }
    oval(c, x, y, s, s, color);
  }
}

function ridge(c: C, far: boolean) {
  const shadow = far ? "#434784" : "#252854";
  const blue = far ? "#626ab0" : "#424988";
  const bright = far ? "#a7b0f0" : "#838ace";
  const light = far ? "#c6dffe" : "#b0bff5";
  // Irregular summits with ridgelines running diagonally down into shadow.
  const knots = far
    ? [
        111, 73, 104, 62, 42, 54, 109, 83, 90, 48, 24, 68, 109, 93, 102, 69, 54, 37, 88, 98, 73, 91, 111, 118,
        111,
      ]
    : [
        110, 82, 96, 54, 49, 89, 113, 96, 89, 72, 62, 94, 103, 70, 39, 52, 74, 66, 83, 109, 101, 64, 34, 88,
        110,
      ];
  const seed = far ? 1157 : 4719;
  function edge(i: number) {
    const t = (i % 5) / 5;
    const n = Math.floor(i / 5);
    const x = i % 5 === 0 ? i * 10 : i * 10 + rand(seed + i) * 8 - 4;
    const y = t === 0 ? knots[n] : knots[n] * (1 - t) + knots[n + 1] * t + 16 * (rand(seed + 17 * i) - 0.5);
    return { x, y };
  }
  c.fillStyle = shadow;
  c.fillRect(0, 140, 1200, 41);
  for (let i = 0; i < 120; i++) {
    const { x, y } = edge(i),
      next = edge(i + 1);
    const rise = y - next.y;
    const border = `M${x} ${y}L${next.x} ${next.y}`;
    const lower = (px: number, py: number) => px - 0.3 * (145 - py) * Math.sin((Math.PI * px) / 1200);
    const left = lower(x, y),
      right = lower(next.x, next.y);
    path(c, border + `L${right + 2} 147H${left - 2}Z`, rise > 0 ? blue : shadow);
    const foot = left + rand(seed + 31 * i) * (right - left);
    const midpoint = 109 + rand(seed + 23 * i) * 21;
    path(c, border + `L${foot} ${midpoint}Z`, rise > 4 ? bright : rise > 0 ? blue : shadow);
    const ridge = rise > 1 ? light : bright;
    path(c, border + `L${x + 1} ${y + 5 + rand(seed + i) * 10}Z`, ridge);
    line(c, x, y, next.x, next.y, 1.5, ridge);
  }
  c.fillStyle = gradient(c.createLinearGradient(0, 61, 0, 158), shadow + "00", shadow + "27", blue);
  c.fillRect(0, 58, 1200, 122);
}

function plain(c: C) {
  c.fillStyle = gradient(c.createLinearGradient(0, 0, 0, 296), "#98a5e2", "#777ec3", "#525699", "#39396b");
  c.fillRect(0, 0, 980, 300);
  const craters: { x: number; y: number; rx: number; ry: number }[] = [];
  for (let i = 1; i <= 92; i++) {
    const y = rand(i * 111) * 293 + 2,
      rx = (0.12 + y / 160) * (4 + rand(i * 269) * 32);
    const x = rx + rand(i * 223) * (980 - 2 * rx);
    const ry = rx * (0.13 + (0.11 * y) / 300);
    if (craters.some((b) => Math.abs(x - b.x) < rx + b.rx + 3 && Math.abs(y - b.y) < ry + b.ry + 2)) continue;
    craters.push({ x, y, rx, ry });
    oval(c, x, y, rx, ry, "#c5c8f8");
    oval(c, x, y - ry * 0.2, rx * 0.92, ry * 0.9, "#454e91");
    oval(c, x + rx * 0.16, y + ry * 0.11, rx * 0.69, ry * 0.48, "#686fb2");
  }
  for (let i = 1; i <= 205; i++) {
    const x = 9 + rand(i * 37) * 962,
      y = rand(i * 257) * 287 + 5;
    const s = rand(i * 131) * Math.min(7, 1 + y / 6);
    oval(c, x + s, y, s * 2, s * 0.37, "#32356490");
    path(c, `M${x - s} ${y}l${s * 0.4} ${-s}h${s}l${s} ${s}Z`, "#41477e");
    path(c, `M${x - s} ${y}l${s * 0.4} ${-s}h${s}Z`, "#c6cefa");
  }
}

function panels(c: C, x: number, y: number) {
  line(c, x + 54, y + 16, x + 54, y + 58, 6, navy);
  line(c, x + 53, y + 16, x + 53, y + 58, 2, "#dde1ef");
  path(
    c,
    `M${x} ${y}h95l18 35H${x + 18}Z`,
    gradient(c.createLinearGradient(x, y, x + 94, y + 35), "#608aff", "#151577", "#414fcb"),
    navy,
    5,
  );
  for (let i = 0; i < 7; i++) line(c, x + 15.8 * i, y, x + 15.8 * i + 18, y + 35, 1.7, "#98d1ff");
  for (let i = 0; i < 4; i++)
    line(c, x + 6 * i, y + 11.67 * i, x + 95 + 6 * i, y + 11.67 * i, 1.3, "#98d1ff");
}

function habitat(c: C, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const dome = gradient(
    c.createRadialGradient(-33, -55, 2, 0, -28, 80),
    "#e5feff",
    "#4de8ff",
    "#3f56cb",
    "#16164c",
  );
  const metal = gradient(c.createLinearGradient(-65, 0, 65, 0), "#a3c6e4", "#fff", "#90aed9", "#506990");
  path(c, "M-70 -22Q-66 -90 0 -90Q66 -90 70 -22Z", dome, navy, 4);
  for (const x of [-48, -17, 17, 48]) {
    c.strokeStyle = "#e2fcff";
    c.lineWidth = 2;
    c.stroke(new Path2D(`M0 -90Q${x} -87 ${x} -22`));
  }
  path(c, "M-72 -24H72V-6L64 0H-64L-72 -6Z", metal, navy, 4);
  line(c, -72, -21, 72, -21, 5, "#ffc648");
  for (let i = -51; i <= 51; i += 17) {
    line(c, i - 4, -11, i + 4, -11, 6, navy);
    line(c, i - 3, -11, i + 3, -11, 3, "#a4edff");
  }
  c.restore();
}

function outpost(c: C, tower: HTMLCanvasElement) {
  oval(c, 342, 335, 283, 15, "#393965a0");
  // Flag held open by a crossbar, with a metallic fold in the cloth.
  line(c, 126, 152, 126, 336, 5, navy);
  line(c, 125, 152, 125, 336, 2, "#ebfbff");
  oval(c, 126, 151, 4, 4, "#ffc750");
  c.fillStyle = "#f24261";
  c.fillRect(128, 155, 96, 52);
  c.fillStyle = "#fff";
  for (let i = 0; i < 6; i++) c.fillRect(128, 159 + i * 8, 96, 4);
  c.fillStyle = "#194497";
  c.fillRect(128, 155, 40, 28);
  c.fillStyle = "#fff";
  for (let row = 0; row < 9; row++)
    for (let col = 0; col < 6 - (row % 2); col++)
      c.fillRect(131 + col * 6 + (row % 2) * 3, 157 + row * 2.8, 1.8, 1.8);
  c.fillStyle = gradient(
    c.createLinearGradient(168, 0, 224, 0),
    "#10194200",
    "#10194269",
    "#ffffff4a",
    "#10194239",
    "#fff5",
  );
  c.fillRect(168, 155, 56, 52);
  c.drawImage(tower, 260, 20, 156, 312);
  glow(c, 338, 27, 21, "#ff4773e6");
  oval(c, 338, 27, 3.5, 3.5, "#ffefdb");
  line(c, 215, 308, 510, 308, 30, navy);
  line(c, 215, 307, 510, 307, 23, "#6479ae");
  line(c, 215, 301, 510, 301, 9, "#d4edff");
  habitat(c, 474, 328, 0.88);
  habitat(c, 241, 338, 1.2);
  panels(c, 36, 281);
  panels(c, 493, 279);
}

function relay(c: C) {
  oval(c, 139, 195, 122, 10, "#393965a0");
  panels(c, 11, 138);
  line(c, 177, 195, 177, 102, 9, navy);
  for (const x of [149, 205]) {
    line(c, x, 195, 177, 112, 7, navy);
    line(c, x, 195, 177, 112, 3, "#c0cdea");
  }
  path(
    c,
    "M99 66Q138 158 224 142Z",
    gradient(c.createLinearGradient(100, 67, 198, 146), "#c7f6ff", "#8497c9", "#404976"),
    navy,
    4,
  );
  c.translate(161, 104);
  c.rotate(0.55);
  oval(c, 0, 0, 76, 21, navy);
  oval(c, 0, 0, 73, 18, "#e6fcff");
  oval(c, 0, 1, 68, 14, gradient(c.createLinearGradient(0, -12, 0, 13), "#576cab", "#aad8ff"));
  for (const x of [-55, 55]) line(c, x, 1, 0, -57, 3, navy);
  oval(c, 0, -57, 12, 8, navy);
  oval(c, 0, -57, 8, 5, "#ffc643");
}

function prepare(tower: HTMLCanvasElement) {
  return {
    globe: sprite(410, 410, earth),
    sky: sprite(800, 400, stars),
    far: sprite(1200, 180, (c) => ridge(c, true)),
    mid: sprite(1200, 180, (c) => ridge(c, false)),
    soil: sprite(980, 300, plain),
    station: sprite(640, 358, (c) => outpost(c, tower)),
    antenna: sprite(270, 210, relay),
  };
}

let cache: ReturnType<typeof prepare> | undefined;

export function drawMoon(
  c: C,
  w: number,
  h: number,
  x: number,
  elapsed: number,
  tower: HTMLCanvasElement,
  cameraY = 1.29,
  cover = false,
) {
  const art = (cache ??= prepare(tower));
  const portrait = h > w,
    unit = Math.min(h, 1.36 * w);
  const horizon = cover ? h * 0.69 : portrait ? 0.421 * h + 0.09 * unit : h * 0.603;
  const lift = Math.max(-0.075, Math.min(0.3, (cameraY - 1.29) * 0.021)) * unit;
  const ground = horizon + lift;
  const sky = gradient(
    c.createLinearGradient(0, 0, 0, ground),
    "#040621",
    "#0b103c",
    "#1a276a",
    "#4c51b3",
    "#a898fd",
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  function strip(image: HTMLCanvasElement, top: number, width: number, height: number, rate: number) {
    const start = -(((x * unit * rate) % width) + width) % width;
    for (let i = start; i < w; i += width) c.drawImage(image, i, top, width + 0.7, height);
  }
  strip(art.sky, 0, h * 1.8, h * 0.9, 0.00025);
  // The title and hero vehicle occupy the middle of the poster. Keep
  // Earth in the open sky between them when previewing this route.
  const narrow = w / h <= 0.75;
  const size = unit * (cover ? (narrow ? 0.303 : 0.38) : 0.455);
  const earthX = cover
    ? w * (portrait ? 0.814 : 0.492)
    : w * (portrait ? 0.27 : 0.218) + Math.sin(x * 0.0035) * unit * 0.042;
  const earthY = cover ? h * (narrow ? (w / h < 0.6 ? 0.365 : 0.32) : 0.185) : h * 0.264 + lift * 0.15;
  c.drawImage(art.globe, earthX - size / 2, earthY - size / 2, size, size);
  // A single fast-moving meteor periodically catches the sunlight.
  const pass = (elapsed % 11) / 1.4;
  if (pass < 1 && elapsed > 0) {
    const span = Math.min(w * 0.36, unit * 0.85);
    const px = w * 0.96 - pass * span,
      py = h * 0.035 + pass * unit * 0.23;
    const dx = span * 0.23,
      dy = -unit * 0.23 * 0.23;
    const trail = c.createLinearGradient(px, py, px + dx, py + dy);
    trail.addColorStop(0, "#dcfaff");
    trail.addColorStop(1, "#6dcdff00");
    c.save();
    c.globalAlpha = Math.sin(pass * Math.PI);
    path(c, `M${px} ${py}l${dx} ${dy} L${px} ${py + unit * 0.004}Z`, trail);
    glow(c, px, py, unit * 0.014, "#abf4ff");
    c.restore();
  }
  strip(art.far, ground - unit * 0.227, unit * 1.76, unit * 0.266, 0.0023);
  strip(art.mid, ground - unit * 0.146, unit * 1.42, unit * 0.207, 0.0046);
  strip(art.soil, ground, unit * 1.48, Math.max(h - horizon + unit * 0.075, unit * 0.43), 0.011);
  const stride = unit * 3.1;
  const baseX = cover ? (portrait ? 0.912 : 0.948) : portrait ? 0.765 : 0.806;
  const offset = w * baseX - x * unit * 0.011;
  for (let i = Math.floor(-offset / stride); i <= (w + unit * 0.46 - offset) / stride; i++) {
    const pos = offset + i * stride;
    const s = cover
      ? portrait
        ? Math.min(h * 0.00051, w * 0.00112)
        : Math.min(unit * 0.00129, w * 0.00069)
      : unit * (portrait ? 0.00095 : 0.00112);
    c.drawImage(art.station, pos - 338 * s, ground - 326 * s, 640 * s, 358 * s);
    if (!cover) c.drawImage(art.antenna, pos + stride * 0.5 - 135 * s, ground - 181 * s, 270 * s, 210 * s);
  }
}
