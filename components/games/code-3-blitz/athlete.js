// Shapes are built in yard units, +Z forward. Bake all the pads, stripes,
// cleats, mask bars, etc. into one draw per articulated section.
import * as T from 'three';
import { thread } from './gear.js';

export function batch(parent, material) {
  const xyz = [],
    normals = [],
    rgb = [];
  const v = new T.Vector3();
  function add(g, paint) {
    const c = new T.Color(paint);
    const { position, normal } = g.attributes;
    for (let i = 0; i < (g.index?.count ?? position.count); i++) {
      const j = g.index ? g.index.getX(i) : i;
      v.fromBufferAttribute(position, j);
      xyz.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, j);
      normals.push(v.x, v.y, v.z);
      rgb.push(c.r, c.g, c.b);
    }
    g.dispose();
  }
  return {
    box(x, y, z, w, h, d, color, angle = 0) {
      add(new T.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), color);
    },
    puff(x, y, z, w, h, d, color, n = 10) {
      add(new T.SphereGeometry(0.5, n, Math.max(5, (n * 0.6) | 0)).scale(w, h, d).translate(x, y, z), color);
    },
    taper(x, y, z, w, h, d, ratio, color) {
      add(new T.CylinderGeometry(0.5, 0.5 * ratio, 1, 12).scale(w, h, d).translate(x, y, z), color);
    },
    rod(a, b, r, color) {
      const p = new T.Vector3(...a),
        q = new T.Vector3(...b);
      const len = p.distanceTo(q);
      const mid = p.clone().lerp(q, 0.5);
      const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize());
      add(new T.CylinderGeometry(r, r, len, 6).applyQuaternion(rot).translate(mid.x, mid.y, mid.z), color);
    },
    finish() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      const mesh = new T.Mesh(g, material);
      parent.add(mesh);
      return mesh;
    },
  };
}

