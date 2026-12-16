// Millstadt mini rigs. Local axes: +Y up, -Z forward, X driver's right.
// Batches are split at moving joints, so the wheel, hand and head motions
// don't require a draw call for each piece of trim.
import * as T from 'three';
import { sculpt, skinTone } from './faces.js';
import { styleHair } from './hair.js';

const PI = Math.PI,
  half = PI / 2,
  both = [-1, 1];
const ink = 0x0b1020,
  rubber = 0x1b2230,
  steel = 0x89a0b6,
  bright = 0xe1f3ff,
  yellow = 0xffef00;
const gold = 0xffba28,
  scarlet = 0xff0c2f,
  blue = 0x158fff,
  dark = 0x030612;
const cube = new T.BoxGeometry(),
  bevel = new T.BoxGeometry(1, 1, 1, 3, 3, 3);
const detail = new T.SphereGeometry(1, 8, 5),
  ball = new T.SphereGeometry(1, 12, 8),
  disc = new T.CylinderGeometry(1, 1, 1, 16);
const rect = new T.PlaneGeometry();
const point = new T.Vector3(),
  normal = new T.Vector3(),
  scale = new T.Vector3(),
  rot = new T.Quaternion();
const axisY = new T.Vector3(0, 1, 0),
  tint = new T.Color();
const uvTop = new T.Quaternion()
  .setFromAxisAngle(axisY, PI)
  .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -half));

