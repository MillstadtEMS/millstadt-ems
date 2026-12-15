// Hand-drawn panoramas. Each plane scrolls at its own rate, in illustration units
// per metre. Only the moving lights and flock need paths during a race.
type C = CanvasRenderingContext2D;
type Paint = CanvasGradient | string;
type Random = () => number;
const H = 256;
const skies = [
  // Sky, cloud shadow, cloud light, hills, far trees, close trees, rim light
  [
    ["#3b307d", "#ae4b92", "#ff7570", "#ffb24b", "#ffda7b"],
    "#673777",
    "#ff9a68",
    "#bd5374",
    "#652e62",
    "#161637",
    "#ffab5b",
  ],
  [
    ["#324878", "#7e84c0", "#f4a6a3", "#ffcea1", "#ffedb0"],
    "#8972ac",
    "#ffd4ba",
    "#b26e85",
    "#764664",
    "#261d3d",
    "#ffc475",
  ],
  [
    ["#10569b", "#239ae0", "#61ceef", "#a5e6ee", "#fff9b4"],
    "#9cddeb",
    "#fffbea",
    "#66adad",
    "#326979",
    "#0d364c",
    "#eaffba",
  ],
  [
    ["#0a214f", "#1f4994", "#4678c4", "#ca8abc", "#ffb691"],
    "#374686",
    "#fb9aac",
    "#845591",
    "#433671",
    "#0a173a",
    "#fa88bb",
  ],
  [
    ["#341562", "#a92881", "#f34684", "#ff9352", "#ffd963"],
    "#541f76",
    "#ff8a84",
    "#c7346b",
    "#55266c",
    "#170f39",
    "#ff9366",
  ],
  [
    ["#040522", "#0c1553", "#292992", "#7f41c4", "#fd6ab5"],
    "#121458",
    "#624ed6",
    "#55309d",
    "#262576",
    "#0c0a35",
    "#ff68bf",
  ],
] as const;
type Palette = (typeof skies)[number];

function seed(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}

function brush(c: C) {
  function box(x: number, y: number, w: number, h: number, fill: Paint) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function path(d: string, color: Paint, stroke = 0) {
    const b = new Path2D(d);
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = color;
      c.stroke(b);
    } else {
      c.fillStyle = color;
      c.fill(b);
    }
  }
  function dot(x: number, y: number, r: number, color: Paint) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    box(x - r, y - r, r * 2, r * 2, grad);
  }
  function fade(x: number, y: number, w: number, h: number, colors: readonly string[]) {
    const grad = c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color));
    return grad;
  }
  return { box, path, dot, glow, fade };
}

function atmosphere(c: C, w: number, venue: number, p: Palette) {
  const { box, glow, fade, dot, path } = brush(c);
  const rand = seed(89);
  const moon = venue === 3 || venue === 5;
  const clear = venue === 2;
  const x = w * [0.385, 0.35, 0.35, 0.37, 0.555, 0.34][venue];
  const y = [133, 152, 61, 69, 88, 72][venue];
  const r = [44, 36, 27, 21, 53, 28][venue];
  box(0, 0, w, H, fade(0, 0, 0, 204, p[0]));
  if (!clear) {
    for (let i = 0; i < w * (moon ? 0.36 : 0.09); i++) {
      const px = rand() * w,
        py = rand() ** 1.8 * (moon ? 159 : 73);
      const size = 0.2 + rand() ** 3 * 0.8;
      dot(px, py, size, "#fffdffb3");
      if (size > 0.93) {
        glow(px, py, 6, "#f8fbff62");
        box(px - 3, py - 0.3, 6, 0.6, "#ffffffa6");
        box(px - 0.3, py - 3, 0.6, 6, "#ffffffa6");
      }
    }
  }
  glow(x, y, r * 7, moon ? "#00c9ff60" : clear ? "#f7fff3a0" : "#ff8d27dd");
  // Rays fading into the upper sky, behind the slowly drifting cloud bank.
  if (!moon) {
    c.save();
    c.translate(x, y);
    const ray = fade(0, -298, 0, -r, ["#ffffcc00", "#fffad40c", "#fff4bc30"]);
    for (let i = 0; i < 23; i++) {
      c.save();
      c.rotate((i * Math.PI) / 11.5 + rand() * 0.075);
      path(`M-1 0l${-4 - 24 * rand()} -298h${7 + 40 * rand()}L1 0Z`, ray);
      c.restore();
    }
    c.restore();
  }
  glow(x, y, r * 2.7, moon ? "#80e9ff70" : "#fffd98cb");
  glow(x, y, r * 1.5, moon ? "#c1f7ffb5" : "#fff3acab");
  if (moon) {
    dot(x, y, r, fade(x, y - r, r, r * 2, ["#f7ffff", "#d1fffa", "#78a8f7"]));
    for (let i = 0; i < 17; i++) {
      const a = rand() * Math.PI * 2;
      dot(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * rand() * 0.17, "#4e7fd31a");
    }
  } else {
    dot(x, y, r, fade(0, y - r, 0, r * 2, ["#fffffc", "#ffffdb", clear ? "#f0ffef" : "#ffdc7d"]));
    if (!clear) {
      for (let i = 0; i < 6; i++) {
        const dy = y + r * (0.08 + i * 0.166);
        path(`M${x - r * 1.8} ${dy} h${r * 3.3} l${-r * 0.7} ${i * 0.62}Z`, "#ff7c434d");
      }
    }
  }
  // Edge falloff keeps the sunset luminous at the center.
  box(0, 0, w, H, fade(0, 0, w, 0, ["#21115b40", "#21115b00", "#21115b00", "#21115b40"]));
}

