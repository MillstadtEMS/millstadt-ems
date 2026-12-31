// One five-second show, sampled in seconds so slow frames and resizes don't
// change the trajectory. The host controls motion preferences and opacity.
const TAU = Math.PI * 2;
const GOLD = "#ffbe55";
const CREAM = "#fff5cc";
const COPPER = "#ff8536";
const clamp = (v: number) => Math.max(0, Math.min(1, v));

type Shell = "willow" | "peony" | "rings";
type Cue = readonly [at: number, x: number, y: number, radius: number, shell: Shell, color: number];

// Start mid-salvo, leave a quieter beat, then finish with a spreading fan.
const show: readonly Cue[] = [
  [-.86, .758, .276, .75, "willow", 0],
  [-.44, .261, .316, 1, "peony", 3],
  [ .49, .612, .244, .70, "rings", 2],
  [1.17, .851, .387, .65, "peony", 1],
  [1.63, .180, .372, .78, "willow", 0],
  [2.29, .462, .288, .94, "peony", 2],
  [2.87, .721, .238, .69, "rings", 3],
  [3.31, .287, .259, .91, "willow", 0],
  [3.54, .829, .342, .77, "willow", 0],
  [3.95, .563, .335, .63, "peony", 3],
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
  const count = willow ? 68 : rings ? 90 : 112;
  const angle = random() * TAU;
  const stars = Array.from({ length: count }, (_, i) => {
    // Interleave layers, keeping the silhouette at lower mobile density.
    const inner = i % 3 === 1;
    const lane = Math.floor(i / 3) + (i % 3 === 2 ? .5 : 0);
    const azimuth = angle + lane * TAU * 3 / count + (inner ? .27 : 0)
      + (random() - .5) * (rings ? .016 : .086);
    const elevation = random() * 1.75 - .875;
    const depth = rings ? 1 : Math.sqrt(1 - elevation * elevation);
    const spread = (inner ? (willow ? .69 : .55) : 1)
      * depth * (rings ? .992 + .016 * random() : .89 + .2 * random());
    const drag = 1.8 + random() * .46;
    const scale = spread / (1 - Math.exp(-drag));
    return {
      vx: Math.cos(azimuth) * scale, vy: Math.sin(azimuth) * scale * (rings ? .87 : .985),
      drag, gravity: willow ? .39 + random() * .16 : .27 + random() * .10,
      drift: (random() - .26) * .067,
      delay: (inner ? .055 : 0) + .04 * random(),
      life: (willow ? 1.72 : 1.05) + random() * .61 - (inner ? .16 : 0),
      tail: (willow ? .53 : rings ? .10 : .24) + random() * (willow ? .28 : .13),
      size: .53 + random() * .65, phase: random() * TAU, inner,
      pearl: random() < .12,
    };
  });
  const lift = .72 + .33 * random();
  const arc = (.5 - x) * .55 + (random() - .5) * .16;
  return { at, x, y, radius, willow, rings, color, stars, lift, arc };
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
    const x = (u: number) => w * (shell.x + shell.arc * (1 - u)) + Math.sin(u * 9) * size * (1 - u);
    const y = (u: number) => h * (shell.y + (1.02 - shell.y) * (1 - u) * (1 - .57 * u));
    // Attenuate lifts as they cross the lower-third lettering.
    const fade = clamp(progress * 5) * clamp((1.12 - progress) * 7)
      * (.16 + .84 * clamp((.64 - y(progress) / h) * 10));
    // Short glowing fragments peeled off the climbing shell.
    ctx.fillStyle = GOLD;
    for (let i = 1; i < 27; i++) {
      const u = (Math.floor(progress * 92) - i) / 92;
      if (u < 0) break;
      const lag = progress - u;
      const pixel = size * (1.5 - lag * 3);
      ctx.globalAlpha = fade * (1 - lag * 3) * .72;
      ctx.fillRect(x(u) + Math.sin(u * 703) * lag * 16 * size, y(u) + lag * lag * h * .26, pixel, pixel * 1.8);
    }
    if (progress > 1) return;
    const tx = x(progress), ty = y(progress);
    ctx.beginPath();
    ctx.moveTo(x(progress - .055), y(progress - .055));
    ctx.lineTo(tx, ty);
    ctx.lineWidth = size * 1.35;
    ctx.strokeStyle = CREAM;
    ctx.globalAlpha = fade;
    ctx.stroke();
    glow(ctx, tx, ty, 11 * size, GOLD, fade);
    ctx.fillStyle = CREAM;
    ctx.globalAlpha = fade;
    ctx.fillRect(tx - size, ty - size, 2 * size, 3 * size);
  }

  function draw(ctx: CanvasRenderingContext2D, width: number, height: number, timeSeconds: number, colors: readonly string[], compact: boolean) {
    if (width <= 0 || height <= 0 || !Number.isFinite(timeSeconds)) return;
    const base = Math.min(width * .28, height * .337);
    const size = Math.max(.75, Math.min(1.55, Math.sqrt(base / 119)));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const burst of bursts) {
      const age = timeSeconds - burst.at;
      if (age < -burst.lift || age > 2.45) continue;
      if (burst.at > 0 && age < .12) launch(ctx, burst, age, width, height, size);
      if (age < 0) continue;
      const x = width * burst.x, y = height * burst.y, r = base * burst.radius;
      const hue = colors[burst.color] || GOLD;
      const tint = /^#[\da-f]{6}$/i.test(hue) ? hue : GOLD;
      const shellColor = burst.willow && tint.toLowerCase() === "#f0b429" ? GOLD : tint;
      const innerColor = burst.willow ? COPPER : burst.rings ? GOLD : CREAM;
      glow(ctx, x, y, r * (.98 + age * .28), shellColor, .30 * clamp(1 - age * .77));
      glow(ctx, x, y, size * 32 + age * 24, CREAM, .96 * Math.exp(-age * 9));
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
        const clearText = clamp((.64 + .25 * edge - dy / height) * 9);
        const fade = clearText * clamp((s.life - t) * 2.5) * clamp(t * 14);
        if (fade <= .01) continue;
        const color = s.pearl ? CREAM : s.inner ? innerColor : shellColor;
        const flicker = .78 + .22 * Math.sin(s.phase + t * 22);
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
        ctx.lineWidth = point * (burst.willow ? 1.05 : 1.2);
        ctx.globalAlpha = fade * flicker * (burst.willow ? .54 : .59);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(mx, my, dx, dy);
        ctx.stroke();

        // A short, hotter core brightens just the leading end of a streak.
        if (!compact && !burst.rings && t > .13 && t < 1.35) {
          ctx.lineWidth = point * 2.8;
          ctx.globalAlpha = fade * flicker * .15;
          ctx.beginPath();
          ctx.moveTo(.25 * (tx + 2 * mx + dx), .25 * (ty + 2 * my + dy));
          ctx.quadraticCurveTo((mx + dx) / 2, (my + dy) / 2, dx, dy);
          ctx.stroke();
        }

        // Embers are born at fixed time intervals. Keep each one attached to
        // its birth position as it drifts down and burns out behind the head.
        if (burst.willow || (!burst.rings && i % 3 === 0)) {
          ctx.fillStyle = burst.willow ? GOLD : color;
          const rate = compact ? 10 : 15;
          const tick = Math.floor(t * rate + s.phase);
          const samples = burst.willow ? (compact ? 5 : 8) : 3;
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
            ctx.globalAlpha = fade * heat * (.63 + .31 * Math.cos(lag * 19 + s.phase));
            const pixel = point * (.72 + heat * .85);
            ctx.fillRect(px, py, pixel, pixel);
          }
        }
        glow(ctx, dx, dy, point * (s.pearl ? 12 : 8.6), color, fade * flicker * .88);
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