class Batch {
  p = [];
  n = [];
  c = [];
  i = [];
  uv = [];
  put(shape, color, x, y, z, w = 1, h = 1, d = 1, rotation, r = 0, region) {
    const { position, normal: normals, uv } = shape.attributes;
    const offset = this.p.length / 3;
    const index = shape.index.array;
    for (let i = 0; i < index.length; i++) this.i.push(offset + index[i]);
    if (rotation?.isQuaternion) rot.copy(rotation);
    else if (rotation) rot.setFromEuler(new T.Euler(...rotation));
    else rot.identity();
    tint.set(color);
    scale.set(w, h, d);
    const radius = Math.min(r, w / 2, h / 2, d / 2);
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i);
      if (r) {
        const a = Math.sign(point.x),
          b = Math.sign(point.y),
          c = Math.sign(point.z);
        normal
          .set(Math.abs(point.x) > 0.4 ? a : 0, Math.abs(point.y) > 0.4 ? b : 0, Math.abs(point.z) > 0.4 ? c : 0)
          .normalize();
        point
          .set(a * (w * 0.5 - radius), b * (h * 0.5 - radius), c * (d * 0.5 - radius))
          .addScaledVector(normal, radius);
      } else {
        point.multiply(scale);
        normal.fromBufferAttribute(normals, i).divide(scale).normalize();
      }
      normal.applyQuaternion(rot);
      point.applyQuaternion(rot);
      this.p.push(x + point.x, y + point.y, z + point.z);
      this.n.push(normal.x, normal.y, normal.z);
      this.c.push(tint.r, tint.g, tint.b);
      if (region) {
        const [tx, ty, tw, th] = region;
        this.uv.push((tx + uv.getX(i) * tw) / 512, 1 - (ty + (1 - uv.getY(i)) * th) / 512);
      }
    }
  }
  box(color, x, y, z, w, h, d, r = 0, rotation) {
    this.put(r ? bevel : cube, color, x, y, z, w, h, d, rotation, r);
  }
  oval(...args) {
    this.put(Math.min(args[4], args[5], args[6]) < 0.082 ? detail : ball, ...args);
  }
  cyl(...args) {
    this.put(disc, ...args);
  }
  rod(color, a, b, r) {
    const end = new T.Vector3(...b),
      start = new T.Vector3(...a),
      mid = end.clone().lerp(start, 0.5),
      v = end.sub(start);
    this.cyl(color, ...mid, r, v.length(), r, new T.Quaternion().setFromUnitVectors(axisY, v.normalize()));
  }
  label(region, x, y, z, w, h, rotation) {
    this.put(rect, 0xffffff, x, y, z, w, h, 1, rotation, 0, region);
  }
  build(parent, mat, cast = true) {
    const g = new T.BufferGeometry();
    g.setIndex(this.i);
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    if (this.uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    return place(parent, g, mat, cast);
  }
}
function place(parent, g, material, cast) {
  const mesh = new T.Mesh(g, material);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// Decals share one local atlas per car, including the original service artwork.
function decals(driver, logoTexture) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const pd = driver.police;
  const lime = pd ? '#f5fbff' : '#fff715',
    accent = driver.color || '#ffc010';
  const label = (text, x, y, size, width, color, lean = 0) => {
    g.save();
    g.translate(x, y);
    g.transform(1, 0, lean, 1, 0, 0);
    g.font = '900 ' + size + 'px Arial Black,Arial,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(text, 0, 0, width);
    g.restore();
  };
  const band = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const path = (pts, color) => {
    g.fillStyle = color;
    g.beginPath();
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.closePath();
    g.fill();
  };
  const gradient = (x, w, a, b) => {
    const fill = g.createLinearGradient(x, 0, x + w, 0);
    fill.addColorStop(0, a);
    fill.addColorStop(0.5, b);
    fill.addColorStop(1, a);
    return fill;
  };
  const rear = [3, 3, 506, 144],
    hood = [4, 157, 236, 178],
    door = [252, 158, 256, 148],
    side = [4, 349, 200, 159];
  const plate = [220, 327, 282, 71],
    small = [220, 410, 281, 93];
  band(0, 0, 512, 512, '#0b1120');
  // Reflective chevrons on the box, and two smoked door windows.
  if (!pd) {
    band(0, 0, 512, 150, '#ff3c08');
    for (const s of both) {
      g.save();
      g.beginPath();
      g.rect(s < 0 ? 0 : 256, 0, 256, 150);
      g.clip();
      for (let i = -1; i < 6; i++)
        path(
          [
            [256 + s * i * 78, 62],
            [256 + s * (i * 78 + 39), 62],
            [256 + s * (i * 78 + 124), 150],
            [256 + s * (i * 78 + 85), 150],
          ],
          lime,
        );
      g.restore();
    }
    for (const s of both) {
      band(256 + 122 * s - 113, 6, 226, 80, '#323f53');
      band(256 + 122 * s - 108, 9, 216, 70, gradient(256 + 122 * s - 108, 216, '#0b1223', '#162b44'));
      path(
        [
          [244 + 122 * s, 10],
          [291 + 122 * s, 10],
          [236 + 122 * s, 78],
          [190 + 122 * s, 78],
        ],
        '#243d59',
      );
      band(256 + 122 * s - 64, 80, 128, 5, '#e9f9ff');
    }
    label('EMS', 134, 48, 71, 201, 'white', -0.13);
    label(driver.unit, 378, 48, 63, 200, lime, -0.13);
    band(253, 0, 6, 150, '#111627');
  } else {
    band(0, 0, 512, 150, gradient(0, 512, '#12162a', '#222943'));
    band(0, 10, 512, 5, '#b29a50');
    band(0, 130, 512, 6, '#b29a50');
    label('POLICE', 256, 78, 133, 482, 'white', -0.17);
  }
  // Hood
  if (!pd && logoTexture?.image) {
    const logo = logoTexture.image;
    const ratio = Math.min(232 / logo.width, 176 / logo.height);
    const w = logo.width * ratio,
      h = logo.height * ratio;
    g.drawImage(logo, 122 - w * 0.5, 246 - h * 0.5, w, h);
  } else {
    for (const s of both) for (let k = 0; k < 3; k++) band(123 + s * (89 + k * 8), 160, 4, 170, '#4d678e');
    label('MILLSTADT', 122, 201, 32, 166, 'white');
    label(pd ? 'PD' : 'EMS', 122, 255, 99, 172, lime, -0.16);
    label(driver.unit, 122, 302, 32, 152, '#efc964');
  }
  // Door livery
  if (pd) {
    label('MILLSTADT', 390, 182, 29, 156, 'white', -0.19);
    label('POLICE', 379, 235, 91, 245, 'white', -0.22);
    band(253, 277, 250, 3, '#8da1b1');
    label(driver.unit, 454, 293, 23, 85, '#ff6b5e', -0.16);
  } else {
    band(248, 157, 264, 154, lime);
    path(
      [
        [248, 157],
        [511, 157],
        [511, 272],
        [392, 272],
        [336, 313],
        [248, 313],
      ],
      '#10162a',
    );
    label('MILLSTADT', 380, 188, 32, 230, 'white', -0.1);
    label('EMS', 335, 246, 84, 141, lime, -0.1);
    // Silver bulb on three spindles evokes the tower on M3935.
    for (const x of [419, 454, 489]) band(x, 203, 4, 98, steelCSS);
    path(
      [
        [419, 202],
        [491, 258],
        [491, 263],
        [419, 207],
      ],
      steelCSS,
    );
    path(
      [
        [491, 202],
        [419, 258],
        [419, 263],
        [491, 207],
      ],
      steelCSS,
    );
    g.fillStyle = gradient(401, 106, '#68819d', '#f3f8fc');
    g.beginPath();
    g.ellipse(455, 202, 51, 27, 0, 0, PI * 2);
    g.fill();
    label('39', 455, 202, 30, 56, '#121929');
    label(driver.unit, 420, 290, 27, 105, '#101729', -0.12);
  }
  // Rear quarter
  band(0, 344, 208, 168, pd ? '#0d1527' : lime);
  label(pd ? '911' : driver.unit, 104, 472, 52, 181, pd ? '#effbff' : '#151924', -0.12);
  if (!pd) {
    g.save();
    g.translate(105, 401);
    for (let j = 0; j < 3; j++) {
      band(-15, -47, 30, 94, '#172441');
      g.rotate(PI / 3);
    }
    band(-4, -33, 8, 68, 'white');
    g.restore();
  } else label('POLICE', 104, 410, 63, 195, 'white', -0.2);
  // Tail plate and race name.
  band(216, 323, 290, 79, '#111729');
  band(220, 327, 282, 71, accent);
  band(225, 332, 272, 61, '#0c1121');
  label(driver.name.toUpperCase(), 361, 367, 61, 254, '#fff', -0.09);
  band(216, 405, 290, 103, '#1f304b');
  label(pd ? 'POLICE' : 'AMBULANCE', 360, 455, 64, 270, '#fdffff', -0.14);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, hood, rear, door, side, plate, small };
}
const steelCSS = '#9db3c8';

