import * as T from 'three';
import { fitMark } from './kits.js';

const PI = Math.PI;
const V = T.Vector3;
const down = new V(0, -1, 0);
const white = '#fffcf0',
  black = '#161620';
const profiles = [
  ['#aa5631', '#271e22', 39],
  ['#f3ae74', '#8a4222', 12],
  ['#77402d', '#17141a', 23],
  ['#d58953', '#2e2525', 8],
];

// Build a single vertex-colored mesh per independently posed part. Profiles
// are stacked elliptical cross sections [height, half-width, depth, z, x].
function sculpt(material) {
  const xyz = [],
    rgb = [],
    indices = [];
  function section(color, x, y, z, rows, n = 16, roll = 0, yaw = 0) {
    const start = xyz.length / 3;
    const tint = new T.Color(color);
    const transform = new T.Euler(0, yaw, roll, 'YXZ');
    rows.forEach(([h, w, d, dz = 0, dx = 0], i) => {
      for (let j = 0; j < n; j++) {
        const a = (j * 2 * PI) / n;
        const p = new V(w * Math.sin(a) + dx, h, d * Math.cos(a) + dz);
        p.applyEuler(transform);
        xyz.push(x + p.x, y + p.y, z + p.z);
        rgb.push(tint.r, tint.g, tint.b);
        if (!i) continue;
        const left = start + (i - 1) * n + j;
        const right = start + (i - 1) * n + ((j + 1) % n);
        indices.push(left, right, left + n, right, right + n, left + n);
      }
    });
    const top = start + (rows.length - 1) * n;
    for (let j = 1; j < n - 1; j++) {
      indices.push(start, start + j + 1, start + j, top, top + j, top + j + 1);
    }
  }
  function oval(c, x, y, z, w, h, d, roll = 0, yaw = 0) {
    const rows = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 7 - 0.5) * PI;
      return [h * Math.sin(a), w * Math.cos(a), d * Math.cos(a)];
    });
    section(c, x, y, z, rows, 12, roll, yaw);
  }
  function finish(parent, x = 0, y = 0, z = 0) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    parent.add(mesh);
    mesh.position.set(x, y, z);
    return mesh;
  }
  return { section, oval, finish };
}

// A curved print follows each side of the tapered shirt. A missing asset
// stays plain lettering. The supplied texture is never altered.
function print(torso, logo, label, ink, back) {
  let texture = logo;
  if (!texture) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.font = '900 ' + (back ? 201 : 111) + 'px Arial, sans-serif';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 138, 242);
    texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
  }
  const [width, height] = logo ? fitMark(logo.image, 0.57, 0.5) : [0.5, 0.46];
  const geometry = new T.PlaneGeometry(1, 1, 20, 6);
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) * width;
    const y = 0.323 + points.getY(i) * height;
    const t = (y - 0.07) / 0.51;
    // Keep vertical stitches straight as the jersey tapers toward the waist.
    const depth = (0.198 + 0.051 * t) * Math.sqrt(1 - (x / (0.3 + 0.088 * t)) ** 2);
    points.setXYZ(i, x, y, depth + 0.006);
  }
  geometry.computeVertexNormals();
  const decal = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  if (back) decal.rotation.y = PI;
  torso.add(decal);
}

