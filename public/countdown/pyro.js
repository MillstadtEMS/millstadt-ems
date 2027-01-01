// Millstadt — fireworks sampled directly from the show clock, including after
// a tab resumes. All geometry is in CSS pixels. The caller owns the canvas.
(() => {
  'use strict';
  const tau = Math.PI * 2, sat = a => Math.min(1, Math.max(0, a));
  const gold = '#ffac34', white = '#fff3bf', pink = '#ff2784', ice = '#44dfff';
  const colors = [
    [gold, white, '#ff7529'],     [pink, '#ffaf55', '#f858ff'],
    ['#2493ff', ice, '#917aff'],  ['#a56cff', '#ff50bd', ice],
    ['#22f4bf', '#ffce76', ice],  ['#ff4035', '#ffe598', '#ff9139'],
    ['#ffdb76', '#fff6d0', gold], ['#ff7db7', '#56d5ff', '#f69aff']
  ];
  function rng(seed) {
    let n = seed | 0;
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }

  // Hot-white cores, color-saturated halos and soft pools of reflected light
  // are shared by all shells, avoiding any per-particle shadow/blur filters.
  const sprites = new Map();
  function light(ctx, x, y, r, color, alpha, hot = true) {
    if (r < .1 || alpha < .008) return;
    const key = hot ? color : color + 'h';
    let sprite = sprites.get(key);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = sprite.height = 64;
      const brush = sprite.getContext('2d');
      const g = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, hot ? '#ffffff' : color);
      if (hot) {
        g.addColorStop(.085, '#fffde9');
        g.addColorStop(.14, color);
        g.addColorStop(.25, color + 'b0');
        g.addColorStop(.42, color + '48');
      } else {
        g.addColorStop(.28, color + 'ad');
        g.addColorStop(.5, color + '5a');
      }
      g.addColorStop(.72, color + '12');
      g.addColorStop(1, color + '00');
      brush.fillStyle = g;
      brush.fillRect(0, 0, 64, 64);
      sprites.set(key, sprite);
    }
    ctx.globalAlpha = sat(alpha);
    ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
  }

  // Every shot has a 3D distribution of burning stars, one of several
  // secondary charges, and a finite lifetime. Geometry is prepared lazily.
  function loadShot(shot) {
    const rand = rng(shot.seed);
    const {kind, color, size, accent} = shot;
    const palm = kind === 'palm', rain = kind === 'willow', ring = kind === 'orbit';
    const heavy = rain || palm;
    const colorset = colors[color];
    const turn = rand() * tau, slant = shot.x < .5 ? -.48 : .48;
    const count = accent ? (size < .74 ? 60 : 114)
      : palm ? 55 : ring ? 75 : size < .72 ? 39 : rain ? 81 : 93;
    const stars = [], pops = [];
    for (let i = 0; i < count; i++) {
      const core = i % 3 === 1, pearl = !core && rand() < .095;
      const phase = rand() * tau;
      const angle = palm ? (i % 11 - 5) * .373 - Math.PI / 2 + .22 * Math.sin(turn) + (rand() - .5) * .118
        : turn + tau * ((Math.floor(i / 3) + (i % 3 === 2 ? .5 : 0)) * 3 / count)
          + (rand() - .5) * (ring ? .02 : .12);
      const z = (rand() - .5) * (core ? 1.88 : 1.55);
      const depth = ring ? 1 : palm ? 1.05 - z * .19 : Math.sqrt(1 - z * z);
      // A dahlia has two scalloped layers in the same rosette.
      const petal = kind === 'dahlia' ? .87 + .19 * Math.cos(8 * angle + turn) : 1;
      const speed = petal * depth * (core ? (palm ? .76 : ring ? .6 : .53) : 1) * (ring ? .99 + .02 * rand() : .852 + .27 * rand());
      const drag = (palm ? 1.5 : 1.96) + rand() * .32;
      const force = speed / (1 - Math.exp(-drag));
      let dx = Math.cos(angle), dy = Math.sin(angle);
      if (ring) {
        dy *= core ? .9 : .61;
        const a = core ? -slant : slant;
        [dx, dy] = [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
      }
      const star = {
        vx: dx * force, vy: dy * force, drag,
        drop: (palm ? .73 : rain ? .521 : .245) + .125 * rand(),
        wind: (rand() - .26) * .072,
        delay: rand() * .047 + (core ? .085 : 0),
        life: (palm ? 1.68 : rain ? 2.02 : ring ? 1.12 : 1.21) + rand() * .67 - (core ? .21 : 0),
        tail: (palm ? .78 : rain ? .8 : ring ? .135 : .255) * (.74 + rand() * .67),
        tint: pearl ? white : colorset[core ? 1 : 0],
        width: (.67 + rand() * .7) * (pearl ? 1.24 : 1), phase,
        embers: !core && !ring && (heavy || i % 2 === 0),
        flare: pearl || i % 14 === 1
      };
      stars.push(star);
      if (size > (accent ? .71 : .84) && !ring && !rain && i % (accent ? 18 : 24) === 2) {
        const t = .73 + rand() * .28;
        const d = 1 - Math.exp(-drag * t), fall = t - d / drag;
        const bits = [];
        for (let j = 0; j < 15; j++) {
          const angle = turn + tau * j / 15, v = .085 + rand() * .176;
          bits.push({x: Math.cos(angle) * v, y: Math.sin(angle) * v, life: .31 + rand() * .37});
        }
        pops.push({at: t + star.delay, x: star.vx * d + star.wind * fall, y: star.vy * d + star.drop * fall, bits});
      }
    }
    return {stars, pops, heavy, colorset};
  }

  function score(duration, accent = false) {
    const shots = [], rand = rng(20271231);
    const add = (at, x, y, size, kind, color, start) => {
      const seed = Math.floor(rand() * 4294967296);
      const lift = Math.min(.69 + .32 * rand(), Math.max(.48, at));
      const origin = start ?? Math.min(.94, Math.max(.06, x + (rand() - .5) * .33));
      shots.push({at, x, y, size, kind, color, seed, lift, origin, accent});
    };
    function pair(t, x, y, size, kind, a, b = a, delay = .095) {
      add(t, x, y, size, kind, a, .22);
      add(t + delay, 1 - x, y, size, kind, b, .78);
    }
    if (accent) {
      pair(.65, .151, .265, .8, 'peony', 1, 2, .4);
      pair(1.38, .235, .215, .646, 'willow', 6, 0, .16);
    } else {
      // The first frame is a composed bouquet, including on late joins.
      pair(-1.23, .316, .235, .82, 'willow', 0, 6, .12);
      add(-.76, .50, .214, 1.07, 'willow', 0);
      pair(-.56, .16, .303, 1.19, 'peony', 1, 2, .1);
      pair(-.345, .362, .163, .725, 'dahlia', 4, 3, .065);

      // The shell timing is independent of screen shape. Each five-second
      // passage has its own colour pair, launch direction and rising arc.
      const pairs = [[1,2],[4,3],[5,2],[7,4],[2,3],[1,5],[4,2],[3,1],[5,4],[7,2],[1,3]];
      function sweep(t, reverse, palette, low, step, kind) {
        for (let j = 0; j < 7; j++) {
          const f = (reverse ? 6 - j : j) / 6, bow = Math.sin(f * Math.PI);
          add(t + step * j, .087 + .826 * f, low - .154 * bow,
            .54 + .21 * bow, kind, palette[j % palette.length], .22 + .56 * f);
        }
      }
      const end = Math.max(0, duration - Math.min(7.5, duration * .39));
      for (let i = 0, t = .08; t < end; i++, t += 5) {
        const [a, b] = pairs[i % pairs.length], reverse = i % 2 === 1;
        const high = .185 + rand() * .053;
        const side = .169 + rand() * .064;
        // Overlapping gold layers remain visible underneath the changing
        // colours, first as a pair at the flanks, then up over the cupola.
        pair(t + .38, .325, .243, .95, 'willow', 0, 0, .115);
        add(t + 2.034, .5, high, 1.19, 'willow', 6, .3);
        pair(t + 3.64, side, .269, 1.01, 'willow', 0, 6, .16);
        if (i % 4 === 0) {
          pair(t, .113, .367, .782, 'palm', b, a);
          pair(t + .842, .211, .258, 1.228, 'dahlia', a, b, .133);
          sweep(t + 1.38, i % 8 === 0, [b, a, 0, b], .373, .204, 'peony');
          pair(t + 2.822, .311, high, .988, 'orbit', b, a);
          pair(t + 3.22, .116, .328, .784, 'palm', a, b);
          pair(t + 4.36, .332, high, 1.132, 'peony', a, b, .11);
          add(t + 4.817, .497, .281, .673, 'dahlia', 4, .72);
        } else if (i % 4 === 1) {
          sweep(t, reverse, [a, b, 6], .357, .205, 'orbit');
          pair(t + 1.339, .173, .271, 1.262, 'peony', b, a, .16);
          pair(t + 1.915, .354, high, .802, 'palm', a, b);
          pair(t + 2.53, .26, .311, 1.191, 'dahlia', a, b, .18);
          sweep(t + 3.067, !reverse, [b, a, 0, 2], .35, .229, 'peony');
          add(t + 4.68, .5, .178, .881, 'orbit', 1, .24);
        } else if (i % 4 === 2) {
          for (let j = 0; j < 4; j++) {
            pair(t + j * .481, .11 + .095 * j, .362 - .056 * j,
              .615 + .094 * j, j % 2 ? 'orbit' : 'peony', a, b, .054);
          }
          pair(t + 1.96, side, .255, 1.26, 'dahlia', b, a, .158);
          for (let j = 0; j < 3; j++) {
            pair(t + 2.61 + .382 * j, .347 - .117 * j, .218 + .065 * j,
              .889 - .09 * j, 'palm', j % 2 ? b : a, j % 2 ? a : b);
          }
          add(t + 3.97, .5, high, 1.136, 'peony', a, .76);
          pair(t + 4.38, .291, .269, .938, 'orbit', b, a, .178);
        } else {
          pair(t, .136, .299, .885, 'peony', b, a, .114);
          add(t + .624, .52, high, 1.08, 'orbit', a);
          pair(t + 1.055, .267, .262, 1.176, 'palm', b, a, .158);
          pair(t + 1.623, .124, .349, .75, 'peony', a, b);
          sweep(t + 2.127, i % 8 === 3, [b, 6, a], .358, .233, 'dahlia');
          pair(t + 3.92, .31, .253, 1.17, 'peony', a, b, .174);
          pair(t + 4.63, .14, .311, .716, 'orbit', b, a);
        }
      }
      // The last volleys accelerate, then resolve into a gold curtain.
      for (let i = shots.length - 1; i >= 0; i--) if (shots[i].at >= end) shots.splice(i, 1);
      const beat = (duration - end) / 7.5, f = u => end + u * beat;
      sweep(f(0), false, [1, 0, 2, 4], .354, .175 * beat, 'peony');
      pair(f(.417), .225, .242, 1.028, 'willow', 0, 0);
      pair(f(1.252), .167, .318, 1.056, 'dahlia', 5, 2);
      add(f(1.66), .5, .204, 1.28, 'willow', 6);
      pair(f(1.877), .317, .203, .933, 'orbit', 3, 1);
      sweep(f(2.306), true, [4, 2, 7, 6], .361, .188 * beat, 'peony');
      pair(f(2.98), .233, .24, 1.18, 'willow', 0, 0);
      pair(f(3.689), .135, .327, .824, 'palm', 1, 2);
      pair(f(4.154), .333, .245, 1.021, 'dahlia', 3, 4);
      add(f(4.593), .5, .212, 1.12, 'peony', 6);
      pair(f(4.824), .151, .31, 1.09, 'peony', 2, 1);
      pair(f(5.23), .337, .223, 1.062, 'willow', 0, 0);
      add(f(5.546), .5, .187, 1.22, 'willow', 6);
      pair(f(5.788), .144, .312, 1.062, 'willow', 0, 0);
      pair(f(6.15), .276, .297, .764, 'palm', 6, 6);
      if (duration === 120) {
        // Crossing fans accelerate into a full-width gold canopy.
        for (let i = 0; i < 6; i++) {
          const t = duration - 24 + 5.1 * i - .31 * i * i;
          sweep(t, i % 2 === 0, [1, 6, 2, 0], .409, .19 - .016*i, 'palm');
          pair(t + 1.24, .18 + .025*i, .206, 1.24, 'peony', 4, 6);
        }
        sweep(f(3.89), false, [0, 6, 4], .38, .108, 'orbit');
        sweep(f(4.06), true, [6, 1, 2], .435, .108, 'peony');
        for (let i = 0; i < 4; i++) {
          pair(f(5.46 + .24*i), .086 + .102*i, .31 - .042*i, .91 + .09*i, 'willow', 0, 6, .04);
        }
        add(f(6.38), .5, .21, 1.52, 'dahlia', 6);
      }
      add(f(6.323), .5, .25, .717, 'orbit', 0);
    }
    return shots.sort((a, b) => a.at - b.at);
  }

  function comet(ctx, s, age, w, h, p, opacity, cx, cy) {
    const u = 1 + age / s.lift, x = w * s.origin, y = h * (s.accent ? .72 : .635);
    const dx = cx - x, dy = cy - y;
    const yy = t => y + t * (1.61 - .61 * t) * dy;
    const head = Math.min(1, u), hx = x + dx * head, hy = yy(head);
    const intensity = opacity * sat(u * 5) * sat((1.22 - u) / .22);
    ctx.fillStyle = gold;
    const tick = Math.floor(u * 128);
    for (let j = 1; j < 49; j++) {
      const t = (tick - j) / 128;
      if (t < 0) break;
      if (t > 1) continue;
      const lag = u - t, z = p * (1.84 - 2.7 * lag);
      ctx.globalAlpha = intensity * sat(1 - lag * 2.65);
      ctx.fillRect(x + dx * t + Math.sin(t * 1593) * lag * p * 28, yy(t) + lag * lag * h * .245, z, z * 1.53);
    }
    if (u > 1) return;
    for (let i = 0; i < 3; i++) {
      const t = Math.max(0, u - .241 + .071 * i), m = (u + t) / 2;
      ctx.strokeStyle = i === 2 ? white : gold;
      ctx.globalAlpha = intensity * (.203 + .387 * i);
      ctx.lineWidth = p * (i === 0 ? 5.06 : i === 1 ? 2.41 : 1.29);
      ctx.beginPath();
      ctx.moveTo(x + dx * t, yy(t));
      ctx.quadraticCurveTo(x + dx * m, 2 * yy(m) - (hy + yy(t)) / 2, hx, hy);
      ctx.stroke();
    }
    light(ctx, hx, hy, p * 16, gold, intensity);
  }

  function burst(ctx, s, age, x, y, r, p, height, opacity, compact) {
    const {stars, pops, heavy, colorset} = s.data || (s.data = loadShot(s));
    const [hue, , fragment] = colorset;
    light(ctx, x, y, r * (.95 + age * .34), hue, (s.accent ? .46 : .312) * sat(1 - age * .59) * opacity, false);
    light(ctx, x, y, p * 42 + age * 68, white, Math.exp(-age * 7.9) * opacity);
    for (let i = 0; i < stars.length; i++) {
      if (compact && i % 5 < 2) continue;
      const a = stars[i], t = age - a.delay;
      if (t < 0 || t >= a.life) continue;
      // Exact linear drag plus gravity and wind at three sample times.
      // A quadratic through those positions gives a smooth, bowing trail.
      const head = 1 - Math.exp(-a.drag * t), fall = t - head / a.drag;
      const hx = x + r * (a.vx * head + a.wind * fall), hy = y + r * (a.vy * head + a.drop * fall);
      const fade = opacity * sat(((s.accent ? .719 : .606) - hy / height) * (s.accent ? 12 : 14)) * sat((a.life - t) * 2.52) * sat(t * 7.3);
      if (fade < .008) continue;
      const z = p * a.width, heat = fade * (.865 + .135 * Math.sin(a.phase + t * 24));
      const prev = Math.max(0, t - a.tail);
      const tail = 1 - Math.exp(-a.drag * prev), drop = prev - tail / a.drag;
      const tx = x + r * (a.vx * tail + a.wind * drop), ty = y + r * (a.vy * tail + a.drop * drop);
      const mid = (prev + t) / 2;
      const u = 2 * (1 - Math.exp(-a.drag * mid)) - .5 * (head + tail), v = mid - u / a.drag;
      const mx = x + r * (a.vx * u + a.wind * v), my = y + r * (a.vy * u + a.drop * v);
      ctx.strokeStyle = a.tint;
      ctx.lineWidth = z * (heavy ? 1.05 : 1.36);
      ctx.globalAlpha = heat * (heavy ? .61 : .78);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(mx, my, hx, hy);
      ctx.stroke();
      if (!compact && i % 3 === 0 && t > .15) {
        ctx.globalAlpha = heat * .248;
        ctx.lineWidth = z * 3.4;
        ctx.beginPath();
        ctx.moveTo((tx + 2 * mx + hx) * .25, (ty + 2 * my + hy) * .25);
        ctx.quadraticCurveTo((mx + hx) / 2, (my + hy) / 2, hx, hy);
        ctx.stroke();
      }
      if (a.embers) {
        // Sparks detach at fixed time intervals, float down and cool.
        ctx.fillStyle = heavy ? (i % 2 ? gold : white) : fragment;
        const rate = compact ? 12 : 18;
        const tick = Math.floor(t * rate + a.phase), count = heavy ? (compact ? 7 : 12) : 5;
        for (let j = 0; j < count; j++) {
          const b = (tick - j - a.phase) / rate;
          if (b < .064) break;
          const lag = t - b, d = 1 - Math.exp(-a.drag * b), g = b - d / a.drag;
          const jitter = Math.sin((tick - j) * 35.61 + a.phase);
          const bx = x + r * (a.vx * d + a.wind * g + lag * (.027 + .057 * jitter));
          const by = y + r * (a.vy * d + a.drop * g + lag * lag * .327);
          const power = 1 - lag * rate / count;
          const size = z * (.77 + 1.25 * power);
          ctx.globalAlpha = fade * power * (.7 + .3 * Math.cos(lag * 29 + a.phase));
          ctx.fillRect(bx, by, size, size * (1.12 + lag));
        }
      }
      light(ctx, hx, hy, z * (a.flare ? 10.8 : 7.32), a.tint, heat);
      if (a.flare) {
        ctx.fillStyle = white;
        ctx.globalAlpha = heat * (.515 + .412 * Math.sin(a.phase + t * 11));
        ctx.fillRect(hx - z * 3, hy - z * .45, z * 6, z * .9);
        ctx.fillRect(hx - z * .42, hy - z * 4, z * .84, z * 8);
      }
    }
    for (const pop of pops) {
      const t = age - pop.at;
      if (t < 0 || t > .68) continue;
      const d = r * (1 - Math.exp(-4.98 * t));
      const bx = x + r * pop.x * (1 + .18 * t), by = y + r * (pop.y * (1 + .18 * t) + t * t * .412);
      const fade = opacity * sat(((s.accent ? .689 : .568) - by / height) * 12);
      light(ctx, bx, by, p * 19 + t * 43, fragment, fade * Math.exp(-t * 8));
      ctx.strokeStyle = fragment;
      ctx.lineWidth = p;
      for (let i = 0; i < pop.bits.length; i += compact ? 2 : 1) {
        const f = pop.bits[i], heat = fade * sat((f.life - t) * 4.6);
        if (heat < .02) continue;
        const px = bx + d * f.x, py = by + d * f.y;
        ctx.globalAlpha = heat;
        ctx.beginPath();
        ctx.moveTo(px - p * 14 * f.x, py - p * 14 * (f.y + .31 * t));
        ctx.lineTo(px, py);
        ctx.stroke();
        light(ctx, px, py, p * 5.47, fragment, heat);
      }
    }
  }

  let main, durationKey;
  const accent = score(4, true);
  function playlist(duration) {
    if (duration !== durationKey) {
      main = score(duration);
      durationKey = duration;
    }
    return main;
  }
  function draw(ctx, w, h, t, duration, quiet, small) {
    if (!(w > 0 && h > 0 && t >= 0 && t < duration && Number.isFinite(duration))) return;
    const shots = small ? accent : playlist(duration);
    const opacity = ctx.globalAlpha * sat((duration - t) * (small ? 3 : 2));
    const narrow = sat((1.32 - w / h) * 1.2);
    const base = small ? Math.min(h * .254, w * .26) : Math.min(h * .214, w * .247);
    const p = Math.max(.7, Math.min(2.8, Math.sqrt(base / 129)));
    const compact = Math.min(w, h) < 535 || (w * h > 3600000);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    // A still, fully blossomed bouquet for reduced-motion displays.
    const time = quiet ? (small ? 1.86 : .013) : t;
    for (const s of shots) {
      const age = time - s.at;
      if (age < -1.05) break;
      if (age > 2.76) { s.data = null; continue; }
      if (age < -s.lift) continue;
      // Portrait spectators see a taller, tiered arch: high over the tank
      // at centre, low down the wings. Keep all centres clear of the edges.
      const r = small ? base * s.size : Math.min(base * s.size, w * (.114 + .575 * Math.min(s.x, 1 - s.x)));
      const x = small ? s.x * w : Math.max(1.02 * r, Math.min(w - 1.02 * r, s.x * w));
      const y = small ? s.y * h : Math.max((s.kind === 'palm' ? 1.06 : .96) * r + .016 * h,
        h * (s.y + narrow * (.259 * Math.abs(.5 - s.x) - .046)));
      const scale = small ? p : p * (.71 + .25 * Math.min(1, s.size));
      const alpha = small ? opacity : opacity * (.928 - .156 * narrow);
      if (!quiet && age < .2 && s.at > 0) comet(ctx, s, age, w, h, scale, alpha, x, y);
      if (age >= 0) burst(ctx, s, age, x, y, r, scale, h, alpha, compact);
    }
    ctx.restore();
  }
  window.pyroCues = duration => Number.isFinite(duration) && duration > 0 ? playlist(duration).map(s => s.at) : [];
  window.drawPyro = (ctx, w, h, elapsed, duration, quiet) => draw(ctx, w, h, elapsed, duration, quiet, false);
  window.drawAccent = (ctx, w, h, elapsed, quiet) => draw(ctx, w, h, elapsed, 4, quiet, true);
})();
