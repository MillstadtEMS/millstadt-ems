export type C = CanvasRenderingContext2D;
export type Art = Record<string, HTMLImageElement>;
export const ink = "#071732",
  gold = "#ffdb35",
  aqua = "#4ff7f4",
  white = "#fff";
export function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  edge = "",
  weight = 4,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.stroke();
  }
}
export function dot(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
  edge = "",
  weight = 3,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.stroke();
  }
}
export function line(c: C, color: string, width: number, ...p: number[]) {
  c.beginPath();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = "round";
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
}
export function label(
  c: C,
  s: string,
  x: number,
  y: number,
  size: number,
  color = white,
  max = 850,
  edge = "",
  align: CanvasTextAlign = "center",
) {
  c.fillStyle = color;
  c.font = "900 " + size + "px 'Arial Black', Arial, sans-serif";
  c.textAlign = align;
  c.textBaseline = "middle";
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = size * 0.16;
    c.lineJoin = "round";
    c.strokeText(s, x, y, max);
  }
  c.fillText(s, x, y, max);
}
export function grad(c: C, y: number, h: number, ...colors: string[]) {
  const p = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => p.addColorStop(i / (colors.length - 1), v));
  return p;
}
export function pic(c: C, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  if (img?.naturalWidth) c.drawImage(img, x, y, w, h);
}
export function tag(c: C, s: string, x: number, y: number, width: number, color = gold, size = 31) {
  box(c, x - width / 2, y - size * 0.78, width, size * 1.6, size * 0.4, color, ink, 5);
  label(c, s, x, y + 1, size, ink, width - 20);
}