// Tires are rotational profiles with a raised shoulder and a machined lip.
// One geometry is reused for all four tires.
function tires(parent, accent) {
  const wheel = new Batch();
  const lathe = (color, shape) =>
    wheel.put(
      new T.LatheGeometry(
        shape.map((p) => new T.Vector2(...p)),
        22,
      ),
      color,
      0,
      0,
      0,
      1,
      1,
      1,
      [0, 0, -half],
    );
  lathe(rubber, [
    [0, -0.53],
    [0.72, -0.53],
    [0.91, -0.5],
    [0.98, -0.4],
    [1, -0.31],
    [1, -0.15],
    [0.96, -0.13],
    [0.96, -0.1],
    [1, -0.08],
    [1, 0.11],
    [0.96, 0.13],
    [0.96, 0.16],
    [1, 0.18],
    [1, 0.32],
    [0.97, 0.42],
    [0.89, 0.51],
    [0.71, 0.55],
    [0.52, 0.54],
  ]);
  lathe(ink, [
    [0.88, 0.513],
    [0.85, 0.523],
    [0.78, 0.541],
    [0.65, 0.555],
    [0.58, 0.546],
    [0.49, 0.53],
    [0, 0.51],
  ]);
  lathe(accent, [
    [0.76, 0.549],
    [0.74, 0.556],
    [0.706, 0.556],
    [0.697, 0.55],
  ]);
  lathe(steel, [
    [0.59, 0.547],
    [0.578, 0.571],
    [0.552, 0.579],
    [0.505, 0.579],
    [0.488, 0.554],
    [0.46, 0.48],
  ]);
  const hub = [0, 0, -half];
  wheel.cyl(dark, 0.49, 0, 0, 0.49, 0.05, 0.49, hub);
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * PI) / 5;
    wheel.box(steel, 0.544, 0.325 * Math.cos(a), 0.325 * Math.sin(a), 0.06, 0.36, 0.125, 0, [a, 0, 0]);
    wheel.box(bright, 0.58, 0.357 * Math.cos(a), 0.357 * Math.sin(a), 0.012, 0.3, 0.034, 0, [a, 0, 0]);
  }
  wheel.cyl(ink, 0.57, 0, 0, 0.243, 0.06, 0.243, hub);
  wheel.cyl(accent, 0.606, 0, 0, 0.175, 0.055, 0.175, hub);
  wheel.cyl(steel, 0.643, 0, 0, 0.095, 0.03, 0.095, hub);
  const mat = new T.MeshPhongMaterial({ specular: 0x181a20, shininess: 15, vertexColors: true });
  const wheels = [];
  let first;
  for (const s of both)
    for (const rear of [false, true]) {
      const radius = rear ? 0.438 : 0.373;
      const axle = group(parent, s * (rear ? 0.832 : 0.846), radius, rear ? 0.932 : -0.93);
      axle.rotation.y = s < 0 ? PI : 0;
      const tire = first ? place(axle, first.geometry, mat, true) : wheel.build(axle, mat);
      first = tire;
      tire.scale.setScalar(radius);
      wheels.push({ axle, tire, s, rear, radius });
    }
  return wheels;
}

