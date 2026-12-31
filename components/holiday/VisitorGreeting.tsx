"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Clover, Compass, Flag, Flame, Flower2, HardHat, Heart, Landmark, MoonStar,
  Rabbit, RotateCcw, Star, Sun, Wheat, X, type LucideIcon,
} from "lucide-react";
import type { Holiday } from "@/lib/seasonal/holiday";
import { createFireworks } from "./fireworks";
import NightSky from "./NightSky";
import styles from "./VisitorGreeting.module.css";

const motifs: Record<string, [LucideIcon, string, string]> = {
  "Valentine's Day": [Heart, "#ffbbca", "#722448"],
  "St. Patrick's Day": [Clover, "#b2f4bf", "#106250"],
  "Presidents' Day": [Landmark, "#ffdc9a", "#294b80"],
  "Easter": [Rabbit, "#f3cdff", "#714b93"],
  "Mother's Day": [Flower2, "#ffc4de", "#813863"],
  "Father's Day": [Sun, "#ffe2a2", "#17618e"],
  "Labor Day": [HardHat, "#ffd477", "#823623"],
  "Columbus Day": [Compass, "#aceaff", "#13577a"],
  "Halloween": [MoonStar, "#ffb360", "#66278b"],
  "Thanksgiving": [Wheat, "#ffd288", "#853e16"],
  "Veterans Day": [Flag, "#faddaa", "#203f63"],
  "Independence Day": [Star, "#fff0c1", "#1e4080"],
};

// Curved sprigs frame the emblem. No type in the artwork, so the original
// greetings wrap as ordinary text and stay readable in high contrast mode.
function Crest({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <svg className={styles.crest} viewBox="0 0 196 90" fill="currentColor" aria-hidden="true">
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? "translate(196 0) scale(-1 1)" : undefined}>
          <path d="M91 82 Q52 77 43 33" stroke="currentColor" fill="none" strokeWidth="1.3" />
          <path d="M45 40Q32 28 42 12Q49 23 45 40M50 55Q34 54 26 36Q44 39 50 55M60 68Q41 69 35 58Q50 55 60 68M76 78Q62 86 48 76Q62 70 76 78" />
          <path d="M49 50Q46 40 56 28Q60 41 49 50M58 64Q53 51 62 43Q67 55 58 64M73 77Q62 66 68 56Q77 63 73 77" opacity=".76" />
          <path d="M14 17L16 24L22 26L16 28L14 35L12 28L6 26L12 24Z" />
          <circle cx="31" cy="10" r="1.7" />
        </g>
      ))}
      <Icon x={71} y={14} width={54} height={54} strokeWidth={1.25} fill="currentColor" fillOpacity=".16" />
      <path d="M98 76L103 82L98 88L93 82Z" />
    </svg>
  );
}

// Small foil curls along the edges, leaving an open column for the message.
function ribbons(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, colors: string[], compact: boolean) {
  for (let i = 0; i < (compact ? 30 : 64); i++) {
    const phase = i * 2.39996;
    const y = (i * .38197 + time * (.16 + .052 * Math.sin(phase))) % 1;
    const roll = phase + time * 2.3;
    const edge = .035 + (.5 + .5 * Math.cos(phase)) * (.23 + .2 * Math.cos(y * 3.14)) + .03 * Math.sin(roll);
    const size = (compact ? 3.6 : 6.5) * (1 + .45 * Math.sin(i * 5));
    ctx.save();
    ctx.translate(width * (i % 2 ? edge : 1 - edge), (height + 28) * y - 14);
    ctx.rotate(roll * .65);
    ctx.scale(size * Math.cos(roll), size);
    ctx.fillStyle = i % 5 ? colors[i % colors.length] : "#ffe09e";
    ctx.globalAlpha = .44 + .42 * Math.abs(Math.cos(roll));
    ctx.beginPath();
    ctx.moveTo(-.65, -1);
    ctx.quadraticCurveTo(.14, 0, -.65, 1);
    ctx.lineTo(.1, 1);
    ctx.quadraticCurveTo(.98, 0, .1, -1);
    ctx.fill();
    ctx.restore();
  }
}

