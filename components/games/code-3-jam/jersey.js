import * as T from 'three';
import { fitMark } from './kits.js';

const tau = Math.PI * 2;
const columns = 64;
const rows = 22;
const W = 1536,
  H = 680;
const ground = -0.118;
const inkY = (y) => Math.round(636 - (y - ground) * 764);
const smooth = (n) => (n <= 0 ? 0 : n >= 1 ? 1 : n * n * (3 - 2 * n));

// One continuous pattern from left armhole around the front and back.
// Everything, including the crest and lettering, shares the fabric UVs.
function knit(kit, number) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const { ink, accent, trim, body, style, variant } = kit;
  const color = trim === body ? ink : trim;
  c.fillStyle = body;
  c.fillRect(0, 0, W, H);
  function poly(fill, points) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  // The side panels meet at each armhole. They remain visible in profile
  // when a player is running up the court.
  for (const x of [0, 768, 1536]) {
    c.save();
    c.translate(x, 0);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const broad = variant === 2 ? 29 : 0;
      if (style === 0) {
        poly(trim, [
          [0, 0],
          [162 + broad, 0],
          [123, 321],
          [153 + broad, 485],
          [84, 610],
          [0, 610],
        ]);
        poly(accent, [
          [0, 363],
          [120, 293],
          [123, 324],
          [0, 406],
        ]);
        poly(body, [
          [0, 413],
          [128, 346],
          [132, 367],
          [0, 449],
        ]);
        poly(ink, [
          [0, 447],
          [132, 376],
          [134, 389],
          [0, 470],
        ]);
        poly(ink, [
          [107, 334],
          [119, 320],
          [147 + broad, 486],
          [79, 603],
          [67, 598],
          [133 + broad, 482],
        ]);
      } else if (style === 1) {
        poly(trim, [
          [0, 0],
          [129 + broad, 0],
          [96, 285],
          [153 + broad, 379],
          [104, 580],
          [0, 588],
        ]);
        for (let k = 0; k < 3; k++) {
          let y = 303 + k * 81;
          poly(k === 1 ? ink : accent, [
            [0, y],
            [106, y - 61],
            [116, y - 26],
            [0, y + 41],
          ]);
        }
        poly(accent, [
          [131 + broad, 424],
          [148 + broad, 414],
          [119, 597],
          [104, 597],
        ]);
      } else {
        poly(trim, [
          [0, 0],
          [155 + broad, 0],
          [99, 407],
          [126 + broad, 592],
          [0, 595],
        ]);
        poly(accent, [
          [84, 178],
          [116, 178],
          [86, 405],
          [110 + broad, 589],
          [82 + broad, 589],
          [56, 399],
        ]);
        poly(ink, [
          [30, 180],
          [43, 180],
          [19, 399],
          [44, 585],
          [28, 585],
          [4, 399],
        ]);
      }
      c.restore();
    }
    c.restore();
  }
  if (variant === 2) {
    c.save();
    c.globalAlpha = 0.12;
    for (let x = -610; x < W; x += 43)
      poly(ink, [
        [x, 610],
        [x + 11, 610],
        [x + 469, 0],
        [x + 456, 0],
      ]);
    c.restore();
  }
  const markX = W / 4,
    back = W * 0.75;
  // Preserve the original artwork's proportions at the center of the curved chest.
  const [w, h] = kit.logo ? fitMark(kit.logo.image, 411, 307) : [0, 0];
  const markY = inkY(0.256);
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  function letter(txt, x, y, size, max, border = 8) {
    c.font = '900 ' + size + 'px "Arial Black", Arial, sans-serif';
    c.lineWidth = border + 5;
    c.strokeStyle = kit.ink === '#ffffff' ? '#101828' : '#fff9ed';
    c.strokeText(txt, x, y, max);
    c.lineWidth = border;
    c.strokeStyle = color;
    c.strokeText(txt, x, y, max);
    c.fillStyle = ink;
    c.fillText(txt, x, y, max);
  }
  if (kit.logo) {
    c.save();
    c.shadowColor = '#081022cc';
    c.shadowBlur = 7;
    c.shadowOffsetY = 4;
    c.drawImage(kit.logo.image, markX - w / 2, markY - h / 2, w, h);
    c.restore();
  } else letter(kit.abbr, markX, markY, 115, 375);
  // Stitched front numerals opposite a small woven shoulder tab.
  letter(String(number), markX + 154, inkY(0.497), 54, 78, 4);
  const yoke = inkY(0.508);
  letter(kit.abbr, back, yoke, 70, 304, 5);
  letter(String(number), back, inkY(0.239), 332, 372, 14);
  c.restore();
  // Bound hems, two rows of seam stitching and a small woven size label.
  c.fillStyle = trim;
  c.fillRect(0, inkY(-0.029), W, 64);
  c.fillStyle = accent;
  c.fillRect(0, inkY(-0.024), W, 9);
  c.fillStyle = ink;
  c.fillRect(0, inkY(-0.066), W, 4);
  c.fillStyle = '#13182b';
  c.fillRect(515, 485, 53, 31);
  c.fillStyle = '#eee8dc';
  c.fillRect(521, 491, 41, 5);
  c.fillRect(521, 502, 23, 5);
  c.save();
  c.strokeStyle = 'rgba(255,255,255,.5)';
  c.lineWidth = 2;
  c.setLineDash([4, 4]);
  for (const y of [inkY(-0.006), inkY(-0.042)]) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  c.restore();
  // Fine perforation over fabric AND graphics, filtered by Three's mipmaps at game distance.
  c.fillStyle = 'rgba(0,4,15,.17)';
  for (let y = 35; y < 635; y += 7) for (let x = (y % 2) * 3; x < W; x += 8) c.fillRect(x, y, 2, 3);
  c.fillStyle = 'rgba(255,255,255,.14)';
  for (let y = 34; y < 634; y += 7)
    for (let x = ((y + 1) % 2) * 3; x < W; x += 8) c.fillRect(x, y, 2, 1);
  // The last UV strip belongs to the curved collar and arm binding.
  c.fillStyle = trim;
  c.fillRect(0, 640, W, 40);
  c.fillStyle = accent;
  c.fillRect(0, 644, W, 8);
  c.fillStyle = ink;
  c.fillRect(0, 659, W, 4);
  c.fillStyle = '#10121a55';
  c.fillRect(0, 671, W, 9);
  c.fillStyle = '#ffffff66';
  for (let x = 0; x < W; x += 9) c.fillRect(x, 648, 4, 2);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Parametric sleeveless shell. At the top the front and back meet across