function chassis(body, driver, logoTexture) {
  const pd = driver.police;
  const top = pd ? 0x172138 : 0x263045,
    lower = pd ? 0x0c1426 : yellow;
  const line = pd ? 0xffffff : yellow;
  const b = new Batch(),
    l = new Batch(),
    red = new Batch(),
    cobalt = new Batch(),
    stop = new Batch();
  const tex = decals(driver, logoTexture);
  // Powder coated shell, roll cage and recessed seat
  b.box(ink, 0, 0.31, -0.05, 1.15, 0.22, 2.7, 0.11);
  b.box(lower, 0, 0.49, -0.03, 1.21, 0.31, 2.75, 0.11);
  b.box(ink, 0, 0.62, 0.07, 1.12, 0.26, 1.49, 0.1);
  b.box(ink, 0, 0.93, 0.405, 0.88, 0.91, 0.23, 0.11, [-0.17, 0, 0]);
  b.box(driver.color, 0, 1.06, 0.49, 0.92, 0.67, 0.12, 0.06, [-0.17, 0, 0]);
  b.box(ink, 0, 1.179, 0.551, 0.708, 0.326, 0.059, 0.028, [-0.17, 0, 0]);
  if (pd) l.label(tex.small, 0, 1.229, 0.619, 0.633, 0.171, [-0.17, 0, 0]);
  b.box(top, 0, 0.676, -1.01, 1.21, 0.413, 0.896, 0.108);
  b.box(top, 0, 0.897, -1.027, 0.85, 0.075, 0.675, 0.033);
  b.box(0x0b1120, 0, 0.932, -1.027, 0.755, 0.03, 0.62, 0.014);
  l.label(tex.hood, 0, 0.95, -1.027, 0.727, 0.576, uvTop);
  b.box(ink, 0, 0.54, -1.42, 1.147, 0.411, 0.12, 0.057);
  // Slatted grille with inset silver frame and amber markers
  b.box(pd ? rubber : steel, 0, 0.56, -1.479, 0.713, 0.36, 0.07, 0.034);
  b.box(dark, 0, 0.56, -1.51, 0.661, 0.305, 0.05, 0.025);
  for (let i = 0; i < 4; i++) b.box(pd ? 0x29394f : steel, 0, 0.45 + 0.071 * i, -1.538, 0.63, 0.022, 0.022);
  b.oval(ink, 0, 0.56, -1.565, 0.121, 0.059, 0.021);
  b.oval(gold, 0, 0.56, -1.58, 0.085, 0.022, 0.012);
  b.box(pd ? ink : steel, 0, 0.32, -1.447, 1.55, 0.182, 0.202, 0.081);
  b.box(ink, 0, 0.257, -1.457, 1.66, 0.073, 0.245, 0.03);
  b.box(line, 0, 0.251, -1.578, 1.44, 0.014, 0.011);
  b.box(dark, 0, 0.341, -1.546, 0.65, 0.151, 0.04, 0.02);
  l.label(tex.small, 0, 0.34, -1.569, 0.607, 0.132, [0, PI, 0]);
  // A low, raked wind deflector and bright upper rim
  b.box(ink, 0, 0.926, -0.645, 1.096, 0.232, 0.071, 0.035, [0.51, 0, 0]);
  b.box(0x3978a3, 0, 0.924, -0.664, 1.026, 0.194, 0.069, 0.034, [0.51, 0, 0]);
  b.box(0x8adffc, 0, 0.972, -0.655, 1.002, 0.043, 0.012, 0, [0.51, 0, 0]);
  b.box(0xd4fbff, 0, 1.019, -0.611, 1.028, 0.022, 0.045);
  for (const s of both) {
    const x = s * 0.484;
    const lamp = s > 0 ? red : cobalt;
    b.box(steel, x, 0.604, -1.474, 0.216, 0.257, 0.087, 0.043);
    b.box(0xcdedff, x, 0.605, -1.51, 0.181, 0.213, 0.066, 0.032);
    b.box(0xfffbef, x, 0.622, -1.54, 0.137, 0.108, 0.032, 0.016);
    b.box(0xff9215, x, 0.532, -1.544, 0.146, 0.044, 0.022);
    b.box(lower, s * 0.589, 0.73, -1.018, 0.126, 0.22, 0.756, 0.063);
    b.box(line, s * 0.488, 0.886, -1.016, 0.063, 0.022, 0.649);
    b.box(ink, s * 0.646, 0.372, -1.501, 0.152, 0.127, 0.11, 0.046);
    lamp.box(s > 0 ? scarlet : blue, s * 0.646, 0.379, -1.549, 0.115, 0.075, 0.057, 0.027);
    if (pd) b.box(ink, s * 0.352, 0.54, -1.579, 0.065, 0.54, 0.084, 0.03);
    // Side pods, contrasting stripe, chrome sill and mirror
    b.box(lower, s * 0.654, 0.596, -0.027, 0.402, 0.616, 0.933, 0.11);
    b.box(top, s * 0.656, 0.853, -0.027, 0.406, 0.2, 0.932, 0.083);
    b.box(ink, s * 0.682, 0.323, -0.027, 0.532, 0.13, 0.978, 0.06);
    b.box(steel, s * 0.893, 0.375, -0.027, 0.108, 0.06, 0.853, 0.028);
    b.box(line, s * 0.852, 0.831, -0.027, 0.011, 0.022, 0.722);
    b.box(ink, s * 0.843, 0.612, -0.027, 0.045, 0.424, 0.766, 0.022);
    l.label(tex.door, s * 0.868, 0.613, -0.027, 0.749, 0.403, [0, s * half, 0]);
    b.rod(ink, [s * 0.563, 0.887, -0.422], [s * 0.731, 1.067, -0.49], 0.027);
    b.box(top, s * 0.748, 1.071, -0.508, 0.226, 0.144, 0.121, 0.06);
    b.box(0x8ac4ed, s * 0.748, 1.069, -0.448, 0.186, 0.099, 0.019, 0.009);
    b.box(line, s * 0.749, 1.05, -0.568, 0.145, 0.018, 0.007);
  }
  // The PD pickup sits lower, with a projecting lighted wing over the bed.
  const bar = pd ? 1.2 : 1.384,
    deck = pd ? 0.751 : 0.872;
  b.box(lower, 0, 0.693, 0.968, 1.113, 0.55, 0.878, 0.094);
  b.box(lower, 0, deck, 0.999, 1.503, pd ? 0.371 : 0.536, 0.864, 0.093);
  b.box(top, 0, bar - 0.292, 0.983, 1.532, pd ? 0.237 : 0.392, 0.903, 0.081);
  b.box(ink, 0, deck, 1.415, 1.561, pd ? 0.32 : 0.555, 0.082, 0.038);
  l.label(tex.rear, 0, deck, 1.46, 1.22, pd ? 0.287 : 0.492);
  b.box(ink, 0, 0.464, 1.337, 1.236, 0.285, 0.249, 0.066);
  b.box(pd ? top : steel, 0, 0.476, 1.431, 1.27, 0.202, 0.128, 0.054);
  b.box(dark, 0, 0.48, 1.496, 0.783, 0.235, 0.087, 0.032);
  l.label(tex.plate, 0, 0.48, 1.542, 0.75, 0.191);
  b.box(ink, 0, 0.288, 1.35, 0.94, 0.17, 0.26, 0.05);
  for (let j = -2; j <= 2; j++) b.box(0x343f57, 0.145 * j, 0.266, 1.445, 0.035, 0.136, 0.112, 0, [-0.35, 0, 0]);
  const boost = new Batch();
  for (const s of both) {
    const z = 1.458,
      x = s * 0.689;
    b.box(pd ? ink : steel, x, deck, z, 0.15, pd ? 0.31 : 0.511, 0.068, 0.034);
    b.box(dark, x, deck, z + 0.031, 0.128, pd ? 0.264 : 0.451, 0.034, 0.017);
    b.box(0xff7a0d, x, deck + (pd ? 0.083 : 0.155), z + 0.049, 0.102, pd ? 0.047 : 0.089, 0.024, 0.012);
    b.box(bright, x, deck - (pd ? 0.083 : 0.155), z + 0.049, 0.102, pd ? 0.047 : 0.084, 0.024, 0.012);
    stop.box(scarlet, x, deck, z + 0.051, 0.107, pd ? 0.094 : 0.167, 0.031, 0.015);
    b.box(ink, s * 0.32, bar - 0.157, 0.972, 0.14, 0.214, 0.335, 0.035);
    if (pd) {
      b.box(ink, s * 0.806, bar - 0.066, 1.078, 0.061, 0.194, 0.608, 0.025, [-0.08, 0, 0]);
      b.box(driver.color, s * 0.838, bar - 0.026, 1.079, 0.017, 0.025, 0.492, 0, [-0.08, 0, 0]);
    } else {
      b.box(yellow, s * 0.762, 1.075, 1.029, 0.03, 0.37, 0.551, 0.015);
      l.label(tex.side, s * 0.78, 1.075, 1.029, 0.491, 0.354, [0, s * half, 0]);
    }
    // Machined twin pipes
    const xx = s * 0.54,
      yy = 0.413;
    b.cyl(ink, xx, yy, 1.408, 0.146, 0.235, 0.146, [half, 0, 0]);
    b.cyl(steel, xx, yy, 1.529, 0.118, 0.171, 0.118, [half, 0, 0]);
    b.cyl(bright, xx, yy, 1.607, 0.11, 0.023, 0.11, [half, 0, 0]);
    b.cyl(dark, xx, yy, 1.619, 0.091, 0.016, 0.091, [half, 0, 0]);
    boost.cyl(0xd6ffff, xx, 0, 0.022, 0.095, 0.037, 0.095, [half, 0, 0]);
    const plume = new T.ConeGeometry(0.114, 1, 12);
    boost.put(plume, 0x2badff, xx, 0, 0.53, 1, 1, 1, [half, 0, 0]);
    boost.oval(0xa3ffff, xx, 0, 0.17, 0.115, 0.115, 0.328);
  }
  b.box(pd ? ink : steel, 0, bar - 0.095, 1.012, 1.644, 0.113, 0.63, 0.056);
  b.box(pd ? rubber : top, 0, bar - 0.036, 1.041, 1.62, 0.091, 0.506, 0.045);
  b.box(ink, 0, bar, 1.063, 1.581, 0.095, 0.304, 0.047);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.259,
      lamps = i % 2 ? cobalt : red;
    lamps.box(i % 2 ? blue : scarlet, x, bar + 0.072, 1.059, 0.239, 0.122, 0.276, 0.034);
    lamps.box(i % 2 ? 0x87e6ff : 0xffaa90, x, bar + 0.08, 1.196, 0.18, 0.047, 0.01);
    b.box(bright, x, bar + 0.133, 1.116, 0.182, 0.006, 0.035);
  }
  // Lighting is self-illuminated only. Avoid expensive point lights per kart.
  b.build(body, new T.MeshPhongMaterial({ vertexColors: true, specular: 0x495063, shininess: 32 }));
  l.build(
    body,
    new T.MeshPhongMaterial({
      map: tex.map,
      shininess: 32,
      specular: 0x202832,
      emissive: 0x2b3544,
      emissiveMap: tex.map,
    }),
    false,
  );
  const lamps = [red, cobalt, stop].map((batch) =>
    batch.build(body, new T.MeshBasicMaterial({ vertexColors: true }), false),
  );
  const plume = boost.build(body, new T.MeshBasicMaterial({ vertexColors: true }), false);
  plume.position.set(0, 0.413, 1.623);
  return { lamps, plume, atlas: tex };
}