// A mix of thin wind-swept cirrus and deeper banks lit from below.
function clouds(c: C, w: number, venue: number, p: Palette, rand: Random) {
  const { path, fade } = brush(c);
  const day = venue === 2;
  const amber = p[2];
  for (let i = 0; i < w / 10; i++) {
    const x = rand() * w,
      y = rand() * 151 + 5,
      length = 19 + rand() ** 2 * 158;
    c.globalAlpha = 0.09 + rand() * 0.26;
    path(
      `M${x} ${y} l${length} ${-2 - rand() * 5} l${-length * 0.64} ${3 + rand() * 3}Z`,
      rand() > 0.55 ? amber : p[1],
    );
  }
  for (let i = 0; i < w / 142 + 1; i++) {
    const x = i * 164 - 42 + rand() * 46,
      y = i % 2 === 0 ? 28 + rand() * 48 : 88 + rand() * 52;
    c.save();
    c.translate(x, y);
    c.scale((i % 3 === 1 ? -1 : 1) * (0.5 + rand() * 0.62), 0.42 + rand() * 0.82);
    c.rotate(-0.028);
    c.globalAlpha = day ? 0.89 : 0.5 + rand() * 0.24;
    const cloud =
      "M-143 0 L-102 -4 L-83 -4 Q-73 -11 -63 -10 L-51 -10 Q-42 -23 -28 -20 Q-11 -43 17 -29 Q31 -32 52 -15 L76 -14 L64 -11 Q80 -11 87 -6 L130 -5 L99 -2 L173 0 L42 5 L76 2 L-124 5 L-62 0Z";
    path(cloud, fade(0, -38, 0, 46, day ? [amber, amber, p[1]] : [p[1], p[1], amber]));
    path(
      "M-128 0L-64 -4Q-55 -10 -38 -9Q-23 -20 -13 -14Q-4 -11 14 -10L43 -8L29 -7L62 -6L53 -3L108 -1L34 0L-51 2Z",
      day ? p[1] + "99" : p[1] + "77",
    );
    c.globalAlpha = 0.85;
    path("M-114 3L-58 1L-82 0L43 -2L-23 2L-2 3Z M-47 9L85 5L71 8Z M79 0L168 -1L126 1Z", amber);
    c.restore();
  }
  c.globalAlpha = 1;
}

function bush(c: C, rand: Random, x: number, y: number, r: number, color: string, light?: string) {
  const { dot, path } = brush(c);
  dot(x, y, r * 0.86, color);
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * 2 * j) / 12;
    const d = r * (0.64 + rand() * 0.21);
    const xx = x + Math.cos(a) * d,
      yy = y + Math.sin(a) * d;
    const size = r * (0.22 + rand() * 0.16);
    dot(xx, yy, size, color);
    if (light && j >= 7 && j <= 10)
      path(
        `M${xx - size} ${yy} q${size * 0.5} ${-size * 1.7} ${1.8 * size} ${-size * 0.6} q${-size} ${-size * 0.44} ${-size * 1.8} ${size * 0.6}`,
        light,
      );
    dot(xx + size * 0.64, yy - size * 0.83, size * 0.27, color);
    dot(xx - size * 0.2, yy - size * 0.96, size * 0.17, color);
    dot(xx + size * 0.94, yy - size * 0.45, size * 0.22, color);
    if (light && j > 5 && j < 11) {
      // Split bands of sun on the high points of the tree canopy.
      c.save();
      c.globalAlpha = 0.46;
      dot(xx - size * 0.46, yy - size * 0.73, size * 0.15, light);
      dot(xx - size * 0.71, yy - size * 0.34, size * 0.25, light);
      dot(xx - size * 0.18, yy - size * 0.59, size * 0.1, light);
      c.restore();
    }
  }
}

function ridge(c: C, w: number, y: number, amplitude: number, p: string, rand: Random) {
  const { box, dot } = brush(c);
  const phase = rand() * 7;
  for (let x = -7; x < w + 9; x += 4) {
    const h = y + amplitude * (Math.sin(x * 0.015 + phase) + Math.cos(x * 0.027)) * 0.5;
    box(x, h, 4.4, H - h, p);
    dot(x, h, 2 + rand() * 4, p);
    dot(x + 2, h - 2, rand() * 3, p);
  }
}

function town(c: C, w: number, p: Palette, rand: Random, dusk: boolean) {
  const { box, path, glow } = brush(c);
  const deep = p[5];
  for (let x = -45; x < w;) {
    const a = 16 + rand() * 34,
      y = 194 + rand() * 25;
    const brick = rand() < 0.4 ? p[4] : deep;
    box(x, y, a, 60, brick);
    const tall = rand() > 0.8;
    if (tall) {
      box(x - 1, y - 4, a + 2, 5, deep);
      box(x - 1, y - 4, a + 2, 0.8, p[6]);
      box(x + 1, y + 2, a - 2, 1, p[6] + "80");
    } else {
      const peak = rand() * 8 + 7;
      path(`M${x - 2} ${y}l${a * 0.28} ${-peak}h${a * 0.64}l${a * 0.08 + 4} ${peak}Z`, deep);
      path(`M${x - 2} ${y}l${a * 0.28} ${-peak}h${a * 0.64}`, p[6], 0.85);
      box(x + 5, y - peak - 3, 3, peak, deep);
    }
    box(x, y, 1.5, 40, p[6] + "66");
    box(x + a - 4, y, 4, 38, "#06092870");
    if (tall) {
      // Brick parapet and a striped canvas canopy over the shop windows.
      for (let i = 0; i < a - 3; i += 5) box(x + i, y - 8, 3, 4, deep);
      for (let i = 0; i < a - 3; i += 4) box(x + i, y + 12, 4, 2.7, i % 8 ? "#ed5459" : "#fff2ac");
      box(x, y + 14, a, 2, "#111536a0");
    } else if (a > 26) {
      path(`M${x + a - 16} ${y}v-7l4 -4l4 4v7Z`, brick);
      box(x + a - 14, y - 6, 4, 4, "#ffdf84");
      path(`M${x + a - 17} ${y - 7}l5 -5l5 5`, p[6], 1);
    }
    for (let row = 0; row < 2; row++)
      for (let i = 5; i < a - 2; i += 7) {
        const light = rand() < (dusk ? 0.58 : 0.37);
        box(x + i, y + 5 + row * 10, 3.4, 5.6, light ? "#ffda88" : "#6f73bf77");
        if (light && rand() > 0.77) glow(x + i, y + 7 + row * 10, 8, "#ffad456e");
        box(x + i, y + 7 + row * 10, 3.4, 0.66, deep);
      }
    x += a + rand() * 4;
  }
}

