// Code 3 Rush • Millstadt fleet. Dimensions in metres, travel toward -Z.
// Build only once per unit. Hard parts are vertex-painted in one batch,
// graphics use one local decal atlas, and each axle pivots as a single part.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI = Math.PI,
  H = PI / 2,
  sides = [-1, 1];
const black = 0x0c1119,
  rubber = 0x1c2029,
  steel = 0x8493a4,
  chrome = 0xc1cfd8;
const white = 0xf8faf9,
  windowTint = 0x203744,
  amber = 0xff9c28,
  lime = 0xf7f615;
const graphite = 0x414347,
  scarlet = 0xb81923,
  midnight = 0x151c26;

function inscription(c, str, x, y, w, h, ink, border, font = 'Arial') {
  c.save();
  c.translate(x, y);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 80px ' + font;
  c.scale(w / c.measureText(str).width, h / 60);
  if (border) {
    c.lineJoin = 'round';
    c.lineWidth = 10;
    c.strokeStyle = border;
    c.strokeText(str, 0, 2);
  }
  c.fillStyle = ink;
  c.fillText(str, 0, 2);
  c.restore();
}

function star(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.fillStyle = '#101419';
  c.strokeStyle = '#f9ed33';
  c.lineWidth = 0.05;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.lineTo(-0.28, -1);
    c.lineTo(0.28, -1);
    c.lineTo(0.28, -0.485);
    c.rotate(PI / 3);
  }
  c.closePath();
  c.stroke();
  c.fill();
  c.fillStyle = '#fff';
  c.fillRect(-0.043, -0.79, 0.086, 1.58);
  c.beginPath();
  c.moveTo(0.19, -0.65);
  for (let i = 0; i < 3; i++)
    c.bezierCurveTo(-0.55, -0.53 + i * 0.41, 0.55, -0.37 + i * 0.41, 0.08, -0.24 + i * 0.41);
  c.strokeStyle = '#fff';
  c.lineWidth = 0.07;
  c.stroke();
  c.restore();
}

function mark(c, logo, x, y, size) {
  if (logo && logo.width) c.drawImage(logo, x - size / 2, y - size / 2, size, size);
  else {
    inscription(c, 'Millstadt', x, y - size * 0.12, size, size * 0.19, '#fff', '#111', 'Georgia');
    inscription(c, 'EMS', x, y + size * 0.16, size * 0.69, size * 0.23, '#fff', '#141414');
  }
}

function emsFlank(c, logo, side) {
  const mirror = side > 0,
    x = (v) => (mirror ? 744 - v : v);
  const finish = c.createLinearGradient(0, 0, 0, 416);
  finish.addColorStop(0, '#393c41');
  finish.addColorStop(0.36, '#57595d');
  finish.addColorStop(1, '#1c1d1e');
  c.fillStyle = finish;
  c.fillRect(0, 0, 744, 416);
  c.beginPath();
  c.moveTo(x(0), 280);
  c.lineTo(x(439), 280);
  c.lineTo(x(744), 4);
  c.lineTo(x(744), 416);
  c.lineTo(x(0), 416);
  c.strokeStyle = '#1b1e23';
  c.lineWidth = 32;
  c.stroke();
  c.fillStyle = '#f7f615';
  c.fill();
  star(c, x(90), 156, 50);
  mark(c, logo, x(418), 119, 220);
  for (const [a, b, w, h] of [
    [28, 77, 120, 320],
    [574, 81, 153, 319],
    [160, 78, 142, 320],
  ]) {
    c.strokeStyle = '#151d24';
    c.lineWidth = 1.7;
    c.strokeRect(x(a), b, mirror ? -w : w, h);
  }
  if (mirror) {
    c.fillStyle = '#122334';
    c.fillRect(x(285), 109, 112, 133);
  } else {
    c.fillStyle = '#24262b';
    c.fillRect(160, 194, 142, 5);
  }
  inscription(c, 'PARAMEDIC UNIT', x(225), 300, 117, 12, '#17171c');
  inscription(c, 'AMBULANCE', x(225), 319, 96, 13, '#17171c');
  c.save();
  c.translate(x(651), 208);
  c.strokeStyle = '#161c20';
  c.lineWidth = 4;
  for (const s of sides) {
    c.beginPath();
    c.moveTo(43 * s, 9);
    c.lineTo(54 * s, 207);
    c.lineTo(-43 * s, 40);
    c.stroke();
  }
  const body = c.createLinearGradient(-54, 0, 58, 0);
  body.addColorStop(0, '#778080');
  body.addColorStop(0.32, '#f2f2ea');
  body.addColorStop(1, '#828287');
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(0, 0, 54, 85, 0, 0, 2 * PI);
  c.fill();
  c.stroke();
  c.fillRect(-57, -55, 114, 4);
  inscription(c, 'VILLAGE OF', 0, -27, 54, 9, '#101317');
  inscription(c, 'Millstadt', 0, -5, 88, 16, '#101317', null, 'Georgia');
  c.restore();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.arc(x(460), 431, 83, 0, PI * 2);
  c.fill();
}