export function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// A single draw covers both sides of the helmet, the front and the back.
// The chest has room for a wider patch than the helmet. Fit in world units
// before sampling the atlas so a circular seal stays circular on either panel.
function patches(body, kit, num) {
  const atlas = 768;
  function crest(c, start, aspect) {
    const cx = start + 128;
    c.save();
    c.beginPath();
    c.rect(start, 0, 256, 256);
    c.clip();
    if (kit.logo?.naturalWidth) {
      const img = kit.logo;
      const ratio = img.naturalWidth / img.naturalHeight;
      const w = 238 * Math.min(1, ratio / aspect);
      const h = 238 * Math.min(1, aspect / ratio);
      const left = cx - w / 2,
        top = 128 - h / 2;
      // Stitch the outer edge behind the original pixels for legibility
      // against both home and away colors. No recoloring of the crest.
      for (let n = 0; n < 12; n++) {
        const angle = (Math.PI * n) / 6;
        c.drawImage(img, left + Math.cos(angle) * 4, top + Math.sin(angle) * 4, w, h);
      }
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = thread(kit.id);
      c.fillRect(start, 0, 256, 256);
      c.globalCompositeOperation = 'source-over';
      c.drawImage(img, left, top, w, h);
    } else {
      c.strokeStyle = '#091225';
      c.fillStyle = '#fff8de';
      c.lineWidth = 18;
      c.font = '900 138px Barlow, Arial, sans-serif';
      c.strokeText(kit.short, cx, 138, 231);
      c.fillText(kit.short, cx, 138, 231);
    }
    c.restore();
  }
  function stamp(c, num) {
    c.clearRect(0, 0, atlas, 256);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.fillStyle = kit.ink;
    c.strokeStyle = kit.trim;
    c.font = '1000 217px "Arial Black",Arial,sans-serif';
    c.lineWidth = 13;
    crest(c, 0, 0.892 / 0.715);
    crest(c, 512, 1);
    c.strokeText(num, 384, 143, 227);
    c.fillText(num, 384, 143, 227);
  }
  const map = paint(atlas, 256, (c) => stamp(c, num));
  map.anisotropy = 4;
  const xyz = [],
    uv = [],
    indices = [];
  function panel(column, fn) {
    const base = xyz.length / 3;
    for (let j = 0; j <= 8; j++)
      for (let i = 0; i <= 8; i++) {
        xyz.push(...fn(i / 8 - 0.5, j / 8 - 0.5));
        uv.push((column * 256 + 2 + (i / 8) * 252) / atlas, (2 + (j / 8) * 252) / 256);
        if (i < 8 && j < 8) {
          const k = base + j * 9 + i;
          indices.push(k, k + 1, k + 9, k + 1, k + 10, k + 9);
        }
      }
  }
  for (const sign of [1, -1])
    panel(sign === 1 ? 0 : 1, (u, v) => {
      const x = u * 0.892 * sign,
        y = 0.574 + v * 0.715;
      const r = 0.68 + (0.32 * (y - 0.11)) / 0.82;
      const bib = 0.381 * r * Math.sqrt(Math.max(0, 1 - (x / (0.66 * r)) ** 2));
      const shoulder = 0.38 * Math.sqrt(Math.max(0, 1 - (x / 0.735) ** 2 - ((y - 0.78) / 0.23) ** 2));
      return [x, y, sign * (0.013 + Math.max(bib, shoulder))];
    });
  for (const s of [-1, 1])
    panel(2, (x, y) => [
      s * 0.497 * Math.sqrt(1 - ((0.588 * x) / 0.486) ** 2 - ((0.588 * y) / 0.468) ** 2),
      1.315 + y * 0.588,
      -0.027 - s * x * 0.588,
    ]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  body.add(new T.Mesh(g, new T.MeshLambertMaterial({ map, alphaTest: 0.18, side: T.DoubleSide })));
  return (next) => {
    if (next === num) return;
    num = next;
    stamp(map.image.getContext('2d'), next);
    map.needsUpdate = true;
  };
}

const black = 0x111a27,
  white = 0xf9f4de,
  steel = 0xaac0cd;
function limb(parent, x, y, z) {
  const pivot = new T.Group();
  parent.add(pivot);
  pivot.position.set(x, y, z);
  return pivot;
}

export function makeAthlete(kit, num, index, mat) {
  const { jersey, trim, pants, helmet, ink } = kit;
  const skin = [0x874325, 0xc78655, 0xe5ac7e, 0x5f331f, 0xb56841][index % 5];
  const base = new T.Group(),
    hip = limb(base, 0, 1.1, 0),
    body = limb(hip, 0, 0, 0);
  const b = batch(body, mat);
  b.taper(0, 0.52, 0, 1.32, 0.82, 0.762, 0.68, jersey);
  b.puff(0, 0.78, 0, 1.47, 0.46, 0.76, jersey);
  b.taper(0, 0.195, 0, 0.98, 0.08, 0.56, 0.94, trim);
  b.taper(0, 0.13, 0, 0.922, 0.066, 0.54, 1, black);
  b.box(0, 0.125, 0.278, 0.155, 0.072, 0.04, steel);
  b.puff(0, 0, 0, 0.974, 0.49, 0.608, pants);
  b.taper(0, 0.976, 0, 0.674, 0.095, 0.586, 1.25, trim);
  b.taper(0, 1.045, 0, 0.568, 0.137, 0.505, 1, skin);
  // Oversized shell with a contrasting crown stripe and mirrored visor.
  b.puff(0, 1.315, -0.027, 0.963, 0.935, 0.973, helmet, 20);
  for (let i = 0; i < 12; i++) {
    const pt = (j) => [
      0,
      1.315 + 0.455 * Math.sin(0.32 + j * 0.245),
      -0.028 + 0.469 * Math.cos(0.32 + j * 0.245),
    ];
    b.rod(pt(i), pt(i + 1), 0.047, trim);
  }
  b.puff(0, 1.286, 0.246, 0.91, 0.55, 0.629, black, 16);
  b.puff(0, 1.342, 0.287, 0.891, 0.33, 0.636, 0x142c45, 16);
  b.puff(0, 1.415, 0.385, 0.73, 0.063, 0.434, 0x75cbd8, 14);
  b.box(0, 1.523, 0.414, 0.315, 0.085, 0.072, white);
  b.puff(0, 1.067, 0.371, 0.44, 0.205, 0.29, skin);
  b.puff(0, 0.994, 0.393, 0.391, 0.135, 0.25, white);
  for (const s of [-1, 1]) {
    b.puff(0.388 * s, 1.162, 0.192, 0.164, 0.227, 0.202, helmet);
    b.puff(0.403 * s, 1.158, 0.263, 0.082, 0.086, 0.107, steel);
    b.rod([s * 0.419, 1.163, 0.28], [s * 0.32, 1.135, 0.577], 0.034, steel);
    b.rod([s * 0.32, 1.135, 0.577], [s * 0.26, 0.928, 0.532], 0.027, steel);
    b.rod([s * 0.26, 0.928, 0.532], [s * 0.37, 1.095, 0.255], 0.022, steel);
    b.rod([s * 0.117, 0.949, 0.55], [s * 0.141, 1.137, 0.589], 0.021, steel);
  }
  b.rod([-0.33, 1.137, 0.582], [0.33, 1.137, 0.582], 0.029, steel);
  b.rod([-0.27, 0.94, 0.543], [0.27, 0.94, 0.543], 0.021, steel);
  b.finish();
  const setNumber = patches(body, kit, num);
  const pocket = limb(body, -0.569, 0.342, 0.522);
  pocket.rotation.set(0.42, -0.15, 0.1);

  const sides = [-1, 1].map((s) => {
    const arm = limb(body, s * 0.624, 0.743, 0),
      fore = limb(arm, 0, -0.459, 0);
    const a = batch(arm, mat);
    a.puff(0, -0.028, 0, 0.638, 0.575, 0.714, jersey);
    a.taper(0, -0.157, 0, 0.661, 0.087, 0.739, 0.857, trim);
    a.taper(0, -0.236, 0, 0.537, 0.043, 0.598, 0.831, ink);
    a.puff(0, -0.325, 0, 0.407, 0.427, 0.388, skin);
    a.puff(0, -0.45, 0, 0.392, 0.24, 0.376, jersey);
    a.finish();
    const f = batch(fore, mat);
    f.taper(0, -0.191, 0, 0.362, 0.37, 0.36, 0.7, skin);
    f.taper(0, -0.303, 0, 0.326, 0.128, 0.321, 0.944, white);
    f.puff(0, -0.455, 0, 0.352, 0.376, 0.382, trim);
    f.puff(-s * 0.137, -0.39, 0.048, 0.164, 0.211, 0.176, trim);
    f.finish();

    const leg = limb(hip, s * 0.248, 0, 0),
      shin = limb(leg, 0, -0.509, 0);
    const l = batch(leg, mat);
    l.taper(0, -0.242, 0, 0.477, 0.492, 0.54, 0.784, pants);
    l.box(s * 0.203, -0.213, 0, 0.065, 0.464, 0.135, trim, -s * 0.082);
    l.puff(0, -0.465, 0.032, 0.421, 0.321, 0.474, pants);
    l.finish();
    const k = batch(shin, mat);
    k.taper(0, -0.238, 0, 0.348, 0.442, 0.36, 0.688, jersey);
    k.taper(0, -0.174, 0, 0.353, 0.085, 0.368, 0.917, trim);
    k.taper(0, -0.344, 0, 0.321, 0.151, 0.348, 0.943, white);
    k.puff(0, -0.465, 0.072, 0.387, 0.255, 0.598, black);
    k.box(0, -0.53, 0.093, 0.345, 0.061, 0.544, trim);
    k.box(0, -0.389, 0.204, 0.16, 0.029, 0.168, white);
    for (const u of [-1, 1])
      for (const v of [-0.08, 0.26]) k.box(u * 0.105, -0.575, v, 0.06, 0.056, 0.076, black);
    k.finish();
    return { s, arm, fore, leg, shin };
  });
  let facing = null;
  function pose(p, t, dt, attacking, hasBall, live, receiving) {
    setNumber(p.number);
    const speed = Math.hypot(p.vx, p.vy),
      run = Math.min(1, speed / 9);
    const heading = speed > 0.64 ? Math.atan2(p.vx, -p.vy) : attacking ? Math.PI : 0;
    if (facing === null || !live) facing = heading;
    facing += Math.atan2(Math.sin(heading - facing), Math.cos(heading - facing)) * Math.min(1, dt * 19);
    const stride = Math.sin(t * (p.boost ? 21 : 16) + index * 2.3) * run;
    const breath = Math.sin(3 * t + index);
    const jump = Math.min(1, p.z * 2);
    const fall = p.down > 0 ? Math.min(1, (1 - p.down) * 4.8) : 0;
    const dive = p.dive > 0 ? Math.min(1, (0.36 - p.dive) * 7) : 0;
    const duck = live ? 0.08 : 0.16;
    const spring = 0.107 * run * Math.abs(stride);
    base.position.set(p.x, p.z, -p.y);
    base.rotation.y = facing + (p.spin ? (Math.PI * 2 * p.spin) / 0.48 : 0);
    hip.position.y = 1.095 - duck + spring + breath * 0.013 - 0.591 * fall - 0.437 * dive;
    hip.rotation.x = -1.46 * fall + dive * 1.34;
    hip.rotation.z = fall * 0.49;
    body.rotation.x = 0.195 + run * 0.229 + (live ? 0 : 0.187) - jump * 0.222;
    body.rotation.y = stride * 0.252;
    for (const { s, leg, shin, arm, fore } of sides) {
      const bent = jump * (s < 0 ? 1 : -0.56);
      leg.rotation.x = -0.343 + s * stride * 0.88 - bent + fall * 0.39 + dive * 0.47;
      leg.rotation.z = s * (live ? 0.123 : 0.294);
      shin.rotation.x = 0.634 + Math.max(0, s * stride) * 0.488 + jump * 0.34 + (live ? 0 : 0.231);
      const carry = hasBall && s < 0;
      arm.rotation.x = carry
        ? -0.283
        : -0.312 - s * stride * 0.917 - dive * 1.85 - receiving * 1.312 + fall * 0.51;
      arm.rotation.z = s * (0.264 + fall * 1.42 + dive * 0.245 + jump * 0.29);
      fore.rotation.x = carry ? -1.971 : -0.952 - dive * 0.4 - receiving * 0.26;
      fore.rotation.z = carry ? -s * 0.44 : 0;
    }
  }
  return { base, pose, pocket };
}

export function football(mat) {
  const model = new T.Group(),
    b = batch(model, mat);
  b.puff(0, 0, 0, 0.488, 0.481, 0.819, 0xa6451e, 16);
  for (const s of [-1, 1]) {
    b.puff(0, 0, 0.238 * s, 0.42, 0.42, 0.077, white);
    for (let j = -2; j <= 2; j++) b.box(0.038 * s, 0.237, j * 0.055, 0.087, 0.029, 0.019, white);
  }
  b.finish();
  return model;
}
