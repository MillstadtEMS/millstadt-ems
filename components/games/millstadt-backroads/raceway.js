import * as T from 'three';
import { at, jumps } from './ride.js';

// The temporary race equipment follows the sampled track, including the jump decks.
export function raceway(scene) {
  const xyz = [],
    norm = [],
    tint = [],
    tex = [],
    idx = [];
  const basis = new T.Vector3(),
    v = new T.Vector3(),
    color = new T.Color();
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const c = canvas.getContext('2d');
  const stripes = ['#ff571d', '#171e27', '#fff4db'];
  const legends = [
    'TURNROW   /   CIRCUIT',
    'MILLSTADT    39',
    'SILO   LAUNCH',
    'BACKROADS',
    'DISTRICT  39',
    'TURNROW   MX',
    'FINISH',
    'MILLSTADT',
  ];
  c.fillStyle = '#fff';
  c.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(0, 128 * i);
    c.fillStyle = stripes[i % 2];
    c.fillRect(0, 0, 1984, 128);
    c.fillStyle = i % 2 ? '#ff6022' : '#111d26';
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 6; k++)
        if ((j + k) % 2 === 0) {
          c.fillRect(k * 32, j * 32, 32, 32);
          c.fillRect(1792 + k * 32, j * 32, 32, 32);
        }
    c.fillStyle = i % 2 ? '#fff6e2' : '#111d26';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 italic 104px Arial';
    c.translate(992, 68);
    c.scale(1390 / c.measureText(legends[i]).width, 1);
    c.fillText(legends[i], 0, 0);
    c.restore();
  }
  const atlas = new T.CanvasTexture(canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 4;
  const cube = new T.BoxGeometry(),
    plane = new T.PlaneGeometry();
  const pennant = new T.PlaneGeometry(1, 1, 8, 14);
  const cloth = pennant.attributes.position;
  for (let j = 0; j < cloth.count; j++) {
    const x = cloth.getX(j),
      h = cloth.getY(j) + 0.5;
    const taper = Math.sqrt(1 - Math.min(0.997, h) ** 5);
    cloth.setXYZ(
      j,
      (x + 0.5) * taper - 0.5,
      h - 0.5 + Math.sin(x * 4 + h * 3) * 0.016,
      Math.sin(h * 6 + 2 * x) * 0.086,
    );
  }
  pennant.computeVertexNormals();
  function stamp(g, s, d, height, w, h, deep, hex, row = -1, yaw = 0, roll = 0) {
    const pt = at(s, d),
      b = xyz.length / 3;
    const ang = Math.atan2(-pt.fx, -pt.fy) + yaw;
    const rot = new T.Euler(0, ang, roll, 'YXZ');
    basis.set(pt.x, pt.z + height, pt.y);
    color.setHex(hex);
    const { position, normal, uv } = g.attributes;
    for (let j = 0; j < position.count; j++) {
      v.fromBufferAttribute(position, j);
      v.x *= w;
      v.y *= h;
      v.z *= deep;
      v.applyEuler(rot).add(basis);
      xyz.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, j).applyEuler(rot);
      norm.push(v.x, v.y, v.z);
      tint.push(color.r, color.g, color.b);
      if (g === pennant) tex.push(0.002 + 0.963 * uv.getY(j), 1 - (row + 0.95 - 0.9 * uv.getX(j)) / 8);
      else if (row < 0) tex.push(0.989, 0.5);
      else tex.push(0.001 + uv.getX(j) * 0.965, 1 - (row + 1 - 0.02 - uv.getY(j) * 0.96) / 8);
    }
    for (const j of g.index.array) idx.push(b + j);
  }
  const beam = (s, d, y, w, h, t, k, a = 0, r = 0) => stamp(cube, s, d, y, w, h, t, k, -1, a, r);
  const sign = (s, d, y, w, h, row, a = 0) => stamp(plane, s, d, y, w, h, 1, 0xffffff, row, a);
  const orange = 0xff5920,
    black = 0x18212b,
    white = 0xfff4dc,
    metal = 0x909c9f;
  function bridge(s, row) {
    const y = at(s).z;
    for (const f of [-1, 1]) {
      const d = 7.96 * f;
      for (const u of [-0.29, 0.29])
        for (const t of [-0.36, 0.36]) beam(s + u, d + t, 3.5, 0.075, 7, 0.075, metal);
      for (let j = 0; j < 8; j++)
        beam(s - 0.3, d, 2.51 + j * 0.57, 0.064, 0.94, 0.076, metal, 0, (j % 2 ? 1 : -1) * 0.84);
      beam(s, d, 1.23, 1.12, 2.52, 0.94, black);
      for (let j = 0; j < 3; j++) beam(s, d, 0.45 + j * 0.7, 1.14, 0.38, 0.96, orange);
      beam(s, d, 6.85, 0.2, 0.76, 0.22, black);
    }
    for (let j = 0; j < 2; j++) beam(s, 0, 5.49 + j * 1.44, 16.94, 0.115, 0.62, metal);
    beam(s, 0, 6.21, 16.9, 1.43, 0.45, black);
    sign(s - 0.245, 0, 6.21 + y - at(s - 0.245).z, 16.71, 1.3, row);
    for (let i = -2; i <= 2; i++) beam(s - 0.28, i * 0.61, 5.31, 0.46, 0.22, 0.2, 0xffab39);
  }
  bridge(22, 0);
  // The gantry over the approach leaves a clear view of the starting grid.
  bridge(-28, 6);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      let d = side * 7.58,
        s = 2 + 4.4 * i;
      beam(s, d, 0.45, 0.41, 0.88, 4.32, i % 2 === 0 ? orange : black);
      sign(s, d - side * 0.22, 0.46, 4.13, 0.68, i % 2 ? 3 : 4, (-side * Math.PI) / 2);
    }
    for (let i = 0; i < 5; i++) {
      let s = 6 + i * 9,
        d = side * 8.04;
      beam(s, d, 2.45, 0.08, 4.9, 0.08, metal);
      stamp(pennant, s, d + side * 0.62, 3.12, side * 1.24, 3.35, 1, 0xffffff, i % 2 === 0 ? 1 : 0);
    }
    // Trackside distance markers and high-contrast outside lane wraps.
    for (const [s, end, f] of [
      [335, 412, -1],
      [510, 587, -1],
      [607, 661, 1],
      [775, 832, -1],
      [1003, 1052, 1],
      [1181, 1237, -1],
      [1349, 1415, -1],
    ]) {
      if (f !== side) continue;
      for (let a = s; a < end; a += 3.5) {
        beam(a, side * 7.75, 0.33, 0.64, 0.65, 3.15, (a - s) % 7 ? black : orange);
        if ((a - s) % 14 === 0) beam(a, side * 7.75, 0.82, 0.14, 1.65, 0.14, white);
      }
    }
    for (const [j, [s, len]] of jumps.entries()) {
      const q = s - len - 13;
      beam(q, side * 7.9, 1.34, 0.13, 2.68, 0.15, black);
      sign(q - 0.14, side * 7.9, 2.1, 2.67, 0.69, j === 1 ? 2 : 5);
      for (let k = 0; k < 4; k++) {
        beam(s - 4 * k, side * 6.99, 0.47, 0.14, 0.94, 0.14, orange);
        beam(s - 4 * k, side * 6.99, 0.99, 0.14, 0.17, 0.14, white);
      }
    }
  }
  // A painted line broken into patches small enough to sit flush on the camber.
  for (let i = -14; i < 14; i++)
    for (let j = -1; j <= 1; j++)
      beam(j * 0.47, (i + 0.5) * 0.47, 0.011, 0.47, 0.018, 0.47, (i + j) % 2 === 0 ? 0xdbcca7 : 0x413c32);
  const g = new T.BufferGeometry();
  for (const [key, arr, stride] of [
    ['position', xyz, 3],
    ['normal', norm, 3],
    ['color', tint, 3],
    ['uv', tex, 2],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(arr, stride));
  g.setIndex(idx);
  const fixture = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, map: atlas, side: T.DoubleSide, roughness: 0.73 }),
  );
  fixture.castShadow = true;
  fixture.receiveShadow = true;
  scene.add(fixture);
  cube.dispose();
  plane.dispose();
  pennant.dispose();
}
