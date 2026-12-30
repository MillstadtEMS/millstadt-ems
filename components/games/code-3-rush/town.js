import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './sim.js';

// Batch each parcel into a single vertex-coloured mesh. No terrain or
// imagery is streamed by the game.
const solid = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const unit = new T.BoxGeometry().toNonIndexed();
const leaf = new T.DodecahedronGeometry(1, 0);
const shapes = new Map();
function shape(top, bottom, n) {
  const k = [top, bottom, n].join();
  if (!shapes.has(k)) shapes.set(k, new T.CylinderGeometry(top, bottom, 1, n).toNonIndexed());
  return shapes.get(k);
}
function batch() {
  const list = [];
  function add(geo, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    const g = geo.clone();
    g.deleteAttribute('uv');
    g.scale(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(x, y, z);
    const tint = new T.Color(color),
      rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    list.push(g);
  }
  return {
    box: (...args) => add(unit, ...args),
    bush: (...args) => add(leaf, ...args),
    cyl: (x, y, z, r, ht, top, col, n = 10, rx = 0, rz = 0) =>
      add(shape(top / r, 1, n), x, y, z, r, ht, r, col, rx, 0, rz),
    rod(x, y, z, u, v, w, r, col) {
      const delta = new T.Vector3(u - x, v - y, w - z);
      add(unit, 0, 0, 0, r, delta.length(), r, col);
      list
        .at(-1)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()))
        .translate((x + u) / 2, (y + v) / 2, (z + w) / 2);
    },
    mesh() {
      const merged = mergeGeometries(list);
      for (const g of list) g.dispose();
      return new T.Mesh(merged, solid);
    },
  };
}
export function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function sky(dusk) {
  return paint(1536, 768, (g, w, h) => {
    const rng = random(173);
    const sky = g.createLinearGradient(0, 0, 0, h * 0.58);
    const colors = dusk
      ? ['#7c5873', '#dc7d6c', '#ffc571', '#ffe6a2']
      : ['#4287ae', '#80bcd6', '#ffe0ba', '#fff0cc'];
    colors.forEach((color, i) => sky.addColorStop([0, 0.42, 0.78, 1][i], color));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const x = w * (dusk ? 0.535 : 0.25),
      y = h * (dusk ? 0.19 : 0.16);
    g.fillStyle = '#ffefd1';
    g.beginPath();
    g.arc(x, y, dusk ? 53 : 38, 0, 7);
    g.fill();
    for (let j = 0; j < 32; j++) {
      const x = w * rng(),
        y = h * (0.04 + 0.38 * rng());
      g.fillStyle = dusk ? 'rgba(255,213,169,.27)' : 'rgba(255,255,247,.43)';
      g.beginPath();
      const length = 40 + rng() * 150;
      g.moveTo(x - length, y);
      for (let k = -5; k <= 5; k++) g.lineTo(x + (length * k) / 6, y - rng() * length * 0.1);
      g.lineTo(x + length, y);
      g.closePath();
      g.fill();
    }
    for (let i = 0; i < 2; i++) {
      g.fillStyle = dusk ? ['#c78d79', '#a77769'][i] : ['#adbdad', '#9eaf99'][i];
      g.beginPath();
      g.moveTo(0, h);
      for (let j = 0; j <= w; j += 8)
        g.lineTo(j, h * (0.478 + 0.033 * i) + 13 * Math.sin(j * 0.007 + i * 2) + rng() * 6);
      g.lineTo(w, h);
      g.fill();
    }
  });
}
export function road() {
  const group = new T.Group();
  const asphalt = paint(1024, 2048, (g, w, h) => {
    const r = random(31);
    g.fillStyle = '#50515b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 130000; i++) {
      g.fillStyle = r() < 0.5 ? '#141f3122' : '#dbbf9a22';
      g.fillRect(r() * w, r() * h, r() * 4, r() * 6);
    }
    for (let l = 0; l < 3; l++) {
      const cx = w / 2 + ((l - 1) * w * 4.1) / 14;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 34; k++) {
          g.fillStyle = '#10182305';
          g.fillRect(cx + (66 + r() * 41) * s, 0, 22, h);
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = '#2627346b';
      g.lineWidth = 2;
      g.beginPath();
      let x = r() * w,
        y = r() * h;
      g.moveTo(x, y);
      for (let j = 0; j < 11; j++) g.lineTo((x += r() * 29 - 9), (y += r() * 18));
      g.stroke();
    }
    for (const side of [-1, 1]) {
      g.fillStyle = '#fcbd3c';
      g.fillRect(w / 2 + side * 460 - 6, 0, 12, h);
      g.fillStyle = '#ffefd1';
      g.fillRect(w / 2 + side * 483 - 3, 0, 6, h);
      for (let y = 0; y < h; y += h / 3) {
        g.fillStyle = '#fff5da';
        g.fillRect(w / 2 + side * 150 - 6, y + 50, 12, 225);
        g.fillStyle = '#ffcc55';
        g.fillRect(w / 2 + side * 150 - 5, y + 365, 10, 9);
      }
    }
  });
  asphalt.wrapT = T.RepeatWrapping;
  asphalt.repeat.y = 12;
  const pavement = new T.Mesh(
    new T.PlaneGeometry(14, 336, 1, 112),
    new T.MeshBasicMaterial({ map: asphalt }),
  );
  pavement.rotation.x = -Math.PI / 2;
  pavement.position.z = -28;
  group.add(pavement);
  const land = new T.Mesh(new T.PlaneGeometry(600, 440), new T.MeshLambertMaterial({ color: 0x9da152 }));
  land.rotation.x = -Math.PI / 2;
  land.position.y = -0.08;
  group.add(land);
  group.userData.advance = (d) => {
    asphalt.offset.y = (d % 28) / 28;
  };
  return group;
}

