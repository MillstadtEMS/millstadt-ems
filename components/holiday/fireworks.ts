// One five-second show, sampled in seconds so slow frames and resizes don't
// change the trajectory. The host controls motion preferences and opacity.
const TAU = Math.PI * 2;
const GOLD = "#ffbe55";
const CREAM = "#fff5cc";
const COPPER = "#ff8536";
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// Outer stars, second break, and delayed crackle. Offset the cool and hot
// colors by shell so additive blending doesn't wash the whole sky to white.
const newYear = [
  ["#ffad32", "#fff49f", "#ff7624"],
  ["#0784ff", "#22fbff", "#5ddaff"],
  ["#ff167b", "#ff944a", "#ff45e8"],
  ["#9341ff", "#17eaff", "#fc2ab3"],
] as const;
const july = [
  ["#ffb543", "#fff9d6", "#ff8935"],
  ["#166aff", "#84bcff", "#f5faff"],
  ["#ff1832", "#fff4e7", "#ff4f36"],
  ["#eff8ff", "#2175ff", "#ff283a"],
] as const;
type Shell = "willow" | "peony" | "rings" | "palm";
type Cue = readonly [at: number, x: number, y: number, radius: number, shell: Shell, color: 0 | 1 | 2 | 3];

// Gold cascading behind a pink peony, a crossing pair of comets, then
// alternating fans. The final three breaks overlap throughout the hold.
const show: readonly Cue[] = [
  [-.92, .516, .191, .72, "willow", 0],
  [-.54, .228, .315, .92, "peony", 2],
  [-.32, .764, .369, .95, "palm", 1],
  [ .46, .574, .248, .76, "rings", 3],
  [ .91, .814, .333, .87, "willow", 0],
  [1.23, .203, .367, .85, "palm", 0],
  [1.69, .407, .274, .85, "peony", 1],
  [2.13, .698, .299, .95, "peony", 2],
  [2.57, .238, .272, .76, "rings", 3],
  [2.99, .452, .39, 1.01, "palm", 0],
  [3.42, .837, .273, .67, "peony", 1],
  [3.74, .164, .312, .76, "willow", 2],
  [4.11, .509, .258, 1.06, "willow", 0],
  [4.32, .773, .315, .88, "peony", 2],
  [4.46, .247, .34, .84, "palm", 1],
  [4.63, .505, .246, .59, "peony", 3],
];