function village(c: C, x: number, p: Palette) {
  // Double-bay firehouse, fanlit doorways, and a flag above the cornice.
  const { path, box, glow, dot, fade } = brush(c);
  c.save();
  c.translate(x, 233);
  const dark = p[5],
    brick = p[4];
  box(-41, -50, 82, 52, dark);
  box(-41, -50, 67, 52, fade(0, -50, 0, 50, [brick, "#562146", dark]));
  path("M-41 -48V-54H-25V-58H9V-54H42V-48Z", dark);
  path("M-41 -53H-25V-57H9V-53H42M-42 -47H42M-42 -35H28", p[6], 1.3);
  box(-9, -83, 1.4, 27, dark);
  dot(-8.3, -83, 1.4, "#ffbb52");
  path("M-7 -81Q0 -84 8 -80L16 -82L14 -73Q8 -70 4 -73L-7 -72Z", "#d34a63");
  path("M-6 -79Q1 -81 8 -78L15 -79M-6 -75Q1 -78 8 -75L14 -76", "#fff8d9", 1.4);
  box(-7, -81, 8, 5, "#1c2f68");
  for (const dx of [-36, -5]) {
    path(`M${dx} 0v-24q12 -14 24 0V0Z`, "#ffbe76");
    box(dx + 1, -22, 22, 24, dark);
    for (let i = 0; i < 4; i++) box(dx + 2 + i * 5, -21, 4, 6, "#ff9959");
    for (let i = 0; i < 3; i++) box(dx + 1, -13 + i * 4, 21, 1, "#fb6b593f");
    glow(dx + 12, -20, 20, "#ff7c395c");
  }
  c.fillStyle = "#ffdb93";
  c.font = "bold 8.5px Arial";
  c.textAlign = "center";
  c.fillText("MILLSTADT", -8, -38, 56);
  for (const dx of [-39, -9, 22]) {
    box(dx, -31, 2, 33, brick);
    glow(dx, -28, 8, "#ff9a6caa");
    dot(dx, -28, 1.4, "#fff7af");
  }
  c.restore();
}

function church(c: C, x: number, y: number, s: number, p: Palette) {
  const { path, box, dot } = brush(c);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const dark = p[5],
    brick = p[4],
    light = p[6];
  path("M-76 0V-46L-58 -73H1L25 -46V0Z", brick);
  path("M-80 -45L-60 -74H4L24 -45H15L-1 -62L-13 -45Z", dark);
  path("M-80 -45L-60 -74H4", light, 1);
  box(-11, -100, 22, 100, brick);
  box(-11, -99, 6, 99, dark);
  box(-12, -75, 24, 2, dark);
  for (let i = -4; i <= 5; i += 5) {
    box(i, -92, 3, 12, dark);
    for (let j = 0; j < 5; j++) box(i, -91 + j * 2, 3, 0.5, light + "80");
  }
  path("M-15 -98L-8 -106L0 -152L8 -106L15 -98Z", dark);
  path("M-15 -98L-8 -106L0 -152L-4 -106Z", light);
  path("M0 -150V-164M-4 -159H4", dark, 1.4);
  dot(2, -65, 5, dark);
  dot(2, -65, 3.5, "#ffdb98");
  path("M0 -66L2 -65V-68", brick, 1);
  for (let i = -69; i < 10; i += 12) {
    path(`M${i} -18v-15q3 -9 6 0v15Z`, dark);
    box(i + 1, -32, 1.5, 11, light);
    box(i + 3.5, -32, 1.5, 11, "#fff0cf");
  }
  c.restore();
}

