// Independent Canvas 2D path for browsers and WebViews without WebGL2.
// Shares the exact field art, simulation snapshots and controller semantics.
import { villageName } from './village.js';
import { edge, turf } from './stadium.js';

const dark = '#111519',
  cream = '#fafbfa',
  yellow = '#f7f615';
const seats = ['#f7f615', '#39edff', '#fe667e', '#9eff63'];
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export function overhead(canvas) {
  const c = canvas.getContext('2d');
  let grass, host;
  let w,
    h,
    cx,
    cy,
    scale,
    prevT = -1,
    wasReplay = false;
  const X = (x) => w / 2 + (x - cx) * scale;
  const Y = (y) => h / 2 + (cy - y) * scale * 0.849;
  function box(x, y, b, d, color) {
    c.fillStyle = color;
    c.fillRect(x, y, b, d);
  }
  function oval(x, y, rx, ry, color, stroke = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (stroke) {
      c.strokeStyle = dark;
      c.lineWidth = stroke;
      c.stroke();
    }
  }
  function text(str, x, y, size, max, color, stroke = 0) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 ' + size + 'px "Arial Black", Arial, sans-serif';
    if (stroke) {
      c.lineJoin = 'round';
      c.lineWidth = stroke;
      c.strokeStyle = dark;
      c.strokeText(str, x, y, max);
    }
    c.fillStyle = color;
    c.fillText(str, x, y, max);
  }
  function patch(kit, x, y, d) {
    if (kit.logo?.naturalWidth) {
      const ratio = d / Math.max(kit.logo.naturalWidth, kit.logo.naturalHeight);
      const a = kit.logo.naturalWidth * ratio,
        b = kit.logo.naturalHeight * ratio;
      c.drawImage(kit.logo, x - a / 2, y - b / 2, a, b);
    } else text(kit.short, x, y + 0.02, d * 0.57, d, cream, d * 0.085);
  }
  function ball(x, y, r, tilt) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(r, r);
    oval(0, 0, 0.52, 0.31, '#954726', 0.073);
    for (const s of [-1, 1]) box(s * 0.301 - 0.049, -0.218, 0.087, 0.431, cream);
    box(-0.17, -0.071, 0.34, 0.047, cream);
    for (let j = -1; j <= 1; j++) box(j * 0.113 - 0.024, -0.128, 0.048, 0.16, cream);
    c.restore();
  }
  function field(s, kits) {
    if (!grass || host !== kits[0].hostLogo) {
      host = kits[0].hostLogo;
      grass?.dispose();
      grass = turf(host);
    }
    box(0, 0, w, h, dark);
    const x = X(-32),
      y = Y(114),
      width = scale * 64,
      height = scale * 0.849 * 128;
    c.drawImage(grass.image, x, y, width, height);
    // A continuous ribbon of fans and a contrasting padded sideline.
    const step = scale * 0.9;
    for (const sign of [-1, 1]) {
      const side = X(32 * sign);
      const kit = kits[sign === 1 ? 1 : 0];
      if (side * sign > (sign > 0 ? w : 0)) continue;
      for (let j = 0; j < 17; j++) {
        const px = sign > 0 ? side + (j + 1) * step : side - (j + 2) * step;
        if (px < -step || px > w) continue;
        for (let i = 0; i <= h / step + 1; i++) {
          const hue = (i * 13 + j * 5 + i * j) % 7,
            py = (Y(0) % step) + i * step;
          box(
            px,
            py,
            step * 0.76,
            step * 0.76,
            [kit.trim, '#8498b7', kit.jersey, '#2a5791', cream, '#e44920', '#45536e'][hue],
          );
          box(px + step * 0.12, py - step * 0.083, step * 0.52, step * 0.33, '#b98a66');
        }
      }
      box(side - 0.12 * scale, 0, 0.24 * scale, h, yellow);
    }
    for (const end of [10, -110]) {
      const post = Y(-end);
      if (post < -scale || post > h + 10 * scale) continue;
      box(X(0) - 0.123 * scale, post - 2.3 * scale, 0.246 * scale, 2.3 * scale, yellow);
      box(X(-3), post - 2.3 * scale, scale * 6, 0.2 * scale, yellow);
      for (const sign of [-1, 1])
        box(X(sign * 3) - 0.1 * scale, post - scale * 7, 0.2 * scale, scale * 4.9, yellow);
      for (const a of [0, 10])
        for (const sign of [-1, 1]) {
          const p = Y((end === 10 ? -1 : 1) * a + (end === 10 ? 0 : 100));
          box(X(sign * edge) - 0.171 * scale, p - 0.48 * scale, 0.342 * scale, 0.49 * scale, '#ff510b');
        }
    }
    box(X(-edge), Y(s.los), edge * 2 * scale, Math.max(2, scale * 0.12), '#28beff');
    box(X(-edge), Y(s.target), edge * 2 * scale, Math.max(3, scale * 0.194), yellow);
  }

  function athlete(s, p, kit, replay) {
    const seat = s.controls.indexOf(p.id);
    const x = X(p.x),
      y = Y(p.y),
      t = s.playTime;
    const carrying = s.carrier === p.id && !s.flight && s.end?.kind !== 'incomplete';
    const moving = Math.hypot(p.vx, p.vy) > 0.56;
    const attacking = moving ? p.vy >= 0 : p.team === s.off;
    const facing =
      p.spin > 0 ? (Math.cos((p.spin / 0.48) * Math.PI * 2) < 0 ? attacking : !attacking) : !attacking;
    const bob = moving ? Math.sin(t * 17 + p.id * 2.3) : 0;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    oval(0.091, 0.078, p.down ? 1.62 : 1.24, 0.582, 'rgba(0,12,28,.49)');
    if (!replay && (seat >= 0 || carrying)) {
      oval(0, 0, 1.42, 0.829, seat >= 0 ? seats[seat] : yellow, 0.094);
      oval(0, 0, 1.21, 0.637, carrying ? '#56311a' : dark);
    }
    c.translate(0, -p.z * 0.725 - Math.abs(bob) * 0.133);
    if (p.boost || p.fire) {
      for (let i = 0; i < (p.fire ? 19 : 8); i++) {
        const f = (t * 2.82 + i * 0.272) % 1,
          a = i * 4.833;
        const r = (1 - f) * 0.218;
        oval(
          Math.sin(a) * 1.03 - p.vx * f * 0.171,
          -0.7 + Math.cos(a) * 0.576 + p.vy * f * 0.143 - (p.fire ? f * 1.75 : 0),
          r,
          r * 1.571,
          p.fire ? ['#f43d21', yellow, cream][i % 3] : cream,
        );
      }
    }
    if (p.down || p.dive) {
      c.translate(0, -0.69);
      c.rotate((p.vx < 0 ? -1 : 1) * (p.down ? 1.53 : 1.16));
      c.translate(0, 1.018);
    } else c.rotate(clamp(p.vx * 0.013, -0.17, 0.17));
    for (const dir of [-1, 1]) {
      const stride = dir * bob * 0.247;
      oval(dir * 0.327, stride - 0.14, 0.256, 0.223, dark);
      oval(dir * 0.322, stride - 0.435, 0.309, 0.34, kit.pants, 0.063);
      box(dir * 0.461 - 0.072, stride - 0.635, 0.144, 0.387, kit.helmetTrim);
      oval(dir * 0.903, -1.064 - stride, 0.313, 0.493, kit.jersey, 0.074);
      box(dir * 0.884 - 0.298, -1.083 - stride, 0.596, 0.118, kit.trim);
      box(dir * 0.884 - 0.267, -0.927 - stride, 0.534, 0.046, kit.ink);
      if (replay) text(p.number, dir * 0.905, -1.285 - stride, 0.28, 0.38, kit.ink);
      oval(dir * 0.928, -0.732 - stride, 0.243, 0.241, kit.trim, 0.061);
    }
    oval(0, -1.041, 0.777, 0.666, kit.jersey, 0.088);
    box(-0.51, -0.584, 1.02, 0.092, kit.trim);
    if (facing) patch(kit, 0, -0.954, kit.id === 'millstadt-ems' ? 1.26 : 1.04);
    else text(p.number, 0, -0.884, 0.625, 1.035, kit.ink);
    if (carrying) ball(0.783, -0.677, 0.855, -0.853);
    const lean = p.spin ? Math.sin((p.spin / 0.48) * Math.PI * 2) : clamp(p.vx / 9, -1, 1);
    c.translate(lean * 0.173, -1.911);
    oval(0, 0, 0.728, 0.691, kit.helmet, 0.091);
    c.save();
    c.clip();
    box(lean * 0.37 - 0.088, -0.725, 0.176, 1.48, kit.helmetTrim);
    if (Math.abs(lean) > 0.23) patch(kit, -Math.sign(lean) * 0.199, -0.1, 0.687);
    oval(-0.321, -0.388, 0.219, 0.087, 'rgba(255,255,255,.42)');
    c.restore();
    if (facing) {
      oval(0.146 * lean, 0.226, 0.636, 0.304, dark);
      oval(0.146 * lean, 0.159, 0.559, 0.108, '#4997ad');
      box(0.146 * lean - 0.5, 0.404, 1, 0.073, '#c2cdd4');
    }
    c.restore();
  }

  function badge(p, tag, color, above, used) {
    const r = clamp(h * 0.024, 13, 23);
    const x = clamp(X(p.x), r + 4, w - r - 4);
    let y = Y(p.y) + (above ? -scale * (2.829 + p.z * 0.725) - r : scale * 0.915 + r);
    y = clamp(y, h * 0.14 + r, h * 0.847 - r);
    for (const [a, b] of used)
      if (Math.abs(a - x) < 2 * r && Math.abs(b - y) < 2 * r) y += y < h * 0.5 ? 2 * r : -2 * r;
    used.push([x, y]);
    oval(x, y, r, r, color, r * 0.174);
    text(tag, x, y + 1, r * 1.29, r * 1.48, dark);
  }
  // The 2D fallback shares the same Tin Man lettering. Cache the scene once
  // for the brief introduction, then release it on the first field frame.
  let skyline, skyLogo;
  function openingView(logo, t) {
    if (!skyline || skyLogo !== logo) {
      skyLogo = logo;
      skyline = document.createElement('canvas');
      skyline.width = 1800;
      skyline.height = 900;
      const g = skyline.getContext('2d');
      function rect(x, y, width, height, color) {
        g.fillStyle = color;
        g.fillRect(x, y, width, height);
      }
      function line(x, y, b, d, size, color) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(b, d);
        g.strokeStyle = color;
        g.lineWidth = size;
        g.stroke();
      }
      const dusk = g.createLinearGradient(0, 0, 0, 680);
      dusk.addColorStop(0, '#374e71');
      dusk.addColorStop(0.58, '#f49771');
      dusk.addColorStop(1, '#ffe78c');
      rect(0, 0, 1800, 900, dusk);
      for (let i = 0; i < 90; i++) {
        g.fillStyle = '#374049';
        g.beginPath();
        g.arc(20 * i, 540 + 29 * Math.sin(i * 0.37), 65 + (i % 5) * 5, 0, Math.PI * 2);
        g.fill();
      }
      rect(0, 548, 1800, 352, '#232635');
      for (let i = 0; i < 18; i++) {
        const x = i * 100,
          y = 498 + ((i * 23) % 96);
        rect(x, y, 100, 266, i % 2 ? '#954336' : '#79372c');
        rect(x, y, 100, 7, '#ffdbab');
        for (let j = 0; j < 3; j++) rect(x + 8 + j * 34, y + 23, 18, 37, '#ffa466');
      }
      const metal = '#cdd8da';
      for (const sign of [-1, 1]) {
        line(1160 + 99 * sign, 329, 1160 + 145 * sign, 716, 11, metal);
        for (let j = 0; j < 3; j++) {
          const y = 373 + 103 * j,
            d = 106 + j * 12;
          line(1160 + d * sign, y, 1160 - (d + 12) * sign, y + 103, 5, metal);
          line(1160 - d, y, 1160 + d, y, 4, metal);
        }
      }
      rect(1149, 342, 22, 363, '#90a1a6');
      g.fillStyle = '#879aa9';
      g.beginPath();
      g.arc(1160, 330, 109, 0, Math.PI);
      g.fill();
      const silver = g.createLinearGradient(1049, 0, 1271, 0);
      silver.addColorStop(0, '#8291a3');
      silver.addColorStop(0.82, '#fcf8ec');
      silver.addColorStop(1, '#b8c9cc');
      rect(1049, 75, 222, 265, silver);
      g.beginPath();
      g.moveTo(1037, 75);
      g.lineTo(1160, 24);
      g.lineTo(1283, 75);
      g.fillStyle = '#b3c3cd';
      g.fill();
      rect(1038, 74, 245, 8, '#72808f');
      rect(1036, 335, 248, 8, '#5a6971');
      rect(1036, 302, 248, 3, '#90979b');
      for (let i = -4; i <= 4; i++) rect(1158 + 30 * i, 302, 4, 33, '#818b96');
      g.save();
      g.translate(1160 - 1024 * 0.248, 73);
      g.scale(0.248, 0.361);
      villageName(g, logo);
      g.restore();
      for (const x of [500, 865]) rect(x, 391, 19, 321, '#171924');
      rect(451, 225, 492, 218, '#101721');
      rect(459, 233, 476, 62, yellow);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 46px Arial,sans-serif';
      g.fillStyle = dark;
      g.fillText('MILLSTADT EMS', 697, 268, 442);
      g.font = '900 75px Arial,sans-serif';
      g.fillStyle = cream;
      g.fillText('TIN MAN FIELD', 697, 367, 442);
      rect(0, 708, 1800, 192, '#106c4a');
      rect(0, 700, 1800, 12, cream);
    }
    const r = Math.max(w / 1800, h / 900) * (1 + 0.048 * t);
    const crop = Math.max(w - 1800 * r, w / 2 - (w < h ? 1150 : 850) * r);
    c.drawImage(skyline, Math.min(0, crop), 0, 1800 * r, 900 * r);
  }
  function render(s, kits, dt, replay = false, opening = null) {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    const ratio = Math.min(1.8, window.devicePixelRatio || 1, Math.sqrt(2100000 / (w * h)));
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (opening !== null) return openingView(kits[0].hostLogo, opening);
    skyline = null;
    const cut = prevT < 0 || prevT > s.playTime || replay !== wasReplay || s.phase === 'pick';
    prevT = s.playTime;
    wasReplay = replay;
    const k = cut ? 1 : clamp((dt || 1 / 60) * 11, 0, 1);
    const wide = s.canPass || s.exchange || s.flight;
    const nextScale = Math.min(w / (replay ? 16 : wide ? 39 : 28), h / (replay ? 13 : wide ? 26 : 22));
    const input = s.flight ? s.ball : s.players[s.carrier];
    const x = replay ? input.x : clamp(input.x, -20, 20),
      y = input.y + (replay ? 1.04 : wide ? 6 : 4.15);
    scale = cut ? nextScale : scale + (nextScale - scale) * k;
    cx = cut ? x : cx + (x - cx) * k;
    cy = cut ? y : cy + (y - cy) * k;
    field(s, kits);
    const sorted = s.players.slice().sort((a, b) => b.y - a.y);
    for (const p of sorted) athlete(s, p, kits[p.team], replay);
    if (s.flight || s.end?.kind === 'incomplete') {
      const x = X(s.ball.x),
        y = Y(s.ball.y),
        z = s.ball.z;
      oval(x, y, scale * 0.487, scale * 0.231, 'rgba(0,0,0,.46)');
      if (s.flight) {
        const f = s.flight,
          r = s.players[f.id];
        for (let i = 1; i < 11; i++) {
          const a = (f.elapsed - i * 0.012) / f.duration;
          if (a < 0) break;
          const rad = scale * (0.173 - i * 0.013);
          const alt = 1.5 + 4 * a * (1 - a) * (1.4 + f.duration * 4);
          oval(
            X(f.x + (r.x - f.x) * a),
            Y(f.y + (r.y - f.y) * a) - scale * alt * 0.65,
            rad,
            rad,
            i < 6 ? cream : yellow,
          );
        }
      }
      ball(x, y - scale * z * 0.65, scale * (1.052 + z * 0.064), s.playTime * 12);
    }
    if (s.hit && s.hit.age < 0.354) {
      const { x, y, age, big } = s.hit;
      const u = age / 0.38;
      for (let i = 0; i < 17; i++) {
        const a = i * 2.644;
        oval(
          X(x) + Math.cos(a) * scale * (1 + u * 3),
          Y(y) - scale + Math.sin(a) * scale * (1 + u * 3),
          scale * 0.165,
          scale * 0.174,
          i % 3 ? yellow : cream,
        );
      }
      if (big) text('WHAM!', X(x), Y(y) - scale * (3 + u), scale * 1.66, scale * 6, yellow, scale * 0.266);
    }
    if (!replay && s.phase === 'live' && !s.end) {
      const used = [];
      if (s.canPass)
        for (let i = 0; i < 3; i++) badge(s.players[s.off * 7 + i + 1], 'ABC'[i], cream, true, used);
      s.controls.forEach((id, i) => {
        if (s.players[id]) badge(s.players[id], 'P' + (i + 1), seats[i], false, used);
      });
    }
  }
  return { render, dispose: () => grass?.dispose() };
}
