import type { Direction } from "@/lib/games/in-the-clear/rules";

export const keys: Record<string, Direction> = {
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
};

// Speculate forward on contact. The same hop can be steered once before it lands.
export function gestures(node: HTMLElement, down: () => ((d: Direction) => void) | undefined) {
  let start: { id: number; x: number; y: number; steer: (d: Direction) => void } | undefined;
  function pointer(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    const steer = down();
    if (!steer) return;
    if (node.hasPointerCapture && !node.hasPointerCapture(e.pointerId)) {
      try {
        node.setPointerCapture(e.pointerId);
      } catch {}
    }
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, steer };
  }
  function move(e: PointerEvent) {
    if (!start || e.pointerId !== start.id) return;
    const x = e.clientX - start.x,
      y = e.clientY - start.y;
    if (x * x + y * y < 324) return;
    start.steer(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up");
    start = undefined;
  }
  function end() {
    start = undefined;
  }
  node.addEventListener("pointerdown", pointer);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointercancel", end);
  node.addEventListener("pointerup", end);
  return () => {
    node.removeEventListener("pointerdown", pointer);
    node.removeEventListener("pointermove", move);
    node.removeEventListener("pointercancel", end);
    node.removeEventListener("pointerup", end);
  };
}