export function makePlayer(index, kit, bigHead = false) {
  const [skin, hair, number] = profiles[index];
  const { body, trim, accent, ink } = kit;
  const root = new T.Group();
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  const part = () => sculpt(material);
  const shirt = part();
  shirt.section(body, 0, 0, 0, [
    [-0.1, 0.33, 0.215],
    [0.07, 0.3, 0.198],
    [0.58, 0.388, 0.249],
    [0.63, 0.32, 0.197],
    [0.675, 0.17, 0.16],
  ]);
  shirt.section(trim, 0, 0, 0, [
    [-0.031, 0.331, 0.22],
    [0.022, 0.322, 0.217],
  ]);
  shirt.section(accent, 0, 0, 0, [
    [0.023, 0.319, 0.216],
    [0.04, 0.318, 0.211],
  ]);
  shirt.section(trim, 0, 0, 0, [
    [0.62, 0.225, 0.214],
    [0.682, 0.17, 0.163],
  ]);
  shirt.section(skin, 0, 0, 0, [
    [0.679, 0.146, 0.144],
    [0.88, 0.155, 0.145],
  ]);
  for (const s of [-1, 1]) {
    shirt.section(trim, 0, 0, 0, [
      [0.032, 0.047, 0.11, 0, s * 0.288],
      [0.56, 0.075, 0.15, 0, s * 0.348],
    ]);
    shirt.section(accent, 0, 0, 0, [
      [0.05, 0.024, 0.08, 0, s * 0.315],
      [0.54, 0.034, 0.092, 0, s * 0.389],
    ]);
  }
  const torso = shirt.finish(root, 0, 0.9);
  print(torso, kit.logo, kit.abbr, ink, false);
  print(torso, null, number, ink, true);

  const face = part();
  face.section(
    skin,
    0,
    0,
    0,
    [
      [-0.293, 0.139, 0.153, 0.056],
      [-0.247, 0.243, 0.237, 0.039],
      [-0.115, 0.31, 0.292, 0.016],
      [0.082, 0.331, 0.317],
      [0.24, 0.27, 0.273],
      [0.3, 0.154, 0.161],
    ],
    24,
  );
  for (const s of [-1, 1]) {
    face.oval(skin, s * 0.314, -0.048, -0.018, 0.064, 0.086, 0.054);
    face.oval(white, s * 0.128, -0.04, 0.277, 0.083, 0.064, 0.034, s * 0.14, s * 0.4);
    face.oval(black, s * 0.115, -0.036, 0.305, 0.036, 0.051, 0.017, 0, s * 0.38);
    face.oval(white, s * 0.11 - 0.009, -0.02, 0.321, 0.011, 0.013, 0.006);
    face.oval(hair, s * 0.135, 0.02, 0.293, 0.112, 0.029, 0.023, s * 0.26, s * 0.45);
  }
  face.oval(skin, 0, -0.1, 0.305, 0.054, 0.043, 0.047);
  face.oval(black, 0, -0.181, 0.281, 0.109, 0.039, 0.018, 0.05);
  face.oval(white, 0, -0.173, 0.286, 0.096, 0.022, 0.017, 0.055);
  // Four different silhouettes, from a close crop to a high puff.
  face.section(hair, 0, 0, 0, [
    [0.116, 0.337, 0.323],
    [0.231, 0.309, 0.302],
    [0.316, 0.228, 0.229],
    [0.351, 0.1, 0.13],
  ]);
  if (index === 0)
    face.section(
      hair,
      0,
      0,
      0,
      [
        [0.17, 0.32, 0.312],
        [0.382, 0.303, 0.275],
        [0.407, 0.254, 0.247],
      ],
      12,
    );
  if (index === 1 || index === 3) {
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6;
      face.oval(
        hair,
        0.241 * Math.sin(a),
        0.244 + 0.026 * Math.cos(j * 9),
        0.216 * Math.cos(a),
        0.102,
        0.12,
        0.109,
      );
    }
    if (index === 3) face.oval(hair, 0, 0.319, -0.268, 0.234, 0.213, 0.226);
  }
  if (index !== 1) {
    face.section(
      trim,
      0,
      0,
      0,
      [
        [0.075, 0.343, 0.327],
        [0.192, 0.337, 0.324],
      ],
      24,
    );
    face.section(
      accent,
      0,
      0,
      0,
      [
        [0.148, 0.343, 0.33],
        [0.171, 0.342, 0.33],
      ],
      24,
    );
  }
  const head = face.finish(torso, 0, bigHead ? 1.14 : 0.967, 0.044);
  head.scale.setScalar(bigHead ? 1.68 : 1);

  function limb(s) {
    const a = part(),
      b = part(),
      c = part(),
      d = part(),
      shoe = part();
    a.oval(skin, 0, -0.014, 0, 0.164, 0.164, 0.166);
    a.section(skin, 0, 0, 0, [
      [-0.438, 0.095, 0.103],
      [-0.25, 0.135, 0.14],
      [-0.1, 0.131, 0.132],
    ]);
    b.section(skin, 0, 0, 0, [
      [-0.38, 0.07, 0.079],
      [-0.18, 0.111, 0.118],
      [-0.05, 0.119, 0.115],
      [0.071, 0.076, 0.071],
    ]);
    b.section(trim, 0, 0, 0, [
      [-0.353, 0.094, 0.096],
      [-0.265, 0.105, 0.104],
    ]);
    b.oval(skin, 0, -0.413, 0, 0.103, 0.112, 0.095);
    b.oval(skin, -s * 0.084, -0.384, 0.035, 0.044, 0.066, 0.043);
    c.section(skin, 0, 0, 0, [
      [-0.486, 0.111, 0.116],
      [-0.282, 0.149, 0.151],
    ]);
    c.section(body, 0, 0, 0, [
      [-0.346, 0.183, 0.191],
      [-0.1, 0.184, 0.205],
      [0.022, 0.152, 0.187],
    ]);
    c.section(trim, 0, 0, 0, [
      [-0.361, 0.185, 0.195],
      [-0.304, 0.185, 0.196],
    ]);
    c.section(accent, 0, 0, 0, [
      [-0.301, 0.185, 0.196],
      [-0.279, 0.185, 0.196],
    ]);
    c.section(trim, s * 0.166, 0, 0, [
      [-0.293, 0.026, 0.072],
      [-0.035, 0.035, 0.065],
    ]);
    d.section(skin, 0, 0, 0, [
      [-0.365, 0.081, 0.083],
      [-0.148, 0.126, 0.125],
      [0.038, 0.117, 0.119],
      [0.088, 0.084, 0.087],
    ]);
    d.section(white, 0, 0, 0, [
      [-0.415, 0.095, 0.09],
      [-0.185, 0.124, 0.126],
    ]);
    d.section(trim, 0, 0, 0, [
      [-0.25, 0.12, 0.122],
      [-0.216, 0.125, 0.127],
    ]);
    shoe.section(white, 0, 0, 0, [
      [-0.122, 0.13, 0.211, 0.044],
      [-0.101, 0.138, 0.224, 0.053],
      [-0.064, 0.139, 0.227, 0.054],
    ]);
    shoe.section(trim, 0, 0, 0, [
      [-0.065, 0.141, 0.226, 0.057],
      [0.004, 0.137, 0.215, 0.052],
      [0.056, 0.113, 0.154, 0.001],
      [0.121, 0.123, 0.126, -0.018],
    ]);
    shoe.section(body, 0, 0, 0, [
      [0.072, 0.127, 0.15],
      [0.133, 0.124, 0.131, -0.011],
    ]);
    shoe.oval(white, 0, 0.002, 0.17, 0.111, 0.044, 0.09);
    return {
      s,
      upper: a.finish(root),
      fore: b.finish(root),
      thigh: c.finish(root),
      shin: d.finish(root),
      foot: shoe.finish(root),
    };
  }
  const pair = [limb(-1), limb(1)];
  const v = new V(),
    pole = new V(),
    target = new V();
  const hip = new V(),
    shoulder = new V(),
    other = new V();

  // Equal-length links solve from the wrist/ankle back to the joint.
  // The bend direction keeps the elbows behind and knees in front.
  function bend(first, second, start, end, length, axis) {
    v.subVectors(end, start);
    const distance = Math.min(2 * length, v.length());
    v.normalize();
    axis.addScaledVector(v, -axis.dot(v)).normalize();
    first.position.copy(start);
    second.position
      .copy(start)
      .addScaledVector(v, distance * 0.5)
      .addScaledVector(axis, Math.sqrt(Math.max(0, length * length - distance * distance * 0.25)));
    other.copy(start).addScaledVector(v, distance);
    first.quaternion.setFromUnitVectors(down, v.subVectors(second.position, start).normalize());
    second.quaternion.setFromUnitVectors(down, v.subVectors(other, second.position).normalize());
  }

  function update(p, time, ownsBall, ball) {
    const { x = 0, y = 0, z = 0, yaw = 0, action, progress: t = 0 } = p;
    root.position.set(x, y, z);
    root.rotation.y = yaw;
    const run = Math.min(1, Math.hypot(p.vx || 0, p.vz || 0) / 5);
    const stride = (p.progress === undefined ? time * 15 : t * PI * 2) + index * 1.8;
    const swing = Math.sin(stride) * run;
    const wave = Math.sin(PI * t);
    const hit = action === 'stun' ? wave : 0;
    const air = Math.min(1, y * 1.8);
    const reach = action === 'dunk' || action === 'fall' || action === 'shoot';
    const lean =
      run * 0.174 - air * (reach ? 0.066 : 0.23) - hit * 0.54 + (action === 'shove' ? 0.38 * wave : 0);
    const waist = 0.884 - 0.041 * Math.abs(swing) + 0.012 * Math.sin(4 * time) - hit * 0.17;
    torso.position.y = waist;
    torso.rotation.set(lean, -0.147 * swing, -0.039 * swing + hit * 0.19);
    head.position.z = bigHead && reach ? -0.163 : 0.044;
    head.rotation.set(-lean * 0.7 - air * 0.2, 0.17 * swing, -0.065 * wave);
    for (const { s, upper, fore, thigh, shin, foot } of pair) {
      const step = swing * s;
      const lift = Math.max(0, Math.cos(stride) * s) * run;
      hip.set(s * 0.16, waist, 0);
      target.set(
        s * (0.25 + hit * 0.13),
        0.122 + 0.18 * lift + air * (s === 1 ? 0.29 : 0.12),
        0.313 * step + air * (s === 1 ? 0.014 : -0.34),
      );
      bend(thigh, shin, hip, target, 0.415, pole.set(s * 0.18, 0, 1));
      foot.position.copy(target);
      foot.rotation.set(lift * 0.71 + air * 0.51, s * 0.14, 0);
      shoulder
        .set(s * 0.404, 0.527, 0)
        .applyQuaternion(torso.quaternion)
        .add(torso.position);
      target.set(
        s * (0.495 + 0.21 * hit),
        0.842 + Math.max(0, -step) * 0.35 + hit * 0.68,
        0.184 - 0.39 * step,
      );
      if (action === 'dunk' || action === 'fall') {
        target.set(s * 0.176, 2.105, 0.526);
        if (action === 'fall') target.lerp(other.set(s * 0.68, 0.895, 0.167), t);
      } else if (action === 'block') {
        target.set(s * 0.475, 1.11 + 1.31 * wave, 0.34);
      } else if (action === 'shoot') {
        target.set(s * 0.149, 1.1 + 1.045 * Math.min(1, t / 0.4), 0.49);
        if (t > 0.61) target.lerp(other.set(s * 0.55, 0.896, 0.211), (t - 0.61) / 0.39);
      } else if (action === 'pass' || action === 'shove') {
        target.set(s * (action === 'pass' ? 0.163 : 0.315), 1.34, 0.33 + 0.43 * wave);
      } else if (s < 0 && ownsBall && ball) {
        target.set(ball.x - x, ball.y - y + 0.167, ball.z - z).applyAxisAngle(pole.set(0, 1, 0), -yaw);
        target.y = Math.max(0.776, target.y);
      }
      // Raise hands around the head instead of crossing through the face.
      if (reach) pole.set(s * 0.7, -0.65, 0.56);
      else pole.set(s * 0.42, -0.65, -1);
      bend(upper, fore, shoulder, target, 0.443, pole);
    }
  }
  return { root, update };
}
