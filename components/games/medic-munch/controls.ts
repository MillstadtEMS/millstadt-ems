import type { Dir } from "@/lib/games/medic-munch/maze";

const directions: Record<string, Dir> = {
  arrowup: "up", arrowdown: "down", arrowright: "right", arrowleft: "left",
  w: "up", a: "left", s: "down", d: "right",
};

// Keep document-level activity listeners working, including on a prolonged drag.
export function steer(surface: HTMLElement, turn: (dir: Dir) => void, tap: () => void,
  pause: () => void, mute: () => void, wake?: () => void) {
  let drag: { id: number; x: number; y: number; moved: boolean } | undefined;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  window.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key.toLowerCase();
    if (Object.hasOwn(directions, key)) {
      if (!e.repeat) wake?.();
      turn(directions[key]);
    }
    else if (key === "p" || key === "escape") { if (!e.repeat) pause(); }
    else if (key === "m") { if (!e.repeat) mute(); }
    else if ((key === " " || key === "enter") && !(e.target instanceof HTMLButtonElement)) {
      if (!e.repeat) tap();
    } else return;
    e.preventDefault();
  }, opts);
  surface.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button || (e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "touch" && (e.clientX < 14 || e.clientX > innerWidth - 14)) {
      pause();
      return;
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    surface.setPointerCapture(e.pointerId);
  }, opts);
  surface.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x, y = e.clientY - drag.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < 10) return;
    turn(Math.abs(x) > Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up");
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved = true;
  }, opts);
  surface.addEventListener("pointerup", e => {
    if (drag?.id !== e.pointerId) return;
    wake?.();
    if (!drag.moved) tap();
    drag = undefined;
  }, opts);
  surface.addEventListener("pointercancel", () => { drag = undefined; pause(); }, opts);
  return () => abort.abort();
}
