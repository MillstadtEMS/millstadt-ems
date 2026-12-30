// Shapes are built in yard units, +Z forward. Bake all the pads, stripes,
// cleats, mask bars, etc. into one draw per articulated section.
import * as T from 'three';
import { thread } from './gear.js';

export function batch(parent, material) {
  const xyz = [],
    normals = [],
    rgb = [],
    indices = [],
    uv = material.map ? [] : null;
  const v = new T.Vector3();
  function add(g, paint) {
    const c = new T.Color(paint);
    const { position, normal } = g.attributes;
    const base = xyz.length / 3;
    for (let i = 0; i < (g.index?.count ?? position.count); i++)
      indices.push(base + (g.index ? g.index.getX(i) : i));
    for (let j = 0; j < position.count; j++) {
      v.fromBufferAttribute(position, j);
      xyz.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, j);
      normals.push(v.x, v.y, v.z);
      const col = g.attributes.color;
      if (col) rgb.push(col.getX(j), col.getY(j), col.getZ(j));
      else rgb.push(c.r, c.g, c.b);
      if (uv) {
        const coords = paint === undefined && g.attributes.uv;
        if (coords) uv.push(coords.getX(j), coords.getY(j));
        else uv.push(1013 / 1024, 12 / 256);
      }
    }
    g.dispose();
  }
  return {
    surface: add,
    box(x, y, z, w, h, d, color, angle = 0) {
      add(new T.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), color);
    },
    puff(x, y, z, w, h, d, color, n = 10) {
      add(new T.SphereGeometry(0.5, n, Math.max(5, (n * 0.6) | 0)).scale(w, h, d).translate(x, y, z), color);
    },
    taper(x, y, z, w, h, d, ratio, color) {
      add(new T.CylinderGeometry(0.5, 0.5 * ratio, 1, 9).scale(w, h, d).translate(x, y, z), color);
    },
    rod(a, b, r, color) {
      const p = new T.Vector3(...a),
        q = new T.Vector3(...b);
      const len = p.distanceTo(q);
      const mid = p.clone().lerp(q, 0.5);
      const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize());
      add(
        new T.CylinderGeometry(r, r, len, r < 0.023 ? 4 : 5, 1, true)
          .applyQuaternion(rot)
          .translate(mid.x, mid.y, mid.z),
        color,
      );
    },
    finish() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      g.setIndex(indices);
      if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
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