// Millstadt's restored Tin Man, with the conical roof, catwalk, exposed
// riser and tapered pairs of latticework legs.
function waterTower(c: C, x: number, night: boolean) {
  const { box, path, dot, glow, fade } = brush(c);
  c.save();
  c.translate(x, 22);
  const gold = night ? "#83faff" : "#ffde9e",
    ink = night ? "#100f3b" : "#301946";
  const steel = fade(
    -37,
    0,
    74,
    0,
    night
      ? ["#098dda", "#95f8ff", "#d5fbff", "#7da7ff", "#5760bf", "#484693", "#f368c8"]
      : ["#f59562", "#ffdea9", "#fff2cb", "#f5ccac", "#be96ad", "#7f6593", "#594471", "#ce828e"],
  );
  box(-5, 68, 10, 146, ink);
  box(-4, 68, 8, 146, fade(-4, 0, 8, 0, [gold, night ? "#3d3bb8" : "#865c82", ink]));
  for (let j = 0; j < 3; j++) {
    const y = 74 + j * 46,
      a = 31 + j * 4;
    path(`M${-a} ${y}l${2 * a + 4} 46h${-2 * a - 8}l${2 * a + 4} -46`, ink, 1.25);
    box(-a - 4, y + 46, a * 2 + 8, 2.5, ink);
    box(-a - 4, y + 46, a * 2 + 8, 0.7, gold);
  }
  for (const x of [-31, -11, 11, 31]) {
    const xx = x * 1.46;
    path(`M${x} 67L${xx} 224`, ink, 4.2);
    path(`M${x - 1.1} 67L${xx - 1.1} 224`, gold, 1);
  }
  path("M-36 25H36V65C36 112 -36 112 -36 65Z", steel);
  path("M-36 25H36V65C36 112 -36 112 -36 65Z", ink, 1.4);
  path("M-36 69Q0 63 36 69L34 78Q0 73 -34 78Z", ink + "8d");
  path("M-31 80Q-23 96 -7 96Q-24 93 -31 80", gold);
  for (const y of [31, 58]) path(`M-35 ${y}q35 -4 70 0`, ink + "60", 0.6);
  path("M-41 27L0 5L41 27Q0 21 -41 27Z", steel);
  path("M-41 27L0 5L41 27Q0 21 -41 27Z", ink, 1.35);
  for (let x = -30; x < 40; x += 10) path(`M0 6L${x} ${24 + x * x * 0.002}`, ink + "75", 0.7);
  path("M-41 26L0 4L12 11", gold, 1.1);
  box(-1, 0, 2, 6, ink);
  dot(0, 0, 1.8, "#fff4d8");
  glow(0, 0, 7, "#ff534de0");
  c.textAlign = "center";
  c.fillStyle = ink;
  c.font = "bold 6.4px Arial";
  c.fillText("V I L L A G E   O F", 0, 38, 51);
  c.font = "bold 16px Georgia";
  c.fillText("Millstadt", 0, 53, 65);
  for (let x = -40; x <= 40; x += 5) box(x, 58 + x * x * 0.002, 0.8, 9, ink);
  for (const y of [61, 65, 70]) path(`M-40 ${y}q40 -6 80 0`, ink, y === 70 ? 3 : 1);
  path("M-40 69q40 -6 80 0", gold, 0.7);
  box(-40, 71, 1, 92, ink);
  box(-37, 71, 1, 77, ink);
  for (let j = 0; j < 19; j++) box(-40, 74 + j * 4, 3, 1.1, ink);
  c.restore();
}
function farm(c: C, w: number, x: number, p: Palette, rand: Random, day: boolean) {
  const { box, path, fade, dot } = brush(c);
  const ink = p[5],
    trim = day ? "#ffffda" : "#ffd690";
  const silver = day ? ["#72bbcf", "#fffcea", "#8eb1c3", "#56758d"] : ["#db7264", "#ffeab0", "#b07777", "#6d4263"];
  // Silo cluster with corrugations and external auger.
  function silo(a: number, y: number, r: number) {
    box(a - r, y, r * 2, 210 - y, fade(a - r, y, r * 2, 0, silver));
    for (let yy = y + 2; yy < 208; yy += 5) box(a - r, yy, r * 2, 1, ink + "55");
    path(`M${a - r - 1} ${y}q${r + 1} ${-r * 1.68} ${r * 2 + 2} 0Z`, fade(a - r, y, r * 2, 0, [trim, p[4], ink]));
    box(a - r, y, r * 2, 2, ink);
    box(a - 2, y - r * 0.86, 4, 4, ink);
    box(a + r - 4, y, 1, 200 - y, ink);
    box(a + r - 1, y, 1, 200 - y, ink);
  }
  if (day) {
    // Corrugated Midwestern grain bins, the catwalk and elevator headhouse.
    for (const dx of [-56, -16, 32, 69]) {
      const a = x + dx;
      const r = dx === -16 || dx === 32 ? 23 : 17;
      const y = r === 23 ? 149 : 162;
      box(a - r, y, r * 2, 204 - y, fade(a - r, y, r * 2, 0, silver));
      for (let i = y; i <= 202; i += 3) box(a - r, i, r * 2, 0.9, ink + "65");
      path(`M${a - r - 2} ${y}l${r + 2} -14l${r + 2} 14Z`, fade(a - r, y, r * 2, 0, [trim, p[4], ink]));
      box(a - r, y, r * 2, 2, ink);
      for (let i = -r; i <= r; i += r * 0.5) path(`M${a} ${y - 14}l${i} 14`, trim + "b0", 0.65);
    }
    for (const dx of [5, 16]) box(x + dx, 77, 3, 122, ink);
    for (let i = 85; i < 188; i += 11) {
      path(`M${x + 8} ${i}l8 11h-8l8 -11Z`, ink, 1);
    }
    box(x - 40, 113, 104, 3, ink);
    box(x - 40, 107, 104, 1, ink);
    for (let i = -40; i < 66; i += 6) box(x + i, 107, 1, 7, ink);
    box(x - 1, 73, 26, 19, ink);
    box(x, 74, 15, 16, trim);
    box(x + 3, 77, 8, 5, p[4]);
    path(`M${x - 4} 74l10 -7h15l6 7Z`, ink);
    path(`M${x - 16} 137v-21l21 -23m12 0l15 23v19`, ink, 2.6);
    path(`M${x + 15} 145l54 -30v34`, ink, 2.4);
    silo(x - 62, 125, 13);
  } else {
    silo(x + 61, 107, 17);
    silo(x + 35, 123, 13);
    path(`M${x + 61} 92l-21 -15l-5 34m5 -34v44m-5 -12l-28 21`, ink, 1.4);
    c.save();
    c.translate(x, 202);
    path("M-71 0V-44L-61 -67L-41 -79H12L36 -44V0Z", day ? "#ae2d3a" : "#773048");
    path("M-18 0V-44L-9 -66L10 -78L29 -66L38 -44V0Z", day ? "#ea5439" : "#bf5141");
    path("M-74 -43L-64 -68L-44 -81H11L-8 -66L-18 -43Z", ink);
    path("M-64 -68L-44 -81H11L-8 -67Z", p[4]);
    path("M-74 -43L-64 -68L-44 -81H11L-8 -67L-19 -43M11 -81L31 -67L41 -43M-19 -44H39M-17 -43V0M37 -42V0", trim, 2.5);
    for (let dx = -70; dx < 36; dx += 3.8) box(dx, -42, 0.8, 42, "#ffd79740");
    for (let dx = -66; dx < -16; dx += 6) path(`M${dx} -44l10 -22`, "#ffd99835", 0.85);
    path("M-55 -77v-13h10v10M-56 -90l6 -5l6 5Z", trim);
    box(-53, -89, 6, 8, ink);
    path("M-50 -94v-8m-7 3h14l-4 -2v4l4 -2", ink, 1.2);
    box(-5, -32, 30, 32, trim);
    box(-2, -30, 24, 30, ink);
    path("M-2 -30L22 0M22 -30L-2 0M10 -30V0", trim, 1.8);
    box(2, -64, 15, 17, trim);
    box(4, -62, 11, 13, ink);
    for (let i = -66; i < -20; i += 13) {
      box(i, -36, 8, 10, trim);
      box(i + 1, -35, 6, 8, ink);
      box(i + 3.4, -35, 1, 8, trim);
    }
    c.restore();
  }
  if (day) {
    // Small stock windpump.
    c.save();
    c.translate(w * 0.21, 107);
    path("M-16 110L-3 0H3L16 110M-5 20L8 44H-8L11 69H-11L14 93H-14L11 69L-8 44L5 20", ink, 1.9);
    for (let j = 0; j < 14; j++) {
      c.rotate(Math.PI / 7);
      path("M0 0V-33", ink, 1);
      path("M-2 -13L-5 -33H7L3 -13Z", j % 4 === 0 ? "#ed5b37" : p[4]);
      path("M-2 -13L-5 -33H7", trim, 1.1);
    }
    dot(0, 0, 5, ink);
    c.restore();
  }
  // Tilled rows and late-summer crops.
  box(0, 199, w, 57, fade(0, 199, 0, 51, day ? ["#d3ee56", "#84af23", "#7d7727"] : ["#ffb74c", "#bb5745", "#652645"]));
  for (let a = -w; a < w * 2; a += 14) {
    path(`M${a} 200l${(a - w * 0.41) * 0.68} 56h15Z`, day ? "#446d21b0" : "#712e4877");
  }
  for (let j = 0; j < w * 0.9; j++) box(rand() * w, 201 + rand() * 40, 1 + rand() * 5, 0.85, trim);
  box(0, 194, w, 42, fade(0, 194, 0, 42, [trim + "00", trim + "5c", trim + "00", "#45205242"]));
  // Harvest bales on the first row catch the light over the field.
  for (const at of [x + 103, x - 110, 15, x + 221]) {
    for (let i = 0; i < 3; i++) {
      const bx = at + (i === 2 ? 6 : i * 13),
        by = i === 2 ? 188 : 198;
      path(`M${bx} ${by - 6}h10v12h-10Z`, fade(0, by - 6, 0, 12, [trim, "#f3af40", "#884b34"]));
      dot(bx + 10, by, 6, "#9f5e37");
      dot(bx + 10, by, 4.8, "#f7be59");
      dot(bx + 10, by, 3.6, "#bb6935");
      dot(bx + 10, by, 2.1, "#e8a740");
    }
  }
}

