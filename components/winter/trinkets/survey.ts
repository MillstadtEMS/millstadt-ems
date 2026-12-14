import {
  allEdges, area, intersect, noRadii, overlaps, type Anchor, type Box, type Edges, type Kind, type Radii, type Shape, type Spot,
} from "./geometry";

/* ── Reading the page ──────────────────────────────────────────────────────── */

// Moving, playable or protected things are never used to hide behind.
const unsteady =
  'form,nav,dialog,iframe,video,audio,canvas,[hidden],[role="dialog"],[aria-modal="true"],[data-winter-parade],'
  + "[data-winter-player],[data-winter-rink],[data-snow-fighter],[data-snow-chief],[data-hanging-chief],[data-no-trinkets]";
// Nothing a visitor reads or uses may be covered, not even by the invisible tap target.
const obstacles =
  'a[href],button,input,select,textarea,label,summary,iframe,video,audio,canvas,embed,object,form,[role="button"],'
  + '[role="link"],[role="tab"],[role="checkbox"],[role="radio"],[role="switch"],[role="slider"],[role="menuitem"],'
  + '[role="option"],[role="combobox"],[tabindex]:not([tabindex="-1"]),[contenteditable="true"],[data-snow-fighter],'
  + "[data-snow-santa],[data-winter-parade],[data-winter-player],[data-winter-rink],[data-section-divider]";
const layerMark = "data-winter-trinkets";

type Lineage = { ok: boolean; clip: Box | null; clipEl: Element | null };
type Reader = ReturnType<typeof createReader>;

function createReader() {
  const sx = window.scrollX, sy = window.scrollY;
  const memo = new Map<Element, Lineage>();
  const open: Lineage = { ok: true, clip: null, clipEl: null };
  const toDoc = (r: Box): Box => ({ left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy });
  /** Not fixed, faded, transformed or excluded: its position on the page is what it looks like. */
  const steady = (el: Element, cs: CSSStyleDeclaration) =>
    cs.position !== "fixed" && cs.position !== "sticky" && cs.visibility !== "hidden" && Number(cs.opacity) >= .9
    && (cs.transform === "none" || cs.transform === "matrix(1, 0, 0, 1, 0, 0)")
    && cs.translate === "none" && cs.rotate === "none" && cs.scale === "none" && !el.matches(unsteady);
  /** Whether descendants of `el` hold still, and the box their ancestors clip them to. */
  function lineage(el: Element | null): Lineage {
    if (!el || el === document.body || el === document.documentElement) return open;
    const cached = memo.get(el);
    if (cached) return cached;
    const up = lineage(el.parentElement);
    let result = up;
    if (up.ok) {
      const cs = getComputedStyle(el);
      if (!steady(el, cs)) result = { ...up, ok: false };
      else if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
        // Real scrollers (carousels, wide tables) move their contents. overflow-x: hidden alone
        // computes overflow-y to auto without making a box scroll, so that axis is ignored then.
        const clipsX = cs.overflowX === "hidden" || cs.overflowX === "clip";
        const scrolls = (/auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 24)
          || (/auto|scroll/.test(cs.overflowY) && !clipsX && el.scrollHeight > el.clientHeight + 24);
        const own = toDoc(el.getBoundingClientRect());
        const clip = up.clip ? intersect(up.clip, own) : own;
        result = scrolls || !clip ? { ...up, ok: false } : { ok: true, clip, clipEl: el };
      }
    }
    memo.set(el, result);
    return result;
  }
  return { toDoc, steady, lineage };
}

let paletteBrush: CanvasRenderingContext2D | null | undefined;
const colorMemo = new Map<string, number[]>();
/** Any CSS colour (rgb, oklch, color-mix…) as sRGB bytes and alpha, read back from a 1px canvas. */
function rgba(color: string): number[] {
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") return [0, 0, 0, 0];
  const cached = colorMemo.get(color);
  if (cached) return cached;
  if (paletteBrush === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    paletteBrush = canvas.getContext("2d", { willReadFrequently: true });
  }
  let out = [0, 0, 0, 0];
  if (paletteBrush) {
    paletteBrush.clearRect(0, 0, 1, 1);
    paletteBrush.fillStyle = "#000";
    paletteBrush.fillStyle = color;
    paletteBrush.fillRect(0, 0, 1, 1);
    const d = paletteBrush.getImageData(0, 0, 1, 1).data;
    out = [d[0], d[1], d[2], d[3] / 255];
  }
  colorMemo.set(color, out);
  return out;
}

