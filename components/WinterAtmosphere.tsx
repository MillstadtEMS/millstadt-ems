"use client";

import { useEffect, useRef } from "react";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { advanceSnow, resizeFlakes, snowField } from "@/lib/seasonal/winterMotion";
import { useSnowballTimeout } from "@/lib/seasonal/snowballTimeout";
import { isTesla } from "@/lib/device/profile";
import { clearSnowballEffects } from "@/lib/seasonal/snowballFlight";
// This client entry is mounted only during winter. None of these styles are
// dependencies of the ordinary public layout or statistics pages.
import "./winter-workspace.css";
import "./winter-site-colors.css";
import "./winter-snowball-play.css";
import "./winter-call-statistics.css";
import "./winter-atmosphere.css";
import "./winter-public-logos.css";

// Pre-render the soft light at three focal distances; only the small textures
// are composited each frame, regardless of the number of visible flakes.
function snowTexture(layer: number) {
  const texture = document.createElement("canvas");
  texture.width = texture.height = 32;
  const context = texture.getContext("2d");
  if (!context) return texture;
  const glow = context.createRadialGradient(15, 14, 0, 16, 16, 15);
  glow.addColorStop(0, "rgba(255,255,250,1)");
  glow.addColorStop(layer === 2 ? 0.12 : 0.28, "rgba(244,252,255,.9)");
  glow.addColorStop(layer === 2 ? 0.52 : 0.72, "rgba(192,222,246,.46)");
  glow.addColorStop(1, "rgba(186,214,242,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 32, 32);
  if (layer > 0) {
    context.translate(16, 16);
    context.lineCap = "round";
    for (const [color, thickness] of [["#63879c", 2.8], ["#f9fdff", 1.7]] as const) {
      context.strokeStyle = color;
      context.lineWidth = thickness;
      context.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        context.moveTo(0, 0); context.lineTo(0, -12);
        context.moveTo(-3, -9); context.lineTo(0, -6); context.lineTo(3, -9);
        context.rotate(Math.PI / 3);
      }
      context.stroke();
    }
  }
  return texture;
}

function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  const level = useRef(0);
  const rebuild = useRef<() => void>(() => {});

  useEffect(() => {
    let active = true;
    // Visual Editor style preview: ?preview=ve&snow-preview=0..3 shows a snow level (cosmetic only).
    const params = new URLSearchParams(window.location.search);
    const preview = params.get("preview") === "ve" ? params.get("snow-preview") : null;
    if (preview !== null && /^[0-3]$/.test(preview)) {
      level.current = Number(preview);
      rebuild.current();
      return () => { active = false; };
    }
    let checked = 0;
    const interval = 15 * 60 * 1000;
    const abort = new AbortController();
    async function check() {
      if (document.hidden || Date.now() - checked < interval) return;
      checked = Date.now();
      try {
        const res = await fetch("/api/winter/snowfall", { signal: abort.signal });
        if (!res.ok) return;
        const data: unknown = await res.json();
        const reported = typeof data === "object" && data !== null && "level" in data && typeof data.level === "number" ? data.level : 0;
        const next = Math.max(0, Math.min(3, Math.round(reported)));
        if (active && next !== level.current) {
          level.current = next;
          rebuild.current();
        }
      } catch { /* Keep the current snowfall when weather is unavailable. */ }
    }
    void check();
    const timer = window.setInterval(check, interval);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      abort.abort();
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const textures = [0, 1, 2].map(snowTexture);
    const car = isTesla();
    const save = Boolean(connection?.saveData);
    let field = snowField(1, 1, 0, car, save);
    const flakes: ReturnType<typeof resizeFlakes> = [];
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    const fps = car || save ? 20 : 30;
    const interval = 1000 / fps;
    let nextPaint = 0;

    function draw(step: number) {
      if (!context) return;
      context.clearRect(0, 0, field.width, field.height);
      elapsed += step;
      if (step > 0) advanceSnow(flakes, field, elapsed, step);
      for (const flake of flakes) {
        const size = flake.size * field.size;
        // Keep the reading column quieter. Near crystals catch the light as
        // they turn. Distant powder and low-power screens need one blit only.
        const edge = Math.min(1, Math.abs(flake.x / field.width - .5) * 2);
        context.globalAlpha = flake.alpha * (.48 + edge * .52);
        if (flake.layer === 2 && !car && !save) {
          const angle = flake.phase + elapsed * flake.roll;
          context.globalAlpha *= .86 + .14 * Math.cos(angle * 3);
          context.save();
          context.translate(flake.x, flake.y);
          context.rotate(angle);
          context.drawImage(textures[2], -size / 2, -size / 2, size, size);
          context.restore();
        } else {
          context.drawImage(textures[flake.layer], flake.x - size / 2, flake.y - size / 2, size, size);
        }
      }
      context.globalAlpha = 1;
    }

    function resize() {
      if (!canvas || !context) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      // Bound the backing store on retina displays and 4K station TVs.
      const scale = Math.min(window.devicePixelRatio || 1, car || save ? 1 : 1.5, Math.sqrt(4_000_000 / (width * height)));
      const w = Math.round(width * scale), h = Math.round(height * scale);
      const next = snowField(width, height, level.current, car, save);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      context.setTransform(w / width, 0, 0, h / height, 0, 0);
      resizeFlakes(flakes, field, next);
      field = next;
      draw(0);
    }
    rebuild.current = resize;

    function animate(now: number) {
      // Advance the deadline instead of rounding each frame to a refresh
      // boundary (which makes a 30 fps budget stutter on 60/120 Hz screens).
      if (now >= nextPaint - 1) {
        draw(Math.min(Math.max(0, now - lastFrame) / 1000, .1));
        lastFrame = now;
        nextPaint = Math.max(nextPaint + interval, now + interval / 2);
      }
      frame = requestAnimationFrame(animate);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);
      if (motion.matches || document.hidden) return;
      lastFrame = performance.now();
      nextPaint = lastFrame + interval;
      frame = requestAnimationFrame(animate);
    }

    resize();
    syncMotion();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    return () => {
      rebuild.current = () => {};
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="winter-snowfall" />;
}

export default function WinterAtmosphere() {
  const winter = useWinterTheme();
  const timeout = useSnowballTimeout();
  useEffect(() => () => {
    // The game draws in a separate, click-through layer outside React.
    if (document.documentElement.dataset.memsSeason !== "winter") {
      clearSnowballEffects();
      document.documentElement.removeAttribute("data-snow-aim");
    }
  }, []);
  return winter && !timeout ? <Snowfall /> : null;
}
