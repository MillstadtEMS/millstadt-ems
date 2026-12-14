import { useEffect, useRef, useState } from "react";
import { isPageVisible, isTesla, subscribePageVisibility } from "@/lib/motion";
import { trinkets, readFound, today, type Trinket } from "./catalog";
import { noRadii, placementOf, shapeOf, type Box, type Edges, type Kind, type Placement, type Pose, type Radii, type Shape, type Spot } from "./geometry";
import { locate, survey } from "./survey";

/* ── Seeded choices ────────────────────────────────────────────────────────── */

/** A repeatable random sequence for a key (xmur3 hash into mulberry32). */
function seeded(text: string) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  let a = (h ^ (h >>> 16)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], random: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function sizing() {
  const vw = document.documentElement.clientWidth;
  // Desktop clamp(18px, 2vw, 32px); phones about 20-26px.
  const size = vw < 640 ? Math.min(26, Math.max(20, vw * .064)) : Math.min(32, Math.max(18, vw * .02));
  const touch = window.matchMedia("(any-pointer: coarse)").matches;
  return { size, reach: isTesla() ? 64 : touch ? 44 : 0 };
}

const poseOrder: Pose[] = ["peek", "corner", "side", "stand", "ledge", "hang", "under"];
const posesFor = (t: Trinket) => poseOrder.filter((pose) =>
  pose === "peek" || (pose === "corner" && !t.cutoff) || (pose === "side" && !!t.side && !t.cutoff)
  || ((pose === "stand" || pose === "ledge") && t.stand !== undefined) || (pose === "hang" && !!t.hang)
  || (pose === "under" && !!t.cutoff));
const edgeFor = (edges: Edges, pose: Pose, dir: -1 | 1) =>
  pose === "peek" || pose === "stand" ? edges.top
    : pose === "corner" ? edges.top && (dir < 0 ? edges.left : edges.right)
      : pose === "side" ? (dir < 0 ? edges.left : edges.right)
        : edges.bottom;
// The village postcard and the footer are favourite hiding places; photos are natural ones.
const kindBonus: Record<Kind, number> = { scene: .07, footer: .05, image: .02, heading: 0, box: 0 };
// Mostly half hidden; standing in plain view on an edge is the fallback.
const posePenalty: Record<Pose, number> = { peek: 0, corner: 0, hang: 0, under: 0, side: .02, ledge: .04, stand: .1 };

type Pick = { spot: Spot; shape: Shape; score: number };

/** Each trinket aims for its own seeded point on the page and takes the closest clear hiding place. */
function choose(list: Trinket[], key: string, page: ReturnType<typeof survey>) {
  const { size, reach } = sizing();
  const span = Math.max(1, page.bottom - page.top);
  const picks: Pick[] = [];
  for (const trinket of list) {
    const random = seeded(`${key}|${trinket.slug}`);
    const tx = .06 + random() * .88, ty = random(), offset = random(), flip = random() < .5;
    const ranked = shuffled(posesFor(trinket), random);
    const candidates: Pick[] = [];
    const consider = (spot: Spot, rect: Box, radii: Radii, rank: number) => {
      const shape = shapeOf(spot, rect, radii, size, reach);
      if (!shape) return;
      const seen = shape.seen[0];
      const x = (seen.left + seen.right) / 2 / page.width, y = ((seen.top + seen.bottom) / 2 - page.top) / span;
      candidates.push({ spot, shape, score: Math.hypot((x - tx) * .55, y - ty) + rank * .04 + posePenalty[spot.pose] - kindBonus[spot.kind] });
    };
    ranked.forEach((pose, rank) => {
      if (pose === "ledge") {
        for (const ledge of page.ledges) consider({ trinket, pose, el: ledge.el, kind: "heading", u: 0, dir: 1, flip }, ledge.rect, noRadii, rank);
        return;
      }
      const sideways = pose === "corner" || pose === "side";
      const dirs: (-1 | 1)[] = sideways ? [-1, 1] : [1];
      const positions = sideways ? [0] : [0, 1, 2, 3, 4].map((k) => (k + offset) / 5);
      for (const anchor of page.anchors) {
        for (const dir of dirs) {
          if (!edgeFor(anchor.edges, pose, dir)) continue;
          for (const u of positions) consider({ trinket, pose, el: anchor.el, kind: anchor.kind, u, dir, flip }, anchor.rect, anchor.radii, rank);
        }
      }
    });
    candidates.sort((a, b) => a.score - b.score);
    const apart = Math.min(420, span * .3);
    const centre = (b: Box) => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
    for (const candidate of candidates) {
      const [cx, cy] = centre(candidate.shape.seen[0]);
      if (picks.some((p) => {
        const [px, py] = centre(p.shape.seen[0]);
        return p.spot.el === candidate.spot.el || Math.hypot(px - cx, py - cy) < apart;
      })) continue;
      if (!page.clear(candidate.shape, candidate.spot.el)) continue;
      picks.push(candidate);
      break;
    }
  }
  return picks;
}