const toneMemo = new Map<string, number[] | null>();
/** Rough average colour of a background: its lowest opaque gradient layer, else its solid colour. */
function toneOf(cs: CSSStyleDeclaration): number[] | null {
  const image = cs.backgroundImage, color = cs.backgroundColor, key = `${image}|${color}`;
  if (toneMemo.has(key)) return toneMemo.get(key) ?? null;
  let tone: number[] | null = null;
  if (image !== "none") {
    const layers: string[] = [];
    let depth = 0, start = 0;
    for (let i = 0; i < image.length; i++) {
      if (image[i] === "(") depth++;
      else if (image[i] === ")") depth--;
      else if (image[i] === "," && depth === 0) { layers.push(image.slice(start, i)); start = i + 1; }
    }
    layers.push(image.slice(start));
    for (const layer of layers.reverse()) {
      if (!layer.includes("gradient") || layer.includes("transparent")) continue;
      const stops = [...layer.matchAll(/(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)/g)].map((match) => rgba(match[0]));
      if (!stops.length || stops.some((stop) => stop[3] < .6)) continue;
      tone = [0, 1, 2].map((channel) => stops.reduce((sum, stop) => sum + stop[channel], 0) / stops.length);
      break;
    }
  }
  if (!tone) {
    const fill = rgba(color);
    if (fill[3] >= .85) tone = fill;
  }
  toneMemo.set(key, tone);
  return tone;
}

const contrast = (a: number[], b: number[]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) >= 36;

/** The colour showing around an element: the nearest painted ancestor (the page is navy). */
function surroundingTone(el: Element) {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const tone = toneOf(getComputedStyle(node));
    if (tone) return tone;
  }
  return [4, 13, 26];
}

/** The colour just past a top or bottom edge: the in-flow sibling meeting it there, else the surroundings. */
function toneBeyond(el: Element, rect: DOMRect, edge: "top" | "bottom") {
  const y = edge === "top" ? rect.top : rect.bottom;
  for (let node = edge === "top" ? el.previousElementSibling : el.nextElementSibling; node;
    node = edge === "top" ? node.previousElementSibling : node.nextElementSibling) {
    const r = node.getBoundingClientRect();
    if (r.height < 1 || r.right <= rect.left || r.left >= rect.right) continue;
    const cs = getComputedStyle(node);
    if (cs.position === "fixed" || cs.position === "absolute") continue;
    if (Math.abs((edge === "top" ? r.bottom : r.top) - y) > 3) break;
    return toneOf(cs) ?? surroundingTone(el);
  }
  return surroundingTone(el);
}

/**
 * Which edges of a box can actually be seen: drawn with a border, or painted in a colour that
 * stands out from what is beyond that edge. Spacers that blend into their neighbours have none.
 */