function ballpark(c: C, w: number, x: number, p: Palette) {
  const { box, path, dot, glow, fade } = brush(c);
  const ink = p[5];
  for (const a of [w * 0.17, x + Math.min(125, w * 0.235), x - 119]) {
    c.save();
    c.translate(a, 0);
    const y = a === x - 119 ? 108 : 65;
    box(-2, y, 4, 170, ink);
    box(-2, y, 1, 170, "#9cdaff");
    path(`M-18 ${y + 10}l18 27l18 -27`, ink, 1.8);
    box(-23, y - 8, 46, 19, ink);
    path(`M-23 ${y}l-60 166h169l-63 -164Z`, fade(0, y, 0, 167, ["#9feaff69", "#9feaff00"]));
    glow(0, y, 60, "#5ccfffab");
    for (let row = 0; row < 2; row++)
      for (let col = -2; col <= 2; col++) {
        glow(9 * col, y - 3 + row * 8, 13, "#c6ffff");
        dot(9 * col, y - 3 + row * 8, 3.25, "#f9ffff");
      }
    c.restore();
  }
  // Backstop, clay infield and banks of spectators under lit grandstands.
  box(0, 196, w, 60, fade(0, 196, 0, 51, ["#48a6a2", "#216067", ink]));
  for (let i = -120; i < w + 120; i += 46) path(`M${i} 197l-42 47h26l40 -47Z`, "#81deaa5b");
  path(`M${x - 207} 231q90 -47 190 0Z`, "#cd8266");
  path(`M${x - 198} 230l88 -16l76 16`, "#ffebe1", 1.5);
  for (const center of [x - 235, x + 195]) {
    c.save();
    c.translate(center, 196);
    path("M-67 0v-39H58L71 0Z", ink);
    for (let i = -56; i < 68; i += 22) {
      box(i, -39, 1.8, 39, "#6787b7");
      path(`M${i - 10} -38l10 12l11 -12`, "#8b9eb3", 1.8);
    }
    for (let row = 0; row < 4; row++) {
      box(-66, -25 + row * 6, 132, 2, "#405678");
      for (let j = -64; j < 63; j += 5) {
        const index = (row * 3 + j + 68) % 7;
        if (index !== 1) {
          dot(
            j,
            -27 + row * 6,
            2,
            ["#ff8353", "#7dbfee", "#bf88a1", "#facb6b", "#58bbbe", "#216fcd", "#fcedd0"][index],
          );
          dot(j, -30 + row * 6, 1.6, ink);
        }
      }
    }
    path("M-75 -40L-44 -52H40L72 -40Z", "#1e2855");
    box(-74, -41, 144, 2, "#ef9168");
    for (const a of [-48, 0, 48]) {
      box(a - 8, -39, 16, 1.6, "#edfffe");
      glow(a, -37, 17, "#aeeaffab");
    }
    c.restore();
  }
  box(0, 195, w, 5, "#13294a");
  box(0, 194, w, 1, "#ffd98b");
  for (let a = 3; a < w + 64; a += 85) {
    box(a, 151, 1.4, 43, "#192047");
    path(`M${a} 151q42 8 85 0`, "#1820467d", 0.8);
  }
  c.save();
  c.translate(x, 121);
  for (const a of [-43, 43]) box(a - 2, 10, 4, 67, ink);
  box(-55, -9, 110, 52, ink);
  box(-56, -10, 112, 1.2, "#aadfff");
  path("M-47 68L43 43M47 68L-43 43", ink, 1.5);
  box(-53, -7, 106, 48, "#4677b2");
  box(-52, -6, 104, 46, ink);
  c.textAlign = "center";
  c.font = "bold 11px Arial";
  c.fillStyle = "#fcf7ed";
  c.fillText("S T O O K E Y", 0, 7);
  c.font = "bold 6px Arial";
  c.fillStyle = "#bfdffa";
  for (const [i, label] of ["AWAY", "INN", "HOME"].entries()) c.fillText(label, (i - 1) * 34, 17);
  c.font = "bold 19px monospace";
  c.fillStyle = "#ffc667";
  for (const [i, n] of ["3", "9", "5"].entries()) c.fillText(n, (i - 1) * 34, 35);
  glow(0, 30, 53, "#ffad3926");
  c.restore();
}

