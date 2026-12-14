import type { RefObject } from "react";
import { isPageVisible, isTesla, prefersReducedMotion, subscribePageVisibility, subscribeReducedMotion } from "@/lib/motion";
import type { Placement } from "./geometry";
import styles from "../../WinterTrinketHunt.module.css";

function sparkle(host: HTMLElement, x: number, y: number, light: boolean, signal: AbortSignal) {
  const burst = document.createElement("span");
  burst.className = styles.burst;
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  const count = light ? 6 : 10;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement("i");
    const angle = (i / count) * Math.PI * 2 + Math.random() * .6;
    const distance = 14 + Math.random() * 18;
    spark.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
    spark.style.setProperty("--dy", `${(Math.sin(angle) * distance).toFixed(1)}px`);
    spark.style.setProperty("--delay", `${Math.round(Math.random() * 70)}ms`);
    spark.dataset.tone = String(i % 4);
    burst.append(spark);
  }
  host.append(burst);
  const remove = () => {
    window.clearTimeout(timer);
    burst.remove();
    signal.removeEventListener("abort", remove);
  };
  const timer = window.setTimeout(remove, 1000);
  signal.addEventListener("abort", remove, { once: true });
}

const easeInOut = (p: number) => (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

/** Squash and stretch: it crouches, springs clear of its hiding place and hangs at the top. */
function hopFrames(p: Placement): Keyframe[] {
  const fx = p.flipX ? -1 : 1, fy = p.flipY ? -1 : 1, [hx, hy] = p.hop;
  // The squash stays planted on its feet (on its head when it hangs upside down).
  const at = (x: number, y: number, sx: number, sy: number) =>
    `translate(${x.toFixed(1)}px, ${(y + ((1 - sy) * p.art.h / 2) * fy).toFixed(1)}px) scale(${(fx * sx).toFixed(3)}, ${(fy * sy).toFixed(3)})`;
  return [
    { transform: at(0, 0, 1, 1) },
    { transform: at(0, 0, 1.17, .8), offset: .26 },
    { transform: at(hx * .6, hy * 1.14, .86, 1.2), offset: .66 },
    { transform: at(hx, hy, 1, 1) },
  ];
}

/**
 * The morph into the stocking: along a rising curve it shrinks and spins a full turn (finishing
 * upright), then narrows and drops into the stocking's mouth as it fades.
 */
function stockingFrames(from: DOMRect, mouth: DOMRect, flipX: boolean, flipY: boolean): Keyframe[] {
  const dx = mouth.left + mouth.width / 2 - (from.left + from.width / 2);
  const dy = mouth.top + mouth.height / 2 - (from.top + from.height / 2);
  const lift = Math.min(220, 80 + Math.hypot(dx, dy) * .16);
  const cx = dx * .3, cy = Math.min(0, dy) - lift;
  const end = Math.max(.08, Math.min(.6, (mouth.width * .6) / Math.max(1, from.width)));
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 20; i++) {
    const p = i / 20, t = easeInOut(p);
    const x = 2 * (1 - t) * t * cx + t * t * dx;
    const slurp = p > .8 ? (p - .8) / .2 : 0;
    const y = 2 * (1 - t) * t * cy + t * t * dy + slurp * mouth.height * .7;
    const shrink = 1 + (end - 1) * Math.pow(p, 1.35);
    const sx = (flipX ? -1 : 1) * shrink * (1 - .5 * slurp);
    const sy = (flipY ? -Math.cos(Math.PI * Math.min(1, p / .7)) : 1) * shrink * (1 + .35 * slurp);
    frames.push({
      offset: p,
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(360 * t).toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
      opacity: p < .8 ? 1 : Math.max(0, 1 - (p - .8) / .2),
    });
  }
  return frames;
}

// A find is already saved when the animation starts. Pause in the background and let route
// changes release both the flying copy and the listeners attached to a pending animation.
async function play(animation: Animation, signal: AbortSignal) {
  const cancel = () => animation.cancel();
  const visibility = () => isPageVisible() ? animation.play() : animation.pause();
  signal.addEventListener("abort", cancel, { once: true });
  const stopPage = subscribePageVisibility(visibility);
  const stopMotion = subscribeReducedMotion(cancel);
  try {
    if (!isPageVisible()) animation.pause();
    await animation.finished;
  } finally {
    signal.removeEventListener("abort", cancel);
    stopPage();
    stopMotion();
  }
}

function nextFrame(signal: AbortSignal) {
  return new Promise<void>(resolve => {
    const frame = requestAnimationFrame(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    });
    function cancel() { cancelAnimationFrame(frame); resolve(); }
    signal.addEventListener("abort", cancel, { once: true });
  });
}

type Targets = {
  fx: RefObject<HTMLDivElement | null>;
  sky: RefObject<HTMLDivElement | null>;
  mouth: RefObject<HTMLSpanElement | null>;
};

// About a second in all: hop (230ms), the morph into the stocking (600ms), then the stocking
// jiggles while sparkles pop and the count ticks up. Reduced motion: a fade, then the count.
export async function flyToStocking(
  placement: Placement, art: HTMLImageElement | null, { fx, sky, mouth }: Targets,
  { drop, signal }: { drop: (slug: string) => void; signal: AbortSignal },
) {
  if (!art || signal.aborted) return;
  const calm = prefersReducedMotion();
  let flyer: HTMLImageElement | null = null;
  try {
    if (calm) {
      await play(art.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-out", fill: "forwards" }), signal);
    } else {
      if (fx.current) sparkle(fx.current, placement.spark[0], placement.spark[1], true, signal);
      await play(art.animate(hopFrames(placement), { duration: 230, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" }), signal);
      if (signal.aborted) return;
      await nextFrame(signal);
      if (signal.aborted || !sky.current || prefersReducedMotion()) return;
      const target = mouth.current?.getBoundingClientRect();
      if (target && sky.current) {
        const from = art.getBoundingClientRect();
        flyer = document.createElement("img");
        flyer.src = art.currentSrc || art.src;
        flyer.alt = "";
        flyer.className = styles.flyer;
        Object.assign(flyer.style, {
          left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`,
        });
        sky.current.append(flyer);
        drop(placement.slug);
        await play(flyer.animate(stockingFrames(from, target, placement.flipX, placement.flipY), { duration: 600, easing: "linear", fill: "forwards" }), signal);
        const landing = mouth.current?.getBoundingClientRect() ?? target;
        if (!signal.aborted && sky.current) sparkle(sky.current, landing.left + landing.width / 2, landing.top + landing.height / 2, isTesla(), signal);
      }
    }
  } catch { /* An interrupted animation still counts the find. */ } finally {
    flyer?.remove();
  }
}