// The chest, back, sleeve and helmet share a 1024×256 texture. Project the
// artwork in physical units so round seals keep their aspect. All of the
// non-numbered embroidery is painted just once per kit, including its mesh.
const fabricCache = new WeakMap();
function fabric(kit) {
  const { jersey, trim, ink } = kit;
  const cached = fabricCache.get(kit);
  if (cached && cached.logo === kit.logo) return cached.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const c = canvas.getContext('2d');
  const fill = (color, x, y, w, h) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function seam(points, color, width, dash = []) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
    c.setLineDash([]);
  }
  function crest(cx, cy, w, h, aspect) {
    c.save();
    if (kit.logo?.naturalWidth) {
      const img = kit.logo;
      const ratio = img.naturalWidth / img.naturalHeight;
      const areaW = w * Math.min(1, ratio / aspect),
        areaH = h * Math.min(1, aspect / ratio);
      const art = document.createElement('canvas');
      art.width = w + 14;
      art.height = h + 14;
      const a = art.getContext('2d');
      const x = (art.width - areaW) / 2,
        y = (art.height - areaH) / 2;
      for (let i = 0; i < 12; i++) {
        const theta = (i * Math.PI) / 6;
        a.drawImage(img, x + Math.cos(theta) * 2.8, y + Math.sin(theta) * 2.8, areaW, areaH);
      }
      a.globalCompositeOperation = 'source-in';
      a.fillStyle = thread(kit.id);
      a.fillRect(0, 0, art.width, art.height);
      a.globalCompositeOperation = 'source-over';
      a.drawImage(img, x, y, areaW, areaH);
      c.drawImage(art, cx - art.width / 2, cy - art.height / 2);
    } else {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '900 119px Barlow, Arial, sans-serif';
      c.strokeStyle = '#091225';
      c.lineWidth = 14;
      c.fillStyle = '#fff8de';
      c.strokeText(kit.short, cx, cy + 9, w - 14);
      c.fillText(kit.short, cx, cy + 9, w - 14);
    }
    c.restore();
  }
  fill(jersey, 0, 0, 800, 256);
  c.lineJoin = 'round';
  // Cut-and-sewn side inserts, shoulder yokes, two rows of lockstitching.
  for (let j = 0; j < 2; j++) {
    c.save();
    c.translate(j * 320 + 160, 0);
    c.beginPath();
    c.rect(-160, 0, 320, 256);
    c.clip();
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      const insert = [
        [165, 51],
        [137, 127],
        [103, 235],
        [109, 258],
      ];
      seam(insert, trim, 37);
      seam(
        [
          [161, 57],
          [130, 136],
          [95, 244],
        ],
        ink,
        4,
      );
      const panel = [
        [150, 48],
        [110, 91],
        [101, 150],
        [78, 205],
        [79, 255],
      ];
      seam(panel, '#0004', 6);
      seam(panel, '#ffffff62', 1.6, [3, 2]);
      const yoke = [
        [151, 12],
        [113, 47],
        [80, 49],
        [46, 37],
      ];
      seam(yoke, '#0004', 6);
      seam(yoke, '#ffffff60', 1.6, [3, 2]);
      seam(
        [
          [139, 19],
          [114, 36],
          [73, 39],
          [4, 16],
        ],
        trim,
        6,
      );
      seam(
        [
          [88, 4],
          [45, 21],
          [0, 39],
        ],
        ink,
        19,
      );
      seam(
        [
          [88, 4],
          [45, 21],
          [0, 39],
        ],
        trim,
        13,
      );
      seam(
        [
          [88, 1],
          [45, 19],
          [0, 37],
        ],
        jersey,
        4,
      );
      for (let i = 0; i < 3; i++) {
        const y = 181 + i * 14;
        seam(
          [
            [99, y - 9],
            [86, y],
            [56 - i * 6, y + 7],
          ],
          '#0003',
          4,
        );
        seam(
          [
            [94, y - 6],
            [84, y + 2],
            [56 - i * 6, y + 9],
          ],
          '#fff2',
          2,
        );
      }
      c.restore();
    }
    fill(trim, -160, 232, 320, 11);
    fill(ink, -160, 228, 320, 2);
    fill('#101622', -160, 244, 320, 12);
    c.restore();
  }
  // One sleeve island, used on the outside of both articulated arms.
  c.save();
  c.beginPath();
  c.rect(640, 0, 160, 256);
  c.clip();
  const flash = [
    [631, 163],
    [720, 153],
    [808, 163],
  ];
  seam(flash, '#0007', 64);
  seam(flash, ink, 56);
  seam(flash, jersey, 43);
  seam(flash, trim, 32);
  fill('#0004', 640, 207, 160, 49);
  seam(
    [
      [640, 204],
      [720, 199],
      [800, 204],
    ],
    '#fff6',
    2,
    [3, 2],
  );
  c.restore();
  // Knit perforations are baked into the mip chain, with angled ribbing
  // in the fill yarn. They naturally filter out at playing distance.
  for (let y = 0; y < 256; y += 6)
    for (let x = y % 12 ? 0 : 3; x < 800; x += 6) {
      fill('#0005', x, y, 2, 2);
      fill('#fff3', x, y + 2, 2, 1);
    }
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 27px Barlow, Arial, sans-serif';
  c.letterSpacing = '3px';
  c.lineWidth = 3;
  const nameplate = kit.id === 'millstadt-ems' ? 'MILLSTADT' : kit.short;
  c.strokeStyle = jersey;
  c.strokeText(nameplate, 480, 55, 133);
  c.fillStyle = ink;
  c.fillText(nameplate, 480, 55, 133);
  c.restore();
  const large = kit.id === 'millstadt-ems';
  crest(160, 133, large ? 223 : 209, large ? 212 : 179, large ? 1.25 : 1.38);
  crest(909, 126, large ? 201 : 194, large ? 201 : 194, 1);
  fill('#fff', 1003, 231, 21, 25); // neutral texel for solid-color parts
  fabricCache.set(kit, { logo: kit.logo, canvas });
  return canvas;
}