function riverfront(c: C, w: number, x: number, rand: Random, p: Palette) {
  const { path, box, glow, dot, fade } = brush(c);
  const ink = p[5];
  const gold = "#ffba75";
  function highrise(x: number, y: number, width: number, tint: string, style: number) {
    const lit = style % 2 === 1 ? "#80edff" : "#ffd089";
    const left = x - width / 2;
    const face = width * 0.7;
    const h = 202 - y;
    box(left, y, width, h, fade(0, y, 0, h, [tint, "#3e1c64", "#201744"]));
    box(left + face, y, width - face, h, "#100d3e7d");
    box(left, y, width, 1.3, gold);
    box(left, y, 1.1, h, "#fa7c85");
    if (style === 2) {
      for (let i = 0; i < 3; i++) {
        box(left + 4 + i * 5, y - 6 * i - 6, width - 8 - i * 10, 6, tint);
        box(left + 4 + i * 5, y - 6 * i - 6, width - 8 - i * 10, 1.2, gold);
      }
    } else if (style === 1) {
      box(x - 2, y - 18, 1.6, 18, tint);
      glow(x - 1, y - 18, 4, "#ff3d43");
      box(x - 8, y - 4, 17, 4, tint);
    } else if (style === 3) {
      path(`M${left} ${y}l${face} -12l${width - face} 12Z`, tint);
      path(`M${left} ${y}l${face} -12`, gold, 1);
    }
    for (let j = y + 4; j < 195; j += 4.5) {
      if (style === 3 || style === 0) box(left + 2, j, face - 2, 2, tint + "a5");
      for (let i = left + 3; i < left + width - 2; i += 4) {
        if (rand() < 0.27) box(i, j, rand() > 0.4 ? 1.5 : 2.7, 1.8, rand() < 0.6 ? lit : gold + "7c");
      }
    }
    if (style === 1 || style === 2) for (let a = left + 2; a < left + face; a += 8) box(a, y, 0.8, h, lit + "68");
  }
  for (let a = -30; a < w + 50; a += 26 + rand() * 33) {
    const insideArch = Math.abs(a - x) < 50;
    highrise(a, 120 + rand() * 45 + (insideArch ? 19 : 0), 26 + rand() * 40, "#a7346a", insideArch ? 0 : 1);
  }
  // High-rises on either side of the Old Courthouse.
  for (const [dx, y, width, kind] of [
    [-350, 111, 45, 2],
    [-312, 70, 46, 0],
    [-274, 124, 36, 1],
    [-248, 100, 51, 2],
    [-221, 143, 48, 0],
    [-184, 64, 47, 3],
    [-138, 84, 43, 2],
    [-111, 113, 37, 0],
    [-65, 141, 34, 1],
    [-23, 148, 46, 0],
    [60, 106, 52, 1],
    [110, 46, 43, 2],
    [145, 87, 43, 0],
    [183, 60, 53, 3],
    [225, 108, 51, 2],
    [272, 95, 36, 0],
    [311, 87, 35, 1],
    [349, 132, 55, 0],
  ])
    highrise(x + dx, y, width, kind % 2 ? "#472472" : "#591c68", kind);
  for (let a = -12; a < w + 28; a += 19 + rand() * 27) highrise(a, 151 + rand() * 23, 20 + rand() * 32, "#302057", 0);
  c.save();
  c.translate(x, 0);
  // Domed courthouse and the steel sweep of the Gateway Arch.
  box(-21, 169, 46, 26, "#faac8d");
  box(-11, 152, 22, 21, "#ac5d8a");
  path("M-13 153C-13 133 13 133 13 153Z", "#639699");
  box(-2, 134, 4, 6, gold);
  box(-0.5, 130, 1, 4, gold);
  path("M-25 171L0 162L25 171Z", ink);
  for (let a = -18; a < 23; a += 5) box(a, 172, 3, 20, "#542557");
  for (let d = 1; d >= -1; d -= 2) {
    c.save();
    c.scale(d, 1);
    const edge = "M-1 19C49 19 72 89 91 198";
    path(
      edge + "H76C62 105 42 25 -1 25Z",
      fade(
        0,
        19,
        0,
        180,
        d === 1
          ? ["#fff4ce", "#d3a5cd", "#613e92", "#391f66", "#ff8161"]
          : ["#fffdeb", "#ffe4c2", "#e27eab", "#9e497b", "#ff834b"],
      ),
    );
    path("M-1 23C45 23 71 104 83 198H76C62 105 42 25 0 25Z", d === 1 ? "#491b65" : "#683477");
    path(edge, d === 1 ? "#efbcf4" : "#fffaca", 1.6);
    c.restore();
  }
  // Join the mirrored halves across the crown without a hairline seam.
  path("M-2 19H2V22H-2Z", "#fff6d9");
  glow(-25, 23, 17, "#fff5d391");
  path("M-37 23L-26 22L-25 15L-24 22L-12 23L-24 24L-25 31L-26 24Z", "#fffefa");
  c.restore();
  for (let a = 0; a < w + 5; a += 5) dot(a, 199, rand() * 6 + 4, ink);
  box(0, 200, w, 56, fade(0, 200, 0, 56, ["#eb5378", "#633384", "#281652"]));
  for (let i = 0; i < w; i += 6) {
    const lit = rand() < 0.4 ? "#ff9775" : "#ffde9d";
    dot(i, 197, 1, lit);
    if (rand() < 0.24) glow(i, 197, 8, lit + "a0");
    const depth = rand() * 49;
    for (let j = 0; j < 14; j++)
      box(
        i + rand() * 7 - 6,
        201 + depth * rand(),
        rand() * 8 + 1,
        rand() * 1.3 + 0.4,
        rand() > 0.36 ? lit + "a5" : ink + "87",
      );
  }
  // A Mississippi excursion boat with paired stacks, lit cabins and a
  // paddle wheel. Its reflection breaks up on the water beneath the hull.
  c.save();
  c.translate(x - Math.min(177, x * 0.51), 219);
  const ivory = "#ffe2bc";
  path("M-57 0l-33 -2l16 -1h93L84 0H-57Z", ivory);
  path("M-53 0l-6 -10H57L45 0Z", ink);
  box(-46, -19, 87, 9, ivory);
  box(-37, -27, 65, 8, ivory);
  box(-7, -34, 19, 8, ivory);
  for (const i of [-22, -33]) {
    box(i, -43, 5, 17, ink);
    box(i - 1, -43, 7, 3, "#a43050");
    path(`M${i - 2} -43l2 4h5l2 -4`, ink, 1.3);
    dot(i + 2, -44, 1.1, "#ffd882");
  }
  for (const i of [0, 1]) {
    const y = -25 + i * 8;
    for (let n = -35 - 10 * i; n < 28 + 10 * i; n += 6) box(n, y, 4, 5, "#713260");
    box(-39 - 10 * i, y - 2, 69 + i * 20, 1.8, "#dc395e");
    box(-39 - 10 * i, y, 69 + i * 20, 0.7, ink);
  }
  box(-8, -35, 21, 2, ink);
  box(-3, -32, 11, 3, "#493061");
  dot(-43, -8, 9, "#df4247");
  dot(-43, -8, 6, "#652955");
  dot(-43, -8, 2, "#ffcb82");
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    path(`M-43 -8l${Math.cos(a) * 8} ${Math.sin(a) * 8}`, "#ff6365", 1.4);
  }
  path("M-56 -8H54M-42 -2H46", "#ff6664", 1.9);
  glow(38, -12, 15, "#ffbf5eef");
  dot(38, -12, 2, ivory);
  for (let j = 0; j < 67; j++)
    box(rand() * 114 - 60, 2 + rand() * 14, 2 + rand() * 13, 1.3, j % 2 ? "#fff59a8c" : "#ef584c9c");
  c.restore();
  // The Eads Bridge approaches from the north.
  for (let a = x + 118; a < w + 140; a += 119) {
    c.save();
    c.translate(a, 176);
    box(0, 0, 120, 5, ink);
    box(0, -1.2, 120, 1, gold);
    path("M0 33Q57 -21 119 33M0 26Q56 -15 119 26", ink, 2.7);
    path("M-6 1L-9 38H9L6 1Z", ink);
    for (let i = 0; i < 119; i += 8) {
      box(i, 4, 1.4, 2 + (i - 60) ** 2 / 136, ink);
      if (i % 24 === 0) {
        box(i, -9, 1, 9, ink);
        glow(i, -9, 6, gold);
        dot(i, -9, 1.3, "#fff1ab");
      }
    }
    c.restore();
  }
}

