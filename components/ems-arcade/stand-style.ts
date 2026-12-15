const palette = {
  ink: "#112343",
  navy: "#1c2b4a",
  cream: "#fff7df",
  snow: "#fffefe",
  ice: "#c7e4ff",
  blue: "#88b7e8",
  shadow: "#08163666",
  teal: "#29ddcd",
  sun: "#ffd75d",
  gold: "#f0b429",
  amber: "#f87b29",
  rust: "#be4924",
  scarf: ["#fa547b", "#10ddb7", "#ffb621", "#49caff", "#fb8950", "#c095ff"],
  leaf: "#057854",
  fir: "#005449",
  cherry: "#c52244",
  cheek: "#ffada7",
  window: "#ffda83",
  wood: "#733f35",
  clay: "#a85747",
  road: "#3b4256",
  asphalt: "#172744",
  lane: "#70738a",
  violet: "#514f78",
  porch: "#324370",
  dusk: ["#0b2a63", "#2d5bb1", "#6f74b8", "#f0a36b"],
  dark: ["#051331", "#101f4a", "#252f65", "#595590"],
  dawn: ["#2679c5", "#62b1ee", "#ffb893", "#ffe092"],
  lights: ["#ff5574", "#77fff0", "#ffce47", "#f8eeff"],
  off: "#b2c4e3",
  rear: "#a13931",
  steel: "#5087bf",
  glove: "#3dddff",
  skin: "#d79364",
  hair: "#583525",
  gloveShade: "#2692cb",
};
const normal = {
  ...palette,
  hats: ["cap", "bucket", "cap"],
  medic: "knit",
  plow: false,
  garland: false,
  porchLights: false,
};
const winter: typeof normal = {
  ...normal,
  hats: ["santa", "elf", "antlers"],
  medic: "santa",
  plow: true,
  garland: true,
  porchLights: true,
};
export const standLooks = { normal, winter };
export type Look = typeof normal;
export type Ctx = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
export const limit = (x: number) => Math.max(0, Math.min(1, x));

export function at(c: Ctx, x: number, y: number, scale = 1, angle = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (angle) c.rotate(angle);
}
export function grad(c: Ctx, from: number, to: number, colors: string[]) {
  const g = c.createLinearGradient(0, from, 0, to);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function paint(c: Ctx, color: Paint, stroke: string, line: number, p?: Path2D) {
  if (color) {
    c.fillStyle = color;
    if (p) c.fill(p);
    else c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    if (p) c.stroke(p);
    else c.stroke();
  }
}
// Only constant silhouette paths are cached. Never cache by frame, time or run.
const silhouettes = new Map<string, Path2D>();
export function path(c: Ctx, d: string, color: Paint, stroke = "", line = 2) {
  let p = silhouettes.get(d);
  if (!p) {
    p = new Path2D(d);
    silhouettes.set(d, p);
  }
  paint(c, color, stroke, line, p);
}
export function line(c: Ctx, color: string, width: number, ...xy: number[]) {
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  paint(c, "", color, width);
}
export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: Paint,
  r = 0,
  stroke = "",
  width = 2,
) {
  if (!r && !stroke) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, color, stroke, width);
}
export function dot(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: Paint,
  stroke = "",
  width = 2,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  paint(c, color, stroke, width);
}
export function label(c: Ctx, text: string, x: number, y: number, size: number, color: string) {
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "900 " + size + "px system-ui, sans-serif";
  c.fillText(text, x, y);
}
