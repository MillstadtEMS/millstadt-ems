import { tapSlop } from "@/lib/device/profile";
import type { Point } from "./snowballFlight";
import { isSnowballTimeout, snowballTimeoutEvent } from "./snowballTimeout";

export const repeatMs = 150;

export function snowballBlocked() {
  if (document.hidden || isSnowballTimeout()) return true;
  if (document.activeElement?.matches('input:not([type="button"]):not([type="submit"]),textarea,select,[contenteditable="true"]')) return true;
  return [...document.querySelectorAll('[data-ladder-stage],dialog[open],[aria-modal="true"],[aria-controls="site-navigation-panel"][aria-expanded="true"]')]
    .some(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
}

// These figures are intentionally click-through. Let their existing painted-pixel
// tests claim a throw before it can hit the scene underneath.
type Aim = (point: Point, pointerType: string, under: Element) => boolean;
const overlays = new Set<Aim>();
export function registerSnowTarget(aim: Aim) {
  overlays.add(aim);
  return () => { overlays.delete(aim); };
}
export function hitSnowTarget(point: Point, pointerType: string, under: Element) {
  for (const aim of overlays) if (aim(point, pointerType, under)) return true;
  return false;
}

type Page = {
  accepts: (target: Element) => boolean;
  immediate: (target: Element) => boolean;
};

let pageFired = false;
// Window-level costume handlers see the release click before document listeners.
export function alreadyThrew() { return pageFired; }

/**
 * One timer for the active gesture. Dedicated game buttons follow their moving
 * character. The public page follows the mouse instead. No fabricated clicks
 * or touch capture, so the browser can always start a scroll or pinch.
 */
export function bindSnowballHold(
  root: HTMLElement | Document,
  fire: (at: Point, pointerType: string, target: Element) => void,
  scope?: Page | "round",
) {
  const page = typeof scope === "object" ? scope : undefined;
  // The explicitly started arcade round has its own pause state and dialog.
  const blocked = () => scope === "round" ? document.hidden : snowballBlocked();
  let gesture: AbortController | undefined;
  let timer = 0;
  let fired = false;
  let tap: PointerEvent | undefined;
  const stop = () => {
    window.clearTimeout(timer);
    gesture?.abort();
    gesture = undefined;
  };
  const cancel = () => { stop(); tap = undefined; };
  function down(event: PointerEvent) {
    cancel();
    fired = false;
    if (page) pageFired = false;
    if (!event.isPrimary || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        !(event.target instanceof Element) || (page && !page.accepts(event.target)) || blocked()) return;
    const { pointerId, pointerType, clientX, clientY, target } = event;
    const steer = Boolean(page) && pointerType === "mouse";
    let at = { x: clientX, y: clientY };
    tap = event;
    gesture = new AbortController();
    const options = { signal: gesture.signal, passive: true, capture: true };
    function next() {
      const under = root instanceof HTMLElement ? root : document.elementFromPoint(at.x, at.y);
      if (!under || !under.isConnected || (page && (!page.accepts(under) || window.getSelection()?.isCollapsed === false)) ||
          blocked()) { cancel(); return; }
      fired = true;
      if (page) pageFired = true;
      fire(at, pointerType, under);
      if (gesture) timer = window.setTimeout(next, repeatMs);
    }
    window.addEventListener("pointermove", e => {
      if (e.pointerId !== pointerId) return;
      if (!(e.buttons & 1) || (!steer && Math.hypot(e.clientX - clientX, e.clientY - clientY) > tapSlop(pointerType))) cancel();
      else at = { x: e.clientX, y: e.clientY };
    }, options);
    window.addEventListener("pointerup", e => { if (e.pointerId === pointerId) stop(); }, options);
    window.addEventListener("pointerdown", e => { if (e.pointerId !== pointerId) cancel(); }, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("pointerout", e => {
      if (e.pointerId === pointerId && !e.relatedTarget && (e.clientX <= 0 || e.clientY <= 0 ||
          e.clientX >= innerWidth || e.clientY >= innerHeight)) cancel();
    }, options);
    window.addEventListener("dragstart", cancel, options);
    window.addEventListener("scroll", cancel, options);
    window.addEventListener("blur", cancel, { signal: gesture.signal });
    window.addEventListener("pagehide", cancel, options);
    window.addEventListener(snowballTimeoutEvent, cancel, options);
    document.addEventListener("visibilitychange", cancel, options);
    if (pointerType === "mouse" && (!page || page.immediate(target))) next();
    else timer = window.setTimeout(next, pointerType === "mouse" ? repeatMs : 200);
  }
  function click(e: MouseEvent) {
    const start = tap;
    tap = undefined;
    if (!e.detail || e.button || e.defaultPrevented) return;
    if (!page) {
      // A held button has already thrown. Leave keyboard activation untouched.
      if (fired) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (!start || fired || !(e.target instanceof Element) || !page.accepts(e.target) || snowballBlocked() ||
        Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 14 || window.getSelection()?.isCollapsed === false) return;
    fire({ x: e.clientX, y: e.clientY }, start.pointerType, e.target);
  }
  const handlers = new AbortController();
  const signal = handlers.signal;
  root.addEventListener("pointerdown", down as EventListener, { signal, capture: true, passive: true });
  root.addEventListener("click", click as EventListener, { signal, capture: !page });
  root.addEventListener("contextmenu", e => {
    if (gesture && fired && tap?.pointerType !== "mouse" && (!page || (e.target instanceof Element && e.target.closest("[data-snow-scene],[data-snow-fighter],[data-living-room]")))) e.preventDefault();
  }, { signal });
  return () => { cancel(); handlers.abort(); if (page) pageFired = false; };
}