// Build each shell once. Most stars lie on a projected sphere. The interior
// break has a slight delay and a different color from the outer shell.
function prepare([at, x, y, radius, shell, color]: Cue, index: number) {
  let state = 348713 + index * 91;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const willow = shell === "willow";
  const rings = shell === "rings";
  const palm = shell === "palm";
  const count = willow ? 69 : rings ? 75 : palm ? 54 : 93;
  const angle = random() * TAU;
  const stars = Array.from({ length: count }, (_, i) => {
    // Interleave layers, keeping the silhouette at lower mobile density.
    const inner = i % 3 === 1;
    const lane = Math.floor(i / 3) + (i % 3 === 2 ? .5 : 0);
    // Give palms nine branches with closely spaced, uneven fronds.
    const azimuth = palm
      ? -Math.PI / 2 + ((i % 9) - 4) * .423 + .18 * Math.sin(angle) + (random() - .5) * .15
      : angle + lane * TAU * 3 / count + (inner ? .27 : 0)
        + (random() - .5) * (rings ? .018 : .13);
    const elevation = random() * 1.75 - .875;
    const depth = rings ? 1 : palm ? 1.08 - elevation * .28 : Math.sqrt(1 - elevation * elevation);
    const spread = (inner ? (palm ? .8 : willow ? .69 : .55) : 1)
      * depth * (rings ? .992 + .016 * random() : .89 + .2 * random());
    const drag = (palm ? 1.47 : 1.8) + random() * .46;
    const scale = spread / (1 - Math.exp(-drag));
    const tilt = rings ? (x < .5 ? -.41 : .38) : 0;
    const a = Math.cos(azimuth), b = Math.sin(azimuth) * (rings ? .69 : .985);
    return {
      vx: (a * Math.cos(tilt) - b * Math.sin(tilt)) * scale,
      vy: (b * Math.cos(tilt) + a * Math.sin(tilt)) * scale,
      drag, gravity: palm ? .8 + random() * .26 : willow ? .51 + random() * .16 : .27 + random() * .10,
      drift: (random() - .26) * .067,
      delay: (inner ? .055 : 0) + .04 * random(),
      life: (willow ? 1.76 : palm ? 1.52 : 1.08) + random() * .61 - (inner ? .16 : 0),
      tail: (willow ? .75 : palm ? .63 : rings ? .16 : .28) + random() * (willow || palm ? .29 : .22),
      size: .66 + random() * .63, phase: random() * TAU, inner,
      pearl: random() < .08,
    };
  });
  // Selected stars carry a second charge that detonates along the parent
  // trajectory. Precompute the fragment directions and point of separation.
  const pops = Array.from({ length: willow ? 4 : 6 }, (_, j) => {
    const star = stars[Math.floor(j * count / 6) + 2];
    const t = .49 + random() * .32;
    const d = 1 - Math.exp(-star.drag * t), g = t - d / star.drag;
    return {
      at: t + star.delay, x: star.vx * d + star.drift * g, y: star.vy * d + star.gravity * g,
      fragments: Array.from({ length: 13 }, (_, k) => {
        const a = k * 2.4 + angle, v = .06 + random() * .18;
        return { x: Math.cos(a) * v, y: Math.sin(a) * v, life: .25 + random() * .33 };
      }),
    };
  });
  const lift = .71 + .23 * random();
  const launchX = (x < .475 || (x < .56 && index % 2) ? .075 : .925) + (random() - .5) * .1;
  return { at, x, y, radius, willow, rings, palm, color, stars, pops, lift, launchX };
}

type Burst = ReturnType<typeof prepare>;

// Pre-render tiny tinted bloom textures. No expensive per-star shadow filters.
function makeGlow(color: string) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 64;
  const brush = tile.getContext("2d");
  if (brush) {
    const fill = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, color);
    fill.addColorStop(.12, color + "bb");
    fill.addColorStop(.37, color + "42");
    fill.addColorStop(.68, color + "12");
    fill.addColorStop(1, color + "00");
    brush.fillStyle = fill;
    brush.fillRect(0, 0, 64, 64);
  }
  return tile;
}

