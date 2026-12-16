// Character-specific modelling clay hair, stitched ball caps and service headgear.
// Coordinates are local to the driver's skull; the front faces along -Z.
import * as T from 'three';

const pi = Math.PI,
  tau = 2 * pi,
  sides = [-1, 1],
  dark = 0x17152b,
  gold = 0xffbe36;
const egg = new T.SphereGeometry(1, 8, 5);
const tint = (c, s) => new T.Color(c).multiplyScalar(s);

function grid(n, m, fn, reverse = false) {
  const pts = [],
    ids = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      pts.push(...fn(i / n, j / m));
      const b = j * (n + 1) + i;
      if (i && j) ids.push(b - n - 2, b - n - 1, b, b, b - 1, b - n - 2);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  if (reverse) ids.reverse();
  g.setIndex(ids);
  g.computeVertexNormals();
  return g;
}
function sweep(points, radius, n = 9, k = 6, tip = 0.22) {
  // Squeeze a little roll of clay into a tapered sausage along a curved path.
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const basis = path.computeFrenetFrames(n, false);
  return grid(k, n, (u, v) => {
    const idx = Math.round(n * v),
      p = path.getPointAt(v);
    const r = radius * (tip + (1 - tip) * Math.pow(Math.max(0, Math.sin(pi * v)), 0.51));
    return p
      .addScaledVector(basis.normals[idx], r * Math.cos(tau * u))
      .addScaledVector(basis.binormals[idx], r * Math.sin(tau * u))
      .toArray();
  });
}
function lathe(samples, n = 24) {
  return new T.LatheGeometry(
    samples.map((p) => new T.Vector2(...p)),
    n,
  );
}
const letters = {
  E: [
    [0, 1],
    [0.95, 1],
    [0.95, 0.78],
    [0.29, 0.78],
    [0.29, 0.61],
    [0.85, 0.61],
    [0.85, 0.4],
    [0.29, 0.4],
    [0.29, 0.22],
    [0.98, 0.22],
    [0.98, 0],
    [0, 0],
  ],
  M: [
    [0, 0],
    [0, 1],
    [0.31, 1],
    [0.5, 0.56],
    [0.69, 1],
    [1, 1],
    [1, 0],
    [0.74, 0],
    [0.74, 0.53],
    [0.58, 0.18],
    [0.42, 0.18],
    [0.26, 0.53],
    [0.26, 0],
  ],
  S: [
    [0, 0.27],
    [0.26, 0.27],
    [0.3, 0.19],
    [0.68, 0.19],
    [0.72, 0.25],
    [0.69, 0.34],
    [0.19, 0.44],
    [0.04, 0.55],
    [0, 0.69],
    [0.04, 0.88],
    [0.23, 1],
    [0.79, 1],
    [0.96, 0.89],
    [1, 0.74],
    [0.73, 0.74],
    [0.69, 0.81],
    [0.32, 0.81],
    [0.27, 0.74],
    [0.31, 0.67],
    [0.84, 0.55],
    [0.98, 0.44],
    [1, 0.23],
    [0.94, 0.1],
    [0.77, 0],
    [0.2, 0],
    [0.04, 0.11],
  ],
  3: [
    [0, 0.76],
    [0.15, 0.99],
    [0.81, 0.99],
    [0.98, 0.87],
    [0.98, 0.61],
    [0.86, 0.5],
    [1, 0.38],
    [1, 0.15],
    [0.81, 0],
    [0.13, 0],
    [0, 0.21],
    [0.27, 0.27],
    [0.32, 0.19],
    [0.68, 0.19],
    [0.7, 0.39],
    [0.33, 0.39],
    [0.33, 0.59],
    [0.69, 0.59],
    [0.69, 0.79],
    [0.32, 0.79],
    [0.25, 0.7],
  ],
  9: [
    [0, 0.81],
    [0.17, 1],
    [0.82, 1],
    [1, 0.84],
    [1, 0.16],
    [0.82, 0],
    [0.19, 0],
    [0.04, 0.18],
    [0.25, 0.28],
    [0.34, 0.18],
    [0.68, 0.18],
    [0.71, 0.42],
    [0.58, 0.36],
    [0.14, 0.36],
    [0, 0.5],
  ],
};
function inscription(h, str, c, y, w, height, z, rotation) {
  // Raised solid letters avoid any extra textures or fonts on the hats.
  const pitch = w / str.length;
  for (let i = 0; i < str.length; i++) {
    const x = w / 2 - pitch * (i + 0.5);
    const point = ([u, v]) => new T.Vector2(x + (0.5 - u) * pitch * 0.88, y + height * (v - 0.5));
    const shape = new T.Shape(letters[str[i]].map(point));
    if (str[i] === '9')
      shape.holes.push(
        new T.Path(
          [
            [0.3, 0.8],
            [0.7, 0.8],
            [0.7, 0.56],
            [0.3, 0.56],
          ].map(point),
        ),
      );
    const raw = new T.ExtrudeGeometry(shape, { depth: 0.011, bevelEnabled: false });
    const p = raw.attributes.position;
    for (let j = 0; j < p.count; j++) p.setZ(j, z(p.getX(j), p.getY(j)) - p.getZ(j));
    raw.setIndex(Array.from({ length: p.count }, (_, j) => p.count - 1 - j));
    raw.computeVertexNormals();
    h.put(raw, c, 0, 0, 0, 1, 1, 1, rotation);
  }
}
function ballcap(h, id, hair) {
  const back = id === 'brad';
  const blue = back ? 0x282941 : 0x173c73;
  const tilt = {
    jen: 0.116,
    kenny: 0.116,
    dylan: 0.07,
    gabby: -0.062,
    kalista: -0.127,
    debbie: -0.06,
    audrey: -0.085,
    brad: 0.075,
  }[id];
  const rotation = new T.Quaternion().setFromEuler(new T.Euler(0.028, back ? pi : 0, tilt, 'ZXY'));
  const put = (g, c, x = 0, y = 0, z = 0, w = 1, b = 1, d = 1) => {
    const p = new T.Vector3(x, y, z).applyQuaternion(rotation);
    h.put(g, c, p.x, p.y, p.z, w, b, d, rotation);
  };
  put(
    lathe(
      [
        [0.342, 0.158],
        [0.413, 0.15],
        [0.437, 0.16],
        [0.439, 0.24],
        [0.425, 0.331],
        [0.383, 0.421],
        [0.294, 0.499],
        [0.178, 0.546],
        [0.003, 0.566],
      ],
      24,
    ),
    blue,
  );
  put(egg, tint(blue, 1.55), 0, 0.565, 0, 0.044, 0.018, 0.044);
  put(
    lathe(
      [
        [0.432, 0.162],
        [0.442, 0.171],
        [0.44, 0.19],
      ],
      28,
    ),
    tint(blue, 0.52),
  );
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * tau) / 6;
    put(
      sweep(
        [
          [0.444, 0.18],
          [0.437, 0.275],
          [0.421, 0.35],
          [0.381, 0.43],
          [0.29, 0.507],
          [0.163, 0.553],
          [0.02, 0.567],
        ].map(([r, y]) => [r * Math.sin(a), y, r * Math.cos(a)]),
        0.007,
        9,
        4,
        0.87,
      ),
      tint(blue, 0.5),
    );
  }
  // Crown and curved sandwich bill. Piping follows the front edge.
  function brim(u, v, d = 0) {
    const t = u * 2 - 1;
    return [
      0.394 * t,
      0.215 - 0.041 * v - 0.053 * t * t + d,
      -0.252 - 0.388 * v + (0.105 + 0.124 * v) * t * t + 0.048 * v * t ** 6,
    ];
  }
  put(grid(16, 3, brim), blue);
  put(
    grid(16, 3, (u, v) => brim(u, v, -0.038), true),
    0x101d37,
  );
  for (const [depth, thick, c] of [
    [0, 0.011, blue],
    [-0.011, 0.014, back ? 0x48425c : gold],
    [-0.025, 0.013, dark],
  ]) {
    put(
      grid(16, 1, (u, v) => brim(u, 1, depth - v * thick)),
      c,
    );
  }
  for (const s of [0, 1])
    put(
      grid(4, 1, (u, v) => brim(s, u, -0.038 * v), s === 1),
      blue,
    );
  if (back) {
    // Opening above the adjustable rear strap reveals brushed-up hair.
    put(egg, dark, 0, 0.238, 0.403, 0.21, 0.115, 0.05);
    for (let i = -2; i <= 2; i++)
      put(
        egg,
        tint(hair, 1.3 + 0.16 * (i % 2)),
        i * 0.062,
        0.266 - i * i * 0.006,
        0.431 - i * i * 0.004,
        0.058,
        0.066 - i * i * 0.006,
        0.036,
      );
    put(egg, blue, 0, 0.192, 0.438, 0.217, 0.043, 0.036);
    for (let i = -2; i <= 2; i++) put(egg, dark, i * 0.051, 0.192, 0.475 - i * i * 0.001, 0.009, 0.01, 0.006);
  } else {
    inscription(
      h,
      'EMS',
      0xffdf67,
      0.311,
      0.366,
      0.126,
      (x, y) => -0.434 + (y - 0.304) * 0.296 + x * x * 1.25,
      rotation,
    );
  }
}
function sombrero(h) {
  const hat = (shape, c) => h.put(lathe(shape, 32), c, 0, 0.192, 0.018, 1, 1, 1, [0.053, 0, 0]);
  hat(
    [
      [0.02, -0.04],
      [0.513, -0.027],
      [0.829, 0.006],
      [0.866, 0.089],
      [0.827, 0.144],
      [0.691, 0.077],
      [0.403, 0.067],
      [0.308, 0.424],
      [0.055, 0.47],
      [0.002, 0.455],
    ],
    0xe29941,
  );
  hat(
    [
      [0.834, 0.013],
      [0.877, 0.085],
      [0.847, 0.133],
      [0.69, 0.081],
    ],
    0x126f64,
  );
  hat(
    [
      [0.86, 0.1],
      [0.84, 0.146],
      [0.819, 0.152],
      [0.801, 0.136],
    ],
    0xc91d28,
  );
  hat(
    [
      [0.411, 0.092],
      [0.369, 0.251],
    ],
    0xb92d2a,
  );
  hat(
    [
      [0.378, 0.233],
      [0.374, 0.268],
    ],
    gold,
  );
  hat(
    [
      [0.414, 0.113],
      [0.405, 0.141],
    ],
    gold,
  );
  const zig = grid(40, 1, (u, v) => {
    const a = u * tau,
      y = (Math.round(u * 40) % 2 ? 0.024 : 0.081) + v * 0.026;
    const r = 0.857 + 0.03 * Math.sin((y - 0.021) * 22);
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
  h.put(zig, 0xffc653, 0, 0.192, 0.018, 1, 1, 1, [0.053, 0, 0]);
}
function helmet(h) {
  const ivory = 0xffefce;
  h.put(
    lathe(
      [
        [0.03, 0.127],
        [0.495, 0.12],
        [0.54, 0.137],
        [0.552, 0.168],
        [0.526, 0.181],
        [0.42, 0.19],
        [0.411, 0.267],
        [0.392, 0.338],
        [0.359, 0.397],
        [0.317, 0.451],
        [0.252, 0.505],
        [0.18, 0.542],
        [0.115, 0.561],
        [0.012, 0.573],
      ],
      34,
    ),
    ivory,
    0,
    0,
    0.004,
    1,
    1,
    1.04,
    [0.065, 0, 0],
  );
  h.put(
    lathe([
      [0.524, 0.125],
      [0.548, 0.134],
      [0.554, 0.153],
    ]),
    0xb27448,
    0,
    0,
    0.004,
    1,
    1,
    1.04,
    [0.065, 0, 0],
  );
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.165,
      s = 1 - Math.abs(i) * 0.076;
    const ridge = sweep(
      [
        [x, 0.184, -0.389 * s],
        [x, 0.398 * s, -0.354 * s],
        [x, 0.57 * s, -0.162 * s],
        [x, 0.584 * s, 0.094 * s],
        [x, 0.452 * s, 0.301 * s],
        [x, 0.22, 0.338 * s],
      ],
      0.029,
      14,
      6,
      0.87,
    );
    h.put(ridge, 0xd5a968, 0, 0, 0);
  }
  h.put(egg, gold, 0, 0.575, 0, 0.064, 0.045, 0.103);
  h.box(0x74472b, 0, 0.328, -0.419, 0.396, 0.288, 0.091, 0.041);
  h.box(0xfff4d6, 0, 0.327, -0.443, 0.364, 0.262, 0.071, 0.032);
  inscription(h, '39', 0x28222d, 0.32, 0.257, 0.165, () => -0.48);
}
function locks(h, id, hair) {
  const loose = id === 'aspen',
    bob = id === 'audrey',
    long = id === 'debbie';
  const count = loose ? 15 : 13;
  for (let j = 0; j < count; j++) {
    const side = j - (count - 1) / 2;
    const angle = side * (loose ? 0.291 : 0.347);
    const pts = [];
    const length = (loose ? 1.216 : bob ? 0.578 : long ? 0.97 : 0.846) + 0.052 * Math.cos(side * 2.9);
    for (let i = 0; i <= 9; i++) {
      const t = i / 9,
        curl = (loose ? 0.079 : 0.041) * Math.sin(10 * t + side * 0.67);
      const a = angle + curl;
      let r = loose ? 0.421 * Math.sin(Math.min(pi / 2, 0.21 + t * 4.4)) : 0.354 + Math.min(0.084, 0.341 * t);
      r += (loose ? 0.042 : 0.026) * Math.sin(t * 9 + 0.7 * side);
      if (bob) r += 0.088 * Math.sin(pi * t);
      const sweepBack = side === 0 ? 0 : Math.abs(side) / (count * 0.5);
      pts.push([
        Math.sin(a) * r,
        (loose ? 0.439 : 0.159) - t * length,
        Math.cos(a) * r + 0.059 * t - 0.034 * sweepBack,
      ]);
    }
    let col = tint(hair, [1.23, 1.06, 0.82, 1.11, 0.93][j % 5]);
    if (id === 'gabby' && (j === 0 || j === count - 1)) col = new T.Color(0xbf834a);
    h.put(
      sweep(pts, bob ? 0.143 : 0.119, 10, 6, 0.12),
      col,
      0,
      0,
      0,
      bob ? 0.81 : id === 'jen' ? 0.91 : 1,
      1,
      bob ? 0.88 : 1,
    );
  }

  if (id === 'jen')
    for (const s of sides) {
      // Lighter individual curls are pressed onto the outer layer.
      for (let i = 0; i < 2; i++) {
        const points = [
          [s * (0.297 + 0.056 * i), 0.172, -0.225 + 0.087 * i],
          [s * (0.321 + 0.078 * i), 0.033, -0.293 + 0.053 * i],
          [s * (0.356 + 0.098 * i), -0.137, -0.32 + 0.042 * i],
          [s * (0.399 + 0.058 * i), -0.346, -0.271 + 0.012 * i],
          [s * (0.334 + 0.078 * i), -0.552, -0.229 + 0.038 * i],
          [s * (0.391 + 0.037 * i), -0.648, -0.199 + 0.032 * i],
        ];
        h.put(sweep(points, i ? 0.024 : 0.047, 13, 6, 0.1), i ? 0xe1a352 : 0xd69447, 0, 0, 0);
      }
    }
  if (loose) {
    // Matched rolls along the centre part and waves framing each cheek.
    for (const s of sides) {
      for (let j = 0; j < 2; j++) {
        const points = [
          [s * 0.012, 0.318 + 0.051 * j, -0.299 + 0.027 * j],
          [s * 0.069, 0.312 + 0.07 * j, -0.342 + 0.052 * j],
          [s * 0.165, 0.285 + 0.071 * j, -0.33 + 0.04 * j],
          [s * 0.253, 0.206 + 0.047 * j, -0.291 + 0.026 * j],
          [s * (0.313 + 0.034 * j), 0.084, -0.248 + 0.027 * j],
          [s * (0.374 + 0.047 * j), -0.023, -0.277 + 0.021 * j],
          [s * (0.397 + 0.027 * j), -0.207, -0.323 + 0.034 * j],
          [s * (0.361 + 0.062 * j), -0.343, -0.28 + 0.051 * j],
          [s * (0.418 + 0.048 * j), -0.47, -0.188 + 0.048 * j],
        ];
        h.put(sweep(points, j ? 0.049 : 0.057, 17, 6, 0.11), j ? 0xffdb84 : 0xf3ba5c, 0, 0, 0);
      }
      for (let i = 0; i < 3; i++) {
        h.put(
          sweep(
            [
              [s * 0.025, 0.353 + i * 0.04, -0.239 + i * 0.093],
              [s * 0.177, 0.388 + i * 0.034, -0.214 + i * 0.092],
              [s * (0.321 + i * 0.027), 0.247, -0.211 + i * 0.077],
              [s * (0.379 + i * 0.043), -0.016, -0.161 + i * 0.055],
              [s * 0.439, -0.29, -0.218 + i * 0.087],
              [s * 0.39, -0.482, -0.152 + i * 0.071],
              [s * 0.501, -0.668, -0.178 + i * 0.068],
            ],
            0.083,
            13,
            6,
            0.13,
          ),
          tint(hair, 0.96 + i * 0.15),
          0,
          0,
          0,
        );
      }
    }
  }
  if (long)
    for (let i = -2; i <= 2; i++)
      h.put(
        egg,
        tint(hair, i % 2 ? 0.88 : 1.14),
        i * 0.099,
        0.212 - i * i * 0.006,
        -0.336 + i * i * 0.015,
        0.072,
        0.107,
        0.037,
        [0.41, 0, -0.21],
      );
}
function updo(h, hair, bun) {
  h.put(egg, 0xb74e3c, 0.044, bun ? 0.31 : 0.096, 0.355, 0.143, 0.147, 0.13);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    if (bun) {
      h.put(
        egg,
        tint(hair, 1 + 0.42 * (i % 2)),
        0.062 + Math.cos(a) * 0.128,
        0.429 + Math.sin(a) * 0.131,
        0.333 + Math.sin(a) * 0.088,
        0.145,
        0.138,
        0.198,
        [-0.41, 0, 0.48 * Math.sin(a)],
      );
    } else {
      const pts = [];
      for (let j = 0; j < 11; j++) {
        const t = j * 0.1;
        pts.push([
          0.15 * Math.cos(a + 2 * t) + 0.063 * Math.sin(14 * t + a) + t * 0.159,
          0.135 - t * 0.87,
          0.35 + Math.sin(a + t * 2) * 0.102 + Math.sin(t * 2.4) * 0.201,
        ]);
      }
      h.put(sweep(pts, 0.109, 13, 6, 0.1), tint(hair, 1.01 + 0.33 * (i % 2)), 0, 0, 0);
    }
  }
  if (!bun) return;
  for (const s of sides) {
    // Sunglasses lifted into the bun, amber lenses with little sky reflections.
    h.put(egg, dark, s * 0.165, 0.343, -0.286, 0.173, 0.118, 0.041, [0.66, -s * 0.36, 0]);
    h.put(egg, 0x734233, s * 0.165, 0.359, -0.308, 0.142, 0.083, 0.032, [0.66, -s * 0.36, 0]);
    h.put(egg, 0xffd99c, s * 0.132, 0.405, -0.324, 0.049, 0.014, 0.012, [0.66, -s * 0.36, 0.17]);
    h.put(
      sweep(
        [
          [s * 0.295, 0.36, -0.203],
          [s * 0.379, 0.246, -0.057],
          [s * 0.374, 0.134, 0.074],
        ],
        0.019,
        6,
        4,
        0.95,
      ),
      dark,
      0,
      0,
      0,
    );
  }
  h.box(dark, 0, 0.391, -0.328, 0.119, 0.031, 0.042);
}
export function styleHair(head, driver, h) {
  const { id } = driver;
  const hair =
    {
      aspen: 0xf1b85c,
      jen: 0xb97637,
      kalista: 0x3c1e22,
      mylie: 0x7d3b1b,
      brad: 0x6f321d,
      mcgarry: 0x663120,
      braeden: 0x281619,
      hsu: 0x302838,
      kenny: 0x793d24,
      dylan: 0x78452a,
      debbie: 0x49271c,
      audrey: 0x5f3123,
      gabby: 0x35221e,
    }[id] || 0x452823;
  // A cut shell follows the temples, forehead and nape, leaving the brow clear.
  const shell = grid(32, 11, (u, v) => {
    const a = u * tau;
    const f = -Math.cos(a);
    const bottom =
      (id === 'aspen' ? 0.183 * Math.max(0, f) ** 9 : 0) +
      0.515 * Math.tanh(f * 2.48) -
      0.073 -
      0.13 * Math.exp(-f * f * 21);
    const r = v === 0 ? 0.79 : 1;
    const t = bottom + Math.max(0, (v * 11 - 1) / 10) * (pi / 2 - 0.001 - bottom);
    return [
      r * 0.405 * Math.sin(a) * Math.cos(t),
      0.49 * Math.sin(t),
      r * 0.438 * Math.cos(a) * Math.cos(t) + 0.012,
    ];
  });
  h.put(shell, hair, 0, 0, 0);
  if (['aspen', 'jen', 'gabby', 'debbie', 'audrey'].includes(id)) locks(h, id, hair);
  if (id === 'kalista' || id === 'mylie') updo(h, hair, id === 'mylie');
  if (id === 'mcgarry' || id === 'mylie') {
    const parted = id === 'mylie';
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.077;
      const s = parted ? Math.sign(i + 0.1) : 1;
      h.put(
        sweep(
          [
            [x - s * 0.058, 0.232 - i * i * 0.004, -0.32 + i * i * 0.017],
            [x, 0.355 - i * i * 0.009, -0.233],
            [x + s * 0.057, 0.424 - i * i * 0.009, -0.066],
            [x + s * 0.026, 0.382 - i * i * 0.008, 0.135],
            [x, 0.293, 0.258],
          ],
          parted ? 0.078 : 0.071,
          10,
          6,
          0.21,
        ),
        tint(hair, i % 2 ? 0.95 : 1.21),
        0,
        0,
        0,
      );
    }
  } else if (id === 'braeden') sombrero(h);
  else if (id === 'hsu') helmet(h);
  else if (id !== 'aspen') ballcap(h, id, hair);
}
