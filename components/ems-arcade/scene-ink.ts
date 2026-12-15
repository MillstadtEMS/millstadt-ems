// The same inks, silhouettes and sizes in both editions. Swatches for snow
// and holiday trim are the only replacements in this paint box.
const inks = {
  skin: ["#b96a46", "#ffba84", "#ffcc92", "#e39358", "#8f503c"],
  hair: ["#131829", "#63302c", "#633823", "#6b3526", "#131829"],
  cutShade: "#10162b3d",
  blush: "#ff79659e",
  flurry: "#f0faff9c",
  flake: "#ffffffdd",
  trail: "#fffbd598",
  sunset: ["#fff7bddd", "#ffb84e72", "#f6907400"],
  lamp: "#ffdc7640",
  lampHalo: "#ffdf7d33",
  distance: "#645583",
  fade: "#07142800",
  outline: "#111d3d",
  dark: "#0e1932",
  navy: "#1c2b4a",
  steel: "#57779f",
  blue: "#2862ca",
  blueLow: "#17478b",
  sky: "#5cbaf1",
  ice: "#bde4ff",
  white: "#fff7df",
  paper: "#fffefa",
  slate: "#8199b4",
  grey: "#abbaca",
  red: "#ec3b48",
  redLow: "#a6153b",
  melon: "#ff7d60",
  pumpkin: "#ff9136",
  gold: "#f0b429",
  lemon: "#ffe276",
  mint: "#79ffe7",
  aqua: "#16caca",
  teal: "#00819a",
  tealLow: "#085476",
  green: "#28865c",
  pine: "#095043",
  tan: "#ffd395",
  brown: "#945439",
  cocoa: "#63302c",
  black: "#131829",
  purple: "#7746c3",
  pink: "#ff6b99",
  rose: "#ffced3",
  glow: "#fffbd2",
  shadow: "#07172c80",
  road: "#3b4256",
  pavement: "#505a72",
  curb: "#8595ad",
  dusk: ["#0b2a63", "#2d5bb1", "#6f74b8", "#f0a36b"],
  night: ["#040d1a", "#071428", "#1e3166", "#694070"],
  brick: "#ac5952",
  facade: "#714256",
  trim: "#ffd194",
  roof: "#25395f",
  glass: "#ffbb61",
  lit: "#ffea9e",
  tree: "#203254",
  fir: "#325177",
  thaw: "#5a6676",
  bulbs: ["#ffe74e", "#ff5066", "#98fff1", "#ffad43", "#6de379"],
};
function palette(winter: boolean) {
  return {
    ...inks,
    winter,
    field: winter ? "#9daed3" : "#846140",
    bank: winter ? "#d4e9ff" : "#394463",
    surface: winter ? "#f6fcff" : "#65794e",
    drift: winter ? "#afc5e6" : "#4e694d",
    puddle: winter ? "#8296ad" : "#995135",
    puddleLow: winter ? "#556676" : "#63302c",
    puddleHigh: winter ? "#d9efff" : "#ffb168",
  };
}
export const sceneLooks = { normal: palette(false), winter: palette(true) };
export type Palette = typeof sceneLooks.normal;
type Color = string | CanvasGradient;
type Canvas = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

// Cache only authored paths. Moving parts use transforms, never dynamic
// path strings, so the cache stays bounded during an uninterrupted game.
const paths = new Map<string, Path2D>();
export class Ink {
  constructor(
    readonly c: Canvas,
    readonly p: Palette,
  ) {
    c.lineJoin = c.lineCap = "round";
  }

  push(x: number, y: number, scale = 1, angle = 0) {
    this.c.save();
    this.c.translate(x, y);
    if (angle) this.c.rotate(angle);
    if (scale !== 1) this.c.scale(scale, scale);
  }
  pop() {
    this.c.restore();
  }

  path(d: string, fill?: Color, line?: Color, width = 2.5) {
    const c = this.c;
    let path = paths.get(d);
    if (!path) {
      path = new Path2D(d);
      paths.set(d, path);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke(path);
    }
  }
  private paint(fill?: Color, line?: Color, width = 2.5) {
    const c = this.c;
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  rect(x: number, y: number, w: number, h: number, fill: Color, r = 0, line?: Color, width = 2.5) {
    const c = this.c;
    if (!r && !line) {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
      return;
    }
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    this.paint(fill, line, width);
  }
  oval(x: number, y: number, rx: number, ry: number, fill?: Color, line?: Color, width = 2.5) {
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.paint(fill, line, width);
  }
  line(x: number, y: number, a: number, b: number, line: Color, width = 2.5) {
    this.c.beginPath();
    this.c.moveTo(x, y);
    this.c.lineTo(a, b);
    this.paint(undefined, line, width);
  }
  label(value: string, x: number, y: number, size: number, fill: Color, limit = 1000) {
    const c = this.c;
    c.font = "900 " + size + "px system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = fill;
    c.fillText(value, x, y, limit);
  }
  lights(x: number, y: number, width: number, n: number, sag = 6, r = 2.2) {
    if (!this.p.winter) return;
    this.c.beginPath();
    this.c.moveTo(x, y);
    this.c.quadraticCurveTo(x + width / 2, y + 2 * sag, x + width, y);
    this.paint(undefined, this.p.pine, r * 0.87);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x + t * width,
        cy = y + t * (1 - t) * 4 * sag + r;
      const tint = this.p.bulbs[i % this.p.bulbs.length];
      this.oval(cx, cy, r * 2.2, r * 2.3, tint + "32");
      this.oval(cx, cy, r, r * 1.14, tint);
      this.oval(cx - r * 0.3, cy - r * 0.35, r * 0.45, r * 0.45, this.p.white);
    }
  }
}

// Rasterize only stationary art and keep the moving parts as paths. Inputs
// are a finite set of drawings and two palettes, never frame or score data.
// This keeps a street full of tiny holiday lights to one blit per prop.
const sprites = new Map<string, OffscreenCanvas>();
export function stamp(a: Ink, key: string, width: number, height: number, draw: (ink: Ink) => void) {
  if (typeof OffscreenCanvas === "undefined") return draw(a);
  const id = (a.p.winter ? "w" : "n") + key;
  let tile = sprites.get(id);
  if (!tile) {
    tile = new OffscreenCanvas(width * 2, height * 2);
    const ctx = tile.getContext("2d");
    if (!ctx) return draw(a);
    ctx.scale(2, 2);
    ctx.translate(width / 2, height - 10);
    draw(new Ink(ctx, a.p));
    sprites.set(id, tile);
  }
  a.c.drawImage(tile, -width / 2, 10 - height, width, height);
}
