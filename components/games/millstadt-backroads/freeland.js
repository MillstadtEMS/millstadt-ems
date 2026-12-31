import * as T from 'three';
import {
  height,
  surface,
  extent,
  spawn,
  ramps,
  creek,
  northLane,
  farLane,
  farmLane,
  lowerLane,
} from './range.js';

// Countryside uses the same metre coordinates as the suspension. Three Y is up.
// A cell has the same outer ring at either resolution, including at ramp edges.
const TILE = 96;
const TAU = 2 * Math.PI;
const { abs, min, max, floor, cos, sin, hypot } = Math;
const clamp = (v) => max(0, min(1, v));
const key = (i, j) => i + 128 * j;
function randomSeed(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function canvasMap(n, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  draw(canvas.getContext('2d'), n);
  return new T.CanvasTexture(canvas);
}
function soilMap(mobile) {
  const n = mobile ? 256 : 512,
    random = randomSeed(11973);
  const noise = new Float32Array(n * n);
  for (let pitch = n / 4; pitch >= 1; pitch /= 2) {
    const side = n / pitch;
    const values = new Float32Array(side * side);
    for (let k = 0; k < values.length; k++) values[k] = (random() - 0.5) * (0.7 + 3 / Math.sqrt(side));
    for (let y = 0; y < n; y++) {
      const iy = floor(y / pitch),
        f = (y % pitch) / pitch;
      const a = iy * side,
        b = ((iy + 1) % side) * side;
      for (let x = 0; x < n; x++) {
        const left = floor(x / pitch),
          right = (left + 1) % side,
          u = (x % pitch) / pitch;
        noise[y * n + x] +=
          (values[a + left] * (1 - u) + values[a + right] * u) * (1 - f) +
          (values[b + left] * (1 - u) + values[b + right] * u) * f;
      }
    }
  }
  // Broken shale, pebbles and the fine grain of the clay, with matching relief.
  for (let k = 0; k < (n * n) / 27; k++) {
    const x = floor(random() * n),
      y = floor(random() * n),
      r = 1 + random() ** 4 * 5;
    const a = 0.34 + random() * 1.09,
      sign = random() < 0.22 ? -0.74 : 1;
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const d = (i * i * a + (j * j) / a) / (r * r);
        if (d < 1) noise[((y + j + n) % n) * n + ((x + i + n) % n)] += (1 - d) * sign * 1.13;
      }
  }
  const map = new Uint8ClampedArray(n * n * 4),
    normals = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        k = i * 4;
      const dx = noise[y * n + ((x + n - 1) % n)] - noise[y * n + ((x + 1) % n)];
      const dy = noise[((y + n - 1) % n) * n + x] - noise[((y + 1) % n) * n + x];
      const z = 127 / Math.sqrt(1 + dx * dx + dy * dy);
      normals[k] = 128 + dx * z;
      normals[k + 1] = 128 + dy * z;
      normals[k + 2] = 128 + z;
      normals[k + 3] = 255;
      const value = 194 + noise[i] * 58 + (random() - 0.5) * 52;
      map[k] = value;
      map[k + 1] = value - 2;
      map[k + 2] = value - 8 + noise[i] * 11;
      map[k + 3] = 255;
    }
  function pack(buf) {
    const t = new T.DataTexture(new Uint8Array(buf.buffer), n, n);
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = mobile ? 2 : 4;
    t.needsUpdate = true;
    return t;
  }
  const roughness = new T.DataTexture(new Uint8Array([255, 248, 255, 255, 255, 64, 255, 255]), 2, 1);
  roughness.channel = 1;
  roughness.magFilter = roughness.minFilter = T.LinearFilter;
  roughness.needsUpdate = true;
  const mat = new T.MeshStandardMaterial({
    map: pack(map),
    normalMap: pack(normals),
    roughnessMap: roughness,
    vertexColors: true,
  });
  mat.normalScale.setScalar(0.55);
  mat.addEventListener('dispose', () => roughness.dispose());
  return mat;
}
function fieldTone(x, y) {
  const a = floor((x + 35) / 171),
    b = floor((y + 100) / 142);
  const type = (((Math.imul(a, 137) + Math.imul(b, 317)) % 7) + 7) % 7;
  return type === 2 || type === 4 ? 1 : type === 6 ? 0.54 : 0;
}
function wornLine(x, y, kind) {
  if (kind === 'gravel')
    return min(abs(y - farmLane(x)), abs(y - lowerLane(x)), abs(x - northLane(y)), abs(x - farLane(y)));
  if (abs(y) < 10 && x > -241 && x < 409) return abs(y);
  const circle = abs(hypot(x * 0.96, y * 1.41) - 208 + 14 * cos(y * 0.034));
  if (circle < 6) return circle;
  for (const r of ramps) {
    const dx = x - r.x,
      dy = y - r.y;
    if (abs(dx) + abs(dy) > 180) continue;
    const d = abs(dy * r.fx - dx * r.fy);
    if (d < r.width * 0.55) return d;
  }
  return 4;
}
function paintLand(colors, idx, x, y, kind, shade) {
  const age =
    0.5 +
    0.27 * sin(x * 0.21 + y * 0.066) +
    0.17 * cos(x * 0.38 - y * 0.14) +
    0.07 * sin(x * 0.74 + y * 0.67);
  const v = 0.84 + 0.16 * sin(x * 0.91 - y * 0.46) + 0.12 * cos(x * 0.25 + y * 0.73);
  let r, g, b;
  if (kind === 'grass') {
    const ripe = fieldTone(x, y);
    const dry = clamp(0.17 + 0.53 * ripe + 0.31 * age + 0.15 * cos(y * 0.13 + 0.58 * sin(x * 0.12)));
    r = 0.062 + dry * dry * 0.34;
    g = 0.152 + 0.16 * dry + 0.045 * sin(0.137 * y);
    b = 0.03 + 0.039 * dry;
    if (ripe) g *= 0.88 + 0.1 * sin(0.94 * x);
  } else if (kind === 'mud' || kind === 'creek') {
    r = 0.116 + 0.072 * age;
    g = 0.046 + 0.042 * age;
    b = 0.021 + 0.031 * age;
  } else {
    const d = wornLine(x, y, kind);
    const grooves = 1 - 0.42 * clamp(1 - abs(d - 0.96) * 1.29) - 0.172 * clamp(1 - abs(d - 3.08));
    if (kind === 'gravel') {
      r = (0.34 + 0.15 * age) * grooves;
      g = (0.27 + 0.13 * age) * grooves;
      b = (0.197 + 0.11 * age) * grooves;
    } else {
      r = (0.319 + 0.15 * age) * grooves;
      g = (0.126 + 0.11 * age) * grooves;
      b = (0.049 + 0.058 * age) * grooves;
    }
  }
  const tint = 255 * (kind === 'grass' ? v : 0.51 + 0.51 * v) * (1 - shade);
  colors[idx] = r * tint;
  colors[idx + 1] = g * tint;
  colors[idx + 2] = b * tint;
}