// each shoulder, leaving a curved opening on either side and a scoop neck.
export function garment(torso, kit, number, index) {
  const points = [],
    uv = [],
    tri = [],
    colors = [],
    local = [];
  for (let i = 0; i <= columns; i++) {
    const theta = (i / columns - 0.25) * tau;
    const x = Math.sin(theta),
      z = Math.cos(theta);
    const side = x >= 0 ? 1 : -1,
      front = z > 0 ? 1 : -1;
    // Identical boundaries on each side keep the two shoulder straps joined.
    const arc = Math.abs((i % 32) - 16);
    const neck = arc < 5;
    const arm = arc > 9;
    let tx, ty, tz;
    if (neck) {
      const u = arc / 5;
      const round = Math.sqrt(Math.max(0, 1 - u * u));
      tx = side * 0.17 * u;
      ty = 0.683 - (front > 0 ? 0.16 : 0.068) * round;
      tz = front * (front > 0 ? 0.239 : 0.19) * round;
    } else if (arm) {
      const a = (Math.PI * (arc - 9)) / 7;
      tx = side * (0.3 + 0.058 * (1 - Math.cos(a)) * 0.5 - 0.024 * Math.sin(a));
      ty = 0.512 + 0.166 * Math.cos(a);
      tz = front * 0.166 * Math.sin(a);
    } else {
      const u = (arc - 5) / 4;
      tx = side * (0.17 + 0.13 * u);
      ty = 0.683 - 0.005 * u + 0.007 * Math.sin(Math.PI * u);
      tz = 0;
    }
    const notch = 0.032 * Math.pow(Math.abs(x), 22);
    const low = -0.099 + notch + 0.008 * Math.sin(theta * 5 + index);
    for (let row = 0; row <= rows + 4; row++) {
      const binding = row > rows;
      const band = Math.max(0, row - rows - 1);
      const t = Math.min(row / rows, 1);
      const y = low + (ty - 0.038 - low) * t + [0, 0.009, 0.038, 0.034][band];
      const radius =
        0.317 + 0.074 * smooth((y - 0.085) / 0.46) + 0.025 * (1 - smooth((y + 0.08) / 0.25));
      const depth = 0.213 + 0.042 * smooth((y - 0.055) / 0.44) + 0.019 * (1 - smooth((y + 0.08) / 0.29));
      const join = smooth((y - ty + 0.168) / 0.168);
      const seam = band === 3 ? -0.011 : band > 0 ? 0.005 : 0;
      const sx = x * radius * (1 - join) + tx * join + x * seam;
      const sz = z * depth * (1 - join) + tz * join + z * seam * (1 - join);
      const ease = 1 - join;
      const waist = 1 - smooth((y + 0.1) / 0.57);
      const pleat = Math.sin(7 * theta + 1.7 * t - 0.4 * index);
      const seamFold = Math.cos(12 * theta - 3 * t + index);
      const sideFold = (0.007 * pleat + 0.004 * seamFold) * (0.33 + 0.78 * waist);
      const seamY = [643, 652, 669, 678][band];
      uv.push(i / columns, 1 - (binding ? seamY : inkY(y)) / H);
      points.push(sx, y, sz);
      const shade = band === 3 ? 0.54 : 1 - 0.055 * (1 - pleat) * waist - 0.055 * Math.abs(x) ** 4;
      colors.push(shade, shade, shade);
      local.push({
        sx,
        sz,
        y,
        x,
        z,
        ease,
        waist,
        sideFold,
        crease: Math.sin(theta * 3 + 0.25 * index),
        bias: 0.5 * (x + 1),
      });
      if (i && row && row !== rows + 1) {
        const p = i * (rows + 5) + row;
        const q = p - rows - 5;
        tri.push(q - 1, p - 1, q, p - 1, p, q);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', pos);
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(tri);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.28, 0), 0.69);
  const material = new T.MeshLambertMaterial({
    map: knit(kit, number),
    vertexColors: true,
    side: T.DoubleSide,
  });
  const cloth = new T.Mesh(geometry, material);
  cloth.name = 'Jersey ' + number;
  torso.add(cloth);
  const mix = new T.Vector3();
  let then = -1,
    swing = 0,
    billow = 0,
    trailing = 0,
    flutter = 0,
    oldY = 0,
    rebound = 0;
  const n = rows + 5;
  function update(time, run, air, turn, step, lean, left, right, y, hit) {
    const reset = then < 0 || time < then || time - then > 0.22;
    const dt = reset ? 0 : time - then;
    const chase = reset ? 1 : 1 - Math.exp(-dt * 13);
    const vertical = dt > 0 ? T.MathUtils.clamp((y - oldY) / dt, -8, 8) : 0;
    if (reset) {
      rebound = 0;
      flutter = 0;
    }
    if (dt > 0) {
      const f = Math.min(dt, 0.045);
      flutter += (-204 * rebound - 16 * flutter - 0.97 * vertical) * f;
      rebound = T.MathUtils.clamp(rebound + flutter * f, -0.042, 0.048);
    }
    oldY = y;
    then = time;
    swing += (step * 0.022 - swing) * chase;
    trailing += (turn * 0.052 - trailing) * chase;
    billow += (run * 0.022 + air * 0.022 + hit * 0.021 - billow) * chase;
    const breath = 0.0055 * Math.sin(3.6 * time + index * 1.7);
    const phase = time * 14 + index;
    for (let i = 0; i < local.length; i++) {
      const { sx, sz, y: h, x, z, waist, ease, sideFold, crease, bias } = local[i];
      const lift = left * (1 - bias) + right * bias;
      const tension = 0.75 * lift + 0.25 * air;
      const ripples = Math.sin(36 * h + 2.35 * crease + swing * 71 - 2.7 * tension + rebound * 38);
      const gather = (0.014 + 0.29 * billow + 0.009 * hit) * (1 - 0.62 * tension) * waist;
      const ridge =
        (sideFold +
          gather * ripples +
          breath * (1 - waist) +
          billow * 0.53 +
          0.27 * billow * waist * Math.sin(phase + crease * 3 + h * 12)) *
        ease;
      const lag = (swing + trailing) * waist * ease;
      const rider = lift * (0.021 + 0.02 * waist) * (0.25 + 0.75 * Math.abs(x));
      const bottom = waist * waist;
      pos.setXYZ(
        i,
        sx + ridge * x + lag * z,
        h + rider + ease * (bottom * (rebound + 0.014 * run * crease + 0.016 * air) + 0.24 * swing * x),
        sz + ridge * z - lag * x - billow * waist * 0.8 + bottom * 0.086 * lean,
      );
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    const norm = geometry.attributes.normal;
    function smoothPair(a, b) {
      mix
        .set(norm.getX(a) + norm.getX(b), norm.getY(a) + norm.getY(b), norm.getZ(a) + norm.getZ(b))
        .normalize();
      norm.setXYZ(a, mix.x, mix.y, mix.z);
      norm.setXYZ(b, mix.x, mix.y, mix.z);
    }
    for (let r = 0; r < n; r++) smoothPair(r, columns * n + r);
    for (let i = 0; i <= columns; i++) smoothPair(i * n + rows, i * n + rows + 1);
    norm.needsUpdate = true;
  }
  update(0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
  return update;
}