function landmarks(c: C, w: number, x: number, venue: number, p: Palette) {
  const rand = seed(venue + 985);
  if (venue === 4) {
    riverfront(c, w, x, rand, p);
    return;
  }
  ridge(c, w, 187, 9, p[4], rand);
  for (let i = 0; i < w; i += 26 + rand() * 37) {
    const r = 5 + rand() * 12;
    // Far treetops sit on a continuous hedge, including the valleys.
    const foot = 183 + 5 * Math.sin(i * 0.028);
    const { box } = brush(c);
    box(i - r * 0.22, foot - r * 0.54, r * 0.44, 27, p[4]);
    bush(c, rand, i, foot - r * 0.7, r, p[4], p[6] + "9e");
  }
  if (venue === 0 || venue === 5) {
    church(c, x * 0.33, 216, 0.8, p);
    waterTower(c, x, venue === 5);
    town(c, w, p, rand, venue === 5);
    village(c, x * 0.695, p);
  } else if (venue === 3) {
    ballpark(c, w, x, p);
  } else {
    if (venue === 1) church(c, x * 0.34, 198, 0.72, p);
    farm(c, w, x, p, rand, venue === 2);
  }
}

function roadside(c: C, w: number, venue: number, p: Palette, rand: Random) {
  const { box, path, dot, glow } = brush(c);
  const dark = p[5],
    rim = p[6];
  if (venue === 4) {
    box(0, 247, w, 9, dark);
    box(0, 238, w, 2, dark);
    for (let x = 0; x < w; x += 13) box(x, 238, 1.8, 12, dark);
    return;
  }
  const country = venue === 1 || venue === 2;
  ridge(c, w, country ? 248 : 233, 5, dark, rand);
  for (let x = -12; x < w + 44; x += 121 + rand() * 162) {
    // The ballpark scoreboard ends at y=164. Keep the entire foreground
    // below its bottom edge for every frame, regardless of parallax.
    const r = country ? 9 + rand() * 9 : venue === 3 ? 8 + rand() * 6 : 13 + rand() * 13;
    const y = 241 - r * 1.7;
    box(x - 2, y, 4, 240 - y, dark);
    path(`M${x - 12} ${y + 3}l12 20l16 -23`, dark, 2.8);
    bush(c, rand, x - r * 0.6, y + 6, r * 0.6, dark, rim + "83");
    bush(c, rand, x + r * 0.71, y + 5, r * 0.72, dark, rim + "83");
    bush(c, rand, x, y - r * 0.55, r * 0.82, dark, rim + "98");
    for (let i = 0; i < 7; i++) bush(c, rand, x + rand() * 98 - 38, 232, rand() * 10 + 5, dark);
  }
  if (country) {
    for (let i = 0; i < w; i += 3 + rand() * 5) {
      const h = 4 + rand() * 12;
      const top = 224 - h;
      path(`M${i} 237V${top}m0 10q-2 -7 -7 -7m7 8q2 -6 7 -8`, dark, 1.2);
      path(`M${i} ${top + 3}l-1 -6l2 1Z`, rim);
      if (rand() > 0.88) dot(i, top, 1.8, venue === 1 ? "#ff8d4c" : "#ffd244");
    }
    for (let i = 0; i < w; i += 41) {
      box(i, 219, 4, 36, dark);
      box(i, 219, 4, 1.2, rim);
    }
    for (const y of [226, 237]) {
      box(0, y, w, 4, dark);
      box(0, y, w, 1, rim);
    }
  } else {
    for (let i = 0; i < w; i += 9 + rand() * 13) {
      const light = rand() < 0.65 ? "#ff9d51" : "#9ecbff";
      const y = 227 + rand() * 10;
      glow(i, y, rand() * 7 + 3, light + "5b");
      dot(i, y, rand() * 0.8 + 0.5, light);
    }
  }
}