function emsTail(c, logo) {
  c.fillStyle = '#333940';
  c.fillRect(0, 0, 600, 530);
  c.strokeStyle = '#f7f615';
  c.lineWidth = 44;
  for (let i = -2; i <= 5; i++) {
    const y = i * 122 - 30;
    c.beginPath();
    c.moveTo(-15, y + 315);
    c.lineTo(300, y);
    c.lineTo(615, y + 315);
    c.stroke();
  }
  for (const s of sides) {
    c.strokeStyle = '#151d22';
    c.lineWidth = 9;
    c.fillStyle = '#14314661';
    c.fillRect(215 + 92 * s, 131, 170, 172);
    c.strokeRect(215 + 92 * s, 131, 170, 172);
    star(c, 300 + 251 * s, 218, 39);
  }
  inscription(c, 'IN GOD WE TRUST', 300, 99, 208, 17, '#0b1117', '#fff', 'Georgia');
  inscription(c, 'PARAMEDIC UNIT', 300, 325, 203, 16, '#0b1117', '#fff', 'Georgia');
  mark(c, logo, 300, 442, 227);
  c.fillStyle = '#f2efe4';
  c.fillRect(9, 470, 89, 46);
  inscription(c, 'M3935', 54, 493, 74, 23, '#141a22');
}

// Pack decals by height so the texture budget follows the selected vehicle.
function atlas(parts) {
  const canvas = document.createElement('canvas');
  const w = parts.some((p) => p.w > 700) ? 1536 : 1024;
  let x = 3,
    y = 3,
    next = y;
  for (const p of parts.sort((a, b) => b.h - a.h)) {
    if (x + p.w + 3 > w) {
      x = 3;
      y = next;
    }
    p.x = x;
    p.y = y;
    x += p.w + 6;
    next = Math.max(next, p.y + p.h + 6);
  }
  canvas.width = w;
  canvas.height = next;
  const c = canvas.getContext('2d');
  for (const p of parts) {
    c.save();
    c.translate(p.x, p.y);
    c.beginPath();
    c.rect(0, 0, p.w, p.h);
    c.clip();
    p.draw(c);
    c.restore();
    const uv = p.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (p.x + uv.getX(i) * p.w) / w, 1 - (p.y + (1 - uv.getY(i)) * p.h) / next);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function merge(parts) {
  const vertexCount = parts.reduce((n, p) => n + p.geometry.attributes.position.count, 0);
  const data = new THREE.BufferGeometry();
  const paint = new Float32Array(vertexCount * 3);
  for (const [key, size] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
  ]) {
    const a = new Float32Array(vertexCount * size);
    let at = 0;
    for (const { geometry, color } of parts) {
      const attr = geometry.attributes[key];
      a.set(attr.array, at);
      if (key === 'position') {
        const rgb = new THREE.Color(color);
        for (let v = 0; v < attr.count; v++) rgb.toArray(paint, at + v * 3);
      }
      at += attr.array.length;
    }
    data.setAttribute(key, new THREE.BufferAttribute(a, size));
  }
  data.setAttribute('color', new THREE.BufferAttribute(paint, 3));
  return data;
}