export function createFireworks() {
  const bursts = show.map(prepare);
  const glowTiles = new Map<string, HTMLCanvasElement>();
  function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, opacity: number) {
    if (opacity < .006 || radius <= 0 || typeof document === "undefined") return;
    let tile = glowTiles.get(color);
    if (!tile) {
      tile = makeGlow(color);
      glowTiles.set(color, tile);
    }
    ctx.globalAlpha = opacity;
    ctx.drawImage(tile, x - radius, y - radius, radius * 2, radius * 2);
  }

  function launch(ctx: CanvasRenderingContext2D, shell: Burst, age: number, w: number, h: number, size: number) {
    const progress = 1 + age / shell.lift;
    const x = (u: number) => w * (shell.launchX + (shell.x - shell.launchX) * u) + Math.sin(u * 10) * size * (1 - u);
    const y = (u: number) => h * (shell.y + (1.02 - shell.y) * (1 - u) * (1 - .57 * u));
    // Attenuate lifts as they cross the lower-third lettering.
    const edge = Math.abs(x(progress) / w - .5);
    const fade = clamp(progress * 6) * clamp((1.16 - progress) * 6)
      * (.22 + .78 * clamp((.63 - y(progress) / h) * 8 + (edge - .26) * 8));
    // Short glowing fragments peeled off the climbing shell.
    ctx.fillStyle = GOLD;
    for (let i = 1; i < 42; i++) {
      const u = (Math.floor(progress * 120) - i) / 120;
      if (u > 1) continue;
      if (u < 0) break;
      const lag = progress - u;
      const pixel = size * (1.95 - lag * 3.7);
      ctx.globalAlpha = fade * (1 - lag * 2.74);
      ctx.fillRect(x(u) + Math.sin(u * 703) * lag * 16 * size, y(u) + lag * lag * h * .26, pixel, pixel * 1.8);
    }
    if (progress > 1) return;
    const tx = x(progress), ty = y(progress);
    for (let layer = 0; layer < 3; layer++) {
      const u = Math.max(0, progress - .23 + .07 * layer);
      const m = (u + progress) / 2;
      ctx.beginPath();
      ctx.moveTo(x(u), y(u));
      ctx.quadraticCurveTo(x(m), 2 * y(m) - (y(u) + ty) / 2, tx, ty);
      ctx.lineWidth = size * (layer === 0 ? 6 : layer === 1 ? 2.8 : 1.45);
      ctx.strokeStyle = layer === 0 ? COPPER : layer === 1 ? GOLD : CREAM;
      ctx.globalAlpha = fade * (.18 + layer * .41);
      ctx.stroke();
    }
    glow(ctx, tx, ty, 23 * size, GOLD, fade);
    glow(ctx, tx, ty, 8 * size, CREAM, fade);
    ctx.fillStyle = CREAM;
    ctx.globalAlpha = fade;
    ctx.fillRect(tx - size, ty - size, 2 * size, 3 * size);
  }

  function draw(ctx: CanvasRenderingContext2D, width: number, height: number, timeSeconds: number, colors: readonly string[], compact: boolean) {
    if (width <= 0 || height <= 0 || !Number.isFinite(timeSeconds)) return;
    const base = Math.min(width * .32, height * .37);
    const palette = colors[0]?.toLowerCase() === "#c62828" || colors[2]?.toLowerCase() === "#1565c0" ? july : newYear;
    const size = Math.max(.75, Math.min(1.55, Math.sqrt(base / 119)));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const burst of bursts) {
      const age = timeSeconds - burst.at;
      if (age < -burst.lift || age > 2.45) continue;
      if (burst.at > 0 && age < .16) launch(ctx, burst, age, width, height, size);
      if (age < 0) continue;
      const x = width * burst.x, y = height * burst.y, r = base * burst.radius;
      const [shellColor, innerColor, sparkle] = palette[burst.color];
      const heavy = burst.willow || burst.palm;
      glow(ctx, x, y, r * (1.13 + age * .26), shellColor, .47 * clamp(1 - age * .65));
      glow(ctx, x, y, size * 36 + age * 24, CREAM, .96 * Math.exp(-age * 8));
      for (const pop of burst.pops) {
        const t = age - pop.at;
        if (t <= 0 || t >= .58) continue;
        const px = x + r * pop.x * (1 + .23 * t);
        const py = y + r * (pop.y * (1 + .23 * t) + t * t * .51);
        const clear = clamp((.63 - py / height) * 10);
        if (!clear) continue;
        const d = r * (1 - Math.exp(-4.8 * t));
        glow(ctx, px, py, size * (18 + 50 * t), sparkle, clear * Math.exp(-t * 7));
        ctx.lineWidth = size * 1.05;
        ctx.strokeStyle = sparkle;
        for (let j = 0; j < pop.fragments.length; j += compact ? 2 : 1) {
          const f = pop.fragments[j], heat = clamp((f.life - t) * 4) * clear;
          if (!heat) continue;
          const ex = px + f.x * d, ey = py + f.y * d;
          ctx.globalAlpha = heat;
          ctx.beginPath();
          ctx.moveTo(ex - f.x * 7 * size, ey - (f.y + t * .23) * 7 * size);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.fillStyle = j % 3 ? sparkle : CREAM;
          ctx.fillRect(ex, ey, size * 1.45, size * 1.45);
        }
      }
      for (let i = 0; i < burst.stars.length; i++) {
        if (compact && i % 5 < 2) continue;
        const s = burst.stars[i];
        const t = age - s.delay;
        if (t <= 0 || t > s.life) continue;
        // Exact solution for linear drag with a constant gravitational pull.
        // Fit the quadratic through the start, midpoint and end of the arc.
        const ahead = 1 - Math.exp(-s.drag * t);
        const drop = t - ahead / s.drag;
        const dx = x + r * (s.vx * ahead + s.drift * drop);
        const dy = y + r * (s.vy * ahead + s.gravity * drop);
        const edge = Math.abs(dx / width - .5);
        const clearText = clamp((.625 + .29 * edge - dy / height) * 11);
        // Restrict the heat at ignition while the stars are still packed together.
        const fade = clearText * clamp((s.life - t) * 2.5) * clamp(t * 5.8);
        if (fade <= .01) continue;
        const color = s.pearl ? CREAM : s.inner ? innerColor : shellColor;
        const flicker = .87 + .13 * Math.sin(s.phase + t * 22);
        const point = size * s.size;
        const before = Math.max(0, t - s.tail);
        const back = 1 - Math.exp(-s.drag * before);
        const fall = before - back / s.drag;
        const tx = x + r * (s.vx * back + s.drift * fall);
        const ty = y + r * (s.vy * back + s.gravity * fall);
        const middle = (before + t) / 2;
        const mid = 1 - Math.exp(-s.drag * middle);
        const bow = r * (2 * mid - .5 * (back + ahead));
        const bend = r * middle - bow / s.drag;
        const mx = x + s.vx * bow + s.drift * bend;
        const my = y + s.vy * bow + s.gravity * bend;

        ctx.strokeStyle = color;
        ctx.lineWidth = point * (heavy ? 1.22 : 1.5);
        ctx.globalAlpha = fade * flicker * (heavy ? .73 : .84);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(mx, my, dx, dy);
        ctx.stroke();

        // A short, hotter core brightens just the leading end of a streak.
        if (!compact && i % 3 === 0 && !burst.rings && t > .16 && t < 1.65) {
          ctx.lineWidth = point * 3.65;
          ctx.globalAlpha = fade * flicker * .25;
          ctx.beginPath();
          ctx.moveTo(.25 * (tx + 2 * mx + dx), .25 * (ty + 2 * my + dy));
          ctx.quadraticCurveTo((mx + dx) / 2, (my + dy) / 2, dx, dy);
          ctx.stroke();
        }

        // Embers are born at fixed time intervals. Keep each one attached to
        // its birth position as it drifts down and burns out behind the head.
        if (heavy ? i % 2 === 0 : !burst.rings && i % 3 === 0) {
          ctx.fillStyle = heavy && i % 3 ? GOLD : sparkle;
          const rate = compact ? 12 : 18;
          const tick = Math.floor(t * rate + s.phase);
          const samples = heavy ? (compact ? 7 : 10) : 4;
          for (let j = 0; j < samples; j++) {
            const emitted = (tick - j - s.phase) / rate;
            if (emitted < .035) break;
            const lag = t - emitted;
            const d = 1 - Math.exp(-s.drag * emitted);
            const g = emitted - d / s.drag;
            const drift = Math.sin((tick - j) * 47 + s.phase);
            const px = x + r * (s.vx * d + s.drift * g + lag * (.027 + .062 * drift));
            const py = y + r * (s.vy * d + s.gravity * g + lag * lag * .32);
            const heat = 1 - lag * rate / samples;
            ctx.globalAlpha = fade * heat * (.74 + .26 * Math.cos(lag * 19 + s.phase));
            const pixel = point * (.97 + heat * 1.17);
            ctx.fillRect(px, py, pixel, pixel * (1.1 + lag));
          }
        }
        // Only the large, hot stars need a separate halo. Keep the small
        // points crisp even during the dense finale.
        if (s.pearl || s.size > .96) {
          glow(ctx, dx, dy, point * (s.pearl ? 12 : 10.5), color, fade * flicker);
        }
        ctx.globalAlpha = fade * flicker;
        ctx.fillStyle = s.pearl ? "#ffffff" : CREAM;
        const dot = point * (s.pearl ? 2.4 : 1.62);
        ctx.fillRect(dx - dot / 2, dy - dot / 2, dot, dot);
      }
    }
    ctx.restore();
  }
  return { draw };
}