export function usePlacements(pathname: string) {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const layer = useRef<HTMLDivElement>(null);
  const taken = useRef(new Set<string>());
  const engine = useRef<{ drop: (slug: string) => void; signal: AbortSignal } | null>(null);

  // Hide this page's trinkets once the page has settled, then keep them on their anchors.
  useEffect(() => {
    const scope = new AbortController();
    taken.current = new Set();
    setPlacements([]);
    let disposed = false, frame = 0, timer = 0, planned = false, signature = "";
    let needsPlan = true;
    let width = document.documentElement.clientWidth;
    let chosen: { key: string; list: Trinket[] } | null = null;
    let spots: Spot[] = [];
    const watcher = new ResizeObserver(() => schedule());

    function publish() {
      if (disposed || !isPageVisible()) return;
      const host = layer.current?.getBoundingClientRect();
      const ox = (host?.left ?? -window.scrollX) + window.scrollX, oy = (host?.top ?? -window.scrollY) + window.scrollY;
      const { size, reach } = sizing();
      const next: Placement[] = [];
      for (const spot of spots) {
        const where = locate(spot);
        const shape = where && shapeOf(spot, where.rect, where.radii, size, reach);
        if (!shape) { queuePlan(300); return; }
        next.push(placementOf(spot, shape, ox, oy));
      }
      const sig = JSON.stringify(next);
      if (sig !== signature) {
        signature = sig;
        setPlacements(next);
      }
    }

    function plan() {
      timer = 0;
      if (disposed || !isPageVisible()) return;
      needsPlan = false;
      planned = true;
      if (!chosen) {
        const { day, season } = today();
        const key = `${season}|${pathname.replace(/\/+$/, "") || "/"}|${day}`;
        const random = seeded(key);
        const count = random() < .5 ? 1 : 2;
        const have = new Set(readFound());
        chosen = { key, list: shuffled(trinkets, random).filter((t) => !have.has(t.slug)).slice(0, count) };
      }
      const list = chosen.list.filter((t) => !taken.current.has(t.slug));
      const main = document.querySelector<HTMLElement>("main.mems-main-pad") ?? document.querySelector<HTMLElement>("main");
      try {
        spots = list.length && main
          ? choose(list, chosen.key, survey(main, document.querySelector<HTMLElement>("footer.mems-footer"))).map((pick) => pick.spot)
          : [];
      } catch {
        spots = []; // An unexpected page shape simply hides nothing.
      }
      watcher.disconnect();
      watcher.observe(document.body);
      for (const spot of spots) watcher.observe(spot.el);
      publish();
    }

    function queuePlan(ms: number) {
      window.clearTimeout(timer);
      needsPlan = true;
      if (!disposed && isPageVisible()) timer = window.setTimeout(plan, ms);
    }

    function schedule() {
      if (frame || disposed || !isPageVisible()) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const w = document.documentElement.clientWidth;
        if (Math.abs(w - width) > 1) {
          // A new width can rearrange the page: choose again (same trinkets, fresh hiding places).
          width = w;
          if (planned) queuePlan(250);
        } else if (planned && !timer) publish();
      });
    }

    // Keep the same daily choices, but read geometry only on a visible page.
    function visibility() {
      if (!isPageVisible()) {
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        timer = frame = 0;
      } else if (needsPlan) queuePlan(planned ? 250 : 700);
      else schedule();
    }
    const stopPage = subscribePageVisibility(visibility);

    const start = () => { if (!planned) queuePlan(700); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const fallback = window.setTimeout(() => { if (!planned && !timer) plan(); }, 4500);
    const listeners: [EventTarget, string, boolean][] = [
      [window, "resize", false], [window, "pageshow", false],
      [document, "load", true], [document, "transitionend", true], [document, "animationend", true],
    ];
    for (const [target, type, capture] of listeners) target.addEventListener(type, schedule, capture);
    document.fonts?.ready.then(() => schedule(), () => {});

    engine.current = {
      signal: scope.signal,
      drop(slug) {
        spots = spots.filter((spot) => spot.trinket.slug !== slug);
        publish();
      },
    };
    return () => {
      disposed = true;
      scope.abort();
      stopPage();
      engine.current = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      window.removeEventListener("load", start);
      for (const [target, type, capture] of listeners) target.removeEventListener(type, schedule, capture);
      watcher.disconnect();
    };
  }, [pathname]);

  return { placements, layer, engine, taken };
}
