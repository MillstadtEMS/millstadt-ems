"use client";

import { useEffect, useRef } from "react";
import {
  isPageVisible, observeInView, prefersReducedMotion, subscribePageVisibility, subscribeReducedMotion,
} from "@/lib/motion";
import "./winter-leadership.css";

// Christmas: the portraits join the snowball fight. A visitor's snowball (or one from the fight)
// spins the framed portrait around; another hit while it's spinning sends it round again, faster.
function spinPortrait(spins: Map<HTMLElement, Animation>, frame: HTMLElement, from?: { x: number }) {
  if (prefersReducedMotion() || !frame.animate) return;
  const box = frame.getBoundingClientRect();
  const running = spins.get(frame);
  const again = running?.playState === "running";
  running?.cancel();
  const direction = from && box.left + box.width / 2 < from.x ? -1 : 1;
  const turn = (again ? 720 : 360) * direction;
  const animation = frame.animate([
    { transform: "perspective(900px) rotateY(0deg)" },
    { transform: `perspective(900px) rotateY(${turn * 1.06}deg) scale(1.03)`, offset: .72 },
    { transform: `perspective(900px) rotateY(${turn * .985}deg)`, offset: .88 },
    { transform: `perspective(900px) rotateY(${turn}deg)` },
  ], { duration: again ? 1250 : 1050, easing: "cubic-bezier(.2,.7,.25,1)" });
  spins.set(frame, animation);
  animation.onfinish = () => {
    if (spins.get(frame) === animation) spins.delete(frame);
  };
}

export function HollySprig() {
  return (
    <svg data-board-holly="" viewBox="0 0 64 40" aria-hidden="true" focusable="false">
      <path
        d="M30 22c-6-9-17-12-27-9 4 2 5 5 4 8 3-1 6 0 7 3 2-2 5-2 7 0 1-3 5-4 9-2Z"
        fill="#0f6a3e"
        stroke="#0a4a2b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 22c6-9 17-12 27-9-4 2-5 5-4 8-3-1-6 0-7 3-2-2-5-2-7 0-1-3-5-4-9-2Z"
        fill="#13804b"
        stroke="#0a4a2b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M8 15c8 0 15 3 22 7M56 15c-8 0-15 3-22 7" stroke="#7fc79a" strokeWidth=".8" fill="none" opacity=".7" />
      <circle cx="28" cy="25" r="5" fill="#c4152f" />
      <circle cx="36" cy="25" r="5" fill="#d91c37" />
      <circle cx="32" cy="31" r="5" fill="#b0102a" />
      <circle cx="26.6" cy="23.4" r="1.5" fill="#ffd9d9" opacity=".9" />
      <circle cx="34.6" cy="23.4" r="1.5" fill="#ffd9d9" opacity=".9" />
      <circle cx="30.6" cy="29.4" r="1.5" fill="#ffd9d9" opacity=".9" />
    </svg>
  );
}

export function Garland() {
  const lights = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const board = lights.current?.closest<HTMLElement>("#board-of-directors");
    if (!board) return;
    const spins = new Map<HTMLElement, Animation>();
    const stopSpins = () => {
      spins.forEach(animation => animation.cancel());
      spins.clear();
    };
    let inView = false;
    function syncMotion() {
      const paused = !inView || !isPageVisible() || prefersReducedMotion();
      board?.toggleAttribute("data-board-paused", paused);
      if (paused) stopSpins();
    }
    const releaseMotion = subscribeReducedMotion(syncMotion);
    const releaseVisibility = subscribePageVisibility(syncMotion);
    const releaseView = observeInView(board, visible => {
      inView = visible;
      syncMotion();
    });
    syncMotion();
    const onHit = (event: Event) => {
      if (!inView || !isPageVisible()) return;
      const frame = (event.target as Element | null)?.closest<HTMLElement>("[data-board-frame]");
      if (frame) spinPortrait(spins, frame, (event as CustomEvent<{ from?: { x: number } }>).detail?.from);
    };
    board.addEventListener("mems:snow-hit", onHit);
    return () => {
      board.removeEventListener("mems:snow-hit", onHit);
      releaseView();
      releaseVisibility();
      releaseMotion();
      stopSpins();
      board.removeAttribute("data-board-paused");
    };
  }, []);
  return (
    <div ref={lights} data-board-lights="" aria-hidden="true">
      <span /><span /><span /><span />
    </div>
  );
}
