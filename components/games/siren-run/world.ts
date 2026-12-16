import { illustrations, oval, rand } from "./scenery";
import { drawTruck } from "./truck";
import { drawMoon } from "./moon";
import { road } from "./road";
import type { Cue, Item, Run } from "@/lib/games/siren-run/run";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; spark: boolean };
function load(name: string) {
  const image = new Image();
  image.src = "/games/siren-run/" + name + ".webp";
  return image;
}
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

export class World {
  private art = illustrations();
  private sky = load("prairie");
  private town = load("main-street");
  private particles: Particle[] = [];
  private cy = 1.29;
  private speed = 0;
  private elapsed = 0;
  private previous = 0;
  private c;
  private shake = 0;
  private dust = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.c = canvas.getContext("2d", { alpha: false })!;
  }

  reset() {
    this.particles = [];
    this.cy = 1.29;
    this.speed = this.shake = this.dust = 0;
    this.previous = 0;
  }

  effect(run: Run, cue: Cue, item?: Item) {
    const r = run.rig;
    if (cue === "land") this.shake = 0.11;
    if (cue === "crash") this.shake = 0.26;
    const boost = cue === "jump";
    if (!item && cue !== "crash" && cue !== "land" && !boost) return;
    for (let i = 0; i < (item ? 6 : 12); i++) {
      this.particles.push({
        x: item?.x ?? r.x + Math.random() * 4 - 2,
        y: item?.y ?? r.y - 0.82,
        vx: (Math.random() - 0.5) * 7 + r.vx * 0.43,
        vy: Math.random() * 5,
        spark: !!item || boost,
        life: 0.3 + Math.random() * 0.23,
      });
    }
  }

  private scenery(w: number, h: number, x: number, route: number) {
    const c = this.c;
    const s = Math.min(w * 1.34, h);
    const horizon = h * (h > w ? 0.46 : 0.51) + (this.cy - 1.29) * s * 0.009;
    const base = horizon + s * 0.17;
    const skyH = Math.max(horizon * 1.54, w * 0.39);
    const skyW = skyH * 2.5;
    c.fillStyle = "#70c6e6";
    c.fillRect(0, 0, w, h);
    const offset = x * s * 0.0024 + (skyW - w) * 0.46;
    if (this.sky.naturalWidth) {
      for (let i = Math.floor(offset / skyW); i < (offset + w) / skyW; i++) {
        c.save();
        c.translate(i * skyW - offset, horizon - skyH * 0.656);
        if (i % 2) {
          c.translate(skyW, 0);
          c.scale(-1, 1);
        }
        c.drawImage(this.sky, 0, 0, skyW + 1, skyH);
        c.restore();
      }
    }
    if (route) {
      const dusk = c.createLinearGradient(0, 0, 0, base);
      dusk.addColorStop(0, route === 1 ? "#702759b8" : "#061139f8");
      dusk.addColorStop(0.75, route === 1 ? "#ff904672" : "#13245ecf");
      dusk.addColorStop(1, route === 1 ? "#af3c1c45" : "#171a43b8");
      c.fillStyle = dusk;
      c.fillRect(0, 0, w, h);
      if (route === 2) {
        for (let i = 1; i < 100; i++) {
          oval(c, rand(i * 32) * w, rand(i * 61) * horizon * 0.77, rand(i) + 0.4, rand(i) + 0.4, "#fffdddca");
        }
      }
      const sx = w * 0.67,
        sy = horizon * 0.49;
      const glow = c.createRadialGradient(sx, sy, 0, sx, sy, s * 0.23);
      glow.addColorStop(0, route === 1 ? "#ffdc37" : "#6daaffba");
      glow.addColorStop(1, "#ffffae00");
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      oval(c, sx, sy, s * 0.048, s * 0.048, "#fffbd1");
    }
    // The silvery tank stands behind the Main Street roofs.
    const townWidth = 1.48 * s;
    const stride = s * 2.74;
    const scroll = s * 0.012 * x;
    const start = w * 0.72 - scroll;
    for (let i = Math.floor(-start / stride); i <= Math.ceil((w - start) / stride); i++) {
      const tx = start + i * stride;
      if (tx < -s || tx > w + s) continue;
      c.drawImage(this.art.tower, tx - s * 0.117, base - 0.51 * s, s * 0.234, s * 0.468);
      if (this.town.naturalWidth) {
        c.drawImage(this.town, tx - townWidth * 0.74, base - 0.335 * s, townWidth, townWidth / 3);
      }
    }
    c.fillStyle = "#598426";
    c.fillRect(0, base, w, h - base);
    for (let i = Math.floor(x * 0.1) - 1; i < x * 0.1 + w / (s * 0.245) + 2; i++) {
      const xx = (i - x * 0.1) * s * 0.245;
      const hh = (0.03 + 0.08 * rand(i + 1)) * s;
      oval(c, xx, base + s * 0.05, s * 0.34, hh, i % 2 ? "#83b432" : "#8dba2b");
      if (rand(i * 73 + 9) > 0.54 || (route === 1 && i % 2)) {
        const th = s * (0.14 + 0.22 * rand(i * 142 + 3));
        c.drawImage(this.art.trees[route === 1 ? 1 : 0], xx - th * 0.4, base - th + s * 0.052, th * 0.8, th);
      }
    }
    if (route) {
      c.fillStyle = route === 2 ? "#08184a98" : "#ff852f27";
      c.fillRect(0, 0, w, h);
    }
  }

  draw(run: Run, now: number, calm: boolean, winter: boolean) {
    const canvas = this.canvas,
      c = this.c;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h)));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const dt = Math.min(0.05, (now - this.previous) / 1000);
    this.previous = now;
    this.elapsed += dt;
    const r = run.rig;
    this.speed += (Math.abs(r.vx) - this.speed) * Math.min(1, dt * 3);
    const zoom = Math.min(this.speed / 17, 1);
    const portrait = h > w;
    const normalScale = Math.min(w / ((portrait ? 15 : 23) + zoom * (portrait ? 8 : 10)), h / (10.7 + 4.8 * zoom));
    // Keep the landing in view on long lunar arcs.
    const clearance = Math.max(0, r.y - run.height(r.x) - 1.5);
    const scale = run.moon ? Math.min(normalScale, h / (9 + 1.75 * clearance)) : normalScale;
    const center = r.y * 0.78 + (run.height(r.x + this.speed * 0.34) + 1.29) * 0.22;
    this.cy += (center - this.cy) * Math.min(1, dt * 6);
    this.cy = clamp(this.cy, r.y - (h / scale) * 0.15, r.y + (h / scale) * 0.105);
    const truckX = w * (portrait ? 0.305 : 0.286);
    const origin = h * (portrait ? 0.505 : 0.55) + scale * this.cy;
    const left = r.x - truckX / scale,
      right = left + w / scale;
    if (run.moon) drawMoon(c, w, h, r.x, calm ? 0 : this.elapsed, this.art.tower, this.cy);
    else this.scenery(w, h, r.x, run.player.route);
    c.save();
    c.translate(-left * scale, origin + (calm ? 0 : this.shake * scale * Math.sin(122 * this.elapsed)));
    this.shake *= Math.exp(-dt * 11);
    c.scale(scale, scale);
    road(c, run, left, right, (h - origin) / scale + 2, winter);

    for (const item of run.items) {
      if (item.taken || item.x < left - 1 || item.x > right + 1) continue;
      const bob = calm ? 0 : 0.075 * Math.sin(item.x + this.elapsed * 4.4);
      c.save();
      c.translate(item.x, -item.y + bob);
      if (item.fuel) {
        const glow = c.createRadialGradient(0, 0, 0.24, 0, 0, 1.42);
        glow.addColorStop(0, "#fff97d");
        glow.addColorStop(1, "#fff67800");
        oval(c, 0, 0, 1.42, 1.42, glow);
        c.rotate(-0.13);
        c.drawImage(this.art.fuel, -0.8, -0.8, 1.6, 1.6);
      } else {
        if (!calm) c.rotate(0.1 * Math.sin(this.elapsed * 3.8 + item.x * 0.42));
        c.drawImage(this.art.star, -0.605, -0.605, 1.21, 1.21);
      }
      c.restore();
    }
    const y = run.height(r.x);
    c.save();
    c.translate(r.x, -y);
    c.rotate(-Math.atan(run.height(r.x + 0.5) - run.height(r.x - 0.5)));
    c.globalAlpha = clamp(0.65 - (r.y - y - 1.3) * 0.14, 0.1, 0.68);
    oval(c, 0, 0.01, 2.55, 0.13, "#331824");
    c.restore();
    if (!calm && r.grounded && r.vx > 3 && (this.dust += dt * r.vx) > 0.36) {
      this.dust = 0;
      this.particles.push({
        x: r.x - 2,
        y: run.height(r.x - 2) + 0.18,
        vx: -Math.random() * 3,
        vy: 2.6,
        life: 0.49,
        spark: false,
      });
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0 || calm) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= dt * (run.moon ? 2.1 : 7);
      c.globalAlpha = p.life * 1.65;
      const size = p.spark ? 0.13 : 0.54 - p.life * 0.8;
      oval(c, p.x, -p.y, size, size, p.spark ? "#a3f6ff" : run.moon ? "#c9cafe" : "#ffe299");
    }
    c.globalAlpha = 1;
    c.translate(r.x, -r.y);
    c.rotate(-r.angle);
    if (run.player.route === 2) {
      const beam = c.createLinearGradient(2, 0, 10, 0);
      beam.addColorStop(0, "#ffffb771");
      beam.addColorStop(1, "#ffffdd00");
      c.fillStyle = beam;
      c.fill(new Path2D("M2 0 L10 -1.2 L10 1.4 L2 .18Z"));
    }
    const { tires, rims, accent, lights } = run.player;
    drawTruck(c, r.rear, r.front, r.spin, this.elapsed, lights && !calm, tires, rims, accent);
    c.restore();
  }
}