function shirt(kit, num, material) {
  const cloth = fabric(kit);
  function stamp(c, n) {
    c.clearRect(0, 0, 1024, 256);
    c.drawImage(cloth, 0, 0);
    c.lineJoin = 'round';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    function number(x, y, height, width) {
      c.save();
      c.translate(x, y);
      c.scale(width / 225, height / 166);
      c.font = '900 221px "Arial Black",Arial,sans-serif';
      const span = Math.min(c.measureText(n).width, 224);
      c.scale(224 / span, 1);
      c.strokeStyle =
        kit.id === 'millstadt-ems' && kit.helmetTrim && kit.trim !== kit.helmetTrim
          ? kit.jersey === kit.helmetTrim
            ? '#fbfbf6'
            : kit.helmetTrim
          : '#061125';
      c.lineWidth = 19;
      c.strokeText(n, 0, 16, 224);
      c.strokeStyle = kit.trim;
      c.lineWidth = 12;
      c.strokeText(n, 0, 13, 224);
      c.fillStyle = kit.ink;
      c.fillText(n, 0, 13, 224);
      c.restore();
    }
    number(480, 148, 141, 162);
    number(720, 83, 69, 76);
  }
  const map = paint(1024, 256, (c) => stamp(c, num));
  map.anisotropy = 4;
  const mat = material.clone();
  mat.map = map;
  mat.alphaTest = 0.2;
  mat.shininess = 18;
  mat.specular?.setHex(0x15181b);
  return {
    mat,
    setNumber(next) {
      if (num === next) return;
      num = next;
      stamp(map.image.getContext('2d'), num);
      map.needsUpdate = true;
    },
  };
}

