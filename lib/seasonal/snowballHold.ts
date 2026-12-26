import { tapSlop } from "@/lib/device/profile";
import type { Point } from "./snowballFlight";
import { isSnowballTimeout, snowballTimeoutEvent } from "./snowballTimeout";

export const repeatMs = 150;
// Taps still ring the bells, switch the lights or take the cocoa. A deliberate
// hold throws at that exact spot without activating the control on release.
const villageControl = "[data-snow-scene] :is([data-vehicle-light],[data-village-bells],[data-cocoa-mug])";

export function snowballBlocked() {
  if (document.hidden || isSnowballTimeout()) return true;
  // The radar keeps keyboard focus after scrubbing. It still owns all pointer
  // gestures on the slider itself, but it isn't a text field or a global pause.
  const focused = document.activeElement;
  if (focused?.matches('input:not([type="button"]):not([type="submit"]),textarea,select,[contenteditable="true"]')
      && !focused.matches('input[type="range"][data-radar-time]')) return true;
  return [...document.querySelectorAll('[data-ladder-stage],dialog[open],[aria-modal="true"],[aria-controls="site-navigation-panel"][aria-expanded="true"]')]
    .some(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
}

// These figures are intentionally click-through. Let their existing painted-pixel
// tests claim a throw before it can hit the scene underneath.
type Aim = (point: Point, pointerType: string, under: Element) => boolean;
const overlays = new Set<Aim>();
// A skater can cross the aim point partway through a village volley. Route
// that shot to the same handler as a direct hit, without clicking a button.
const movingTargets = new WeakMap<Element, (at: Point, type: string, target: Element) => void>();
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
 * character. A mouse can aim across the page, and a finger can aim inside
 * the full-screen globe. Normal pages keep native scrolling and pinch zoom.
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
        !(event.target instanceof Element) || blocked()) return;
    const { pointerId, pointerType, clientX, clientY, target } = event;
    const control = page && target.closest(villageControl);
    if (page && !control && !page.accepts(target)) return;
    const scene = page && target.closest("[data-snow-scene]");
    const globe = scene?.closest("[data-globe]");
    const steer = Boolean(page) && (pointerType === "mouse" || !!globe);
    let at = { x: clientX, y: clientY };
    tap = event;
    gesture = new AbortController();
    const options = { signal: gesture.signal, passive: true, capture: true };
    function next() {
      const under = root instanceof HTMLElement ? root : document.elementFromPoint(at.x, at.y);
      if (!under || !under.isConnected || blocked() || (globe && !globe.hasAttribute("data-globe"))) {
        cancel(); return;
      }
      const inScene = scene?.contains(under);
      const button = inScene && under.closest("button[data-snow-target]");
      const shoot = button && movingTargets.get(button);
      if (page && !shoot && !(inScene && under.closest(villageControl)) &&
          (!page.accepts(under) || (!inScene && window.getSelection()?.isCollapsed === false))) {
        // Skip other controls without ending a volley across the village.
        if (inScene) timer = window.setTimeout(next, repeatMs);
        else cancel();
        return;
      }
      fired = true;
      if (page) pageFired = true;
      (shoot || fire)(at, pointerType, under);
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
    if (control) timer = window.setTimeout(next, 300);
    else if (pointerType === "mouse" && (!page || page.immediate(target))) next();
    else timer = window.setTimeout(next, pointerType === "mouse" ? repeatMs : 200);
  }
  // Mobile browsers can suppress the compatibility click on artwork. Take
  // the tap on release, after the village hunt has had first refusal.
  function release(e: PointerEvent) {
    if (!page || !tap || tap.pointerId !== e.pointerId || fired || !(tap.target instanceof Element)) return;
    const scene = tap.target.closest("[data-snow-scene]");
    if (!scene) return;
    const start = tap;
    tap = undefined;
    if (e.defaultPrevented || !(e.target instanceof Element) || !scene.contains(e.target) ||
        !page.accepts(e.target) || blocked() ||
        Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > tapSlop(start.pointerType)) return;
    pageFired = true;
    fire({ x: e.clientX, y: e.clientY }, start.pointerType, e.target);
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
  if (page) {
    root.addEventListener("pointerup", release as EventListener, { signal });
    root.addEventListener("click", e => {
      if (fired && (e as MouseEvent).detail && e.target instanceof Element && e.target.closest(villageControl)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, { signal, capture: true });
  }
  if (!scope && root instanceof HTMLElement && root.matches("button[data-snow-target]")) {
    movingTargets.set(root, fire);
    signal.addEventListener("abort", () => movingTargets.delete(root));
  }
  root.addEventListener("pointerdown", down as EventListener, { signal, capture: true, passive: true });
  root.addEventListener("click", click as EventListener, { signal, capture: !page });
  root.addEventListener("contextmenu", e => {
    if (gesture && fired && tap?.pointerType !== "mouse" && (!page || (e.target instanceof Element && e.target.closest("[data-snow-scene],[data-snow-fighter],[data-living-room]")))) e.preventDefault();
  }, { signal });
  return () => { cancel(); handlers.abort(); if (page) pageFired = false; };
}
