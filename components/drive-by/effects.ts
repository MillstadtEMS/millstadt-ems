import { isTesla, prefersReducedMotion } from "@/lib/motion";
import type { Point } from "@/lib/seasonal/snowballFlight";
import { POOF } from "./art";

export const ballSize = () => Math.min(30, Math.max(14, window.innerWidth * .018));

/** A convoy's drive across the screen (CSS module keyframe names are prefixed, so match the end). */
export function driveRun(el: HTMLElement | null) {
  return el?.getAnimations().find(a => a instanceof CSSAnimation && a.animationName.endsWith(el.dataset.drive ?? "winterDrive"));
}

/** A quick knock when a snowball lands (the translate property leaves the running animations alone). */
export function jolt(el: Element | null | undefined) {
  if (!(el instanceof HTMLElement) || prefersReducedMotion()) return;
  el.animate([{ translate: "0 0" }, { translate: "2px -1.5px" }, { translate: "-1px .5px" }, { translate: "0 0" }],
    { duration: 220, easing: "ease-out" });
}

// These particles live above the lane so they aren't clipped by the road.
// Remove them with the pass even if its tab is suspended or winter ends.
function showBurst(layer: HTMLElement, flights: Animation[], signal: AbortSignal) {
  const stop = () => {
    for (const flight of flights) flight.cancel();
    layer.remove();
  };
  signal.addEventListener("abort", stop, { once: true });
  void Promise.allSettled(flights.map(flight => flight.finished)).then(() => {
    signal.removeEventListener("abort", stop);
    layer.remove();
  });
}

/** The hit poof: a quick puff that's gone in about a quarter of a second. */
export function poofAt(at: Point, signal: AbortSignal | null) {
  if (!signal || signal.aborted || prefersReducedMotion()) return;
  const size = ballSize() * 2.6;
  const el = document.createElement("img");
  el.src = POOF; el.alt = ""; el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    position: "fixed", left: at.x - size / 2 + "px", top: at.y - size / 2 + "px", width: size + "px", height: size + "px",
    zIndex: "44", pointerEvents: "none", objectFit: "contain",
  });
  document.body.appendChild(el);
  const puff = el.animate([{ transform: "scale(.45)", opacity: 1 }, { transform: "scale(1.15)", opacity: 0 }], { duration: 240, easing: "ease-out" });
  showBurst(el, [puff], signal);
}

/** Snow chunks bursting off the ambulance as it comes free. */
export function breakaway(box: DOMRect, signal: AbortSignal | null) {
  if (!signal || signal.aborted || prefersReducedMotion()) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position: "fixed", inset: "0", zIndex: "31", pointerEvents: "none", overflow: "hidden" });
  document.body.appendChild(layer);
  const flights: Animation[] = [];
  for (let i = 0, n = isTesla() ? 8 : 16; i < n; i++) {
    const chunk = document.createElement("i");
    const w = box.width * (.035 + Math.random() * .045), h = w * (.7 + Math.random() * .3);
    const x = box.left + box.width * (.06 + Math.random() * .88), y = box.top + box.height * (.55 + Math.random() * .38);
    Object.assign(chunk.style, {
      position: "absolute", left: x - w / 2 + "px", top: y - h / 2 + "px", width: w + "px", height: h + "px",
      borderRadius: "48% 52% 44% 56% / 60% 55% 45% 40%",
      background: "radial-gradient(circle at 38% 32%, #ffffff 0 40%, #e8f2fc 62%, #c9dcef 88%)",
      boxShadow: "0 1px 1.5px rgb(40 70 110 / 30%)",
    });
    layer.appendChild(chunk);
    const vx = (Math.random() - .35) * box.width * .9, vy = -box.height * (.35 + Math.random() * .6);
    const spin = (Math.random() < .5 ? -1 : 1) * (200 + Math.random() * 300);
    const frames: Keyframe[] = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      frames.push({ transform: `translate(${vx * t}px, ${vy * t + box.height * 1.7 * t * t}px) rotate(${spin * t}deg)`, opacity: t < .65 ? 1 : 1 - (t - .65) / .35 });
    }
    flights.push(chunk.animate(frames, { duration: 520 + Math.random() * 220, easing: "linear" }));
  }
  showBurst(layer, flights, signal);
}