function crew(body, driver) {
  const { id, police: pd } = driver;
  const torso = group(body, 0, 0.74, 0.05);
  // A common skeleton keeps chin, neck and collar connected through every lean.
  const neck = group(torso, 0, 0.595, -0.024);
  const head = group(neck, 0, 0.429, 0.033);
  const hands = group(body, 0, 1.038, -0.432);
  const h = new Batch(),
    b = new Batch(),
    grip = new Batch();
  const orange = ['audrey', 'debbie'].includes(id);
  const suit = orange ? 0xff631a : pd ? 0x161e2d : 0x122345;
  const skin = skinTone(id);
  const trim = new T.Color(driver.color);
  b.box(suit, 0, 0.248, 0, 0.636, 0.66, 0.461, 0.19);
  b.oval(suit, 0, 0.445, -0.035, 0.378, 0.167, 0.228);
  b.cyl(skin, 0, 0.623, -0.022, 0.171, 0.306, 0.159);
  b.oval(skin, 0, 0.699, -0.018, 0.183, 0.128, 0.158);
  // Raised jacket collar and paired lapels at the base of the throat.
  b.cyl(suit, 0, 0.532, 0, 0.226, 0.134, 0.216);
  for (const s of both) {
    b.box(suit, s * 0.131, 0.506, -0.175, 0.174, 0.137, 0.066, 0.017, [0.14, 0.14 * s, -0.53 * s]);
    b.oval(gold, s * 0.142, 0.512, -0.215, 0.024, 0.024, 0.011);
  }
  b.cyl(ink, 0, 0.529, 0, 0.214, 0.1, 0.197);
  b.box(pd ? ink : 0x182743, 0, 0.297, -0.224, 0.476, 0.384, 0.082, 0.037);
  b.box(gold, -0.143, 0.385, -0.274, 0.128, 0.033, 0.022);
  b.oval(gold, 0.136, 0.385, -0.275, 0.052, 0.064, 0.021);
  b.box(ink, 0, 0.07, -0.221, 0.59, 0.089, 0.074, 0.037);
  for (const s of both) {
    b.box(ink, s * 0.26, 0.335, -0.205, 0.082, 0.42, 0.084, 0.042, [0.39, 0, -s * 0.22]);
    b.box(trim, s * 0.26, 0.35, -0.249, 0.054, 0.113, 0.027, 0, [0.39, 0, -s * 0.22]);
    b.oval(suit, s * 0.343, 0.345, -0.066, 0.15, 0.211, 0.171, [0.41, 0, s * 0.06]);
    b.cyl(orange ? bright : ink, s * 0.353, 0.287, -0.118, 0.152, 0.071, 0.152, [0.51, 0, 0.11 * s]);
    b.oval(pd ? steel : gold, s * 0.473, 0.359, -0.119, 0.016, 0.06, 0.067, [0.41, 0, 0]);
    b.oval(0x12396c, s * 0.488, 0.359, -0.119, 0.009, 0.048, 0.055, [0.41, 0, 0]);
    if (!pd)
      for (let arm = 0; arm < 3; arm++)
        b.box(0xffefd1, s * 0.496, 0.359, -0.119, 0.006, 0.073, 0.015, 0, [(arm * PI) / 3, 0, 0]);
    b.rod(skin, [s * 0.357, 0.261, -0.176], [s * 0.283, 0.268, -0.444], 0.092);
    b.oval(skin, s * 0.361, 0.261, -0.181, 0.093, 0.089, 0.105);
    b.rod(ink, [s * 0.31, 0.265, -0.348], [s * 0.279, 0.264, -0.429], 0.104);
    b.oval(suit, s * 0.201, -0.01, -0.293, 0.147, 0.181, 0.295, [-0.3, 0, 0]);
    // Soft racing gloves. Fingers wrap the rim and the thumb hooks inside.
    grip.oval(ink, s * 0.246, 0, 0, 0.115, 0.122, 0.099);
    for (let digit = 0; digit < 4; digit++) {
      const y = (1.5 - digit) * 0.052;
      grip.oval(digit === 0 ? 0x39425b : 0x27344a, s * 0.223, y, -0.072, 0.079, 0.032, 0.045, [
        0.075,
        -0.12 * s,
        0.05 * s,
      ]);
    }
    grip.oval(0x41526e, s * 0.167, 0.041, -0.026, 0.036, 0.073, 0.056, [0, 0, -0.32 * s]);
    grip.box(trim, s * 0.247, 0.083, 0.018, 0.116, 0.057, 0.092, 0.027);
    grip.oval(steel, s * 0.199, 0.048, 0.045, 0.047, 0.054, 0.049);
  }
  grip.put(new T.TorusGeometry(0.257, 0.042, 6, 22), dark, 0, 0, 0);
  grip.box(steel, 0, 0, 0, 0.515, 0.065, 0.041);
  grip.cyl(ink, 0, 0, 0, 0.113, 0.065, 0.113, [half, 0, 0]);
  grip.cyl(trim, 0, 0, 0.041, 0.062, 0.031, 0.062, [half, 0, 0]);
  b.rod(ink, [0, 0.142, -0.653], [0, 0.307, -0.476], 0.045);
  const uniform = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x121620, shininess: 12 });
  b.build(torso, uniform);
  grip.build(hands, uniform);

  // One sculpted clay head is shared by the race and the garage turntable.
  const blink = sculpt(head, driver);
  styleHair(head, driver, h);
  h.build(head, new T.MeshPhongMaterial({ vertexColors: true, specular: 0x191412, shininess: 18 }));
  head.scale.setScalar(1.131);
  let parked = false;
  function garage(on) {
    parked = on;
  }
  function emote(t, phase) {
    blink(t, phase);
    head.rotation.y = parked ? 0.431 : 0;
    head.rotation.x = parked ? 0.073 : 0;
  }
  return { garage, emote, head: neck, torso, hands };
}

