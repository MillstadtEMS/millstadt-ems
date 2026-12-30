import { useEffect, useState, type RefObject } from "react";
import { usePathname } from "next/navigation";

type Band = Pick<DOMRect, "top" | "bottom">;

/** Find the lowest uninterrupted space for the whole lane. If the visitor
 * is using a form taller than the available space, hold the pass offstage. */
export function roadLift(lane: Band, header: number, controls: Band[]) {
  let bottom = lane.bottom;
  const height = lane.bottom - lane.top;
  for (const box of controls.sort((a, b) => b.bottom - a.bottom)) {
    if (box.bottom <= box.top || box.top >= bottom || box.bottom <= bottom - height) continue;
    bottom = box.top - 6;
  }
  // The header is already above us in the stacking order. On very short
  // screens it may touch the transparent top of an unshifted lane.
  if (bottom === lane.bottom) return 0;
  return Math.ceil(lane.bottom - bottom) <= lane.top - header ? Math.ceil(lane.bottom - bottom) : null;
}

// The photo carousel fills the hero. Reserve just its controls and links.
// The road includes unused height for taller vehicles. Measure this pass,
// allowing a few pixels for suspension travel on each edge.
export function occupiedRoad(lane: Band, art?: Band): Band {
  if (!art || art.bottom <= art.top) return lane;
  return { top: Math.max(lane.top, art.top - 6), bottom: Math.min(lane.bottom, art.bottom + 6) };
}

// Never read the contents of a form. Only track the boxes of controls in
// the public page while a pass is underway. The station has no public shell.
export function useRoadClearance(ref: RefObject<HTMLElement | null>, active: boolean) {
  const path = usePathname() || "";
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const lane = ref.current;
    const main = document.querySelector(".mems-main-pad");
    if (!active || !lane || !main) return;
    const footer = document.querySelector(".mems-footer");
    const controls = [
      "form", '[role="alert"]', '[data-agency-cover] :is(a,button)',
      'a[href*="emsbilling.com"]', 'a[href^="/billing"]',
      ...(path.startsWith("/billing") ? ["a", "button"] : []),
    ].join(",");
    const vehicle = lane.querySelector<HTMLElement>("[data-drive]");
    const tabs = document.querySelector("[data-menu-tabs]");
    const identity = vehicle?.dataset.drive === "3935"
      ? footer?.querySelector('[data-mems-brand="footer"]')?.parentElement
      : null;
    let frame = 0, lift = 0;
    const measure = () => {
      frame = 0;
      const rect = occupiedRoad(lane.getBoundingClientRect(), vehicle?.getBoundingClientRect());
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--public-header-height")) || 0;
      const boxes = Array.from(main.querySelectorAll(controls), element => element.getBoundingClientRect());
      if (tabs) boxes.push(tabs.getBoundingClientRect());
      if (footer) {
        for (const el of footer.querySelectorAll("button, a")) boxes.push(el.getBoundingClientRect());
      }
      const road = { top: rect.top + lift, bottom: rect.bottom + lift };
      // The compact footer stacks its name and address over the links. Leave
      // the whole block readable, falling back to control clearance on short screens.
      const preferred = identity && roadLift(road, header, [...boxes, identity.getBoundingClientRect()]);
      const next = preferred ?? roadLift(road, header, boxes);
      lift = next ?? 0;
      lane.style.translate = lift ? "0 -" + lift + "px" : "";
      lane.style.opacity = next === null ? "0" : "";
      lane.inert = next === null;
      setWaiting(next === null);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resize?.observe(main);
    resize?.observe(lane);
    if (vehicle) resize?.observe(vehicle);
    if (footer) resize?.observe(footer);
    if (tabs) resize?.observe(tabs);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      lane.style.translate = lane.style.opacity = "";
      lane.inert = false;
    };
  }, [active, ref, path]);
  return active && waiting;
}
