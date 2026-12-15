"use client";

import { useEffect } from "react";
import { villageImpact } from "@/lib/seasonal/villageImpact";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { useSnowballTimeout, isSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import { flinch, throwSnowball, visitorThrow, windUp, type Arm, type Point, type WindUp } from "@/lib/seasonal/snowballFlight";

// One big snowball fight across the site each winter. Any element tagged data-snow-fighter can
// throw and be hit: the parade crowd, Snoopy and the Grinch, carolers, skaters, the snowbank
// chiefs (data-snow-role="target" ones only get hit, like the crew hanging from the lights).
// Throws go at each other, at Santa (data-snow-santa) and at the visitor's screen. Visitors join
// in by clicking a character. "Call time out" stops it all.
// Every throw comes out of a hand: the snowball is packed in the thrower's hand (data-snow-hand,
// fractions of their box), carried up and back over the shoulder as they lean back (or held up
// where data-snow-windup puts the raised hand), and whipped forward to leave that hand
// (snowballFlight's windUp). While it's held it sits in the thrower's own layer, so anyone in front
// of them stays in front of it. The Grinch raises his own arm (cut from his picture) from behind the
// snowbank with the snowball in his hand. Skaters on the rink are painted holding theirs and wind up
// with their own pictures; the medics behind the trucks throw only with their own wind-up and
// release pictures.

/** Throwers with a rigged arm (snowballFlight's Arm), by data-snow-fighter. */
const arms: Record<string, Arm> = {
  // His forearm and claw, cut from grinch.webp: it rests on his hip behind the snowbank and swings up
  // past his shoulder about the elbow (just under the snow line), the snowball in his palm.
  grinch: { src: "/images/winter/kit/pop/grinch-forearm.webp", size: [315, 520], elbow: [303, 310], palm: [262, 415], ballR: 18, raise: -222, whip: 46, lift: 14 },
};
const armArt = new Map<string, HTMLImageElement>();
/** Is a rigged arm's picture loaded (it starts loading the first time it's asked for)? */
function armReady(arm: Arm) {
  let art = armArt.get(arm.src);
  if (!art) { art = new Image(); art.decoding = "async"; art.src = arm.src; armArt.set(arm.src, art); }
  return art.complete && art.naturalWidth > 0;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const controls = 'a,button,input,textarea,select,label,summary,iframe,video,audio,canvas,form,nav,dialog,[role="button"],[role="link"],[role="dialog"],[tabindex]:not([tabindex="-1"]),[contenteditable="true"],[data-snow-own-click],[data-drive-target],[data-winter-trinkets]';
const targetSelector = '[data-snow-fighter]:not([data-snow-own-click]),[data-snow-santa]';
const sceneSelector = targetSelector + ',[data-snow-scene],[data-hunt-scene],[data-winter-parade],[data-living-room]';

function guarded() {
  if (isSnowballTimeout() || document.hidden) return true;
  if (document.activeElement?.matches('input:not([type="button"]):not([type="submit"]),textarea,select,[contenteditable="true"]')) return true;
  return [...document.querySelectorAll('[data-ladder-stage],dialog[open],[aria-modal="true"],[aria-controls="site-navigation-panel"][aria-expanded="true"]')]
    .some(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
}

function onScreen(el: Element) {
  const r = el.getBoundingClientRect();
  if (r.width < 10 || r.height < 10 || r.bottom < 70 || r.top > window.innerHeight - 24 || r.right < 0 || r.left > window.innerWidth) return false;
  if (el.closest('[data-snow-off="true"]')) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > .2;
}

function handOf(el: HTMLElement): Point {
  const r = el.getBoundingClientRect();
  const [hx, hy] = (el.dataset.snowHand || "0.6,0.3").split(",").map(Number);
  return { x: r.left + r.width * hx, y: r.top + r.height * hy };
}

function previewThrower() {
  try {
    const query = new URLSearchParams(window.location.search);
    return query.get("preview") === "ve" ? query.get("fight-thrower") || null : null;
  } catch { return null; }
}

/** Is the thrower's picture up yet? (A snowball never winds up in the hand of someone not drawn.) */
function drawn(el: HTMLElement) {
  const art = el.querySelector("img");
  return !art || (art.complete && art.naturalWidth > 0);
}

/** Throwers whose own pictures show the snowball in hand and the throw (so none is drawn for them). */
const paintedThrow = (el: HTMLElement) => Boolean(el.closest("[data-lead]"));
/** The medics behind the trucks throw on their own, with their wind-up and release pictures; here they're only targets. */
const throwsOnOwn = (el: HTMLElement) => Boolean(el.closest("[data-truck-medics]"));

function bodyOf(el: HTMLElement): Point {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width * rand(.38, .62), y: r.top + r.height * rand(.2, .48) };
}

function hoHoHo(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const bubble = document.createElement("span");
  bubble.textContent = "Ho ho ho!";
  bubble.setAttribute("aria-hidden", "true");
  Object.assign(bubble.style, {
    position: "fixed", left: r.left + r.width / 2 + "px", top: r.top - 6 + "px", zIndex: "45", pointerEvents: "none",
    padding: ".25em .6em", borderRadius: "999px", background: "#fff8ea", color: "#a3141f", whiteSpace: "nowrap",
    font: "800 clamp(.72rem, 1vw, 1rem)/1.2 Georgia, serif", boxShadow: "0 2px 6px #0b1a3555", translate: "-50% -100%",
  });
  document.body.appendChild(bubble);
  bubble.animate([
    { transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: .12 },
    { transform: "scale(1)", opacity: 1, offset: .8 }, { transform: "translateY(-8px)", opacity: 0 },
  ], { duration: 1500, easing: "ease-out" }).finished.then(() => bubble.remove(), () => bubble.remove());
}

/** Everyone hit reacts: a knock-back, plus an event components can use (startled faces, swinging). */
const struck = new WeakMap<HTMLElement, number>();
export function snowHit(el: HTMLElement, from: Point) {
  if (el.dataset.snowRole !== "target") flinch(el, from);
  // A short-lived marker any character's CSS can react to (ducking, startled faces).
  window.clearTimeout(struck.get(el));
  el.removeAttribute("data-snow-struck");
  void el.offsetWidth;
  el.setAttribute("data-snow-struck", "");
  struck.set(el, window.setTimeout(() => el.removeAttribute("data-snow-struck"), 950));
  el.dispatchEvent(new CustomEvent("mems:snow-hit", { bubbles: true, detail: { from } }));
  if (el.hasAttribute("data-snow-santa")) hoHoHo(el);
}

export default function WinterSnowballFight() {
  const winter = useWinterTheme();
  const timeout = useSnowballTimeout();

  // Characters throw at each other, at Santa and at the screen.
  useEffect(() => {
    if (!winter || timeout || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    let disposed = false;
    let busy = false;
    /** The wind-up in progress (a Time Out makes its thrower drop the snowball at once). */
    let winding: WindUp | null = null;
    const preview = previewThrower();
    const schedule = (ms?: number) => {
      window.clearTimeout(timer);
      if (disposed) return;
      // Lively but not overbearing: a throw every ~2-4.5s, a little calmer on phones.
      timer = window.setTimeout(volley, ms ?? (preview ? 900 : rand(1900, 4400) * (window.innerWidth < 700 ? 1.35 : 1)));
    };
    async function volley() {
      if (disposed) return;
      if (busy || guarded()) { schedule(1600); return; }
      const all = [...document.querySelectorAll<HTMLElement>("[data-snow-fighter]")].filter(onScreen);
      // (Someone with a rigged arm waits until its picture is in: never a snowball without the hand.)
      const armOf = (el: HTMLElement) => arms[el.dataset.snowFighter ?? ""];
      let throwers = all.filter(el => el.dataset.snowRole !== "target" && !throwsOnOwn(el) && drawn(el) && (!armOf(el) || armReady(armOf(el))));
      // Preview one thrower (when they're on screen): ?preview=ve&fight-thrower=<name, or the start of one>.
      if (preview) throwers = throwers.filter(el => el.dataset.snowFighter?.startsWith(preview));
      if (!throwers.length) { schedule(preview ? 700 : 3000); return; }
      busy = true;
      const thrower = pick(throwers);
      const hand = handOf(thrower);
      const santas = [...document.querySelectorAll<HTMLElement>("[data-snow-santa]")].filter(onScreen);
      const others = all.filter(el => el !== thrower);
      const roll = Math.random();
      /**
       * Wind up toward `to` with the snowball in hand; resolves where (and how big) it leaves the
       * hand, or null if the throw is off (a Time Out, or the thrower is gone).
       */
      const windUpAt = async (to: Point): Promise<{ at: Point; size?: number } | null> => {
        const painted = paintedThrow(thrower);
        const motion = winding = windUp(thrower, to.x >= hand.x ? 1 : -1, 1, { hold: !painted, arm: armOf(thrower) });
        await motion.release;
        winding = null;
        if (disposed || guarded() || !thrower.isConnected || !onScreen(thrower)) { motion.drop(); return null; }
        return painted ? { at: hand } : motion.held();
      };
      try {
        if (roll < .22 || !others.length) {
          const to = { x: rand(.18, .82) * window.innerWidth, y: rand(.22, .7) * window.innerHeight };
          const ball = await windUpAt(to);
          if (ball) await throwSnowball({ from: ball.at, fromSize: ball.size, to, toward: "viewer", splat: "glass" });
        } else {
          const target = roll < .32 && santas.length ? santas[0] : pick(others);
          const aim = bodyOf(target);
          const miss = Math.random() < .17;
          const to = miss ? { x: aim.x + rand(-70, 70), y: aim.y + rand(35, 80) } : aim;
          const ball = await windUpAt(to);
          if (ball) {
            const from = ball.at;
            await throwSnowball({ from, fromSize: ball.size, to, splat: miss ? "ground" : "powder",
              onImpact: () => { if (!miss && !disposed && !guarded() && target.isConnected && onScreen(target)) snowHit(target, from); } });
          }
        }
      } finally {
        busy = false;
        schedule();
      }
    }
    const onVisibility = () => { if (document.hidden) window.clearTimeout(timer); else schedule(rand(1200, 2600)); };
    schedule(rand(2200, 3800));
    document.addEventListener("visibilitychange", onVisibility);
    return () => { disposed = true; winding?.drop(); window.clearTimeout(timer); document.removeEventListener("visibilitychange", onVisibility); };
  }, [winter, timeout]);

  // Only illustrated scenes and willing characters accept throws. Let native controls,
  // text selection and scene-specific handlers (including the hidden trinket) go first.
  useEffect(() => {
    if (!winter || timeout) return;
    const inRange = (el: EventTarget | null) => el instanceof Element && Boolean(el.closest(sceneSelector))
      && !el.closest(controls) && !/^\/(forms|careers\/apply)(\/|$)/.test(location.pathname);
    let disposed = false;
    const throwAt = (at: Point) => {
      const hit = document.elementFromPoint(at.x, at.y);
      if (!hit || !inRange(hit)) return;
      const target = hit.closest<HTMLElement>(targetSelector);
      const scene = !target && hit.closest("[data-snow-scene]");
      const mark = scene && villageImpact(scene, at);
      void visitorThrow(at, { onImpact: () => {
        if (disposed || guarded()) return;
        if (target?.isConnected && onScreen(target)) {
          snowHit(target, { x: window.innerWidth / 2, y: window.innerHeight });
        } else if (mark) mark();
      } });
    };
    let press: Point | null = null, rapid = 0, repeated = false;
    let aim: Point = { x: 0, y: 0 };
    const stop = () => { window.clearInterval(rapid); rapid = 0; };
    const cancel = () => { stop(); press = null; repeated = false; };
    const down = (e: PointerEvent) => {
      cancel();
      if (!e.isPrimary || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !inRange(e.target) || guarded()) return;
      press = aim = { x: e.clientX, y: e.clientY };
      if (e.pointerType !== "mouse" || document.documentElement.hasAttribute("data-snow-aim")) return;
      // A hold begins repeating only after a deliberate pause. A single click waits until
      // the scene's own click handlers have had a chance to use it.
      rapid = window.setInterval(() => {
        if (guarded() || document.documentElement.hasAttribute("data-snow-aim") ||
            !inRange(document.elementFromPoint(aim.x, aim.y)) || !window.getSelection()?.isCollapsed) {
          stop();
          return;
        }
        repeated = true;
        throwAt(aim);
      }, 245);
    };
    const move = (e: PointerEvent) => {
      if (!rapid) return;
      if (!(e.buttons & 1)) stop();
      else aim = { x: e.clientX, y: e.clientY };
    };
    function click(e: MouseEvent) {
      const start = press;
      press = null;
      if (!start || repeated || !e.detail || e.button || e.defaultPrevented || !inRange(e.target) || guarded()) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 14 || !window.getSelection()?.isCollapsed) return;
      throwAt({ x: e.clientX, y: e.clientY });
    }
    const abort = new AbortController();
    const options = { signal: abort.signal, capture: true, passive: true };
    document.addEventListener("pointerdown", down, options);
    document.addEventListener("pointermove", move, options);
    document.addEventListener("pointerup", stop, options);
    document.addEventListener("pointercancel", cancel, options);
    window.addEventListener("blur", cancel, options);
    document.addEventListener("click", click, { signal: abort.signal, passive: true });
    return () => {
      disposed = true;
      cancel();
      abort.abort();
      document.querySelectorAll("[data-snow-marks]").forEach(layer => layer.replaceChildren());
    };
  }, [winter, timeout]);

  return null;
}