const palettes = [0x6a843c, 0x9ba540, 0x316040, 0x59763a, 0xcd7429, 0xb44921, 0xda982b];
function tree(b, r, x, z, h) {
  const c = palettes[Math.floor(r() * palettes.length)],
    t = h / 8;
  b.cyl(x, 2 * t, z, 0.32 * t, 4 * t, 0.2 * t, 0x694530, 6);
  for (let j = 0; j < 3; j++) {
    const a = j * 2.1;
    b.bush(
      x + Math.cos(a) * 1.26 * t,
      (4.6 + j * 0.82) * t,
      z + Math.sin(a) * 1.5 * t,
      2.28 * t,
      2.76 * t,
      2.35 * t,
      c,
      0,
      a,
      0.23,
    );
  }
  b.cyl(x, -0.045, z, 2.95 * t, 0.024, 3 * t, 0x747739, 9);
}
function house(b, r, s, z, barn) {
  const x = 17 * s,
    h = barn ? 5.8 : r() > 0.5 ? 3.6 : 5.5,
    trim = 0xf6deb2;
  const c = barn ? 0xb84326 : [0xd09970, 0x8da39d, 0xb15739, 0xffe7c9, 0xbbc1b8][Math.floor(r() * 5)];
  b.box(x, h / 2, z, 9, h, 11, c);
  b.box(x, -0.04, z, 10.9, 0.028, 12.6, 0x737841);
  const roof = barn ? 0x614845 : 0x45434a;
  for (const side of [-1, 1]) {
    b.box(x + side * 2.45, h + 1.05, z, 5.63, 0.28, 11.9, roof, 0, 0, -0.46 * side);
    for (const dz of [-3.5, 3.5]) {
      b.box(x - 4.53 * s, 1.9, z + dz, 0.11, 1.9, 1.8, trim);
      b.box(x - 4.61 * s, 1.9, z + dz, 0.08, 1.62, 1.51, 0x35495a);
      b.box(x - 4.66 * s, 1.9, z + dz, 0.07, 0.12, 1.55, trim);
      b.box(x + dz * 0.65, 1.9, z + side * 5.55, 1.95, 1.85, 0.12, trim);
      b.box(x + dz * 0.65, 1.9, z + side * 5.63, 1.68, 1.57, 0.1, 0x3e4852);
    }
    for (let j = 0; j < 6; j++) b.box(x, h + 0.17 + j * 0.35, z + side * 5.39, 9 - j * 1.49, 0.36, 0.25, c);
  }
  b.box(x - 4.57 * s, 1.36, z, 0.2, 2.72, barn ? 4 : 1.55, 0x532e24);
  b.box(x - 5.3 * s, 2.9, z, 2, 0.18, 3.4, roof, 0, 0, 0.08 * s);
  for (const dz of [-1.4, 1.4]) b.box(x - 6 * s, 1.4, z + dz, 0.14, 2.8, 0.14, trim);
  b.box(x - 7 * s, 0.014, z, 6, 0.05, 2.65, 0xbfb4a3);
  if (!barn) b.box(x + 2.55, h + 1, z - 3.77, 0.9, 3.3, 1, 0x8d5340);
}
function pole(b, s, z) {
  const x = 9.25 * s;
  b.cyl(x, 4.5, z, 0.155, 9, 0.105, 0x624231, 7);
  b.box(x, 8.26, z, 2.92, 0.17, 0.18, 0x51362b);
  for (const dx of [-1.2, 1.2]) {
    b.cyl(x + dx, 8.46, z, 0.09, 0.24, 0.09, 0x252631, 6);
    for (let i = 0; i < 5; i++) {
      const height = (t) => 8.6 - 3.5 * t * (1 - t);
      b.rod(
        x + dx,
        height(i / 5),
        z + i * 6.4,
        x + dx,
        height((i + 1) / 5),
        z + (i + 1) * 6.4,
        0.038,
        0x302835,
      );
    }
  }
}
function parcel(zone, n) {
  const b = batch(),
    r = random(1477 + n * 51 + zone),
    rural = zone === 1;
  for (const s of [-1, 1]) {
    if (!rural) {
      b.box(7.28 * s, 0.048, 0, 0.56, 0.17, 32, 0xb3aaa1);
      b.box(8.2 * s, 0.077, 0, 1.3, 0.1, 32, 0xdac9b3);
      for (let i = -16; i < 16; i += 2) b.box(8.2 * s, 0.13, i, 1.3, 0.011, 0.029, 0x797069);
    } else {
      for (let i = -14; i < 16; i += 4) b.box(9 * s, 0.66, i, 0.15, 1.38, 0.15, 0x9b6843);
      for (const y of [0.5, 1.08]) b.box(9 * s, y, 0, 0.11, 0.17, 32, 0xe0c988);
      for (let i = 0; i < 6; i++)
        b.box((13 + i * 1.6) * s, 0.44, 0, 1, 1 + r() * 0.42, 32, i % 2 ? 0xbfab46 : 0xcc932c);
    }
    if (s === 1) pole(b, s, -16);
    if (zone === 0 || (rural && n % 3 === 0)) {
      house(b, r, s, rural ? -7 : r() * 10 - 4, rural);
      if (!rural) {
        b.box(10 * s, 0.9, 9, 0.12, 1.8, 0.12, 0x553c2f);
        b.box(10 * s, 1.77, 9, 0.59, 0.32, 0.34, 0x365061);
      }
    }
    if (rural && s < 0 && n % 3 === 0) {
      b.cyl(-25, 5, 5, 3.4, 10, 3.4, 0xbec3be, 14);
      b.cyl(-25, 11, 5, 3.6, 2, 0.52, 0x655453, 14);
    }
    if (zone === 2) {
      for (let j = -16; j < 16; j += 4) b.box(14 * s, 1, j, 0.12, 2, 0.12, 0x3c4845);
      for (const h of [0.3, 1.72]) b.box(14 * s, h, 0, 0.09, 0.12, 32, 0x48534e);
      if (n % 2 === 1) {
        b.box(11 * s, 0.65, 0, 1, 0.16, 3, 0xb65c22);
        for (let j = 0; j < 2; j++) b.box(11.45 * s, 0.86 + j * 0.3, 0, 0.14, 0.26, 3, 0xc1662d);
        for (const dz of [-1, 1]) b.box(11 * s, 0.33, dz, 0.72, 0.65, 0.16, 0x36484a);
      }
    }
    for (let i = 0; i < (rural ? 2 : 4); i++)
      tree(b, r, s * (i === 0 && !rural ? 11.7 : 23 + r() * 23), i === 0 ? 12 : 32 * r() - 16, 5 + r() * 8);
    for (let i = 0; i < 9; i++) b.bush(s * (40 + r() * 19), 1, i * 4 - 16, 5, 5 + r() * 7, 6, 0x435c41);
    for (let i = 0; i < 11; i++)
      b.bush(s * (7.9 + r() * 5), 0.23, 32 * r() - 16, 0.15 + r() * 0.41, r() * 0.64, 0.32, 0x7b8732);
  }
  return b.mesh();
}
export function blocks() {
  const groups = new T.Group(),
    sets = [0, 1, 2].map((zone) => Array.from({ length: 4 }, (_, i) => parcel(zone, i)));
  const blocks = Array.from({ length: 10 }, () => {
    const m = new T.Mesh(sets[0][0].geometry, solid);
    groups.add(m);
    return m;
  });
  groups.userData.advance = (d, menu) => {
    const base = Math.floor(d / 32);
    blocks.forEach((block, i) => {
      const index = base + i - (menu ? 5 : 1);
      block.position.z = d - index * 32;
      const zone = menu ? 2 : index < 21 ? 0 : index < 41 ? 1 : 2;
      block.geometry = sets[zone][(index + 40) % 4].geometry;
    });
  };
  return groups;
}
export function tower() {
  const group = new T.Group(),
    b = batch(),
    white = 0xf4eee0,
    dark = 0x525567;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      b.rod(3 * i, 0, 3 * j, 2 * i, 21, 2 * j, 0.38, white);
      for (let n = 0; n < 4; n++) {
        const a = 3 - 0.25 * n;
        b.rod(a * i, n * 5, a * j, -(a - 0.25) * i, n * 5 + 5, (a - 0.25) * j, 0.095, dark);
        b.rod(a * i, n * 5, a * j, (a - 0.25) * i, n * 5 + 5, -(a - 0.25) * j, 0.095, dark);
      }
    }
  b.cyl(0, 19, 0, 1.2, 2.5, 3.7, white, 24);
  b.cyl(0, 25.6, 0, 4.09, 2, 0.12, 0x716969, 24);
  b.cyl(0, 20.13, 0, 4.05, 0.21, 4.05, dark, 24);
  b.rod(0, 25, 0, 0, 27.6, 0, 0.16, dark);
  group.add(b.mesh());
  const map = paint(1536, 320, (c, w, h) => {
    c.fillStyle = '#fff8ea';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#21273b';
    c.textAlign = 'center';
    for (let i = 0; i < 2; i++) {
      c.font = 'bold 43px sans-serif';
      c.fillText('VILLAGE OF', 384 + i * 768, 126);
      c.font = '900 82px sans-serif';
      c.fillText('Millstadt', 384 + i * 768, 201, 482);
    }
    c.fillRect(0, 16, w, 4);
    c.fillRect(0, h - 16, w, 4);
  });
  const tank = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, 4.6, 40), new T.MeshLambertMaterial({ map }));
  tank.position.y = 22.43;
  tank.rotation.y = Math.PI * 0.5;
  group.add(tank);
  return group;
}
export function sign(text, sub) {
  const g = new T.Group(),
    b = batch();
  b.box(0, 1.85, 0, 0.14, 3.7, 0.14, 0x686965);
  g.add(b.mesh());
  const map = paint(768, 320, (c, w, h) => {
    c.fillStyle = '#fdf4dc';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#12624d';
    c.fillRect(9, 9, w - 18, h - 18);
    c.fillStyle = 'white';
    c.textAlign = 'center';
    c.font = 'bold 64px sans-serif';
    c.fillText(sub, 384, 108, 690);
    c.font = 'bold 114px sans-serif';
    c.fillText(text, 384, 240, 690);
  });
  const panel = new T.Mesh(new T.PlaneGeometry(6, 2.5), new T.MeshBasicMaterial({ map }));
  panel.position.y = 3.77;
  g.add(panel);
  return g;
}
export function hazard(type) {
  const b = batch(),
    dark = 0x232331,
    white = 0xfff6e4,
    orange = 0xff5b0e;
  if (type === 'barrier') {
    for (const side of [-1, 1]) {
      b.box(1.19 * side, 0.81, 0, 0.19, 1.62, 0.14, dark);
      b.box(1.19 * side, 0.105, 0, 0.45, 0.21, 1, dark);
      b.cyl(1.19 * side, 1.66, 0, 0.145, 0.25, 0.145, 0xffb400);
    }
    for (const y of [0.58, 1.24]) {
      b.box(0, y, 0, 3.12, 0.48, 0.19, white);
      for (let k = -3; k < 4; k++) b.box(0.43 * k, y, 0.101, 0.21, 0.54, 0.022, orange, 0, 0, -0.44);
    }
  } else if (type === 'drums') {
    for (const x of [-0.88, 0, 0.88]) {
      b.cyl(x, 0.625, 0, 0.38, 1.25, 0.315, orange);
      for (const y of [0.35, 0.87]) b.cyl(x, y, 0, 0.4 - y * 0.05, 0.19, 0.395 - y * 0.05, white);
      b.cyl(x, 0.06, 0, 0.453, 0.115, 0.446, dark);
    }
  } else if (type === 'tire') {
    b.cyl(0, 0.59, 0, 0.63, 0.59, 0.63, dark, 16, 0, Math.PI / 2);
    b.cyl(0, 0.59, 0, 0.32, 0.6, 0.32, 0x818587, 16, 0, Math.PI / 2);
    for (let j = 0; j < 16; j++)
      b.box(
        0,
        0.59 + 0.625 * Math.cos(j * 0.393),
        0.625 * Math.sin(j * 0.393),
        0.51,
        0.032,
        0.098,
        0x42424a,
        j * 0.393,
      );
  } else if (type === 'kit') {
    b.box(0, 1.11, 0, 1.55, 1.22, 0.69, 0x009c88);
    b.box(0, 1.11, 0.36, 0.88, 0.25, 0.07, white);
    b.box(0, 1.11, 0.36, 0.25, 0.88, 0.075, white);
    for (const side of [-1, 1]) b.box(0.27 * side, 1.81, 0, 0.1, 0.3, 0.13, white);
    b.box(0, 1.97, 0, 0.65, 0.1, 0.13, white);
  } else {
    const truck = type === 'truck',
      c = truck ? 0xd86424 : 0x328bb6;
    b.box(0, 0.81, 0, 2, 0.84, 4.67, c);
    b.box(0, 1.49, truck ? -0.55 : 0, 1.84, 0.72, truck ? 2.14 : 2.92, 0x203443);
    b.box(0, 1.87, truck ? -0.55 : 0, 1.91, 0.12, truck ? 2.25 : 3, c);
    if (truck) b.box(0, 1.24, 1.41, 1.75, 0.08, 1.72, dark);
    for (const s of [-1, 1]) {
      for (const dz of [-1.52, 1.52]) {
        b.cyl(0.96 * s, 0.42, dz, 0.415, 0.26, 0.415, dark, 12, 0, Math.PI / 2);
        b.cyl(0.96 * s, 0.42, dz, 0.25, 0.28, 0.25, 0xb4bbc1, 12, 0, Math.PI / 2);
      }
      b.box(0.75 * s, 1, 2.35, 0.44, 0.22, 0.07, 0xff2929);
      b.box(0.53 * s, 1, 2.35, 0.12, 0.22, 0.09, orange);
      b.box(0.88 * s, 1.5, truck ? 0.48 : 1.41, 0.1, 0.76, 0.11, c);
    }
    b.box(0, 0.51, 2.37, 2.04, 0.17, 0.16, 0xa7a7a7);
    b.box(0, 0.83, 2.346, 0.43, 0.22, 0.05, white);
  }
  return b.mesh();
}
