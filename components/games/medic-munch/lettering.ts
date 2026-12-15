// Seven rows per character. Each number is one row, with bit 4 at the left.
// Heavy uprights and clipped corners keep counters open on the small HUD.
const rows: Record<string, number[]> = {
  A: [14, 27, 27, 31, 27, 27, 27], B: [30, 27, 27, 30, 27, 27, 30],
  C: [15, 24, 24, 24, 24, 24, 15], D: [30, 27, 27, 27, 27, 27, 30],
  E: [31, 24, 24, 30, 24, 24, 31], F: [31, 24, 24, 30, 24, 24, 24],
  G: [15, 24, 24, 23, 25, 25, 15], H: [27, 27, 27, 31, 27, 27, 27],
  I: [15, 6, 6, 6, 6, 6, 15], J: [7, 3, 3, 3, 3, 27, 14],
  K: [27, 27, 30, 28, 30, 27, 27], L: [24, 24, 24, 24, 24, 24, 31],
  M: [17, 27, 31, 31, 21, 17, 17], N: [17, 25, 29, 31, 23, 19, 17],
  O: [14, 27, 27, 27, 27, 27, 14], P: [30, 27, 27, 30, 24, 24, 24],
  Q: [14, 27, 27, 27, 27, 14, 3], R: [30, 27, 27, 30, 28, 30, 27],
  S: [15, 24, 24, 14, 3, 3, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [27, 27, 27, 27, 27, 27, 14], V: [27, 27, 27, 27, 27, 14, 4],
  W: [17, 17, 21, 31, 31, 27, 17], X: [27, 27, 14, 4, 14, 27, 27],
  Y: [27, 27, 27, 14, 4, 4, 4], Z: [31, 3, 6, 12, 24, 24, 31],

  0: [14, 19, 19, 21, 25, 25, 14], 1: [6, 14, 6, 6, 6, 6, 31],
  2: [30, 3, 3, 14, 24, 24, 31], 3: [30, 3, 3, 14, 3, 3, 30],
  4: [27, 27, 27, 31, 3, 3, 3], 5: [31, 24, 24, 30, 3, 3, 30],
  6: [14, 24, 24, 30, 27, 27, 14], 7: [31, 3, 3, 6, 12, 12, 12],
  8: [14, 27, 27, 14, 27, 27, 14], 9: [14, 27, 27, 15, 3, 3, 14],

  " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 3, 3],
  ",": [0, 0, 0, 0, 3, 3, 2], ":": [0, 3, 3, 0, 3, 3, 0],
  ";": [0, 3, 3, 0, 3, 3, 2], "!": [3, 3, 3, 3, 0, 3, 3],
  "?": [30, 3, 3, 14, 0, 12, 12], "'": [3, 3, 2, 0, 0, 0, 0],
  '"': [27, 27, 18, 0, 0, 0, 0], "/": [1, 3, 6, 4, 12, 24, 16],
  "(": [3, 6, 6, 6, 6, 6, 3], ")": [6, 3, 3, 3, 3, 3, 6],
  "[": [7, 6, 6, 6, 6, 6, 7], "]": [7, 3, 3, 3, 3, 3, 7],
  "+": [0, 4, 4, 31, 4, 4, 0], "-": [0, 0, 0, 15, 0, 0, 0],
  "×": [0, 17, 10, 4, 10, 17, 0], "=": [0, 0, 31, 0, 31, 0, 0],
  "#": [10, 10, 31, 10, 31, 10, 10], "%": [17, 3, 6, 4, 12, 24, 17],
  "&": [12, 18, 20, 8, 21, 18, 13], "@": [14, 17, 23, 21, 23, 16, 15],
  "$": [4, 15, 20, 14, 5, 30, 4], "*": [0, 21, 14, 31, 14, 21, 0],
  ">": [0, 4, 2, 1, 2, 4, 0], "<": [0, 1, 2, 4, 2, 1, 0],
  "_": [0, 0, 0, 0, 0, 0, 31], "|": [1, 1, 1, 1, 1, 1, 1],
  "↑": [4, 14, 31, 4, 4, 4, 4], "↓": [4, 4, 4, 4, 31, 14, 4],
  "←": [0, 4, 12, 31, 12, 4, 0], "→": [0, 4, 6, 31, 6, 4, 0],
  "•": [0, 0, 2, 7, 2, 0, 0], "·": [0, 0, 0, 3, 3, 0, 0],
  "♥": [0, 10, 31, 31, 14, 4, 0], "★": [0, 4, 31, 14, 14, 17, 0],
  "▶": [8, 12, 14, 15, 14, 12, 8],
};

type Glyph = { advance: number; runs: number[] };
const glyphs = new Map<string, Glyph>();
for (const [key, bits] of Object.entries(rows)) {
  const size = key === " " ? 3 : 32 - Math.clz32(Math.max(...bits));
  const runs: number[] = [];
  // Merge touching pixels into horizontal spans once at load time.
  for (let y = 0; y < bits.length; y++) {
    const on = (x: number) => x < size && (bits[y] & (1 << (size - x - 1)));
    for (let x = 0; x < size; x++) {
      if (!on(x)) continue;
      const first = x;
      while (on(x + 1)) x++;
      runs.push(first, y, x + 1 - first);
    }
  }
  glyphs.set(key, { advance: size + 1, runs });
}

function normalize(text: string) {
  return text.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, "-")
    .replace(/…/g, "...").replace(/Ø/g, "O").replace(/Ł/g, "L").replace(/Æ/g, "AE");
}

const missing = glyphs.get("?")!;

export function width(text: string, scale = 1): number {
  let units = 0;
  for (const key of normalize(text)) units += (glyphs.get(key) ?? missing).advance;
  return Math.max(0, units - 1) * scale;
}

/** x is the alignment anchor. y is the top of the seven-pixel cap height. */
export function pixel(
  ctx: CanvasRenderingContext2D, text: string, x: number, y: number,
  scale: number, color: string, align: "left" | "center" | "right" = "left",
) {
  const ink = ctx.fillStyle;
  ctx.fillStyle = color;
  let pen = align === "left" ? x : x - width(text, scale) * (align === "center" ? 0.5 : 1);
  for (const key of normalize(text)) {
    const { runs, advance } = glyphs.get(key) ?? missing;
    for (let i = 0; i < runs.length; i += 3) {
      const left = Math.round(pen + runs[i] * scale);
      const top = Math.round(y + runs[i + 1] * scale);
      const right = Math.round(pen + (runs[i] + runs[i + 2]) * scale);
      const bottom = Math.round(y + (runs[i + 1] + 1) * scale);
      ctx.fillRect(left, top, right - left, bottom - top);
    }
    pen += advance * scale;
  }
  ctx.fillStyle = ink;
}