// At roughly 30 m only the livery, wheel silhouette and head are legible.
// Keep all of those, but collapse the moving joints and chrome into two draws.
function farKart(root, driver, atlas) {
  const b = new Batch(),
    l = new Batch();
  const pd = driver.police,
    top = pd ? 0x172138 : 0x263045,
    lower = pd ? 0x0c1426 : yellow;
  b.box(ink, 0, 0.322, 0.01, 1.31, 0.255, 2.92);
  b.box(lower, 0, 0.545, -0.028, 1.211, 0.35, 2.77);
  b.box(top, 0, 0.694, -0.932, 1.23, 0.42, 1.061);
  b.box(lower, 0, 0.633, -0.035, 1.713, 0.583, 0.919);
  b.box(0x8dcdef, 0, 0.907, -0.622, 1.047, 0.237, 0.088, 0, [0.356, 0, 0]);
  b.box(ink, 0, 0.561, -1.472, 1.16, 0.405, 0.06);
  b.box(pd ? ink : steel, 0, 0.35, -1.464, 1.55, 0.183, 0.178);
  b.put(detail, top, 0, 1.001, 0.039, 0.48, 0.366, 0.367);
  b.box(driver.color, 0, 1.135, 0.495, 0.901, 0.46, 0.114);
  const bar = pd ? 1.2 : 1.384,
    deck = pd ? 0.751 : 0.872;
  b.box(ink, 0, 0.516, 1.331, 1.221, 0.34, 0.411);
  b.box(lower, 0, deck, 0.982, 1.539, pd ? 0.371 : 0.536, 0.937);
  b.box(top, 0, bar - 0.286, 0.991, 1.532, pd ? 0.235 : 0.376, 0.888);
  b.box(ink, 0, bar - 0.076, 1.04, 1.635, 0.142, 0.571);
  b.box(ink, 0, deck, 1.438, 1.55, pd ? 0.32 : 0.555, 0.042);
  for (let j = 0; j < 6; j++)
    b.box(j % 2 ? blue : scarlet, (j - 2.5) * 0.259, bar + 0.064, 1.067, 0.241, 0.153, 0.276);
  for (const s of both) {
    b.box(bright, s * 0.47, 0.601, -1.529, 0.219, 0.241, 0.063);
    b.box(scarlet, s * 0.694, deck, 1.49, 0.11, pd ? 0.229 : 0.391, 0.069);
    b.cyl(steel, s * 0.519, 0.436, 1.517, 0.126, 0.157, 0.126, [half, 0, 0]);
    b.cyl(dark, s * 0.519, 0.436, 1.588, 0.098, 0.045, 0.098, [half, 0, 0]);
    for (const rear of [true, false]) {
      const radius = rear ? 0.438 : 0.373,
        z = rear ? 0.932 : -0.93;
      b.cyl(rubber, 0.835 * s, radius, z, radius, radius * 1.057, radius, [0, 0, half]);
      b.cyl(steel, s * (0.835 + 0.523 * radius), radius, z, radius * 0.63, 0.047, radius * 0.63, [0, 0, half]);
      b.cyl(ink, s * (0.835 + 0.548 * radius), radius, z, radius * 0.47, 0.061, radius * 0.47, [0, 0, half]);
    }
    l.label(atlas.door, s * 0.86, 0.623, -0.027, 0.751, 0.43, [0, s * half, 0]);
  }
  const { id } = driver;
  const hair = id === 'aspen' ? 0xf6bd7a : id === 'jen' ? 0xbd7a4e : 0x492524;
  const wave = ['audrey', 'aspen', 'jen', 'debbie', 'gabby'].includes(id);
  const skin = skinTone(id);
  b.cyl(skin, 0, 1.334, 0.06, 0.148, 0.222, 0.156);
  b.oval(skin, 0, 1.734, 0.034, 0.401, 0.454, 0.418);
  for (const s of both) {
    b.oval(ink, s * 0.15, 1.741, -0.357, 0.049, 0.058, 0.03);
    if (wave) b.put(detail, hair, 0.394 * s, 1.708, 0.051, 0.153, 0.536, 0.227);
    if (!wave) b.put(detail, skin, 0.394 * s, 1.687, 0.036, 0.062, 0.097, 0.069);
    b.put(detail, ink, 0.301 * s, 1.051, -0.352, 0.115, 0.121, 0.115);
  }
  b.oval(skin, 0, 1.602, -0.384, 0.065, 0.051, 0.059);
  b.oval(id === 'brad' ? ink : bright, 0, 1.499, -0.321, 0.139, 0.044, 0.039);
  if (['kenny', 'brad', 'mcgarry'].includes(id)) b.put(detail, hair, 0, 1.392, -0.152, 0.254, 0.122, 0.198);
  if (['mylie', 'aspen', 'mcgarry'].includes(id)) b.put(detail, hair, 0, 2.043, 0.035, 0.41, 0.224, 0.415);
  if (id === 'mylie') b.put(detail, hair, 0.036, 2.212, 0.397, 0.205, 0.197, 0.212);
  b.oval(hair, 0, wave ? 1.756 : 1.876, 0.205, 0.444, wave ? 0.587 : 0.413, 0.354);
  if (!['aspen', 'mylie', 'mcgarry'].includes(id)) {
    const color = id === 'braeden' ? 0xbd7032 : id === 'hsu' ? 0xffefd1 : 0x153066;
    b.oval(color, 0, 2.084, 0.087, 0.486, 0.331, 0.471);
    if (id === 'braeden' || id === 'hsu') {
      const r = id === 'hsu' ? 0.554 : 0.834;
      b.cyl(color, 0, 2.014, 0.071, r, 0.104, r);
    } else b.oval(color, 0, 1.971, id === 'brad' ? 0.443 : -0.348, 0.435, 0.041, 0.368);
  }
  l.label(atlas.rear, 0, deck, 1.467, 1.22, pd ? 0.287 : 0.492);
  l.label(atlas.plate, 0, 0.486, 1.546, 0.767, 0.191);
  l.label(atlas.hood, 0, 0.909, -1.027, 0.727, 0.576, uvTop);
  b.build(root, new T.MeshLambertMaterial({ vertexColors: true }));
  l.build(root, new T.MeshLambertMaterial({ map: atlas.map }), false);
}