// Seam topology is cached by sample spacing. A transition cell fans out to
// the 1 m boundary samples, so there are no cracks where a 4 m tile meets a lip.
const grids = new Map();
function grid(step) {
  if (grids.has(step)) return grids.get(step);
  const cells = TILE / step,
    stride = cells + 1,
    coords = [],
    indices = [];
  for (let j = 0; j <= cells; j++) for (let i = 0; i <= cells; i++) coords.push(i * step, j * step);
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++) {
      const a = j * stride + i,
        b = a + 1,
        c = b + stride,
        d = a + stride;
      if (step === 1 || (i && j && i < cells - 1 && j < cells - 1)) {
        indices.push(a, d, b, b, d, c);
        continue;
      }
      const x = i * step,
        y = j * step,
        poly = [a];
      const border = (u, v) => {
        poly.push(coords.length / 2);
        coords.push(u, v);
      };
      if (i === 0) for (let k = 1; k < step; k++) border(x, y + k);
      poly.push(d);
      if (j === cells - 1) for (let k = 1; k < step; k++) border(x + k, y + step);
      poly.push(c);
      if (i === cells - 1) for (let k = 1; k < step; k++) border(x + step, y + step - k);
      poly.push(b);
      if (j === 0) for (let k = 1; k < step; k++) border(x + step - k, y);
      const middle = coords.length / 2;
      coords.push(x + 0.5 * step, y + 0.5 * step);
      for (let k = 0; k < poly.length; k++) indices.push(middle, poly[k], poly[(k + 1) % poly.length]);
    }
  const out = { coords: new Float32Array(coords), index: new Uint16Array(indices) };
  grids.set(step, out);
  return out;
}
function landGeometry(ox, oy, step, shade) {
  const { coords, index } = grid(step),
    n = coords.length / 2;
  const p = new Float32Array(3 * n),
    rgb = new Uint8ClampedArray(3 * n),
    uv = new Float32Array(2 * n),
    uv1 = new Uint8Array(2 * n);
  for (let i = 0; i < n; i++) {
    const x = ox + coords[2 * i],
      y = oy + coords[2 * i + 1];
    const h = height(x, y),
      kind = surface(x, y);
    p[3 * i] = x;
    p[3 * i + 1] = h;
    p[3 * i + 2] = y;
    uv[2 * i] = (x + 0.22 * y) * 0.29;
    uv[2 * i + 1] = (y - 0.22 * x) * 0.29;
    uv1[2 * i] = kind === 'mud' || kind === 'creek' ? 184 : kind === 'grass' ? 46 : 85;
    paintLand(rgb, 3 * i, x, y, kind, shade(x, y));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('color', new T.BufferAttribute(new Uint8Array(rgb.buffer), 3, true));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setAttribute('uv1', new T.BufferAttribute(uv1, 2, true));
  g.setIndex(new T.BufferAttribute(index, 1));
  g.computeVertexNormals();
  // Matching normal samples keep tile borders invisible in grazing sunshine.
  const normal = g.attributes.normal;
  for (let i = 0; i < n; i++) {
    const u = coords[i * 2],
      v = coords[i * 2 + 1];
    if (u !== 0 && u !== TILE && v !== 0 && v !== TILE) continue;
    const x = u + ox,
      y = v + oy;
    const a = height(x - 1, y) - height(x + 1, y),
      b = height(x, y - 1) - height(x, y + 1),
      m = 1 / Math.sqrt(a * a + b * b + 4);
    normal.setXYZ(i, a * m, 2 * m, b * m);
  }
  g.computeBoundingSphere();
  return g;
}

// Two small alpha atlases: five-lobed oak sprays and young maple, along
// with bluegrass, seed heads, asters and the broken ends of corn rows.
function plantMap(mobile) {
  const rnd = randomSeed(1406);
  return canvasMap(mobile ? 512 : 768, (c, n) => {
    c.scale(n / 768, n / 768);
    for (let panel = 0; panel < 4; panel++) {
      c.save();
      c.translate((panel % 2) * 384, (panel >> 1) * 384);
      c.beginPath();
      c.rect(3, 3, 378, 378);
      c.clip();
      if (panel < 2) {
        const tips = [];
        c.lineCap = 'round';
        for (let i = 0; i < 18; i++) {
          const a = (TAU * i) / 18 + 0.23 * rnd(),
            r = 80 + rnd() * 77;
          const x = 192 + r * cos(a),
            y = 197 + r * sin(a);
          c.strokeStyle = '#463629';
          c.lineWidth = 2 + rnd() * 4;
          c.beginPath();
          c.moveTo(181, 213);
          c.quadraticCurveTo(x * 0.62 + 82, y * 0.43 + 114, x, y);
          c.stroke();
          for (let j = 0; j < 6; j++) {
            const u = 0.18 + 0.82 * rnd();
            tips.push([
              192 + (x - 192) * u + (rnd() - 0.5) * 31,
              194 + (y - 194) * u + (rnd() - 0.5) * 31,
              a,
            ]);
          }
        }
        tips.sort((a, b) => b[1] - a[1]);
        for (const [x, y, a] of tips) {
          const value = 0.62 - (0.22 * y) / 384 + 0.34 * rnd();
          for (let j = 0; j < 22; j++) {
            const size = 4 + rnd() * 8,
              px = x + 44 * (rnd() - 0.5),
              py = y + 49 * (rnd() - 0.5);
            const shade = value + rnd() * 0.23;
            c.fillStyle =
              'rgb(' +
              floor(shade * 236) +
              ',' +
              floor(shade * 267) +
              ',' +
              floor(shade * (panel ? 178 : 210)) +
              ')';
            c.beginPath();
            c.ellipse(px, py, size, size * (panel ? 0.4 : 0.72), a + rnd() * 2, 0, TAU);
            c.fill();
          }
        }
      } else if (panel === 2) {
        for (let i = 0; i < 196; i++) {
          const x = 37 + rnd() * 311,
            h = 84 + (0.56 + 0.44 * rnd()) * (216 - abs(x - 192) * 0.61);
          const dx = (x - 192) * 0.37 + 80 * rnd() - 36;
          const v = 0.51 + 0.49 * rnd();
          c.fillStyle = 'rgb(' + floor(v * 205) + ',' + floor(v * 244) + ',' + floor(v * 151) + ')';
          c.beginPath();
          c.moveTo(x, 367);
          c.quadraticCurveTo(x + dx * 0.2, 383 - h * 0.63, x + dx, 358 - h);
          c.quadraticCurveTo(x + dx * 0.22 + 6, 389 - h * 0.61, x + 5 + rnd() * 7, 363);
          c.fill();
        }
        for (let i = 0; i < 18; i++) {
          const x = 55 + rnd() * 272,
            y = 31 + rnd() * 141;
          c.strokeStyle = '#a7b969';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(x + 15, 348);
          c.quadraticCurveTo(x - 12, 174, x, y);
          c.stroke();
          c.fillStyle = i % 3 ? '#ecdb8f' : '#fff7f2';
          c.beginPath();
          c.ellipse(x, y, i % 3 ? 4 : 9, i % 3 ? 15 : 7, 0.21, 0, TAU);
          c.fill();
        }
      } else {
        for (let i = 0; i < 5; i++) {
          const x = 39 + i * 73,
            h = 297 + rnd() * 55;
          c.strokeStyle = '#a7964d';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(x, 375);
          c.lineTo(x, 367 - h);
          c.stroke();
          for (let j = 0; j < 8; j++) {
            const y = 352 - h * (0.2 + 0.087 * j),
              d = (j % 2 ? 1 : -1) * (35 + rnd() * 41);
            c.fillStyle = ['#889638', '#71893b', '#768e2c', '#bbc855'][j % 4];
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(x + d * 0.47, y - 77, x + d, y - 17);
            c.quadraticCurveTo(x + d * 0.54, y - 44, x, y + 14);
            c.fill();
          }
          c.fillStyle = '#e5c674';
          c.beginPath();
          c.ellipse(x, 371 - h, 5, 15, 0, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }
  });
}

const palette = new Map();
function paint(hex) {
  if (!palette.has(hex)) palette.set(hex, new T.Color(hex));
  return palette.get(hex);
}
class Batch {
  constructor() {
    this.positions = [];
    this.colors = [];
    this.index = [];
    this.uv = [];
  }
  point(x, y, z, c, k = 1) {
    this.positions.push(x, z, y);
    this.colors.push(min(255, 255 * c.r * k), min(255, 255 * c.g * k), min(255, 255 * c.b * k));
  }
  face(a, b, c, d, color, f = 1) {
    const n = this.positions.length / 3,
      shade = paint(color);
    this.point(...a, shade, f * 0.83);
    this.point(...b, shade, f * 0.83);
    this.point(...c, shade, f);
    this.index.push(n, n + 1, n + 2);
    if (d) {
      this.point(...d, shade, f);
      this.index.push(n, n + 2, n + 3);
    }
  }
  spray(x, y, z, w, h, angle, tilt, color, type, brightness = 1) {
    const n = this.positions.length / 3,
      shade = paint(color);
    const dx = cos(angle) * w * 0.5,
      dy = sin(angle) * w * 0.5;
    const ax = -sin(angle) * tilt,
      ay = cos(angle) * tilt,
      base = type < 2 ? 0.52 : 0.33;
    this.point(x - dx, y - dy, z, shade, brightness * base);
    this.point(x + dx, y + dy, z, shade, brightness * base);
    this.point(x + dx + ax, y + dy + ay, z + h, shade, brightness);
    this.point(x - dx + ax, y - dy + ay, z + h, shade, brightness);
    const u = (type % 2) * 0.5,
      v = (1 - (type >> 1)) * 0.5;
    this.uv.push(u, v, u + 0.5, v, u + 0.5, v + 0.5, u, v + 0.5);
    this.index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  tube(a, b, ra, rb, hex, sides = 7, caps = false) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      direction = B.clone().sub(A).normalize();
    const U = new T.Vector3(abs(direction.z) > 0.87 ? 1 : 0, 0, abs(direction.z) > 0.87 ? 0 : 1)
      .cross(direction)
      .normalize();
    const W = direction.clone().cross(U);
    let lastA, lastB;
    for (let i = 0; i <= sides; i++) {
      const f = (i * TAU) / sides,
        rad = U.clone().multiplyScalar(cos(f)).addScaledVector(W, sin(f));
      const p = A.clone().addScaledVector(rad, ra).toArray(),
        q = B.clone().addScaledVector(rad, rb).toArray();
      if (i) {
        this.face(lastA, p, q, lastB, hex, 0.84 + 0.1 * cos(f));
        if (caps) {
          this.face(lastA, p, a, null, hex);
          this.face(lastB, b, q, null, hex);
        }
      }
      lastA = p;
      lastB = q;
    }
  }
  finish(parent, material, cast = false) {
    if (!this.index.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute('color', new T.Uint8BufferAttribute(this.colors, 3, true));
    g.setIndex(this.index);
    if (this.uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    else g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new T.Mesh(g, material);
    m.castShadow = cast;
    m.receiveShadow = !this.uv.length;
    parent.add(m);
    return m;
  }
}

// Frame for the local eaves, doors and roof lines of a farm building.
function basis(x, y, z, a) {
  const fx = cos(a),
    fy = sin(a);
  return (u, v, h) => [x + u * fx - v * fy, y + u * fy + v * fx, z + h];
}
function barn(b, x, y, z, a, hx, hy, tint, shed) {
  const p = basis(x, y, z, a),
    wall = shed ? 4.18 : 5.9,
    ridge = wall + (shed ? 1.9 : 5.46);
  const white = 0xe8e0cf,
    dark = 0x333a3c,
    metal = 0x69757a;
  const pole = (start, end, r, color) => b.tube(p(...start), p(...end), r, r, color, 4);
  for (const side of [-1, 1]) {
    const front = hx * side,
      rim = hy * side;
    const outline = shed
      ? [
          [hy, wall],
          [0, ridge],
        ]
      : [
          [hy, wall],
          [hy * 0.67, wall + 3.82],
          [0, ridge],
        ];
    b.face(p(-hx, rim, -3.5), p(hx, rim, -3.5), p(hx, rim, wall), p(-hx, rim, wall), tint);
    b.face(p(front, -hy, -3.5), p(front, hy, -3.5), p(front, hy, wall), p(front, -hy, wall), tint);
    for (let i = 0; i < outline.length - 1; i++) {
      const [v, h] = outline[i],
        [v2, h2] = outline[i + 1],
        depth = hx + 0.48;
      b.face(
        p(-depth, side * v, h),
        p(depth, side * v, h),
        p(depth, side * v2, h2),
        p(-depth, side * v2, h2),
        metal,
      );
      if (v2) b.face(p(front, -v, h), p(front, v, h), p(front, v2, h2), p(front, -v2, h2), tint);
      else b.face(p(front, -v, h), p(front, v, h), p(front, 0, h2), null, tint);
      for (let q = -1; q <= 1; q += 2)
        pole([front + 0.46 * side, q * v, h], [front + 0.46 * side, q * v2, h2], 0.139, white);
      for (let q = -hx; q <= hx; q += 1.24)
        pole([q, side * v, h + 0.03], [q, side * v2, h2 + 0.03], 0.046, 0x929b9d);
    }
    pole([front, -hy, wall], [front, hy, wall], 0.14, white);
    pole([-hx, rim, wall], [hx, rim, wall], 0.14, white);
    for (const q of [-1, 1]) pole([front, q * hy, -2.5], [front, q * hy, wall], 0.157, white);
    for (let i = -hx + 0.6; i < hx; i += 0.69) {
      b.face(
        p(i, rim + 0.023 * side, -2.5),
        p(i + 0.059, rim + 0.023 * side, -2.5),
        p(i + 0.059, rim + 0.023 * side, wall),
        p(i, rim + 0.023 * side, wall),
        tint,
        0.56,
      );
    }
    for (let i = -hx + 2.9; i < hx - 1; i += 4.3) {
      const v = rim + 0.061 * side;
      b.face(
        p(i - 1, v, wall - 3.1),
        p(i + 1, v, wall - 3.1),
        p(i + 1, v, wall - 1.17),
        p(i - 1, v, wall - 1.17),
        white,
      );
      b.face(
        p(i - 0.86, v + 0.022 * side, wall - 2.98),
        p(i + 0.86, v + 0.022 * side, wall - 2.98),
        p(i + 0.86, v + 0.022 * side, wall - 1.31),
        p(i - 0.86, v + 0.022 * side, wall - 1.31),
        dark,
      );
      pole([i, v + 0.04 * side, wall - 3.06], [i, v + 0.04 * side, wall - 1.22], 0.058, white);
      pole([i - 0.88, v + 0.04 * side, wall - 2.14], [i + 0.88, v + 0.04 * side, wall - 2.14], 0.058, white);
    }
    for (let door = -1; door <= 1; door += 2) {
      const u = front + 0.095 * side,
        v = 2.91 * door;
      b.face(
        p(u, 0, -1.85),
        p(u, v, -1.85),
        p(u, v, wall - 0.43),
        p(u, 0, wall - 0.43),
        shed ? metal : tint,
        0.6,
      );
      pole([u, v, -1.85], [u, v, wall - 0.38], 0.105, white);
      pole([u, 0, -1.85], [u, 0, wall - 0.38], 0.114, white);
      pole([u, 0, wall - 0.38], [u, v, wall - 0.38], 0.115, white);
      if (!shed) {
        pole([u, 0, 0.13], [u, v, wall - 0.48], 0.09, white);
        pole([u, v, 0.13], [u, 0, wall - 0.48], 0.09, white);
      } else for (let h = 0.4; h < wall - 0.51; h += 0.48) pole([u, v, h], [u, 0, h], 0.035, white);
    }
    if (!shed) {
      const q = front + 0.058 * side;
      b.face(
        p(q, -1.21, wall + 1.1),
        p(q, 1.21, wall + 1.1),
        p(q, 1.21, wall + 3.1),
        p(q, -1.21, wall + 3.1),
        white,
      );
      b.face(
        p(q + 0.04 * side, -1.1, wall + 1.2),
        p(q + 0.04 * side, 1.1, wall + 1.2),
        p(q + 0.04 * side, 1.1, wall + 3),
        p(q + 0.04 * side, -1.1, wall + 3),
        dark,
      );
    }
  }
  return z + ridge;
}
function silo(b, x, y, z, r, h) {
  const top = z + h;
  b.tube([x, y, z - 1.7], [x, y, top], r, r, 0x969fa3, 22);
  for (let k = z + 0.53; k < top; k += 0.89)
    b.tube([x, y, k], [x, y, k + 0.098], r + 0.03, r + 0.07, 0x5d656b, 22);
  b.tube([x, y, top], [x, y, top + r * 0.62], r + 0.26, 0.31, 0xd1d5ce, 22);
  b.tube([x, y, top + r * 0.62], [x, y, top + r * 0.62 + 0.69], 0.42, 0.42, 0x474e4e, 10, true);
  for (let q = -1; q <= 1; q += 2)
    b.tube(
      [x - r - 0.23, y + q * 0.38, z],
      [x - r - 0.23, y + q * 0.38, top + 0.84],
      0.051,
      0.05,
      0x454646,
      5,
    );
  for (let v = z; v < top + 0.8; v += 0.44)
    b.tube([x - r - 0.23, y - 0.38, v], [x - r - 0.23, y + 0.38, v], 0.04, 0.04, 0x41423e, 4);
  return top + r * 0.62 + 0.69;
}

function windPump(b, x, y, z, angle) {
  const p = basis(x, y, z, angle);
  const spar = (a, d, r, c = 0x8f8e80) => b.tube(p(...a), p(...d), r, r, c, 5);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.78;
    function foot(n, dir) {
      const r = 2.21 - 0.385 * n;
      return [cos(dir) * r, sin(dir) * r, n * 2.86 - 0.6];
    }
    spar(foot(0, a), foot(5, a), 0.088);
    for (let j = 0; j < 5; j++) {
      spar(foot(j, a), foot(j, a + TAU / 4), 0.061);
      spar(foot(j, a), foot(j + 1, a + TAU / 4), 0.047);
      spar(foot(j + 1, a), foot(j, a + TAU / 4), 0.047);
    }
  }
  spar([0, 0, 13.6], [0, 1.21, 13.6], 0.32, 0x5a5d5f);
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18;
    const blade = (radius, edge, depth) =>
      p(cos(a) * radius - sin(a) * edge, 1.28 + depth, 13.6 + sin(a) * radius + cos(a) * edge);
    b.tube(p(0, 1.1, 13.6), blade(3, 0, 0), 0.03, 0.03, 0x5b5955, 4);
    b.face(
      blade(0.88, -0.11, 0),
      blade(0.88, 0.11, 0.08),
      blade(2.77, 0.38, 0.21),
      blade(2.77, -0.38, 0),
      0xd5d7d2,
    );
    b.face(
      blade(2.77, -0.38, 0),
      blade(2.77, 0.38, 0.21),
      blade(3.14, 0.46, 0.27),
      blade(3.14, -0.46, 0),
      0xba3525,
    );
  }
  spar([0, 0, 13.6], [0, -4.18, 13.6], 0.098);
  b.face(p(0, -2.6, 13.88), p(0, -4.46, 14.58), p(0, -4.46, 12.62), p(0, -2.6, 13.32), 0xe0ddd1);
  return z + 16.74;
}

// The elevated tank is a landmark for finding the launch valley from afar.
// Rolled steel rings and lattice bracing share a single opaque batch.
function waterTower(b, x, y, z, r) {
  const frost = 0xc9d5cf,
    orange = 0xc65624,
    dark = 0x576b6e;
  const post = (a, h, rad) => [x + rad * cos(a), y + rad * sin(a), z + h];
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6,
      next = ((i + 1) * TAU) / 6;
    b.tube(post(a, -1.5, r - 0.26), post(a, 19, 2.78), 0.175, 0.15, frost, 7);
    b.tube(post(a, -1.6, r - 0.26), post(a, 0.65, r - 0.26), 0.41, 0.41, 0x91998f, 6, true);
    for (let j = 0; j < 4; j++) {
      const h = j * 4.12 + 1.6,
        rad = r - 0.33 - j * 0.24;
      b.tube(post(a, h, rad), post(next, h, rad), 0.069, 0.069, dark, 4);
      b.tube(post(a, h, rad), post(next, h + 4.12, rad - 0.24), 0.034, 0.034, dark, 4);
      b.tube(post(next, h, rad), post(a, h + 4.12, rad - 0.24), 0.034, 0.034, dark, 4);
    }
    b.tube(post(a, 17, 2.9), post(a, 19.9, 4.82), 0.097, 0.097, dark, 5);
  }
  const ring = (lo, hi, ra, rb, tone) => b.tube([x, y, z + lo], [x, y, z + hi], ra, rb, tone, 28);
  ring(-1.14, 18.2, 0.48, 0.44, 0x799593);
  ring(17.7, 18.65, 0.45, 3.44, 0x85989b);
  ring(18.65, 20, 3.44, 4.83, 0xa4b9b8);
  ring(19.98, 20.28, 5.04, 5.04, dark);
  ring(20.28, 21.27, 4.85, 4.85, orange);
  ring(21.27, 25.36, 4.85, 4.85, frost);
  ring(25.36, 25.94, 4.85, 4.85, orange);
  ring(25.94, 26.62, 4.98, 3.7, 0x8ea1a6);
  ring(26.62, 27.65, 3.7, 0.24, 0xb2b8b5);
  ring(27.61, 28.2, 0.28, 0.21, orange);
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      n = ((i + 1) * TAU) / 24;
    b.tube(post(a, 20, 5.01), post(a, 21.1, 5.01), 0.031, 0.031, dark, 4);
    b.tube(post(a, 21.1, 5.01), post(n, 21.1, 5.01), 0.041, 0.041, dark, 4);
  }
  return z + 28.2;
}
function splitRail(b, p) {
  const { x, y, angle, hx } = p;
  const steps = Math.ceil((hx * 2) / 3.5);
  let last = null,
    top = -Infinity;
  for (let i = 0; i <= steps; i++) {
    const u = hx * ((2 * i) / steps - 1),
      px = x + u * cos(angle),
      py = y + u * sin(angle),
      h = height(px, py);
    b.tube([px, py, h - 0.24], [px, py, h + 1.28], 0.106, 0.099, 0x735438, 4, true);
    if (last)
      for (const dz of [0.54, 1.08]) {
        b.tube([last.x, last.y, last.h + dz], [px, py, h + dz], 0.094, 0.094, 0x9b815b, 4);
      }
    top = max(top, h + 1.28);
    last = { x: px, y: py, h };
  }
  return top;
}

function hayRoll(b, x, y, z, angle) {
  const p = basis(x, y, z + 0.84, angle);
  b.tube(p(-0.81, 0, 0), p(0.81, 0, 0), 0.92, 0.92, 0xc09549, 14, true);
  for (const u of [-0.58, 0.53]) b.tube(p(u, 0, 0), p(u + 0.039, 0, 0), 0.931, 0.931, 0x53452c, 14);
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const d = (0.81 + 0.009 * j) * side,
        r = 0.77 - 0.21 * j;
      b.tube(p(d, 0, 0), p(d + 0.009 * side, 0, 0), r, r, j === 1 ? 0xd9af5f : 0xa37a38, 12, true);
    }
  return z + 1.76;
}

// The world layout is deterministic across devices. Visual density only changes
// after the solid footprints are known, so a tree is always in the same place.
function populate() {
  const rng = randomSeed(15239);
  const obstacles = [],
    zones = new Map(),
    props = [];
  const stride = 32;
  function space(x, y, r) {
    if (max(abs(x), abs(y)) + r > extent - 57 || (x > -242 - r && x < 411 + r && abs(y) < 22 + r))
      return false;
    if (surface(x, y) !== 'grass') return false;
    // Check both the perimeter and intermediate rings for narrow gravel lanes.
    for (let d = 6; d < r + 18; d += 6) {
      const radius = min(r + 12, d),
        n = Math.ceil((TAU * radius) / 5);
      for (let i = 0; i < n; i++) {
        const a = (TAU * i) / n;
        if (surface(x + cos(a) * radius, y + sin(a) * radius) !== 'grass') return false;
      }
    }
    for (let i = floor(x / stride) - 1; i <= floor(x / stride) + 1; i++)
      for (let j = floor(y / stride) - 1; j <= floor(y / stride) + 1; j++) {
        const list = zones.get(key(i, j));
        if (list)
          for (const ob of list)
            if ((ob.x - x) ** 2 + (ob.y - y) ** 2 < (ob.radius + r + 1.4) ** 2) return false;
      }
    return true;
  }
  function add(kind, x, y, r, angle, hx, hy, tint) {
    const radius = r || hypot(hx, hy);
    if (!space(x, y, radius)) return false;
    // Keep the view to the grain bins, wind pump and tank from the first run.
    if (kind === 'tree' && x > -111 && x < 4 && ((y > 0 && y < 52) || (y < 0 && y > -0.36 * (x + 115) - 11)))
      return false;
    const z = height(x, y);
    if (kind !== 'tree' && radius > 1.6) {
      for (let j = 0; j < 8; j++) {
        if (
          abs(height(x + cos((TAU * j) / 8) * radius, y + sin((TAU * j) / 8) * radius) - z) >
          max(1.44, 0.16 * radius)
        )
          return false;
      }
    }
    const ob = r ? { x, y, r } : { x, y, hx, hy, angle };
    const p = { kind, x, y, z, radius, angle, hx, hy, ob, tint, seed: floor(rng() * 2147483647) };
    // A dense last pass catches a corner of a wet hollow between the
    // preliminary ring samples. Do this after selecting the plant's seed
    // so pruning a marginal specimen does not reseed the whole forest.
    for (let i = 0; i < 48; i++) {
      const a = (TAU * i) / 48;
      if (surface(x + cos(a) * (radius + 12.35), y + sin(a) * (radius + 12.35)) !== 'grass') return false;
    }
    const cell = key(floor(x / stride), floor(y / stride));
    if (!zones.has(cell)) zones.set(cell, []);
    zones.get(cell).push(p);
    props.push(p);
    obstacles.push(ob);
    return true;
  }
  const farms = [
    [-20, 59, -0.44],
    [132, -55, 0.21],
    [-446, -214, 0.06],
    [-650, -495, 0.05],
    [383, -460, 1.49],
    [-418, 517, -0.28],
    [371, 376, 0.43],
    [627, 570, 0.18],
    [-60, 705, 1.43],
    [648, -126, 0.04],
    [-203, -480, -0.24],
    [474, -699, 0.35],
    [-660, 439, 1.07],
  ];
  const cladding = [0x9e3224, 0xaf402b, 0x687c74, 0x883524, 0xbdb89b, 0x84372b];
  for (let i = 0; i < farms.length; i++) {
    let [x, y, a] = farms[i];
    let found = false;
    for (let j = 0; j < 46; j++) {
      const x0 = x + cos(j * 2.4) * j * 1.36,
        y0 = y + sin(j * 2.4) * j * 1.36;
      if (add('barn', x0, y0, 0, a, 11.6, 6.76, cladding[i % cladding.length])) {
        x = x0;
        y = y0;
        found = true;
        break;
      }
    }
    if (!found) continue;
    const p = basis(x, y, 0, a);
    function place(kind, u, v, r, dx = 0, dy = 0) {
      const [xx, yy] = p(u, v, 0);
      return add(kind, xx, yy, r, a, dx, dy, 0x738084);
    }
    if (!place('silo', 19, 4, 4.25)) place('silo', -19, -3, 4.25);
    if (i % 3 !== 2) place('silo', 19, -7, 3.65);
    if (i % 2 === 0) place('wind', -20, -9, 1.71);
    if (!place('shed', -9, 29, 0, 8.4, 4.8)) place('shed', 1, -30, 0, 7.8, 4.62);
    for (let j = 0; j < 5; j++) place('hay', -21 + j * 4.38, -19 + 1.83 * sin(j), 1.03);
    place('rail', 12, -20, 0, 9, 0.08);
    place('rail', 21, 21, 0, 8, 0.08);
  }
  if (!add('tank', 70, -53, 4.05, 0)) add('tank', 59, -73, 4.05, 0);
  add('wind', -75, 42, 1.71, 0.67);
  add('rail', -45, 34, 0, 0.042, 10, 0.08);
  add('rail', -42, -36, 0, 0.04, 8, 0.08);
  for (const [cx, cy] of [
    [-46, -57],
    [-3, -68],
    [124, 63],
    [-146, 76],
    [181, -77],
  ]) {
    for (let j = 0; j < 15; j++)
      add('tree', cx + 39 * (rng() - 0.5), cy + 39 * (rng() - 0.5), 0.29 + rng() * 0.22, rng() * TAU);
  }
  for (let i = 0; i < 39; i++) {
    const x = rng() * 1510 - 755,
      y = rng() * 1480 - 740,
      a = rng() * TAU;
    for (let j = 0; j < 8; j++) add('hay', x + cos(a) * j * 5, y + sin(a) * j * 5, 1.03, a);
  }
  // Open corridors through the groves preserve long sightlines between lanes.
  for (let i = 0; i < 89; i++) {
    const x = rng() * 1552 - 776,
      y = rng() * 1552 - 776,
      r = 23 + rng() * 75;
    for (let n = 0; n < 24; n++) {
      const a = rng() * TAU,
        d = Math.sqrt(rng()) * r;
      add('tree', x + d * cos(a), y + d * sin(a), 0.28 + rng() * 0.23, a);
    }
  }
  for (let s = -810; s < 810; s += 6 + rng() * 14) {
    for (const side of [-1, 1]) {
      add('tree', s, creek(s) + side * (38 + rng() * 34), 0.27 + rng() * 0.2, rng() * TAU);
      if (rng() < 0.74)
        add('tree', s, farmLane(s) + side * (21 + rng() * 7), 0.25 + rng() * 0.21, rng() * TAU);
      if (rng() < 0.48)
        add('tree', northLane(s) + side * (21 + rng() * 6), s, 0.25 + rng() * 0.21, rng() * TAU);
    }
  }
  return { obstacles, props };
}

function tree(wood, green, p, mobile) {
  const { x, y, z, angle, ob } = p;
  const rand = randomSeed(p.seed);
  const h = ob.r * 29 + rand() * 3,
    r = h * (0.23 + rand() * 0.19);
  const color = [0x819348, 0x769253, 0x548343, 0x5f8b48, 0x869956][floor(rand() * 5)];
  const bark = 0x5b4937,
    offsetX = cos(angle) * h * 0.079,
    offsetY = sin(angle) * h * 0.079;
  wood.tube([x, y, z - 0.66], [x + offsetX, y + offsetY, z + h * 0.72], ob.r, ob.r * 0.36, bark, 6);
  for (let i = 0; i < 4; i++) {
    const a = angle + i * 2.41;
    const tx = x + offsetX + r * 0.51 * cos(a),
      ty = y + offsetY + r * 0.51 * sin(a);
    wood.tube(
      [x + offsetX * 0.5, y + offsetY * 0.5, z + h * (0.26 + i * 0.038)],
      [tx, ty, z + h * (0.56 + 0.06 * i)],
      ob.r * 0.51,
      0.056,
      bark,
      4,
    );
  }
  const count = mobile ? 11 : 16;
  for (let i = 0; i < count; i++) {
    const a = angle + 2.4 * i,
      level = i / count;
    const d = r * (0.26 + 0.58 * rand()) * (1 - 0.58 * level);
    const cx = x + offsetX + cos(a) * d,
      cy = y + offsetY + sin(a) * d;
    const base = z + h * (0.22 + level * 0.36 + 0.074 * rand());
    const tilt = sin(a + 0.62) * r * 0.48;
    green.spray(
      cx,
      cy,
      base,
      r * (1.52 + 0.48 * rand()),
      h * (0.44 + 0.13 * rand()),
      a + 0.4,
      tilt,
      color,
      i % 2,
      0.61 + 0.41 * level + 0.13 * rand() + 0.17 * cos(a),
    );
  }
  // Upper envelope of all crown panels, identical at both foliage densities.
  ob.top = z + 1.21 * h;
}

function scenery(group, mobile, plant, wood) {
  const { obstacles, props } = populate();
  const batches = new Map();
  function bucket(x, y) {
    const k = key(floor(x / 184), floor(y / 184));
    if (!batches.has(k)) batches.set(k, { hard: new Batch(), green: new Batch() });
    return batches.get(k);
  }
  // Ground contact under a canopy also reads at distances beyond shadow maps.
  const occlusion = new Uint8Array(1024 * 1024);
  function shadow(x, y, r, weight) {
    const u = 512 + x * 0.5,
      v = 512 + y * 0.5,
      w = r * 0.5;
    for (let j = floor(v - w); j <= v + w; j++)
      for (let i = floor(u - w); i <= u + w; i++) {
        const k = j * 1024 + i;
        occlusion[k] = max(occlusion[k], 255 * weight * (1 - ((u - i) ** 2 + (v - j) ** 2) / (w * w)));
      }
  }
  function shade(x, y) {
    if (abs(x) >= 1020 || abs(y) >= 1020) return 0;
    const a = x * 0.5 + 512,
      b = y * 0.5 + 512,
      u = a - floor(a),
      v = b - floor(b),
      k = floor(b) * 1024 + floor(a);
    return (
      ((1 - v) * ((1 - u) * occlusion[k] + u * occlusion[k + 1]) +
        v * ((1 - u) * occlusion[k + 1024] + u * occlusion[k + 1025])) /
      255
    );
  }
  for (const p of props) {
    const { hard, green } = bucket(p.x, p.y),
      { x, y, z, radius, kind, ob, angle } = p;
    if (kind === 'tree') {
      tree(hard, green, p, mobile);
      shadow(x - 1.7, y + 1, ob.r * 14.8, 0.61);
    } else {
      if (kind === 'tank') ob.top = waterTower(hard, x, y, z, radius);
      else if (kind === 'rail') ob.top = splitRail(hard, p);
      else if (kind === 'hay') ob.top = hayRoll(hard, x, y, z, angle);
      else if (kind === 'wind') ob.top = windPump(hard, x, y, z, angle);
      else if (kind === 'silo') ob.top = silo(hard, x, y, z, radius, 10 + (p.seed % 9));
      else ob.top = barn(hard, x, y, z, angle, p.hx, p.hy, p.tint, kind === 'shed');
      if (kind === 'rail') {
        for (let i = -p.hx; i <= p.hx; i += 2) shadow(x + i * cos(angle), y + i * sin(angle), 1.95, 0.25);
      } else shadow(x, y, radius * 1.34 + 1.4, 0.55);
    }
  }
  // Beyond the navigable rim the farms continue into a distant shelterbelt.
  const rnd = randomSeed(91877);
  for (let i = 0; i < 4; i++)
    for (let s = -1120; s < 1120; s += 4 + rnd() * 6) {
      const edge = extent + 14 + rnd() * 144;
      const x = i < 2 ? s : i === 2 ? -edge : edge,
        y = i < 2 ? (i === 0 ? -edge : edge) : s;
      const z = height(x, y),
        tall = 13 + 8 * rnd(),
        { green } = bucket(x, y);
      const color = rnd() < 0.5 ? 0x758449 : 0x607944;
      for (let j = 0; j < 3; j++)
        green.spray(x, y, z - 3, 13 + 9 * rnd(), tall, j * 1.07, rnd() * 3, color, j % 2, 0.68 + 0.2 * rnd());
    }
  const sectors = [];
  for (const { hard, green } of batches.values()) {
    const m = hard.finish(group, wood, true),
      t = green.finish(group, plant);
    if (m) sectors.push(m);
    if (t) sectors.push(t);
  }
  // An ultrawide camera sees past the far distance along the corners.
  // Keep distant groves over the prepared ground, even at the outer rim.
  function cull(x, y) {
    for (const m of sectors) {
      const b = m.geometry.boundingSphere;
      const d = (x - b.center.x) ** 2 + (y - b.center.z) ** 2;
      m.visible = d < (675 - b.radius * 0.78) ** 2;
    }
  }
  return { obstacles, shade, cull };
}

function grasses(parent, i, j, plant, mobile) {
  const rnd = randomSeed(523 + Math.imul(i, 17267) + Math.imul(j, 37919));
  const out = new Batch(),
    span = 48;
  for (let n = 0; n < (mobile ? 289 : 536); n++) {
    const x = (i + rnd()) * span,
      y = (j + rnd()) * span;
    if (surface(x, y) !== 'grass') continue;
    const h = height(x, y),
      dry = fieldTone(x, y);
    const rhythm = sin(x * 0.33 + 0.55 * cos(y * 0.44)) + cos(y * 0.21);
    const size = (0.34 + 0.34 * rnd() + 0.095 * rhythm) * (dry ? 0.87 : 1);
    const angle = TAU * rnd(),
      k = 0.68 + 0.26 * rnd();
    const color = dry ? 0xf4c26e : rhythm > 0.5 ? 0xcbd582 : 0x99b966;
    const width = size * (1.51 + rnd());
    out.spray(x, y, h - size * 0.18, width, size, angle, 0.17, color, 2, k);
    if (!mobile || rhythm > 0.36)
      out.spray(x, y, h - size * 0.18, width, size * 0.91, angle + 1.4, -0.072, color, 2, k);
  }
  // The short stubble is passable. Leave airspace open near the jump faces.
  for (let u = 0; u < 48; u += 2)
    for (let v = 0; v < 48; v += 3) {
      const x = i * span + u,
        y = j * span + v;
      if (
        fieldTone(x, y) !== 1 ||
        surface(x, y) !== 'grass' ||
        surface(x + 2, y) !== 'grass' ||
        surface(x - 2, y) !== 'grass'
      )
        continue;
      const h = height(x, y),
        size = 0.73 + 0.19 * rnd(),
        a = rnd() * 0.17;
      out.spray(x, y, h - 0.15, 2.22, size, a, 0.07, 0xe7cc6c, 3, 0.87);
    }
  return out.finish(parent, plant);
}

function landStream(parent, mobile, soil, plants, shade, cull) {
  const land = new Map(),
    tufts = new Map();
  let lastX = Infinity,
    lastY = Infinity,
    ready = false;
  const nearRange = mobile ? 128 : 161,
    plantRange = mobile ? 82 : 111;
  function tile(i, j, step) {
    const k = key(i, j),
      old = land.get(k);
    const geometry = landGeometry(i * TILE, j * TILE, step, shade);
    if (old) {
      old.mesh.geometry.dispose();
      old.mesh.geometry = geometry;
      old.step = step;
    } else {
      const mesh = new T.Mesh(geometry, soil);
      mesh.receiveShadow = true;
      parent.add(mesh);
      land.set(k, { x: (i + 0.5) * TILE, y: (j + 0.5) * TILE, i, j, step, mesh });
    }
  }
  function discard(cache, id, item) {
    if (item.mesh) {
      item.mesh.geometry.dispose();
      parent.remove(item.mesh);
    }
    cache.delete(id);
  }
  let queue = [];
  function update(x, y) {
    if (!Number.isFinite(x + y)) return;
    const travel = hypot(x - lastX, y - lastY);
    if (travel >= 9) {
      const relocated = travel > 155;
      lastX = x;
      lastY = y;
      queue = [];
      cull(x, y);
      for (const [k, t] of land) {
        const d = hypot(t.x - x, t.y - y);
        if (d > 818) discard(land, k, t);
        else if (t.step === 1 && d > nearRange + 74) queue.push({ d: d + 500, i: t.i, j: t.j, step: 4 });
      }
      for (const [k, t] of tufts) if (hypot(t.x - x, t.y - y) > plantRange + 30) discard(tufts, k, t);
      const ix = floor(x / TILE),
        iy = floor(y / TILE);
      for (let i = ix - 8; i <= ix + 8; i++)
        for (let j = iy - 8; j <= iy + 8; j++) {
          const d = hypot((i + 0.5) * TILE - x, (j + 0.5) * TILE - y);
          if (d > 751) continue;
          const t = land.get(key(i, j)),
            step = d < nearRange ? 1 : 4;
          if (!t || t.step > step) queue.push({ d, i, j, step });
        }
      const gx = floor(x / 48),
        gy = floor(y / 48);
      for (let i = gx - 3; i <= gx + 3; i++)
        for (let j = gy - 3; j <= gy + 3; j++) {
          const d = hypot((i + 0.5) * 48 - x, (j + 0.5) * 48 - y);
          if (d < plantRange && !tufts.has(key(i, j))) queue.push({ i, j, d: d + 15, grass: true });
        }
      queue.sort((a, b) => b.d - a.d);
      ready = relocated;
    }
    const budget = ready ? queue.length : 1;
    for (let q = 0; q < budget && queue.length; q++) {
      const t = queue.pop();
      if (t.grass) {
        const mesh = grasses(parent, t.i, t.j, plants, mobile);
        tufts.set(key(t.i, t.j), { x: (t.i + 0.5) * 48, y: (t.j + 0.5) * 48, mesh });
      } else tile(t.i, t.j, t.step);
    }
    ready = false;
  }
  return update;
}

export function freeland(_T, group, mobile) {
  const plant = new T.MeshBasicMaterial({
    map: plantMap(mobile),
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: 0.4,
    alphaToCoverage: true,
  });
  const timber = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  const soil = soilMap(mobile);
  const { obstacles, shade, cull } = scenery(group, mobile, plant, timber);
  const update = landStream(group, mobile, soil, plant, shade, cull);
  function wet(level) {
    const k = clamp(level);
    soil.color.setRGB(1 - 0.41 * k, 0.99 - 0.35 * k, 0.97 - 0.29 * k);
    soil.roughness = 0.97 - 0.34 * k;
    plant.color.setRGB(1 - 0.29 * k, 1 - 0.23 * k, 0.95 - 0.18 * k);
    timber.color.setRGB(1 - 0.27 * k, 1 - 0.24 * k, 1 - 0.19 * k);
  }
  update(spawn.x, spawn.y);
  wet(0);
  return { obstacles, wet, update };
}