// Horizontal sections run from bottom to top. Duplicate just the vertices
// along the side seams, letting the front and back have separate artwork.
function shell(b, rows, width, count = 16) {
  const half = count / 2;
  for (let face = 0; face < 2; face++) {
    const xyz = [],
      uv = [],
      indices = [],
      colors = [];
    rows.forEach(([y, rx, rz, center, tint, brightness], j) => {
      for (let i = 0; i <= half; i++) {
        const a = (face - 0.5 + i / half) * Math.PI;
        const x = rx * Math.sin(a),
          z = rz * Math.cos(a) + center;
        xyz.push(x, y, z);
        const c = new T.Color(tint).multiplyScalar(brightness);
        colors.push(c.r, c.g, c.b);
        let u = 1013,
          v = 244;
        if (width === 320) {
          u = 160 + face * 320 + x * (face ? -217 : 217);
          v = 254 - (y - 0.145) * 284;
        } else if (Math.abs(width) === 160) {
          u = 720 + (x - Math.sign(width) * 0.045) * (face ? -212 : 212);
          v = 6 + (0.29 - y) * 417;
        }
        uv.push(u / 1024, 1 - v / 256);
        if (i < half && j + 1 < rows.length) {
          const k = j * (half + 1) + i;
          indices.push(k, k + 1, k + half + 1, k + 1, k + half + 2, k + half + 1);
        }
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    b.surface(g);
  }
}

function decal(b, s) {
  const xyz = [],
    uv = [],
    indices = [];
  for (let j = 0; j <= 8; j++)
    for (let i = 0; i <= 8; i++) {
      const x = (i / 8 - 0.5) * 0.584,
        y = (j / 8 - 0.5) * 0.584;
      xyz.push(s * 0.491 * Math.sqrt(1 - (x / 0.486) ** 2 - (y / 0.469) ** 2), 1.344 + y, -0.048 - s * x);
      uv.push((909 + (i / 8 - 0.5) * 207) / 1024, 1 - (126 - (j / 8 - 0.5) * 207) / 256);
      if (i < 8 && j < 8) {
        const k = j * 9 + i;
        indices.push(k, k + 1, k + 9, k + 1, k + 10, k + 9);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  b.surface(g);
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
  const { mat: cloth, setNumber } = shirt(kit, num, mat);
  const b = batch(body, cloth);
  // A wide yoke, tucked waist and modeled wrinkles keep the central bib clear.
  const plain = 0xffffff;
  shell(
    b,
    [
      [0.141, 0.462, 0.305, 0, plain, 0.6],
      [0.199, 0.48, 0.311, 0, plain, 0.77],
      [0.229, 0.473, 0.298, 0, plain, 0.64],
      [0.258, 0.49, 0.312, 0, plain, 0.79],
      [0.34, 0.51, 0.327, 0, plain, 0.88],
      [0.565, 0.592, 0.364, 0, plain, 0.94],
      [0.754, 0.702, 0.407, 0, plain, 0.96],
      [0.863, 0.712, 0.389, 0, plain, 0.88],
      [0.944, 0.618, 0.326, 0, plain, 0.81],
      [1.031, 0.277, 0.274, 0, plain, 0.46],
    ],
    320,
    20,
  );
  b.taper(0, 0.127, 0, 0.96, 0.067, 0.616, 1, black);
  b.box(0, 0.128, 0.312, 0.166, 0.071, 0.04, steel);
  b.box(0, 0.126, 0.336, 0.12, 0.042, 0.012, black);
  b.puff(0, 0, 0, 0.974, 0.44, 0.591, pants, 8);
  b.taper(0, 1.016, 0, 0.606, 0.076, 0.545, 1.24, trim);
  b.taper(0, 1.045, 0, 0.568, 0.137, 0.505, 1, skin);
  for (const s of [-1, 1]) {
    b.box(s * 0.26, 0.126, 0.267, 0.058, 0.102, 0.048, pants);
    b.box(s * 0.26, 0.126, -0.267, 0.058, 0.102, 0.048, pants);
  }
  // Integrated helmet shell, raised central stripe, twin outside pinstripes.
  b.puff(0, 1.344, -0.048, 0.963, 0.935, 0.973, helmet, 18);
  const station = kit.id === 'millstadt-ems';
  const stripe = kit.helmetTrim || trim;
  const pin = station ? 0xf8faf9 : ink;
  for (const [x, w, col] of [
    [0, 0.078, stripe],
    [-0.067, 0.019, pin],
    [0.067, 0.019, pin],
  ]) {
    const shape = new T.PlaneGeometry(1, 1, 1, 15);
    const p = shape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = x + w * p.getX(i),
        a = 0.42 + (p.getY(i) + 0.5) * 3.53;
      const scale = Math.sqrt(1 - (v / 0.481) ** 2);
      p.setXYZ(i, v, 1.344 + scale * 0.472 * Math.sin(a), -0.048 + scale * 0.491 * Math.cos(a));
    }
    shape.computeVertexNormals();
    b.surface(shape, col);
  }
  // Narrow, wraparound facemask and smoked visor with stadium reflections.
  b.puff(0, 1.32, 0.217, 0.901, 0.501, 0.574, 0x0b1018, 12);
  b.puff(0, 1.363, 0.273, 0.864, 0.297, 0.537, 0x112638, 12);
  b.puff(0, 1.385, 0.319, 0.678, 0.123, 0.463, 0x255b77, 12);
  b.puff(0, 1.132, 0.34, 0.422, 0.221, 0.287, skin, 8);
  b.puff(0, 1.026, 0.362, 0.347, 0.156, 0.282, white, 7);
  b.puff(0, 1.044, 0.483, 0.222, 0.053, 0.05, steel, 6);
  b.box(0, 1.542, 0.397, 0.258, 0.065, 0.06, white);
  b.box(0, 1.028, -0.402, 0.296, 0.068, 0.076, white);
  for (const s of [-1, 1]) {
    decal(b, s);
    b.puff(0.398 * s, 1.199, 0.161, 0.141, 0.215, 0.217, helmet, 8);
    b.puff(0.396 * s, 1.178, 0.238, 0.09, 0.095, 0.115, black, 6);
    b.puff(0.41 * s, 1.179, 0.255, 0.069, 0.067, 0.092, steel, 6);
    b.puff(0.221 * s, 1.398, 0.503, 0.091, 0.019, 0.022, 0x89cce1, 6);
    b.puff(0.15 * s, 1.399, 0.528, 0.044, 0.015, 0.024, 0xe0f5ff, 6);
    b.rod([s * 0.411, 1.183, 0.245], [s * 0.312, 1.182, 0.538], 0.028, 0x40546d);
    b.rod([s * 0.312, 1.182, 0.538], [s * 0.155, 1.173, 0.586], 0.024, steel);
    b.rod([s * 0.312, 1.182, 0.538], [s * 0.276, 0.991, 0.503], 0.022, steel);
    b.rod([s * 0.276, 0.991, 0.503], [s * 0.139, 0.976, 0.554], 0.022, steel);
    b.rod([s * 0.276, 0.991, 0.503], [s * 0.389, 1.139, 0.21], 0.023, 0x40546d);
    b.rod([s * 0.116, 0.977, 0.557], [s * 0.141, 1.173, 0.585], 0.016, steel);
    b.rod([s * 0.358, 1.12, 0.224], [s * 0.127, 1.029, 0.421], 0.019, white);
    for (const a of [1.01, 1.51, 2.44]) {
      b.puff(
        s * 0.137,
        1.344 + 0.443 * Math.sin(a),
        -0.048 + 0.462 * Math.cos(a),
        0.058,
        0.024,
        0.061,
        0x05090d,
        6,
      );
    }
  }
  b.rod([-0.161, 1.173, 0.586], [0.161, 1.173, 0.586], 0.026, steel);
  b.rod([-0.143, 0.976, 0.554], [0.143, 0.976, 0.554], 0.021, steel);
  b.finish();
  const pocket = limb(body, -0.569, 0.342, 0.522);
  pocket.rotation.set(0.42, -0.15, 0.1);

  const sides = [-1, 1].map((s) => {
    const arm = limb(body, s * 0.624, 0.743, 0),
      fore = limb(arm, 0, -0.459, 0);
    const a = batch(arm, cloth);
    shell(
      a,
      [
        [-0.282, 0.217, 0.226, 0, plain, 0.55],
        [-0.221, 0.267, 0.295, 0, plain, 0.68],
        [-0.169, 0.294, 0.334, 0, plain, 0.81],
        [-0.076, 0.319, 0.369, 0, plain, 0.93],
        [0.047, 0.317, 0.36, 0, plain, 0.95],
        [0.148, 0.285, 0.315, 0, plain, 0.95],
        [0.235, 0.201, 0.24, 0, plain, 0.9],
        [0.277, 0.122, 0.142, 0, plain, 0.86],
        [0.284, 0.006, 0.006, 0, plain, 0.76],
      ],
      160 * s,
      14,
    );
    a.taper(0, -0.315, 0, 0.386, 0.225, 0.37, 0.893, skin);
    a.puff(0, -0.448, 0, 0.404, 0.278, 0.399, jersey, 8);
    a.finish();
    const f = batch(fore, mat);
    f.taper(0, -0.173, 0, 0.358, 0.299, 0.35, 0.742, skin);
    f.taper(0, -0.056, 0, 0.378, 0.144, 0.377, 0.954, jersey);
    f.taper(0, -0.273, 0, 0.316, 0.097, 0.328, 0.911, white);
    f.taper(0, -0.318, 0, 0.334, 0.051, 0.329, 0.95, black);
    f.box(s * 0.148, -0.316, 0, 0.04, 0.057, 0.149, trim);
    f.puff(0, -0.429, 0, 0.329, 0.292, 0.338, 0x151d2a, 8);
    f.puff(s * 0.057, -0.417, 0, 0.254, 0.227, 0.351, trim, 8);
    // Individual curled fingers and a padded thumb.
    for (let j = 0; j < 4; j++) {
      const fingerZ = (j - 1.5) * 0.076;
      f.rod([s * 0.129, -0.421, fingerZ], [s * 0.081, -0.545 + 0.006 * j, fingerZ], 0.043, trim);
      f.rod(
        [s * 0.084, -0.529 + 0.006 * j, fingerZ],
        [-s * 0.045, -0.553 + 0.006 * j, fingerZ],
        0.038,
        j === 3 ? trim : jersey,
      );
    }
    f.puff(-s * 0.113, -0.423, 0.077, 0.125, 0.194, 0.158, trim, 7);
    f.finish();

    const leg = limb(hip, s * 0.248, 0, 0),
      shin = limb(leg, 0, -0.509, 0);
    const l = batch(leg, mat);
    l.taper(0, -0.237, 0, 0.486, 0.476, 0.54, 0.788, pants);
    l.puff(0, -0.455, 0.04, 0.412, 0.312, 0.461, pants, 8);
    // Padded thigh insert and a stripe running between two inlaid welts.
    const crease = new T.Color(pants).multiplyScalar(0.74);
    l.puff(0, -0.255, 0.192, 0.326, 0.329, 0.151, crease, 8);
    l.puff(0, -0.248, 0.201, 0.301, 0.305, 0.143, pants, 8);
    l.box(s * 0.203, -0.234, 0, 0.063, 0.461, 0.136, jersey, -s * 0.103);
    l.box(s * 0.223, -0.234, 0, 0.036, 0.462, 0.073, station ? stripe : trim, -s * 0.103);
    l.finish();
    const k = batch(shin, mat);
    k.taper(0, -0.238, 0, 0.343, 0.442, 0.361, 0.683, jersey);
    k.taper(0, -0.173, 0, 0.331, 0.069, 0.354, 0.917, trim);
    k.taper(0, -0.235, 0, 0.313, 0.025, 0.334, 1, ink);
    k.taper(0, -0.311, 0, 0.288, 0.11, 0.314, 0.957, white);
    // Curved heel cup and outsole, stepped lace row and contrasting studs.
    shell(
      k,
      [
        [-0.562, 0.151, 0.284, 0.093, 0x0d1218, 0.7],
        [-0.538, 0.177, 0.297, 0.092, trim, 0.78],
        [-0.512, 0.186, 0.308, 0.091, trim, 1],
        [-0.443, 0.184, 0.296, 0.089, black, 0.91],
        [-0.395, 0.154, 0.221, 0.024, black, 1],
        [-0.341, 0.142, 0.139, -0.016, 0x293341, 1],
      ],
      0,
      10,
    );
    k.puff(0, -0.545, 0.097, 0.311, 0.059, 0.531, black, 6);
    for (let j = 0; j < 3; j++) {
      const z = 0.139 + j * 0.046;
      k.rod([-0.076, -0.346 - j * 0.022, z], [0.076, -0.346 - j * 0.022, z], 0.012, white);
    }
    k.rod([s * 0.125, -0.433, -0.102], [s * 0.176, -0.466, 0.074], 0.021, trim);
    for (const u of [-1, 1])
      for (const v of [-0.083, 0.268]) k.box(u * 0.093, -0.569, v, 0.052, 0.051, 0.066, black);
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
      arm.rotation.y = s * 0.023;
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
