"use client";

import { useEffect, useRef, useState } from "react";
import { getHoliday, type Holiday } from "@/lib/seasonal/holiday";
import styles from "./HolidayOverlay.module.css";

interface Particle {
  x: number; y: number; vx: number; vy: number;
  color: string; size: number; rotation: number;
  rotVel: number; opacity: number; shape: number;
}

interface Spark {
  x: number; y: number; vx: number; vy: number;
  color: string; size: number; opacity: number;
}

function spawnConfetti(canvas: HTMLCanvasElement, colors: string[]): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < Math.min(110, canvas.width / 5); i++) {
    out.push({
      x: Math.random() * canvas.width,
      y: -(Math.random() * canvas.height * 0.5 + 20),
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 7 + 4,
      rotation: Math.random() * Math.PI * 2,
      rotVel: (Math.random() - 0.5) * 0.2,
      opacity: 1,
      shape: Math.floor(Math.random() * 3), // 0=rect, 1=circle, 2=star
    });
  }
  return out;
}

function spawnFirework(canvas: HTMLCanvasElement, colors: string[]): Spark[] {
  const out: Spark[] = [];
  const cx = canvas.width * (0.2 + Math.random() * 0.6);
  const cy = canvas.height * (0.1 + Math.random() * 0.4);
  const count = 36 + Math.floor(Math.random() * 18);
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = Math.min(1, canvas.width / 540) * (1.8 + Math.random() * 3);
    out.push({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, size: 1.8 + Math.random() * 1.5, opacity: 1 });
  }
  return out;
}

function spawnSnow(canvas: HTMLCanvasElement): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < Math.min(90, canvas.width / 6); i++) {
    out.push({
      x: Math.random() * canvas.width,
      y: -(Math.random() * canvas.height),
      vx: (Math.random() - 0.5) * 1.5,
      vy: Math.random() * 2 + 0.5,
      color: "#ffffff",
      size: Math.random() * 8 + 3,
      rotation: 0, rotVel: 0, opacity: 0.7 + Math.random() * 0.3,
      shape: 1, // circle for snow
    });
  }
  return out;
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  if (p.shape === 0) {
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
  } else if (p.shape === 1) {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? p.size / 2 : p.size / 4;
      if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSpark(ctx: CanvasRenderingContext2D, s: Spark) {
  ctx.save();
  ctx.globalAlpha = s.opacity;
  ctx.fillStyle = s.color;
  ctx.shadowBlur = 6;
  ctx.shadowColor = s.color;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Keep the greeting in the photograph so service links, heading and carousel
// controls remain readable and usable throughout the five-second welcome.
function Greeting({ holiday }: { holiday: Holiday }) {
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const host = overlay.current, surface = canvas.current;
    if (!host || !surface || done) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const ctx = holiday.style === "tribute" ? null : surface.getContext("2d");
    const duration = 5000;
    let elapsed = 0, last = 0, frame = 0, timer = 0, nextBurst = 0;
    let particles: Particle[] = [], sparks: Spark[] = [];

    const resize = () => {
      surface.width = surface.clientWidth;
      surface.height = surface.clientHeight;
      particles = holiday.style === "confetti" ? spawnConfetti(surface, holiday.colors)
        : holiday.style === "snow" ? spawnSnow(surface) : [];
      sparks = [];
      nextBurst = elapsed;
    };
    const finish = () => setDone(true);
    const animate = (now: number) => {
      if (!ctx) return;
      const delta = Math.max(0, now - last);
      if (delta < 1000 / 60 - 1) {
        frame = requestAnimationFrame(animate);
        return;
      }
      elapsed += delta;
      last = now;
      if (elapsed >= duration) { finish(); return; }
      const step = Math.min(3, delta * .06);
      host.style.opacity = String(Math.min(1, (duration - elapsed) / 950));
      ctx.clearRect(0, 0, surface.width, surface.height);
      for (const p of particles) {
        p.x += step * (p.vx + .65 * Math.sin(elapsed * .002 + p.rotation));
        p.y += step * p.vy;
        p.rotation += step * p.rotVel;
        if (p.y > surface.height + 20 || p.x < -20 || p.x > surface.width + 20) {
          p.y = -20;
          p.x = Math.random() * surface.width;
        }
        drawParticle(ctx, p);
      }
      if (holiday.style === "fireworks") {
        if (elapsed >= nextBurst && elapsed < 3600) {
          sparks.push(...spawnFirework(surface, holiday.colors));
          nextBurst = elapsed + 880;
        }
        sparks = sparks.filter(s => s.opacity > .05);
        for (const s of sparks) {
          s.x += step * s.vx;
          s.y += step * s.vy;
          s.vy += .08 * step;
          s.vx *= .98 ** step;
          s.opacity *= .97 ** step;
          drawSpark(ctx, s);
        }
      }
      frame = requestAnimationFrame(animate);
    };

    // No perpetual timer for a static greeting. A tab change or a motion
    // preference change can't leave an opaque layer behind over the photo.
    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
    const play = () => {
      stop();
      if (document.hidden) { finish(); return; }
      if (motion.matches || !ctx) {
        ctx?.clearRect(0, 0, surface.width, surface.height);
        host.style.opacity = "1";
        timer = window.setTimeout(finish, Math.max(0, duration - elapsed));
        return;
      }
      resize();
      window.addEventListener("resize", resize);
      last = performance.now();
      frame = requestAnimationFrame(animate);
    };
    play();
    motion.addEventListener("change", play);
    document.addEventListener("visibilitychange", play);
    return () => {
      stop();
      motion.removeEventListener("change", play);
      document.removeEventListener("visibilitychange", play);
    };
  }, [holiday, done]);

  if (done) return null;
  return (
    <div ref={overlay} className={styles.welcome}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className={styles.greeting}>
        <span>{holiday.style === "tribute" ? holiday.name : "Millstadt EMS"}</span>
        {holiday.greeting}
      </div>
    </div>
  );
}

export default function HolidayOverlay() {
  const [holiday, setHoliday] = useState<Holiday | null>(null);
  useEffect(() => {
    // Local date is consulted after hydration so cached HTML is safe year-round.
    const frame = requestAnimationFrame(() => setHoliday(getHoliday(new Date())));
    return () => cancelAnimationFrame(frame);
  }, []);
  return holiday ? <Greeting holiday={holiday} /> : null;
}