export default function VisitorGreeting({ holiday, year }: { holiday: Holiday; year: number }) {
  const [state, setState] = useState<"intro" | "done" | "replay">("intro");
  const done = state === "done";
  const canvas = useRef<HTMLCanvasElement>(null);
  const tribute = holiday.style === "tribute";
  const fireworks = holiday.style === "fireworks";
  const newYear = holiday.name === "New Year's Eve" ? year + 1 : holiday.name === "New Year's Day" ? year : null;
  const [icon, accent, glow] = motifs[holiday.name] ?? [Flame, "#fddd9d", "#223967"];

  useEffect(() => {
    if (done) return;
    const surface = canvas.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const start = performance.now();
    const finish = () => setState("done");
    const timer = window.setTimeout(finish, 5000);
    // The photograph should be visible immediately if a visitor uses its controls.
    const carousel = fireworks ? surface?.closest("section")?.querySelector('[aria-roledescription="carousel"]') : null;
    carousel?.addEventListener("click", finish);
    let frame = 0;
    let observer: ResizeObserver | undefined;
    function play() {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      if (document.hidden) { finish(); return; }
      if (!surface || still.matches) return;
      const ctx = surface.getContext("2d");
      if (!ctx) return;
      const display = fireworks ? createFireworks() : null;
      let w = 0, h = 0, last = -Infinity;
      const resize = () => {
        w = surface.clientWidth;
        h = surface.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(w > 460 ? 1.5 : 2, window.devicePixelRatio || 1, 2048 / w, 1440 / h);
        // A redundant size assignment clears the first burst when the
        // observer reports its initial measurement.
        const width = Math.round(w * dpr), height = Math.round(h * dpr);
        if (surface.width !== width) surface.width = width;
        if (surface.height !== height) surface.height = height;
        ctx.setTransform(surface.width / w, 0, 0, surface.height / h, 0, 0);
      };
      resize();
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(resize);
        observer.observe(surface);
      }
      const paint = (now: number) => {
        const elapsed = Math.max(0, now - start);
        if (elapsed >= 5000) { finish(); return; }
        const compact = h < 320 || w < 460;
        const fps = display && !compact ? 60 : 30;
        if (w && h && now - last >= 1000 / fps - 1) {
          last = now;
          ctx.clearRect(0, 0, w, h);
          if (display) display.draw(ctx, w, h, Math.min(4.85, elapsed * .00108), holiday.colors, compact);
          else ribbons(ctx, w, h, elapsed / 1000, holiday.colors, compact);
        }
        frame = requestAnimationFrame(paint);
      };
      paint(performance.now());
    }
    play();
    still.addEventListener("change", play);
    document.addEventListener("visibilitychange", play);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      carousel?.removeEventListener("click", finish);
      still.removeEventListener("change", play);
      document.removeEventListener("visibilitychange", play);
    };
  }, [done, fireworks, holiday]);

  const control = fireworks && state !== "intro" && (
    <div className={styles.replay} data-no-trinkets="">
      <button type="button" onClick={() => setState(done ? "replay" : "done")}
        aria-label={done ? "Replay fireworks" : "End fireworks"}>
        {done ? <RotateCcw size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
        {done ? "Replay" : "End"}<span> fireworks</span>
      </button>
    </div>
  );
  if (done) return control;
  return (
    <>
      {control}
      <div className={styles.welcome} data-effect={holiday.style}
        style={{ "--foil": accent, "--sky": glow } as CSSProperties}>
        {fireworks && <NightSky />}
        {!tribute && <canvas ref={canvas} aria-hidden="true" />}
        <div className={styles.message}>
          {newYear ? (
            <div className={styles.year}>
              <i aria-hidden="true" /><span>{newYear}</span><i aria-hidden="true" />
            </div>
          ) : <Crest icon={icon} />}
          <div className={styles.words}>{holiday.greeting.replaceAll("'", "’")}</div>
          <div className={styles.signature}>{tribute ? holiday.name : "Millstadt EMS"}</div>
        </div>
      </div>
    </>
  );
}