export function makeKart(driver, _unused, logoTexture) {
  const root = new T.Group();
  const near = group(root),
    far = group(root);
  const body = group(near);
  const wheels = tires(near, driver.color);
  const { lamps, plume, atlas } = chassis(body, driver, logoTexture);
  farKart(far, driver, atlas);
  far.visible = false;
  const { garage, emote, head, torso, hands } = crew(body, driver);
  const phase = driver.id.charCodeAt(0) * 0.11 + driver.id.length;
  let previous,
    travel = 0;
  root.name = driver.name + ' • ' + driver.unit;
  root.userData.far = (on) => {
    near.visible = !on;
    far.visible = !!on;
  };
  root.userData.garage = (on) => {
    if (on) root.userData.far(false);
    garage(on);
  };
  root.userData.animate = (t, speed = 0, steer = 0, drift = false, boost = false, braking = false) => {
    const dt = previous === undefined ? 0 : Math.max(0, Math.min(0.075, t - previous));
    previous = t;
    travel += speed * dt;
    if (far.visible) return;
    for (const { axle, tire, s, rear, radius } of wheels) {
      tire.rotation.x = (-s * travel) / radius;
      if (!rear) axle.rotation.y = (s < 0 ? PI : 0) - steer * (drift ? -0.42 : 0.348);
    }
    const v = Math.min(1, Math.abs(speed) * 0.082),
      bob = Math.sin(t * 3.25 + phase);
    const lean = steer * v;
    body.position.y = 0.008 * bob + (Math.sin(travel * 1.83) + Math.sin(travel * 2.72)) * 0.004 * v;
    body.rotation.z = lean * (drift ? 0.079 : 0.038);
    body.rotation.x = braking ? -0.041 * v : boost ? 0.04 : 0.009 * bob;
    // Animate around the seated neck pivot, never shift the head away from it.
    head.rotation.set(
      0.02 * bob + (boost ? 0.067 : 0),
      -0.212 * steer + 0.044 * Math.sin(t * 1.74 + phase),
      lean * (drift ? 0.199 : 0.092) + 0.039 * Math.sin(t * 2.84 + phase),
    );
    emote(t, phase);
    torso.rotation.z = 0.075 * lean;
    hands.rotation.set(-0.4, 0, -0.25 * steer);
    const active = Math.sin(7.75 * t + phase);
    lamps[0].material.color.setScalar(0.705 + active * 0.292);
    lamps[1].material.color.setScalar(0.705 - active * 0.292);
    lamps[2].material.color.setScalar(braking ? 2.9 : 0.64);
    plume.visible = !!boost;
    plume.scale.z = 0.83 + 0.215 * Math.sin(45 * t);
  };
  root.userData.animate(0);
  return root;
}