export function makeRig(id, logo) {
  if (!['ems', 'fire', 'police'].includes(id)) throw new Error('Unknown fleet vehicle');
  const root = new THREE.Group();
  const parts = [],
    decals = [],
    red = [],
    blue = [],
    brakes = [],
    lamps = [],
    wheels = [];
  let target = parts;
  const pose = new THREE.Matrix4(),
    euler = new THREE.Euler();
  function put(g, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    const geometry = g.index ? g.toNonIndexed() : g;
    geometry.applyMatrix4(pose.makeRotationFromEuler(euler.set(rx, ry, rz)).setPosition(x, y, z));
    const item = { geometry, color };
    target.push(item);
    return item;
  }
  function box(x, y, z, w, h, d, color, radius = 0, rx = 0, ry = 0, rz = 0) {
    put(
      radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new THREE.BoxGeometry(w, h, d),
      color,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function disk(x, y, z, r, depth, color, axisX = false, count = 20) {
    put(new THREE.CylinderGeometry(r, r, depth, count), color, x, y, z, axisX ? 0 : H, 0, axisX ? H : 0);
  }
  function label(x, y, z, width, height, yaw, tilt, w, h, draw) {
    target = decals;
    Object.assign(put(new THREE.PlaneGeometry(width, height), 0xffffff, x, y, z, tilt, yaw), { w, h, draw });
    target = parts;
  }
  function light(x, y, z, w, h, d, bank) {
    target = bank;
    box(x, y, z, w, h, d, 0xffffff);
    target = parts;
  }
  function led(x, y, z, width, height, bank, direction = 1, flank = false) {
    const dx = flank ? direction : 0,
      dz = flank ? 0 : direction;
    box(x, y, z, flank ? 0.036 : width + 0.042, height + 0.034, flank ? width + 0.042 : 0.036, chrome);
    box(
      x + dx * 0.017,
      y,
      z + dz * 0.017,
      flank ? 0.021 : width + 0.009,
      height + 0.01,
      flank ? width + 0.009 : 0.021,
      rubber,
    );
    light(x + dx * 0.031, y, z + dz * 0.031, flank ? 0.021 : width, height, flank ? width : 0.021, bank);
    box(
      x + dx * 0.043,
      y,
      z + dz * 0.043,
      flank ? 0.002 : width * 0.81,
      height * 0.11,
      flank ? width * 0.81 : 0.002,
      0xfaf3d6,
    );
  }
  // A pressed side profile with the tyre opening formed before extrusion.
  function body(from, to, width, base, top, color, axle, radius, hub) {
    const path = new THREE.Shape();
    path.moveTo(from, base);
    if (axle !== undefined) {
      path.lineTo(axle - radius, base);
      path.absarc(axle, hub, radius, PI, 0, true);
      path.lineTo(axle + radius, base);
    }
    path.lineTo(to, base);
    path.lineTo(to, top);
    path.lineTo(from, top);
    path.closePath();
    const g = new THREE.ExtrudeGeometry(path, {
      depth: width - 0.05,
      bevelThickness: 0.025,
      bevelSize: 0.017,
      bevelSegments: 1,
      curveSegments: 8,
    });
    put(g, color, width / 2 - 0.025, 0, 0, 0, -H);
  }
  function arch(x, y, z, r, color) {
    put(new THREE.TorusGeometry(r, 0.036, 5, 22, PI), color, x, y, z, 0, H);
  }
  function axle(z, x, r, width, dark = false) {
    target = [];
    for (const s of sides) {
      const hub = s * x;
      const wall = [
        [0.45, -0.5],
        [0.87, -0.5],
        [0.96, -0.43],
        [1, -0.31],
        [1, 0.31],
        [0.96, 0.43],
        [0.89, 0.5],
        [0.81, 0.526],
        [0.73, 0.514],
        [0.62, 0.48],
        [0.45, 0.46],
      ];
      const lathe = new THREE.LatheGeometry(
        wall.map(([radius, d]) => new THREE.Vector2(radius * r, d * width)),
        24,
      );
      put(lathe, rubber, hub, 0, 0, 0, 0, -H);
      const face = s * (x + width * 0.49);
      disk(hub, 0, 0, r * 0.62, width, dark ? 0x2d3844 : chrome, true, 24);
      disk(face, 0, 0, r * 0.526, 0.024, dark ? black : steel, true, 24);
      disk(face + s * 0.022, 0, 0, r * 0.245, 0.062, chrome, true, 16);
      disk(face + s * 0.05, 0, 0, r * 0.175, 0.02, dark ? steel : 0x515e6c, true, 12);
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        disk(
          face + s * 0.014,
          r * 0.426 * Math.sin(a),
          r * 0.426 * Math.cos(a),
          0.029,
          0.012,
          black,
          true,
          6,
        );
        box(face + s * 0.021, r * 0.293 * Math.sin(a), r * 0.293 * Math.cos(a), 0.03, 0.027, 0.027, white);
      }
    }
    const mesh = new THREE.Mesh(merge(target), paint);
    mesh.position.set(0, r, z);
    mesh.castShadow = true;
    root.add(mesh);
    wheels.push({ mesh, r });
    target = parts;
  }

  const paint = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x333841, shininess: 39 });

  // A sloping, tapered glasshouse. z dimensions specify the belt and roof.
  function glasshouse(x, y, y2, front, rear, topFront, topRear, taper, color) {
    const bottom = [
      [-x, y, front],
      [x, y, front],
      [x, y, rear],
      [-x, y, rear],
    ];
    const top = bottom.map(([u, , v]) => [u * taper, y2, v === front ? topFront : topRear]);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      const [a, b, c, d] = [bottom[next], bottom[i], top[i], top[next]];
      const geo = new THREE.PlaneGeometry(1, 1);
      for (const [j, point] of [d, c, a, b].entries()) geo.attributes.position.setXYZ(j, ...point);
      geo.computeVertexNormals();
      put(geo, windowTint, 0, 0, 0);
      const vector = new THREE.Vector3().fromArray(c).sub(new THREE.Vector3().fromArray(b));
      const pillar = new THREE.CylinderGeometry(0.049, 0.058, vector.length(), 8);
      pillar.applyQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector.normalize()),
      );
      put(pillar, color, (b[0] + c[0]) / 2, (y + y2) / 2, (b[2] + c[2]) / 2);
    }
    const slope = Math.atan2(topFront - front, y2 - y);
    const length = Math.hypot(topFront - front, y2 - y);
    label(
      0,
      (y + y2) / 2 + 0.009,
      (front + topFront) / 2 - 0.01,
      2 * x * taper,
      length * 0.97,
      PI,
      slope,
      416,
      172,
      (c) => {
        c.fillStyle = '#283d4a';
        c.fillRect(0, 0, 416, 172);
        c.fillStyle = '#14242f';
        c.fillRect(0, 0, 416, 12);
        c.beginPath();
        c.moveTo(0, 143);
        c.quadraticCurveTo(208, 119, 416, 143);
        c.lineTo(416, 172);
        c.lineTo(0, 172);
        c.fill();
        for (const p of [23, 91, 292]) {
          c.fillStyle = '#ffffff0d';
          c.beginPath();
          c.moveTo(p, 172);
          c.lineTo(p + 116, 0);
          c.lineTo(p + 136, 0);
          c.lineTo(p + 20, 172);
          c.fill();
        }
        c.strokeStyle = '#0d1319';
        c.lineWidth = 5;
        for (const v of [32, 220]) {
          c.beginPath();
          c.moveTo(v, 162);
          c.lineTo(v + 79, 131);
          c.moveTo(v + 19, 130);
          c.lineTo(v + 145, 127);
          c.stroke();
        }
      },
    );
    box(
      0,
      y2,
      (topRear + topFront) / 2,
      2 * x * taper + 0.087,
      0.122,
      topRear - topFront + 0.057,
      color,
      0.052,
    );
  }

  if (id === 'ems') {
    root.name = 'M3935';
    // Graphite E-series cab, lemon lower door skins, polished brush guard.
    box(0, 0.42, 0, 1.48, 0.225, 6.43, black);
    body(-3.25, -1.06, 1.955, 0.436, 1.155, lime, -2.454, 0.444, 0.377);
    box(0, 1.193, -2.163, 1.99, 0.145, 2.23, graphite, 0.06);
    box(0, 1.257, -2.84, 1.857, 0.12, 0.929, graphite, 0.059, -0.082);
    glasshouse(0.943, 1.27, 1.96, -2.466, -1.064, -1.857, -1.064, 0.926, graphite);
    label(0, 1.316, -3.013, 1.415, 0.26, PI, H - 0.082, 440, 72, (c) => {
      c.translate(440, 0);
      c.scale(-1, 1);
      inscription(c, 'AMBULANCE', 220, 36, 413, 49, '#12171c', '#fafafa', 'Georgia');
    });
    for (const s of sides) {
      label(s * 0.804, 1.312, -3.037, 0.166, 0.186, PI, H - 0.082, 80, 80, (c) => star(c, 40, 40, 32));
      box(s * 0.968, 1.235, -2.817, 0.061, 0.061, 0.786, steel, 0.027, -0.082);
      box(s * 1.012, 1.199, -3.012, 0.034, 0.086, 0.218, chrome);
      box(s * 1.033, 1.199, -3.012, 0.017, 0.065, 0.183, 0xac1022);
    }
    box(0, 0.946, -3.277, 1.473, 0.592, 0.136, chrome, 0.044);
    box(0, 0.926, -3.345, 1.365, 0.471, 0.023, black);
    for (let k = 0; k < 8; k++) box(0, 0.729 + k * 0.055, -3.361, 1.339, 0.009, 0.012, steel);
    for (const y of [0.835, 1.066]) box(0, y, -3.394, 1.215, 0.042, 0.05, chrome, 0.015);
    box(0, 0.972, -3.402, 0.325, 0.127, 0.041, 0x10243a, 0.02);
    label(0, 0.972, -3.425, 0.307, 0.102, PI, 0, 170, 50, (c) =>
      inscription(c, 'Millstadt', 85, 26, 149, 32, '#efd980', null, 'Georgia'),
    );
    box(0, 0.481, -3.272, 1.998, 0.303, 0.268, chrome, 0.083);
    box(0, 0.498, -3.402, 1.164, 0.156, 0.036, black);
    for (const y of [0.316, 0.686, 1.186]) box(0, y, -3.46, 1.211, 0.06, 0.061, chrome, 0.025);
    disk(0, 0.481, -3.468, 0.143, 0.086, chrome);
    disk(0, 0.481, -3.512, 0.119, 0.018, 0x1c3757);
    label(0, 0.481, -3.524, 0.205, 0.154, PI, 0, 100, 72, (c) =>
      inscription(c, '3935', 50, 35, 91, 31, '#ffe082'),
    );
    // Raised patient module and retroreflective rear-door field.
    body(-1.06, 3.18, 2.376, 0.449, 0.887, lime, 1.559, 0.47, 0.377);
    box(0, 1.847, 1.058, 2.382, 2.0, 4.305, graphite, 0.054);
    box(0, 2.855, 1.06, 2.408, 0.078, 4.316, steel, 0.035);
    for (const x of [-0.93, -0.468, 0, 0.468, 0.93]) box(x, 2.898, 1.04, 0.018, 0.008, 4.149, chrome);
    for (const x of [-1.094, -0.157, 0, 0.157, 1.094]) {
      box(x, 2.858, -1.106, 0.063, 0.042, 0.036, amber);
      box(x, 2.858, 3.226, 0.063, 0.042, 0.036, 0xe33927);
    }
    for (const z of [-0.886, 0.96, 2.941]) box(0, 2.897, z, 2.248, 0.011, 0.019, chrome);
    label(0, 2.353, -1.102, 1.512, 0.217, PI, 0, 420, 73, (c) =>
      inscription(c, 'PARAMEDIC', 210, 35, 316, 47, '#10151a', '#fff', 'Georgia'),
    );
    label(0, 1.788, 3.216, 2.359, 2.093, 0, 0, 600, 530, (c) => emsTail(c, logo));
    box(0, 1.658, 3.224, 0.018, 1.779, 0.022, black);
    box(0, 0.592, 3.192, 2.393, 0.301, 0.08, steel);
    box(0, 0.385, 3.318, 2.302, 0.083, 0.407, chrome);
    for (let i = -6; i <= 6; i++) box(i * 0.158, 0.436, 3.355, 0.028, 0.011, 0.285, rubber);
    for (let i = -3; i <= 3; i++) {
      led(i * 0.312, 2.628, -1.114, 0.243, 0.134, i < 0 ? red : i === 0 ? lamps : blue, -1);
      led(i * 0.312, 2.664, 3.242, 0.224, 0.128, i === 0 ? brakes : i < 0 ? red : blue);
    }
    for (const s of sides) {
      arch(s * 0.987, 0.377, -2.454, 0.443, lime);
      arch(s * 1.2, 0.377, 1.559, 0.46, lime);
      for (const y of [0.406, 0.585, 1.096]) box(s * 0.935, y, -3.351, 0.364, 0.018, 0.049, steel);
      box(s * 1.02, 0.398, -1.544, 0.229, 0.083, 0.917, chrome);
      box(s * 0.996, 1.148, -1.544, 0.021, 0.063, 0.92, black);
      box(s * 0.995, 1.002, -1.19, 0.027, 0.16, 0.056, black);
      box(s * 1.065, 1.536, -1.99, 0.318, 0.054, 0.086, rubber);
      box(s * 1.228, 1.525, -1.989, 0.235, 0.372, 0.154, rubber, 0.041);
      box(s * 1.23, 1.525, -1.906, 0.177, 0.3, 0.016, steel);
      label(s * 0.998, 0.815, -1.586, 0.579, 0.554, s * H, 0, 157, 157, (c) => {
        c.fillStyle = '#121418';
        c.beginPath();
        c.arc(78, 78, 69, 0, PI * 2);
        c.fill();
        mark(c, logo, 78, 78, 130);
      });
      box(s * 0.843, 0.919, -3.282, 0.358, 0.427, 0.119, chrome, 0.036);
      box(s * 0.84, 0.927, -3.35, 0.294, 0.36, 0.019, steel);
      for (const y of [0.855, 1.026]) light(s * 0.83, y, -3.365, 0.243, 0.126, 0.027, lamps);
      box(s * 0.979, 0.926, -3.354, 0.033, 0.356, 0.031, amber);
      box(s * 0.605, 0.818, -3.434, 0.088, 0.942, 0.154, chrome, 0.028);
      box(s * 0.887, 1.215, -3.392, 0.612, 0.043, 0.062, chrome, 0.02);
      box(s * 1.156, 0.92, -3.364, 0.041, 0.628, 0.046, chrome);
      led(s * 0.365, 1.14, -3.442, 0.21, 0.097, s < 0 ? red : blue, -1);
      led(s * 0.365, 0.676, -3.447, 0.21, 0.097, s < 0 ? blue : red, -1);
      disk(s * 0.83, 0.481, -3.414, 0.084, 0.083, rubber);
      disk(s * 0.83, 0.481, -3.46, 0.052, 0.024, chrome);
      label(s * 1.199, 1.648, 1.058, 4.237, 2.381, s * H, 0, 744, 416, (c) => emsFlank(c, logo, s));
      for (const z of [-0.849, -0.065, 2.089, 2.971])
        led(s * 1.208, 2.661, z, 0.23, 0.133, s < 0 ? red : blue, s, true);
      for (const z of [-0.282, 0.53, 2.363]) {
        box(s * 1.21, 1.394, z, 0.034, 0.149, 0.087, chrome);
        box(s * 1.232, 1.394, z, 0.023, 0.107, 0.047, black);
      }
      box(s * 0.751, 1.671, 3.236, 0.033, 1.781, 0.044, chrome);
      box(s * 0.904, 1.356, 3.274, 0.04, 0.673, 0.054, chrome);
      box(s * 0.072, 1.443, 3.262, 0.049, 0.283, 0.049, black);
      for (const x of [0.731, 0.894, 1.057]) disk(s * x, 0.594, 3.241, 0.074, 0.047, rubber);
      light(s * 1.057, 0.594, 3.273, 0.115, 0.105, 0.022, brakes);
      disk(s * 0.894, 0.594, 3.273, 0.057, 0.019, amber);
      disk(s * 0.731, 0.594, 3.273, 0.057, 0.019, white);
    }
    axle(-2.454, 0.88, 0.377, 0.216);
    axle(1.559, 0.97, 0.377, 0.381);
  }
  if (id === 'fire') {
    root.name = 'Engine 3910';
    box(0, 0.503, 0, 1.798, 0.331, 8.937, rubber);
    body(-4.135, -0.694, 2.416, 0.485, 1.759, scarlet, -2.183, 0.653, 0.534);
    box(0, 2.307, -2.418, 2.428, 1.145, 3.489, white, 0.07);
    box(0, 3.021, -1.432, 2.407, 0.448, 1.513, white, 0.069);
    box(0, 2.944, -2.206, 2.362, 0.42, 0.256, white, 0.06, -0.435);
    box(0, 2.271, -4.159, 2.32, 0.987, 0.081, black, 0.039);
    box(0, 2.271, -4.204, 2.233, 0.909, 0.048, windowTint, 0.022);
    label(0, 2.268, -4.233, 2.194, 0.887, PI, 0, 512, 192, (c) => {
      for (const off of [0, 256]) {
        c.fillStyle = '#ffffff17';
        c.beginPath();
        c.moveTo(off + 17, 192);
        c.lineTo(off + 136, 0);
        c.lineTo(off + 204, 0);
        c.lineTo(off + 84, 192);
        c.fill();
        c.fillStyle = '#0e1723';
        c.fillRect(off, 0, 256, 18);
        c.strokeStyle = '#10171d';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(off + 70, 192);
        c.lineTo(off + 141, 118);
        c.moveTo(off + 122, 165);
        c.lineTo(off + 182, 39);
        c.stroke();
      }
    });
    box(0, 2.273, -4.248, 0.033, 0.965, 0.052, black);
    box(0, 1.364, -4.163, 1.153, 0.556, 0.081, chrome, 0.04);
    box(0, 1.37, -4.206, 1.093, 0.483, 0.028, rubber);
    for (let i = -14; i <= 14; i++) box(i * 0.036, 1.37, -4.227, 0.015, 0.476, 0.017, steel);
    disk(0, 1.426, -4.244, 0.137, 0.051, chrome);
    disk(0, 1.426, -4.281, 0.1, 0.022, 0x4a555e);
    for (const x of [-0.928, -0.139, 0, 0.139, 0.928]) box(x, 2.826, -4.161, 0.09, 0.048, 0.021, amber);
    for (const x of [-0.961, -0.713, -0.494, -0.254, 0, 0.254, 0.494, 0.713, 0.961])
      box(x, 0.938, -4.495, 0.018, 0.015, 0.574, steel);
    box(0, 1.061, -4.165, 2.396, 0.174, 0.041, white);
    box(0, 0.569, -4.47, 2.54, 0.324, 0.785, chrome, 0.113);
    box(0, 0.806, -4.475, 2.448, 0.219, 0.641, steel, 0.035);
    box(0, 0.917, -4.475, 2.448, 0.029, 0.641, chrome);
    box(0, 2.982, -3.809, 1.944, 0.164, 0.334, chrome, 0.04);
    // Ribbed shutters, a nested roof ladder and two ribbed suction hoses.
    body(-0.605, 4.567, 2.425, 0.491, 2.795, scarlet, 2.415, 0.662, 0.534);
    box(0, 2.818, 1.986, 1.313, 0.057, 5.139, steel);
    for (const s of sides) {
      arch(s * 1.219, 0.534, -2.183, 0.65, chrome);
      arch(s * 1.219, 0.534, 2.415, 0.659, chrome);
      box(s * 0.932, 2.939, 1.979, 0.584, 0.422, 5.187, scarlet, 0.028);
      box(s * 0.924, 3.14, 1.979, 0.63, 0.07, 5.187, chrome);
      for (const [z, length] of [
        [-3.426, 1.079],
        [-2.208, 0.765],
        [-1.259, 0.793],
      ]) {
        box(s * 1.218, 2.253, z, 0.027, 0.842, length, black);
        box(s * 1.236, 2.253, z, 0.025, 0.772, length - 0.068, windowTint);
        box(s * 1.256, 2.428, z, 0.013, 0.357, length - 0.076, 0x314b5e);
      }
      for (const z of [-3.956, -2.795, -1.754, -0.831]) box(s * 1.224, 1.962, z, 0.012, 1.722, 0.016, steel);
      for (const z of [-3.419, -1.244]) {
        box(s * 1.219, 0.966, z, 0.024, 0.168, z < -2 ? 1.449 : 1.103, white);
        box(s * 1.231, 0.472, z, 0.234, 0.045, 0.751, chrome);
        box(s * 1.241, 1.384, z + 0.31, 0.036, 0.168, 0.06, chrome);
      }
      for (const y of [2.02, 2.496]) box(s * 1.354, y, -3.903, 0.31, 0.04, 0.04, chrome);
      box(s * 1.471, 2.246, -3.951, 0.174, 0.609, 0.153, chrome, 0.039);
      box(s * 1.471, 2.246, -3.87, 0.143, 0.559, 0.024, windowTint);
      label(s * 1.232, 1.426, -3.443, 0.796, 0.477, s * H, 0, 267, 155, (c) => {
        ['MILLSTADT', 'FIRE PROT.', 'DISTRICT'].forEach((line, i) =>
          inscription(c, line, 133, 25 + i * 50, 246 - i * 23, 34, '#f7cd74', '#301c19', 'Georgia'),
        );
      });
      label(s * 1.23, 1.449, -2.243, 0.667, 0.251, s * H, 0, 196, 78, (c) =>
        inscription(c, '3910', 98, 40, 172, 57, '#fed986', '#271d19', 'Georgia'),
      );
      label(s * 1.233, 1.451, -1.331, 0.446, 0.446, s * H, 0, 140, 140, (c) => {
        c.fillStyle = '#1c2b4c';
        c.strokeStyle = '#efdfba';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(70, 70, 64, 0, PI * 2);
        c.fill();
        c.stroke();
        inscription(c, 'F.P.D.', 70, 42, 79, 17, '#fff');
        inscription(c, '39', 70, 87, 77, 44, '#efc369', '#511');
      });
      box(s * 0.898, 1.293, -4.172, 0.561, 0.177, 0.058, chrome);
      for (const dx of [0.712, 0.895]) light(dx * s, 1.293, -4.218, 0.157, 0.131, 0.048, lamps);
      box(1.079 * s, 1.293, -4.218, 0.157, 0.131, 0.048, amber);
      led(s * 0.853, 1.557, -4.174, 0.212, 0.108, s < 0 ? red : blue, -1);
      for (let i = 0; i < 4; i++)
        led(s * (0.123 + 0.232 * i), 3.006, -3.981, 0.166, 0.088, s < 0 ? red : blue, -1);
      disk(s * 0.443, 0.575, -4.845, 0.082, 0.038, rubber);
      for (const [start, end] of [
        [-0.51, 0.329],
        [0.405, 1.581],
        [1.658, 3.108],
        [3.189, 4.417],
      ]) {
        const base = start === 1.658 ? 1.427 : 0.626;
        const center = (start + end) / 2;
        for (const z of [start, end])
          box(s * 1.226, (base + 2.684) / 2, z, 0.042, 2.684 - base, 0.026, chrome);
        for (let y = base + 0.032; y < 2.681; y += 0.085)
          box(s * 1.219, y, center, 0.027, 0.008, end - start, 0x82141c);
        box(s * 1.243, base + 0.105, center, 0.057, 0.042, end - start - 0.194, chrome);
      }
      box(s * 1.238, 0.966, 0.016, 0.014, 0.168, 1.221, white);
      box(s * 1.238, 1.532, 0.977, 0.014, 0.158, 1.421, white, 0, -0.977);
      box(s * 1.238, 2.088, 2.955, 0.014, 0.168, 3.238, white);
      box(s * 0.933, 1.797, 4.622, 0.052, 0.486, 0.081, chrome);
      for (const z of [-0.325, 4.193]) led(s * 1.23, 2.909, z, 0.219, 0.11, s < 0 ? red : blue, s, true);
      box(s * 0.248 - 0.29, 2.956, 1.987, 0.038, 0.159, 5.018, chrome);
      led(s * 0.946, 2.884, 4.589, 0.233, 0.148, s < 0 ? red : blue);
      box(s * 0.921, 2.088, 4.598, 0.603, 0.164, 0.014, white);
      box(s * 1.007, 1.207, 4.608, 0.238, 0.579, 0.046, chrome);
      for (const [i, color] of [white, amber, 0x890f1b].entries())
        box(s * 1.007, 1.004 + i * 0.136, 4.644, 0.195, 0.107, 0.028, color);
      light(s * 1.007, 1.414, 4.644, 0.2, 0.112, 0.031, brakes);
    }
    for (let z = -0.442; z < 4.512; z += 0.286) box(-0.291, 3.012, z, 0.511, 0.032, 0.041, chrome);
    for (const x of [0.184, 0.481]) {
      disk(x, 2.985, 1.998, 0.115, 4.872, rubber);
      for (const z of [-0.393, 4.453]) disk(x, 2.985, z, 0.13, 0.176, chrome);
      for (let z = -0.21; z < 4.401; z += 0.195) box(x, 3.087, z, 0.128, 0.025, 0.021, 0x444a4f);
    }
    // Rear-mount pump, shutter, step and access ladder.
    box(0, 0.496, 4.708, 2.431, 0.098, 0.307, chrome);
    box(0, 1.651, 4.589, 1.252, 2.237, 0.055, steel);
    box(0, 1.79, 4.647, 1.003, 1.204, 0.062, chrome);
    for (let y = 1.25; y < 2.393; y += 0.057) box(0, y, 4.683, 0.984, 0.012, 0.014, steel);
    box(0, 1.283, 4.696, 0.819, 0.054, 0.047, black);
    label(0, 1.826, 4.698, 0.72, 0.371, 0, 0, 238, 118, (c) =>
      inscription(c, '3910', 119, 57, 213, 63, '#ac1b26', '#fff', 'Georgia'),
    );
    for (const x of [-0.849, -0.314, 0, 0.314]) {
      const r = x ? 0.066 : 0.161;
      disk(x, 0.863, 4.677, r, 0.182, chrome);
      disk(x, 0.863, 4.776, r * 0.76, 0.031, black);
    }
    box(0, 2.536, 4.639, 1.067, 0.113, 0.039, rubber);
    for (let i = -5; i <= 5; i++) box(i * 0.093, 2.536, 4.666, 0.069, 0.059, 0.026, amber);
    for (const x of [-1.208, -0.727]) box(x, 1.893, 4.78, 0.041, 2.604, 0.051, rubber);
    for (let y = 0.704; y < 3.191; y += 0.302) box(-0.967, y, 4.78, 0.472, 0.063, 0.074, chrome);
    axle(-2.183, 1.029, 0.534, 0.321);
    axle(2.415, 0.983, 0.534, 0.452);
  }

  if (id === 'police') {
    root.name = 'Millstadt Police Interceptor';
    box(0, 0.381, 0.074, 1.352, 0.296, 4.741, black);
    body(-2.21, -0.264, 1.941, 0.305, 0.99, midnight, -1.47, 0.444, 0.38);
    body(-0.277, 2.423, 1.944, 0.305, 1.131, midnight, 1.555, 0.444, 0.38);
    box(0, 0.585, -2.238, 1.94, 0.568, 0.393, midnight, 0.102);
    box(0, 0.959, -1.285, 1.947, 0.212, 2.232, midnight, 0.083);
    box(0, 1.079, -1.614, 1.783, 0.098, 1.603, midnight, 0.047, -0.082);
    box(0, 1.104, 0.654, 1.956, 0.136, 3.477, midnight, 0.062, -0.039);
    glasshouse(0.949, 1.154, 1.756, -1.171, 2.468, -0.438, 2.096, 0.824, midnight);
    box(0, 1.715, 2.079, 1.729, 0.078, 0.318, black, 0.032);
    box(0, 0.733, 2.428, 1.902, 0.829, 0.286, midnight, 0.097);
    box(0, 0.476, 2.509, 1.896, 0.182, 0.183, rubber, 0.052);
    box(0, 0.362, 2.495, 1.667, 0.052, 0.169, steel);
    box(0, 1.105, 2.563, 1.758, 0.204, 0.046, black, 0.019);
    light(0, 1.747, 2.235, 0.498, 0.027, 0.041, brakes);
    label(0, 0.895, 2.581, 1.145, 0.265, 0, 0, 436, 103, (c) => {
      c.transform(1, 0, -0.22, 1, 18, 0);
      inscription(c, 'POLICE', 214, 50, 399, 71, '#f6fbff', '#555e6b');
    });
    label(0, 0.563, 2.609, 0.867, 0.09, 0, 0, 373, 47, (c) =>
      inscription(c, 'TO PROTECT AND SERVE', 186, 22, 355, 29, '#f8f8fa'),
    );
    for (const x of [-0.5, -0.25, 0.25, 0.5]) box(x, 1.82, 0.802, 0.022, 0.012, 2.135, 0x303841);
    box(0, 1.462, 2.316, 0.974, 0.025, 0.013, black, 0, 0, 0, 0.061);
    box(0, 0.872, -2.391, 1.138, 0.307, 0.128, black, 0.059);
    for (let i = -2; i < 3; i++) box(0, 0.882 + i * 0.048, -2.457, 1.049, 0.009, 0.016, 0x515663);
    box(0, 0.568, -2.417, 1.465, 0.181, 0.058, black);
    for (const y of [0.574, 0.931]) box(0, y, -2.561, 0.955, 0.049, 0.062, rubber);
    for (const s of sides) {
      for (const axleZ of [-1.47, 1.555]) arch(s * 0.967, 0.379, axleZ, 0.439, 0x303239);
      box(s * 0.974, 0.337, 0.054, 0.046, 0.14, 2.156, 0x343944);
      box(s * 0.971, 1.085, 0.294, 0.02, 0.019, 2.655, steel);
      box(s * 0.735, 1.804, 0.813, 0.046, 0.054, 2.187, rubber, 0.02);
      box(s * 0.869, 1.456, 0.169, 0.054, 0.649, 0.142, black, 0.015, 0, 0, s * 0.267);
      box(s * 0.869, 1.456, 1.15, 0.054, 0.649, 0.142, black, 0.015, 0, 0, s * 0.267);
      box(s * 1.026, 1.197, -0.816, 0.229, 0.155, 0.194, midnight, 0.05);
      box(s * 1.03, 1.198, -0.719, 0.184, 0.113, 0.033, steel);
      for (const z of [0.032, 0.953]) box(s * 0.993, 1.009, z, 0.042, 0.033, 0.16, steel);
      for (let i = -2; i <= 2; i++)
        light(s * 1.001, 0.333, i * 0.373, 0.02, 0.043, 0.175, i % 2 ? red : blue);
      label(s * 0.981, 0.743, 0.026, 2.066, 0.566, s * H, 0, 592, 160, (c) => {
        const offset = s < 0 ? 333 : 268;
        c.save();
        c.transform(1, 0, -0.224, 1, 14, 0);
        inscription(c, 'MILLSTADT', offset - 107, 32, 225, 26, '#d4dde6', '#020815');
        inscription(c, 'POLICE', offset, 98, 461, 84, '#eff5fa', '#484f57');
        c.restore();
        c.translate(s < 0 ? 47 : 546, 80);
        c.fillStyle = '#d9dfe7';
        c.beginPath();
        c.moveTo(-36, -25);
        c.lineTo(0, -46);
        c.lineTo(36, -25);
        c.quadraticCurveTo(31, 32, 0, 49);
        c.quadraticCurveTo(-31, 32, -36, -25);
        c.fill();
        c.fillStyle = '#586678';
        c.beginPath();
        for (let i = 0; i < 12; i++) {
          const r = i % 2 ? 12 : 25;
          c.lineTo(Math.sin((i * PI) / 6) * r, Math.cos((i * PI) / 6) * r);
        }
        c.fill();
      });
      box(s * 0.728, 0.95, -2.363, 0.413, 0.133, 0.124, steel, 0.041);
      light(s * 0.722, 0.967, -2.432, 0.321, 0.066, 0.021, lamps);
      light(s * 0.628, 0.912, -2.432, 0.146, 0.034, 0.021, lamps);
      box(s * 0.906, 0.939, -2.423, 0.042, 0.109, 0.032, amber);
      for (const y of [0.612, 1.026]) disk(s * 0.49, y, -2.603, 0.024, 0.008, steel, false, 8);
      box(s * 0.49, 0.756, -2.517, 0.069, 0.759, 0.156, black, 0.031);
      box(s * 0.49, 0.743, -2.602, 0.073, 0.622, 0.006, rubber);
      box(s * 0.757, 1.098, 2.543, 0.334, 0.269, 0.085, 0x741420, 0.039);
      for (const y of [1.004, 1.19]) light(s * 0.737, y, 2.586, 0.308, 0.043, 0.029, brakes);
      const bank = s < 0 ? red : blue;
      light(s * 0.693, 1.098, 2.59, 0.169, 0.059, 0.019, bank);
      light(s * 0.364, 0.88, -2.478, 0.142, 0.055, 0.028, bank);
      light(s * 0.44, 1.615, -0.648, 0.411, 0.048, 0.079, bank);
      light(s * 0.486, 1.56, 2.243, 0.409, 0.054, 0.068, bank);
      disk(s * 0.632, 0.302, 2.448, 0.063, 0.154, chrome);
      disk(s * 0.632, 0.302, 2.532, 0.049, 0.014, black);
    }
    axle(-1.47, 0.851, 0.38, 0.235, true);
    axle(1.555, 0.852, 0.38, 0.235, true);
  }

  const add = (batch, material) => {
    const m = new THREE.Mesh(merge(batch), material);
    m.castShadow = batch === parts;
    root.add(m);
    return m;
  };
  add(parts, paint);
  const map = atlas(decals);
  add(
    decals,
    new THREE.MeshLambertMaterial({
      map,
      alphaTest: 0.36,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.19,
    }),
  );
  const ledBatch = (batch, color) =>
    add(batch, new THREE.MeshBasicMaterial({ color, toneMapped: false })).material;
  const port = ledBatch(red, 0xfc1d15),
    starboard = ledBatch(blue, 0x207eff);
  const stop = ledBatch(brakes, 0xb71725);
  ledBatch(lamps, 0xfffbe6);
  const values = id === 'fire' ? [0xd81822, 0xff9978, 0x9f1122] : [0x1157d8, 0x6ecaff, 0x193f80];
  let lastTime;
  root.userData.update = (seconds, speed, braking, lights) => {
    const delta = Math.min(0.1, Math.max(0, seconds - (lastTime ?? seconds)));
    lastTime = seconds;
    for (const { mesh, r } of wheels) mesh.rotation.x -= (speed * delta) / r;
    const phase = (seconds * 1.65) % 1;
    const flash = phase % 0.5 < 0.15 || (phase % 0.5 > 0.24 && phase % 0.5 < 0.37);
    port.color.setHex(!lights ? 0x9b1423 : flash && phase < 0.5 ? 0xff8c79 : 0xd50820);
    starboard.color.setHex(values[!lights ? 2 : flash && phase >= 0.5 ? 1 : 0]);
    stop.color.setHex(braking ? 0xff4936 : 0x981321);
  };
  root.userData.update(0, 0, false, true);
  return root;
}
