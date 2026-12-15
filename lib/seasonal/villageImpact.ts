import { screenToRink } from "./winterMotion";
import type { Point } from "./snowballFlight";

// Store the spot on the artwork when the visitor aims, before the page can
// scroll or the snow globe can rotate during the flight.
export function snowMarkPosition(box: Parameters<typeof screenToRink>[0], at: Point) {
  const local = screenToRink(box, at);
  return {
    left: 100 * local.x / Math.max(box.width, box.height),
    top: 100 * local.y / Math.min(box.width, box.height),
  };
}

// A little packed snow remains after the powder burst. These are scenery
// hits only, never new fighters, scores, or extra character reactions.
export function villageImpact(scene: Element, at: Point) {
  const layer = scene.querySelector<HTMLElement>("[data-snow-marks]");
  if (!layer) return;
  const spot = snowMarkPosition(layer.getBoundingClientRect(), at);
  return () => {
    if (!layer.isConnected) return;
    if (layer.childElementCount >= 10) layer.firstElementChild?.remove();
    const mark = document.createElement("i");
    mark.style.left = spot.left + "%";
    mark.style.top = spot.top + "%";
    mark.style.rotate = (Math.random() * 60 - 30) + "deg";
    layer.appendChild(mark);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = still ? [{ opacity: 1 }, { opacity: 0 }] : [
      { transform: "scale(.65)", opacity: 1 },
      { transform: "scale(1.08)", opacity: 1, offset: .06 },
      { transform: "scale(1)", opacity: 1, offset: .15 },
      { transform: "translateY(5%)", opacity: .96, offset: .62 },
      { transform: "translateY(54%) scale(.75)", opacity: 0 },
    ];
    mark.animate(frames, { duration: still ? 650 : 1650, easing: "ease-out" })
      .finished.then(() => mark.remove(), () => mark.remove());
  };
}