function plane(width: number, top: number, detail: number, paint: (c: C) => void) {
  const image = document.createElement("canvas");
  // Avoid large browser surfaces on ultrawide displays.
  const resolution = Math.min(detail, 4000 / width);
  image.width = Math.ceil(width * resolution);
  image.height = Math.ceil((H - top) * resolution);
  const c = image.getContext("2d")!;
  c.scale(image.width / width, image.height / (H - top));
  c.translate(0, -top);
  paint(c);
  return { image, width, top };
}

function panorama(venue: number, w: number, detail: number) {
  const p = skies[venue];
  const extra = Math.ceil(w * 0.24);
  const sky = plane(w, 0, detail, (c) => atmosphere(c, w, venue, p));
  const far = plane(w + 105, 0, detail, (c) => {
    const rand = seed(179 + venue);
    clouds(c, w + 105, venue, p, rand);
    if (venue !== 4) ridge(c, w + 105, 169, 11, p[3], rand);
  });
  const middle = plane(w + extra, 0, detail, (c) => landmarks(c, w + extra, w * 0.65, venue, p));
  const near = plane(w + 750, 109, detail, (c) => roadside(c, w + 750, venue, p, seed(412 + venue)));
  return { venue, w, detail, sky, far, middle, near };
}

function animateSky(c: C, venue: number, w: number, time: number, offset: number) {
  const { path, fade, dot } = brush(c);
  if (venue === 5) {
    const light = fade(0, 8, 0, 203, ["#95ffff00", "#8dedff29", "#bafcff99"]);
    for (let i = 0; i < 4; i++) {
      const x = w * (0.15 + i * 0.26) - offset;
      const s = Math.sin(time * 0.59 + i * 2.16) * 132;
      path(`M${x} 206l${s - 22} -206h44Z`, light);
    }
  }
  if (venue === 5 || venue === 3) {
    for (let i = 1; i < 18; i++) {
      const x = w * ((i * 0.618) % 1),
        y = (i * 71) % 107;
      dot(x, y, 0.75 + 0.4 * Math.sin(i * 7 + time * 1.7), "#f2faffed");
    }
    return;
  }
  if (venue === 4) return;
  const flock = w * 0.405 + Math.sin(time * 0.11) * w * 0.18 - offset * 0.38;
  for (let i = 0; i < 6; i++) {
    const x = flock + i * 15;
    const y = 78 - i * 2.4 + Math.sin(i * 2.39 + time * 0.51) * 6.7;
    const wing = 1.9 + 1.36 * Math.sin(time * 5 + i * 1.63);
    path(
      `M${x} ${y}q2 -${wing} 5 -${wing}q-3 1 -5 ${wing + 1}q-2 -${wing} -5 -${wing + 1}q3 0 5 ${wing}`,
      skies[venue][5] + "ca",
    );
  }
}

const cache = new WeakMap<C, ReturnType<typeof panorama>>();

/** Paint from the top of the sky to the foot of the embankment. time is in seconds. */
export function drawBackdrop(ctx: C, venue: number, width: number, height: number, metres: number, time: number) {
  if (width <= 0 || height <= 0) return;
  const w = Math.round(Math.max(256, Math.min(2048, (H * width) / height)));
  // A small card should not keep a full-size race panorama alive.
  const detail = Math.max(1, Math.min(3.5, Math.ceil((2 * height * ctx.getTransform().d) / H) / 2));
  let art = cache.get(ctx);
  if (!art || art.w !== w || art.venue !== venue || art.detail !== detail) {
    art = panorama(venue, w, detail);
    cache.set(ctx, art);
  }
  const progress = Math.min(1, Math.max(0, metres / 456));
  const offset = progress * w * 0.234;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.scale(width / w, height / H);
  const draw = (layer: ReturnType<typeof plane>, scroll: number) => {
    ctx.drawImage(layer.image, -scroll, layer.top, layer.width, H - layer.top);
  };
  draw(art.sky, 0);
  draw(art.far, progress * 75 + 13 + 12 * Math.sin(time * 0.125));
  animateSky(ctx, venue, w, time, offset);
  draw(art.middle, offset);
  draw(art.near, progress * 742);
  ctx.restore();
}
