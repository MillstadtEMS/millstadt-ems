// Street furniture, race-day decorations, Illinois trees and festival crowds.
// All dimensions are metres. Front is +Z. Prototypes share their geometry.
import * as T from 'three';

const cache = new Map();
const paint = new T.MeshLambertMaterial({ vertexColors: true });
const navy = 0x14284a,
  ink = 0x101c32,
  yellow = 0xffe913,
  cream = 0xfff8df;
const red = 0xf33a3e,
  gold = 0xffb43c,
  blue = 0x2077ce;
const tau = 2 * Math.PI,
  sides = [-1, 1];
const colors = new Map();
function rgb(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
}

function model(kind, v) {
  const pos = [],
    tint = [];
  let seed = 19131 + v * 281;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function put(a, c, b = 1) {
    pos.push(...a);
    const col = rgb(c);
    tint.push(col.r * b, col.g * b, col.b * b);
  }
  function tri(c, a, b, d, k = 1, l = k, m = k) {
    put(a, c, k);
    put(b, c, l);
    put(d, c, m);
  }
  function quad(c, a, b, d, e, k = 1, l = k) {
    tri(c, a, b, d, k, k, l);
    tri(c, a, d, e, k, l, l);
  }
  function strip(c, a, b, d, e) {
    quad(c, a, b, d, e, 0.76, 1);
    quad(c, b, a, e, d, 0.76, 1);
  }
  function rect(c, x, y, z, w, h, d) {
    const a = [x - w / 2, y, z + d / 2],
      b = [x + w / 2, y, z + d / 2],
      e = [x + w / 2, y, z - d / 2],
      f = [x - w / 2, y, z - d / 2];
    const base = [a, b, e, f],
      top = base.map(([u, , r]) => [u, y + h, r]);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad(c, base[j], base[k], top[k], top[j], 0.73, 0.99);
    }
    quad(c, ...top);
    quad(c, f, e, b, a, 0.54);
  }
  // Cross-sections use [height, radius, brightness, depth, x offset, z offset, yaw].
  // Single points at either end form a tip rather than a ring of zero-area faces.
  function spin(x, y, z, n, rings, colors, phase = 0) {
    let prev, lo;
    for (let j = 0; j < rings.length; j++) {
      const [h, w, hi = 1, d = w, dx = 0, dz = 0, rot = 0] = rings[j];
      const ring = [];
      for (let i = 0; i < n; i++) {
        const a = phase + (tau * i) / n + rot;
        ring.push([x + dx + w * Math.sin(a), y + h, z + dz + d * Math.cos(a)]);
      }
      if (prev)
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n;
          const c =
            typeof colors === 'function' ? colors(j - 1, i) : Array.isArray(colors) ? colors[j - 1] : colors;
          if (!rings[j - 1][1]) tri(c, prev[i], ring[k], ring[i], lo, hi, hi);
          else if (!w) tri(c, prev[i], prev[k], ring[k], lo, lo, hi);
          else quad(c, prev[i], prev[k], ring[k], ring[i], lo, hi);
        }
      prev = ring;
      lo = hi;
    }
  }
  function column(c, x, y, z, w, h, n = 8, r = w) {
    spin(
      x,
      y,
      z,
      n,
      [
        [0, w, 0.68],
        [h, r, 1],
        [h, 0],
      ],
      c,
    );
  }
  function stick(c, a, b, r, n = 4) {
    const axis = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a)).normalize();
    const u = new T.Vector3(0, Math.abs(axis.y) > 0.95 ? 0 : 1, Math.abs(axis.y) > 0.95 ? 1 : 0)
      .cross(axis)
      .normalize();
    const w = new T.Vector3().crossVectors(u, axis);
    const ends = [a, b].map((pt) =>
      Array.from({ length: n }, (_, i) =>
        new T.Vector3(...pt)
          .addScaledVector(u, r * Math.sin((i * tau) / n))
          .addScaledVector(w, r * Math.cos((i * tau) / n))
          .toArray(),
      ),
    );
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad(c, ends[0][i], ends[0][k], ends[1][k], ends[1][i], 0.74, 1);
      tri(c, b, ends[1][i], ends[1][k]);
    }
  }
  function clump(x, y, z, rx, ry, rz, col, n = 6, gain = 1) {
    spin(
      x,
      y,
      z,
      n,
      [
        [-ry, 0, 0.25 * gain],
        [-ry * 0.34, rx * 0.96, 0.56 * gain, rz],
        [ry * 0.46, rx * 0.9, gain, rz * 0.88, 0, 0, 0.31],
        [ry, 0, 1.3 * gain, 0.0, 0.08, 0.03],
      ],
      col,
      rand() * tau,
    );
  }
  function tree() {
    const palette = [
      [0x298a50, 0x56b644, 0x86d040],
      [0x1c8063, 0x31ad67, 0x58c75b],
      [0x67a12a, 0x8cc938, 0xaad940],
      [0x1e7049, 0x2b9c53, 0x61bc44],
      [0xd74421, 0xf57b1e, 0xffad25],
      [0xc02c24, 0xf34727, 0xff7319],
      [0xde7114, 0xffb608, 0xffdb35],
    ][v];
    const h = 4.45 + rand() * 0.7;
    const bark = 0x874929;
    spin(
      0,
      0,
      0,
      6,
      [
        [0, 0.59, 0.44],
        [0.6, 0.35, 0.93],
        [h, 0.24, 0.42, 0.24, 0.2, 0.17],
      ],
      bark,
    );
    for (const s of sides) {
      spin(
        0.05,
        0,
        0,
        5,
        [
          [2.1, 0.18, 0.92],
          [h + 0.12, 0.12, 0.41, 0.12, 1.68 * s, s * 0.58],
        ],
        0x7c4027,
      );
    }
    const count = 5;
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count + v * 0.8;
      const r = 1.33 + rand() * 0.37;
      clump(
        r * Math.sin(a),
        h + 0.28 + rand() * 0.81,
        r * Math.cos(a),
        1.72,
        1.84 + rand() * 0.61,
        1.7,
        palette[i % 2],
      );
    }
    clump(-0.28, h + 2.52, -0.09, 2.15, 2.04 + rand() * 0.54, 2.03, palette[2]);
  }
  function pine() {
    column(0x71372a, 0, 0, 0, 0.29, 3, 6, 0.21);
    const f = 1 + rand() * 0.19;
    const p = v % 2 ? [0x145644, 0x10745f, 0x16886a, 0x369b6c] : [0x1c643d, 0x238050, 0x319c5a, 0x63b24e];
    for (let i = 0; i < 4; i++) {
      const r = 2.21 - i * 0.39;
      spin(
        0,
        (1.12 + i * 1.21) * f,
        0,
        8,
        [
          [0, 0, 0.31],
          [0.08, r, 0.72],
          [0.44, r * 0.89, 1],
          [i === 3 ? 3.09 : 2.74, 0, i === 3 ? 1.4 : 0.44],
        ],
        p[i],
        i * 0.43,
      );
    }
  }
  function hedge() {
    rect(0x226531, 0, 0.06, 0, 2.87, 0.6, 0.94);
    for (let i = 0; i < 3; i++)
      clump(i - 0.99, 0.67 + rand() * 0.07, 0, 0.76, 0.57, 0.74, i === 1 ? 0x77b92e : 0x60a830, 5);
  }
  function flowers() {
    // Broad planter edge with a warm lip and flecks of brightly coloured blooms.
    rect(0x954532, 0, 0, 0, 1.88, 0.23, 0.66);
    rect(0xdf7754, 0, 0.22, 0, 2, 0.09, 0.72);
    rect(0x33662d, 0, 0.31, 0, 1.89, 0.07, 0.61);
    for (let i = 0; i < 4; i++) clump(-0.68 + i * 0.45, 0.41, 0, 0.35, 0.27, 0.36, i % 2 ? 0x5aa12e : 0x387e2b, 4);
    for (let i = 0; i < 9; i++) {
      const x = -0.85 + i * 0.21,
        y = 0.55 + rand() * 0.2,
        z = i % 2 ? 0.23 : 0.01;
      const c = [0xff305a, 0xffca15, 0xfff8cd, 0xeb2e86, 0x9462ee][(i + v) % 5];
      spin(
        x,
        y,
        z,
        5,
        [
          [-0.11, 0, 0.43],
          [0, 0.127],
          [0.095, 0.084, 1.31],
          [0.104, 0],
        ],
        (j) => (j === 2 ? gold : c),
        i * 0.81,
      );
    }
  }
  function lamp() {
    const iron = 0x234053,
      bronze = 0xcd9045;
    spin(
      0,
      0,
      0,
      8,
      [
        [0, 0.33, 0.41],
        [0.12, 0.33],
        [0.17, 0.24],
        [0.63, 0.19],
        [0.7, 0.21],
        [0.77, 0.127],
        [1, 0.1],
        [3.47, 0.077],
        [3.52, 0.14],
        [3.65, 0.12],
        [3.72, 0.22],
        [3.78, 0.24],
      ],
      [iron, bronze, iron, bronze, iron, iron, iron, bronze, iron, iron, bronze],
    );
    // Six glass panels in a tapered iron cage.
    spin(
      0,
      0,
      0,
      6,
      [
        [3.78, 0.208, 0.6],
        [4.47, 0.34, 1.45],
        [4.5, 0.426],
        [4.58, 0.434],
        [4.63, 0.39],
        [4.88, 0.102],
        [4.91, 0.099],
        [5, 0],
      ],
      [0xffe795, iron, iron, bronze, iron, bronze, bronze],
      Math.PI / 6,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + Math.PI / 6;
      const p = (r) => [r * Math.sin(a), r * Math.cos(a)];
      const [x, z] = p(0.216),
        [u, w] = p(0.342);
      spin(
        x,
        3.77,
        z,
        3,
        [
          [0, 0.025],
          [0.71, 0.028, 1, 0.028, u - x, w - z],
        ],
        ink,
      );
    }
  }
  function crowd(x, y, z) {
    const shirt = [red, yellow, blue, 0x803cb6, 0x19ad8f, 0xf97f26, cream, 0xe93c76, 0x62b8f7];
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const skin = pick([0xffcd8c, 0xa25a39, 0xffb379, 0xd17d48, 0xf0a771, 0x773f30]);
    const hair = pick([0x5d301b, ink, 0xd18d32, 0x311f26, 0xaf5737]);
    const jacket = pick(shirt),
      height = 0.58 + rand() * 0.26;
    const h = y + height;
    const phase = Math.PI / 4;
    spin(
      x,
      y,
      z,
      4,
      [
        [0, 0.26, 0.36, 0.23],
        [height - 0.1, 0.312, 0.94, 0.217],
        [height, 0.159],
      ],
      jacket,
      phase,
    );
    spin(
      x,
      h,
      z,
      6,
      [
        [0, 0.143, 0.62],
        [0.089, 0.238, 0.88],
        [0.334, 0.233],
        [0.349, 0.251],
        [0.495, 0.188],
        [0.56, 0],
      ],
      [skin, skin, hair, hair, hair],
    );
    if (rand() > 0.5) rect(pick(shirt), x, h + 0.31, z + 0.204, 0.45, 0.052, 0.26);
    for (const s of sides) {
      const eye = x + s * 0.089;
      tri(ink, [eye - 0.036, h + 0.159, z + 0.21], [eye + 0.038, h + 0.159, z + 0.21], [eye, h + 0.271, z + 0.21]);
      const high = rand() > 0.44;
      const p = [x + s * (high ? 0.34 : 0.31), h + (high ? 0.26 + rand() * 0.34 : -0.31), z + 0.12];
      stick(skin, [x + s * 0.196, h - 0.18, z], p, 0.083, 3);
      if (high && s > 0 && rand() > 0.73) {
        stick(navy, p, [p[0], p[1] + 0.51, p[2]], 0.019, 3);
        tri(pick(shirt), [p[0], p[1] + 0.26, p[2]], [p[0] + 0.45, p[1] + 0.431, p[2]], [p[0], p[1] + 0.54, p[2]]);
      }
    }
  }
  function grandstand() {
    const accent = [blue, red, 0x208a76, 0x503cb2][v % 4];
    rect(navy, 0, 0, 0, 10, 0.41, 3.87);
    for (let j = 0; j < 3; j++) {
      const z = 1.1 - 1.23 * j,
        y = 0.47 + j * 0.77;
      rect(0x436087, 0, 0.23, z, 9.93, y - 0.23, 1.27);
      rect(0xc4daf3, 0, y - 0.045, z, 10, 0.086, 1.3);
      for (let i = 0; i < 9; i++) crowd(-4.17 + i * 1.02 + rand() * 0.12, y, z + rand() * 0.12);
    }
    for (const s of sides) {
      rect(navy, 4.85 * s, 0, -1.72, 0.12, 3.25, 0.12);
      rect(navy, 4.85 * s, 0, 1.77, 0.12, 1.18, 0.12);
      stick(cream, [4.85 * s, 1.12, 1.77], [4.85 * s, 3.19, -1.72], 0.066);
    }
    rect(accent, 0, 0.15, 1.81, 10, 0.92, 0.19);
    rect(navy, 0, 0.025, 1.91, 10, 0.21, 0.105);
    rect(cream, 0, 1.05, 1.84, 10, 0.096, 0.15);
    for (let i = 0; i < 20; i++) {
      const x = -5 + i * 0.5;
      const h = (x) => 1.05 - 0.165 * Math.abs(Math.sin((x * Math.PI) / 2.5));
      tri(
        [yellow, cream, red, 0x46cffa][i % 4],
        [x, h(x), 1.933],
        [x + 0.24, h(x + 0.24) - 0.415, 1.969],
        [x + 0.48, h(x + 0.48), 1.933],
      );
    }
  }
  function flag() {
    column(ink, -0.44, 0, 0, 0.135, 0.13, 6);
    column(navy, -0.44, 0.12, 0, 0.042, 4.94, 6, 0.032);
    const bands = [
      [0.87, 0.22],
      [1.27, 0.42],
      [1.69, 0.53],
      [2.2, 0.6],
      [2.7, 0.647],
      [3.23, 0.665],
      [3.76, 0.634],
      [4.22, 0.551],
      [4.54, 0.393],
      [4.835, 0.16],
      [5.04, -0.12],
      [5.055, -0.404],
    ];
    const primary = v % 2 ? navy : yellow,
      accent = v % 2 ? yellow : navy;
    const pt = (i, p, z = 0) => [-0.43 + (bands[i][1] + 0.43) * p, bands[i][0], z + 0.134 * Math.sin(p * 2.5)];
    for (let i = 0; i < bands.length - 1; i++) {
      for (let j = 0; j < 3; j++)
        strip(
          i < 3 ? ((i + j) % 2 ? ink : cream) : i === 3 || i >= 9 ? accent : primary,
          pt(i, j / 3),
          pt(i, (j + 1) / 3),
          pt(i + 1, (j + 1) / 3),
          pt(i + 1, j / 3),
        );
    }
    // Bold twin chevrons, echoed on the reverse face of the fabric.
    for (const offset of [2.79, 3.5])
      for (const back of [-1, 1]) {
        const z = back === 1 ? 0.182 : -0.031;
        for (const s of sides)
          strip(
            accent,
            [0.084, offset + 0.36, z],
            [0.084 + 0.37 * s, offset, z],
            [0.084 + 0.37 * s, offset + 0.264, z],
            [0.084, offset + 0.624, z],
          );
      }
  }
  function hydrant() {
    const cherry = 0xdc191e;
    spin(
      0,
      0,
      0,
      10,
      [
        [0, 0.258, 0.41],
        [0.107, 0.258],
        [0.138, 0.177],
        [0.699, 0.174],
        [0.71, 0.234],
        [0.786, 0.23],
        [0.819, 0.201],
        [0.95, 0.13],
        [0.953, 0.064],
        [1.039, 0.056],
        [1.04, 0],
      ],
      [cherry, 0x91301e, red, cherry, gold, cherry, red, cherry, gold, gold],
    );
    for (const [x, z] of [
      [-1, 0],
      [1, 0],
      [0, 1],
    ]) {
      stick(cherry, [0, 0.514, 0], [x * 0.265, 0.514, z * 0.265], 0.122, 8);
      stick(gold, [x * 0.249, 0.514, z * 0.249], [x * 0.298, 0.514, z * 0.298], 0.126, 8);
      stick(cherry, [x * 0.29, 0.514, z * 0.29], [x * 0.346, 0.514, z * 0.346], 0.062, 6);
    }
  }
  function balloon() {
    const colors = [
      [red, cream, 0xff7c11],
      [blue, yellow, navy],
      [0x8c49e1, 0xff77ab, 0x53e8eb],
      [0x119468, cream, 0xffcb1c],
    ][v % 4];
    rect(0xa05c30, 0, 0, 0, 1.92, 1.37, 1.79);
    rect(0xe49c49, 0, 1.13, 0, 2.02, 0.29, 1.88);
    for (const s of sides)
      for (const k of sides) stick(ink, [s * 0.91, 1.34, k * 0.83], [s * 1.35, 4.16, k * 1.35], 0.055);
    spin(
      0,
      0,
      0,
      24,
      [
        [3.67, 1.41, 0.42],
        [4.18, 1.58, 0.68],
        [5.82, 3.48, 0.72],
        [7.62, 4.84, 0.94],
        [8.17, 5.12],
        [9.36, 5.46],
        [10.49, 5.46],
        [11.11, 5.39],
        [13.03, 4.77],
        [14.56, 3.69],
        [15.63, 2.08, 1.19],
        [16, 0, 1.16],
      ],
      (j, i) =>
        j === 0
          ? navy
          : j === 3 || j === 6
            ? colors[2]
            : j === 4 || j === 5
              ? (i + j) % 2
                ? navy
                : cream
              : colors[Math.floor(i / 2) % 2],
    );
  }
  function tent() {
    const main = [blue, red, 0x149b81, navy, 0xf65a18, 0x824bd1][v % 6],
      r = 2.8;
    for (const s of sides) for (const k of sides) rect(0xe3edf2, s * 2.59, 0, k * 2.59, 0.102, 2.78, 0.102);
    for (let i = 0; i < 4; i++) {
      const at = (x, y, d) =>
        [
          [x, y, d],
          [d, y, -x],
          [-x, y, -d],
          [-d, y, x],
        ][i];
      for (let j = 0; j < 6; j++) {
        const left = (r * (j - 3)) / 3,
          right = (r * (j - 2)) / 3;
        const col = j % 2 ? cream : main;
        const a = at(left, 2.78, r),
          b = at(right, 2.78, r);
        strip(col, at(left, 2.4, r), at(right, 2.4, r), b, a);
        const d = at(right * 0.44, 3.73, r * 0.44),
          e = at(left * 0.44, 3.73, r * 0.44);
        strip(col, a, b, d, e);
        tri(col, e, d, [0, 4.7, 0], 1, 1, 1.25);
        tri(col, d, e, [0, 4.7, 0], 0.51, 0.51, 0.77);
        tri(col, at(left, 2.4, r), at((left + right) / 2, 2.23, r), at(right, 2.4, r));
      }
    }
    column(ink, 0, 4.57, 0, 0.031, 0.84, 5);
    tri(yellow, [0, 5, 0], [0.85, 5.17, 0], [0, 5.42, 0]);
    tri(yellow, [0, 5.42, 0], [0.85, 5.17, 0], [0, 5, 0]);
  }
  const build = { tree, pine, hedge, flowers, lamp, grandstand, flag, hydrant, balloon, tent }[kind];
  if (!build) throw new RangeError('Unknown track prop ' + kind);
  build();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geometry.computeVertexNormals();
  return geometry;
}

export function prop(kind, variant = 0) {
  const v = Math.abs(Math.floor(variant)) % 7;
  const key = kind + v;
  if (!cache.has(key)) cache.set(key, model(kind, v));
  return new T.Mesh(cache.get(key), paint);
}