function boxEdges(el: Element, cs: CSSStyleDeclaration, own: DOMRect): Edges | null {
  const tone = toneOf(cs);
  if (!tone) return null;
  const line = (side: "Top" | "Right" | "Bottom" | "Left") =>
    parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`)) >= 1 && rgba(cs.getPropertyValue(`border-${side.toLowerCase()}-color`))[3] >= .3;
  const around = surroundingTone(el);
  const edges = {
    top: line("Top") || contrast(tone, toneBeyond(el, own, "top")),
    bottom: line("Bottom") || contrast(tone, toneBeyond(el, own, "bottom")),
    left: line("Left") || contrast(tone, around),
    right: line("Right") || contrast(tone, around),
  };
  return edges.top || edges.bottom || edges.left || edges.right ? edges : null;
}

/**
 * Photos have solid edges; cut-out art (characters, garlands, snowbanks) has transparent ones and
 * can't be hidden behind. Decided from markup alone, never from what has loaded, so lazy images
 * below the fold count the same on every visit and a trinket stays put all day.
 */
function photoEdges(img: HTMLImageElement, cs: CSSStyleDeclaration): Edges | null {
  if (img.complete && !img.naturalWidth) return null; // A broken picture shows nothing to hide behind.
  const src = img.getAttribute("src") ?? "";
  const jpeg = /\.jpe?g(?:$|[?#&])/i.test(src) || /[?&]url=[^&]*\.jpe?g/i.test(src);
  return cs.objectFit === "cover" || (jpeg && cs.objectFit !== "contain" && cs.objectFit !== "scale-down") ? allEdges : null;
}

function radiiOf(cs: CSSStyleDeclaration, rect: Box): Radii {
  const w = rect.right - rect.left, cap = Math.min(w, rect.bottom - rect.top) / 2;
  const one = (value: string) => {
    const first = value.split(" ")[0] ?? "0";
    const n = parseFloat(first) || 0;
    return Math.min(cap, first.endsWith("%") ? (n / 100) * w : n);
  };
  return [one(cs.borderTopLeftRadius), one(cs.borderTopRightRadius), one(cs.borderBottomRightRadius), one(cs.borderBottomLeftRadius)];
}

/** The box an element shows on the page, cut to its clipping ancestors (with their rounded corners). */
function anchorOf(el: Element, reader: Reader) {
  const up = reader.lineage(el.parentElement);
  if (!up.ok) return null;
  const cs = getComputedStyle(el);
  if (!reader.steady(el, cs)) return null;
  const own = el.getBoundingClientRect();
  if (own.width < 1 || own.height < 1) return null;
  let rect = reader.toDoc(own);
  let radii = radiiOf(cs, rect);
  if (up.clip && up.clipEl) {
    const clipped = intersect(rect, up.clip);
    if (!clipped || area(clipped) < area(rect) * .5) return null;
    // Corners that meet the clipping box take its rounding (a photo inside a rounded card).
    const outer = reader.toDoc(up.clipEl.getBoundingClientRect());
    const round = radiiOf(getComputedStyle(up.clipEl), outer);
    const at = (a: number, b: number) => Math.abs(a - b) < 1.5;
    radii = [
      at(clipped.left, outer.left) && at(clipped.top, outer.top) ? Math.max(radii[0], round[0]) : radii[0],
      at(clipped.right, outer.right) && at(clipped.top, outer.top) ? Math.max(radii[1], round[1]) : radii[1],
      at(clipped.right, outer.right) && at(clipped.bottom, outer.bottom) ? Math.max(radii[2], round[2]) : radii[2],
      at(clipped.left, outer.left) && at(clipped.bottom, outer.bottom) ? Math.max(radii[3], round[3]) : radii[3],
    ];
    rect = clipped;
  }
  return { rect, radii, cs };
}

/** The last line of a heading, for a trinket to sit on its end. */
function ledgeOf(heading: Element, reader: Reader) {
  const up = reader.lineage(heading.parentElement);
  if (!up.ok || !reader.steady(heading, getComputedStyle(heading))) return null;
  const range = document.createRange();
  range.selectNodeContents(heading);
  const rects = [...range.getClientRects()].filter((r) => r.width > 2 && r.height > 8);
  if (!rects.length) return null;
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const last = rects.filter((r) => r.bottom > bottom - 4);
  const line = reader.toDoc({
    left: Math.min(...last.map((r) => r.left)), top: Math.min(...last.map((r) => r.top)),
    right: Math.max(...last.map((r) => r.right)), bottom,
  });
  if (up.clip && (line.left < up.clip.left || line.right > up.clip.right || line.top < up.clip.top || line.bottom > up.clip.bottom)) return null;
  return { rect: line, radii: noRadii };
}

/** Bands of the page that fixed bars always cover: the header and the crew hanging from its lights. */
function reserves() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const fixedBar = (y: number) => {
    for (const hit of document.elementsFromPoint(vw / 2, y)) {
      let fixed: Element | null = null;
      for (let el: Element | null = hit; el && el !== document.body; el = el.parentElement) {
        if (getComputedStyle(el).position === "fixed") { fixed = el; break; }
      }
      if (!fixed) return null;
      const r = fixed.getBoundingClientRect();
      if (r.width >= vw * .7 && r.height < vh * .4) return r;
      // A full-screen layer (snowfall, snowball flights): look underneath it.
    }
    return null;
  };
  let top = 0;
  for (let i = 0; i < 4; i++) {
    const bar = fixedBar(top + 2);
    if (!bar || bar.bottom <= top) break;
    top = bar.bottom;
  }
  for (const el of document.body.children) {
    if (el.hasAttribute(layerMark)) continue;
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.height > 4 || r.top > top + 24) continue;
    for (const art of el.querySelectorAll("img, svg")) {
      const a = art.getBoundingClientRect();
      if (a.width && a.height && a.bottom < vh * .75) top = Math.max(top, a.bottom);
    }
  }
  let bottom = vh;
  for (let i = 0; i < 3; i++) {
    const bar = fixedBar(bottom - 2);
    if (!bar || bar.top >= bottom) break;
    bottom = bar.top;
  }
  // Rounded up so the swinging crew don't nudge the choice from one visit to the next.
  return { top: Math.ceil((top + 8) / 24) * 24, bottom: bottom < vh ? Math.ceil((vh - bottom + 8) / 8) * 8 : 0 };
}

type Obstacle = Box & { el: Element; text: boolean };

/** Every place a trinket could hide on this page, and everything it must not cover. */
export function survey(main: HTMLElement, footer: HTMLElement | null) {
  const reader = createReader();
  const width = document.documentElement.clientWidth;
  const keep = reserves();
  const top = keep.top, bottom = document.documentElement.scrollHeight - keep.bottom;

  const anchors: Anchor[] = [];
  const seenRects = new Set<string>();
  const consider = (el: Element, kind: Kind) => {
    const own = el.getBoundingClientRect();
    if (own.width < 72 || own.height < 40) return;
    const found = anchorOf(el, reader);
    if (!found) return;
    const { rect, radii, cs } = found;
    if (rect.right - rect.left < 72 || rect.bottom - rect.top < 40 || rect.left < -1 || rect.right > width + 1) return;
    const edges = el instanceof HTMLImageElement ? photoEdges(el, cs) : boxEdges(el, cs, own);
    if (!edges) return;
    const key = [rect.left, rect.top, rect.right, rect.bottom].map(Math.round).join(",");
    if (seenRects.has(key)) return;
    seenRects.add(key);
    anchors.push({ el, kind, rect, radii, edges });
  };
  for (const el of main.querySelectorAll("img, section, article, aside, figure, header, div, li, blockquote, table")) {
    consider(el, el instanceof HTMLImageElement ? (el.closest("[data-hunt-scene]") ? "scene" : "image") : "box");
  }
  if (footer) {
    consider(footer, "footer");
    for (const el of footer.querySelectorAll("img, div")) consider(el, el instanceof HTMLImageElement ? "image" : "footer");
  }

  const ledges: { el: Element; rect: Box }[] = [];
  for (const heading of main.querySelectorAll("h1, h2, h3")) {
    if (heading.closest(obstacles)) continue;
    const line = ledgeOf(heading, reader);
    if (line) ledges.push({ el: heading, rect: line.rect });
  }

  // Obstacles from every block in the normal flow (main, the ornament shelf, the footer…).
  const rows = new Map<number, Obstacle[]>();
  const band = 200;
  const add = (el: Element, r: Box, text: boolean) => {
    if (r.right - r.left < 1 || r.bottom - r.top < 1) return;
    const o = { ...reader.toDoc(r), el, text };
    for (let row = Math.floor(o.top / band); row <= Math.floor(o.bottom / band); row++) {
      const list = rows.get(row);
      if (list) list.push(o);
      else rows.set(row, [o]);
    }
  };
  const screen = window.innerWidth * window.innerHeight;
  const range = document.createRange();
  for (const root of document.body.children) {
    if (root.hasAttribute(layerMark) || root.matches("script, style, template, noscript")) continue;
    const position = getComputedStyle(root).position;
    if (position !== "static" && position !== "relative") continue;
    for (const el of root.querySelectorAll(obstacles)) for (const r of el.getClientRects()) add(el, r, false);
    for (const el of root.querySelectorAll("img, svg")) {
      const r = el.getBoundingClientRect();
      if (r.width * r.height < screen * .35) add(el, r, false);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || !/\S/.test(node.nodeValue ?? "") || parent.closest("script, style, noscript, template")) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) add(parent, r, true);
    }
  }
  const hits = (b: Box, anchor: Element | null, textOnly = false) => {
    for (let row = Math.floor(b.top / band); row <= Math.floor(b.bottom / band); row++) {
      for (const o of rows.get(row) ?? []) {
        if (textOnly && !o.text) continue;
        if (o.el === anchor && !o.text) continue;
        if (overlaps(o, b)) return true;
      }
    }
    return false;
  };
  const inside = (b: Box) => b.left >= 4 && b.right <= width - 4 && b.top >= top && b.bottom <= bottom;
  /** In bounds, off every control, picture and line of text. */
  const clear = (shape: Shape, el: Element) => {
    const { art, tap, seen, sink } = shape;
    if (!inside(tap) || art.left < 0 || art.right > width || art.bottom > bottom) return false;
    if (seen.some((b) => !inside(b) || hits(b, el)) || hits(tap, el)) return false;
    return !sink || !hits(sink, el, true);
  };
  return { anchors, ledges, width, top, bottom, clear };
}

/** The current box of a chosen hiding place, or null when it is gone or no longer still. */
export function locate(spot: Spot) {
  if (!spot.el.isConnected) return null;
  const reader = createReader();
  if (spot.pose === "ledge") return ledgeOf(spot.el, reader);
  const found = anchorOf(spot.el, reader);
  return found && { rect: found.rect, radii: found.radii };
}
