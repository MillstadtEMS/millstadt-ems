// The arcade court stays regulation-sized for the simulation. Adapt the room
// around it so the camera, physics and network inputs agree on every court.
import * as T from 'three';
import { surface, texture } from './art.js';
import { gymFloor } from './gym-floor.js';
import { wallMap, padMap, scorePanel } from './gym-walls.js';
import { courts } from './courts.js';

const PI = Math.PI;
const dark = 0x242328;
const venues = {
  3: { depth: 12.7, height: 7.55, rows: 6, seat: 0x812d39 },
  4: { depth: 11.9, height: 7.05, rows: 5, seat: 0x2d2c30 },
  5: { depth: 16, height: 10.55, rows: 12, seat: 0x732539 },
};

// Batch the structural steel, seating and spectators by geometry.
function batch(root, geo = new T.BoxGeometry(), lit = true) {
  const obj = new T.Object3D(),
    entries = [];
  function add(x, y, z, w, h, d, color, rx = 0, rz = 0) {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, 0, rz);
    obj.updateMatrix();
    entries.push([obj.matrix.clone(), color]);
  }
  function beam(a, b, thickness, color) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a));
    obj.position.set(...a).addScaledVector(dir, 0.5);
    obj.scale.set(thickness, dir.length(), thickness);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    obj.updateMatrix();
    entries.push([obj.matrix.clone(), color]);
  }
  function finish() {
    const mesh = new T.InstancedMesh(
      geo,
      lit ? new T.MeshLambertMaterial() : new T.MeshBasicMaterial(),
      entries.length,
    );
    entries.forEach(([m, color], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new T.Color(color));
    });
    root.add(mesh);
    entries.length = 0;
    return mesh;
  }
  return { add, beam, finish };
}

function mural(root, map, w, h, x, y, z, angle = 0) {
  const m = surface(map, w, h);
  m.position.set(x, y, z);
  m.rotation.y = angle;
  root.add(m);
  return m;
}

function roof(root, index, { depth, height }) {
  const steel = batch(root);
  const deck = texture(512, 512, (c) => {
    c.fillStyle = index === 3 ? '#787878' : '#c3bfb7';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 32) {
      c.fillStyle = '#10111232';
      c.fillRect(i, 0, 7, 512);
      c.fillStyle = '#fffcf13d';
      c.fillRect(i + 7, 0, 4, 512);
    }
  });
  deck.wrapS = deck.wrapT = T.RepeatWrapping;
  deck.repeat.set(10, 3);
  const rise = index === 3 ? 2.6 : 0.62;
  for (const s of [-1, 1]) {
    const face = surface(deck, 36, Math.hypot(depth, rise));
    face.position.set(0, height + rise * 0.5, s * depth * 0.5);
    face.rotation.x = PI * 0.5 + s * Math.atan2(rise, depth);
    root.add(face);
    steel.add(17.94 * s, height + rise * 0.5, 0, 0.11, rise, depth * 2, 0xc3bfb8);
    if (index === 3) {
      const duct = new T.Mesh(
        new T.CylinderGeometry(0.46, 0.46, 35.85, 16),
        new T.MeshLambertMaterial({ color: 0xccc3ae }),
      );
      duct.rotation.z = PI / 2;
      duct.position.set(0, height - 0.82, s * (depth - 0.71));
      root.add(duct);
      for (let x = -16; x <= 16; x += 4) {
        steel.add(x, height - 0.83, s * (depth - 1.13), 1.36, 0.32, 0.15, 0xdcd6c2);
        for (let i = 0; i < 4; i++)
          steel.add(x, height - 0.94 + 0.065 * i, s * (depth - 1.213), 1.21, 0.031, 0.03, 0x6e6860);
      }
    }
  }
  const bright = batch(root, new T.BoxGeometry(), false);
  const paint = 0xdad9d2;
  for (let x = -16; x <= 16; x += 4) {
    const low = height - 0.56;
    steel.add(x, low, 0, 0.13, 0.135, depth * 2, paint);
    for (const s of [-1, 1]) {
      steel.beam([x, height + rise - 0.12, 0], [x, height - 0.12, s * depth], 0.12, paint);
      for (let j = 0; j < 5; j++) {
        const z = (s * depth * j) / 5,
          y = height + rise * (1 - j / 5) - 0.12;
        steel.beam([x, low, z], [x, y, z], 0.064, paint);
        steel.beam([x, y, z], [x, low, z + (s * depth) / 5], 0.067, paint);
      }
    }
    for (const z of [-depth * 0.58, 0, depth * 0.58]) {
      steel.add(x, low - 0.1, z, 0.055, 0.27, 0.055, 0x504c49);
      steel.add(x, low - 0.27, z, 0.56, 0.095, 0.74, 0xa2a4a0);
      bright.add(x, low - 0.33, z, 0.53, 0.072, 0.71, 0xfffefa);
    }
  }
  for (const z of [-depth * 0.58, 0, depth * 0.58])
    steel.add(0, height - 0.55, z, 36, 0.066, 0.08, 0xb6b6b4);
  steel.finish();
  bright.finish();
}

function stands(root, index, sign, blocks, { rows, seat }, random) {
  // Three cheering sections share geometry. Only their group transforms
  // change on a score, and the feet stay planted on the steps.
  const sections = Array.from({ length: 3 }, () => {
    const upper = new T.Group();
    root.add(upper);
    return { upper, heads: batch(upper, new T.SphereGeometry(0.5, 8, 6)), shirts: batch(upper) };
  });
  const { add, beam } = blocks;
  const skin = [0x85492d, 0xb7784e, 0xe3b58b, 0x6b3927, 0xf2c3a5, 0xc68657];
  const colors = [
    seat,
    seat,
    seat,
    0xece8dd,
    0x222531,
    0x484b58,
    0xa9a6a2,
    0xc8c8bc,
    0x344968,
    index === 4 ? 0xf3b741 : 0xab3b42,
  ];
  const pick = (a) => a[Math.floor(random() * a.length)];
  const stairs = index === 5 ? [-9, 0, 9] : [-8.4, 8.4];
  const pitch = 0.565,
    rise = 0.323,
    first = 8.98,
    width = index === 5 ? 15 : 13.6;
  const banks = [-width, ...stairs, width];
  for (let i = 0; i < rows; i++) {
    const y = 0.39 + i * rise;
    const z = sign * (first + pitch * i);
    add(0, y * 0.5 - 0.068, z, width * 2, y - 0.136, pitch, dark);
    for (let k = 1; k < banks.length; k++) {
      const a = banks[k - 1] + (k === 1 ? 0 : 0.58);
      const b = banks[k] - (k === banks.length - 1 ? 0 : 0.58);
      const mid = (a + b) / 2;
      add(mid, y - 0.08, z, b - a, 0.17, pitch, seat);
      add(mid, y - 0.18, z - sign * 0.28, b - a, 0.025, 0.036, 0xa09a94);
      add(mid, y - 0.012, z - sign * 0.273, b - a, 0.025, 0.03, index === 4 ? 0x443e40 : 0xa34451);
      const count = Math.floor((b - a) / 0.62);
      for (let j = 0; j < count; j++) {
        if (random() < 0.175) continue;
        const x = a + ((j + 0.5) * (b - a)) / count;
        const { heads, shirts } = sections[(j + 2 * i + k) % sections.length];
        const face = pick(skin),
          cloth = pick(colors);
        const top = y + 0.46 + random() * 0.14;
        const head = top + 0.141;
        const hair = pick([0x261b18, 0x493125, 0x97653b, 0x18161b, 0xd6ac70, 0x857a76]);
        const pants = pick([0x2f3c4e, 0x24242d, 0x505361, 0x524548]);
        shirts.add(x, (y + top) * 0.5, z, 0.374, top - y, 0.255, cloth);
        heads.add(x, head, z - sign * 0.025, 0.267, 0.305, 0.262, face);
        heads.add(x, head + 0.071, z + sign * 0.009, 0.287, 0.23, 0.29, hair);
        for (const side of [-1, 1]) {
          shirts.add(
            x + 0.048 * side,
            head - 0.007,
            z - sign * 0.147,
            0.024,
            0.033,
            0.018,
            0x221923,
          );
        }
        shirts.add(x, head - 0.067, z - sign * 0.138, 0.052, 0.014, 0.016, 0x623835);
        if (random() < 0.15)
          shirts.add(x, head + 0.115, z - sign * 0.083, 0.293, 0.06, 0.342, cloth);
        for (const s of [-1, 1]) {
          shirts.add(
            x + s * 0.207,
            top - 0.17,
            z - sign * 0.066,
            0.098,
            0.3,
            0.13,
            cloth,
            -sign * 0.38,
          );
          shirts.add(x + s * 0.176, top - 0.291, z - sign * 0.217, 0.095, 0.11, 0.26, face);
          add(x + s * 0.105, y + 0.06, z - sign * 0.21, 0.16, 0.15, 0.38, pants);
          add(x + s * 0.109, y - 0.106, z - sign * 0.375, 0.14, 0.27, 0.135, pants);
          add(x + s * 0.106, y - 0.26, z - sign * 0.424, 0.14, 0.091, 0.222, 0xbab7b1);
        }
      }
    }
    for (const x of stairs) {
      for (const step of [0, 1]) {
        const t = z + (sign * (step - 0.5) * pitch) / 2;
        add(x, y - (1 - step) * rise * 0.5 - 0.072, t, 1.11, 0.132, 0.285, 0x878480);
        add(x, y - (1 - step) * rise * 0.5 - 0.012, t - sign * 0.128, 1.11, 0.026, 0.04, 0xd4d0c6);
      }
    }
  }
  for (const x of stairs)
    for (const s of [-1, 1]) {
      const at = x + s * 0.52;
      for (let i = 0; i < rows; i += 3) {
        const d = Math.min(2, rows - i - 0.15),
          y = 0.39 + i * rise,
          z = sign * (first + i * pitch);
        const end = z + sign * pitch * d;
        beam([at, y, z], [at, y + 0.79, z], 0.042, dark);
        beam([at, y + 0.79, z], [at, y + 0.79 + rise * d, end], 0.047, dark);
        beam([at, y + 0.79 + rise * d, end], [at, y + rise * d, end], 0.042, dark);
      }
    }
  return sections.map(({ heads, shirts, upper }) => {
    heads.finish();
    shirts.finish();
    return upper;
  });
}

function practiceHoop(root, blocks, x, z, y, angle, fan) {
  const shape = new T.Shape();
  shape.moveTo(-0.96, -0.48);
  shape.lineTo(0.96, -0.48);
  if (fan) shape.bezierCurveTo(1, 1.11, -1, 1.11, -0.96, -0.48);
  else {
    shape.lineTo(0.96, 0.6);
    shape.lineTo(-0.96, 0.6);
  }
  const board = new T.Mesh(
    new T.ShapeGeometry(shape),
    new T.MeshLambertMaterial({ color: 0xf4f1df, side: T.DoubleSide }),
  );
  board.position.set(x, y, z);
  board.rotation.y = angle;
  root.add(board);
  const nx = Math.sin(angle),
    nz = Math.cos(angle);
  const color = fan ? 0xae3828 : dark;
  for (const s of [-1, 1]) {
    blocks.add(
      x + nx * 0.03,
      y - 0.118 + 0.187 * s,
      z + nz * 0.03,
      Math.abs(nz) * 0.685 + 0.03,
      0.045,
      Math.abs(nx) * 0.685 + 0.03,
      color,
    );
    blocks.add(
      x + nx * 0.03 + nz * s * 0.335,
      y - 0.118,
      z + nz * 0.03 - nx * s * 0.335,
      0.05,
      0.41,
      0.05,
      color,
    );
    blocks.beam([x - nx * 1.36, y + s * 0.61, z - nz * 1.36], [x, y - 0.12, z], 0.075, dark);
  }
  const ring = new T.Mesh(
    new T.TorusGeometry(0.253, 0.029, 6, 20),
    new T.MeshBasicMaterial({ color: 0xd44921 }),
  );
  ring.rotation.x = PI / 2;
  ring.position.set(x + nx * 0.295, y - 0.317, z + nz * 0.295);
  root.add(ring);
  const net = new T.Mesh(
    new T.CylinderGeometry(0.243, 0.154, 0.358, 10, 2, true),
    new T.MeshBasicMaterial({ color: 0xf0ecdc, wireframe: true }),
  );
  net.position.copy(ring.position);
  net.position.y -= 0.18;
  root.add(net);
}

export function makeGym(kit, index, tour = false) {
  const root = new T.Group();
  root.name = courts[index];
  let seed = 113 + index * 5223;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spec = venues[index],
    { depth, height } = spec;
  const james = index === 4,
    west = index === 5;
  const blocks = batch(root),
    { add, beam } = blocks;
  const board = scorePanel(index),
    pad = padMap(index);
  const fans = [];
  root.add(gymFloor(kit, index));
  // The sideline broadcast camera is outside the gym. Only build the near
  // stands and roof in the indoor tour, so neither can cover the action.
  if (tour) roof(root, index, spec);
  else {
    // Back edge of the roof, seen from above on portrait displays.
    const fascia = texture(64, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#080e1a');
      g.addColorStop(0.6, '#24252d');
      g.addColorStop(1, '#686360');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 256);
    });
    mural(root, fascia, 36, 10, 0, height + 5, -depth);
    add(0, height, -depth, 36, 0.22, 0.37, 0x77746e);
    add(0, height + 0.83, -depth, 36, 0.09, 0.18, 0x77746e);
    for (let x = -18; x < 18; x += 1.5) {
      beam([x, height, -depth], [x + 0.75, height + 0.85, -depth], 0.065, 0x858683);
      beam([x + 0.75, height + 0.85, -depth], [x + 1.5, height, -depth], 0.065, 0x858683);
    }
  }
  for (const s of [-1, 1]) {
    const angle = (-s * PI) / 2;
    mural(
      root,
      wallMap(index, s === 1 ? 'east' : 'west', depth * 2, height),
      depth * 2,
      height,
      s * 18,
      height / 2,
      0,
      angle,
    );
    const padding = (z, w, h) => {
      add(17.895 * s, h * 0.5 + 0.17, z, 0.17, h, w, james ? dark : 0x5f1e2d);
      mural(root, pad, w, h, 17.8 * s, h * 0.5 + 0.17, z, angle);
    };
    if (james) padding(0, 4.5, 2.12);
    else if (west) padding(0, 5.7, 2.39);
    else if (s === 1) padding(0, 10.43, 1.17);
    else for (const z of [-5.61, 5.61]) padding(z, 5.2, 1.94);
    const offset = west ? 0 : james ? 4.31 : 8.19;
    const y = west ? 6.29 : james ? 4.99 : 5.38;
    const w = west ? 4.88 : 3.88;
    add(17.8 * s, y, s * offset, 0.34, w * 0.51, w + 0.06, dark);
    mural(root, board.map, w, w * 0.5, 17.61 * s, y, s * offset, angle);
    if (james || west) {
      for (const z of [-depth + 0.3, -depth * 0.7, depth * 0.7, depth - 0.3])
        add(s * 17.85, height * 0.5, z, 0.27, height, 0.48, west ? 0x9a9997 : 0xe6d9bd);
    }
    // Wall brackets at St. James. The other two rooms have ceiling drops.
    for (const v of [-1, 1]) {
      if (james) {
        for (const y of [3.14, 4.84]) {
          beam([s * 17.95, y, v * 0.81], [s * 13.1, 3.6, v * 0.81], 0.085, dark);
        }
        add(15.57 * s, 3.8, v * 0.81, 0.082, 0.87, 0.082, dark);
        practiceHoop(root, blocks, s * 16.63, v * 4.48, 3.46, angle, true);
      } else {
        beam([s * 13.13, 3.43, v * 0.46], [s * 13.13, height - 0.54, v * 0.46], 0.079, dark);
        beam([s * 13.13, 3.67, v * 0.46], [s * 15.85, height - 0.54, v * 1.27], 0.074, dark);
        beam([s * 13.13, 5.38, v * 0.46], [s * 14.38, west ? 6.55 : 5.26, v * 0.83], 0.059, dark);
      }
    }
    if (!james) {
      for (const side of [-1, 1])
        beam(
          [13.13 * s, height - 0.54, 0.46 * side],
          [15.95 * s, height - 0.54, 1.27 * side],
          0.097,
          dark,
        );
    }
    if (s > 0 && !tour) continue;
    mural(
      root,
      wallMap(index, s === -1 ? 'north' : 'south', 36, height),
      36,
      height,
      0,
      height / 2,
      s * depth,
      s < 0 ? 0 : PI,
    );
    if (james)
      for (const x of [-13.25, -7.95, -2.65, 2.65, 7.95, 13.25]) {
        add(x, height / 2, s * (depth - 0.13), 0.46, height, 0.24, 0xd7d2bc);
        add(x, 1.58, s * (depth - 0.16), 0.47, 3.16, 0.23, 0xc0a488);
        add(x, 3.283, s * (depth - 0.16), 0.47, 0.245, 0.23, dark);
      }
    if (!james || s < 0) fans.push(...stands(root, index, s, blocks, spec, random));
    if (index === 3)
      for (const x of [-8.4, 8.4])
        practiceHoop(root, blocks, x, s * (depth - 1.35), 3.88, s < 0 ? 0 : PI, false);
    // Contact shadow along the foot of the telescopic seats.
    if (!james || s < 0) {
      const foot = texture(8, 64, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 64);
        g.addColorStop(0, '#25141a99');
        g.addColorStop(1, '#27151800');
        c.fillStyle = g;
        c.fillRect(0, 0, 8, 64);
      });
      const shadow = surface(foot, west ? 30 : 27.2, 0.92);
      shadow.material.transparent = true;
      shadow.material.depthWrite = false;
      shadow.position.set(0, 0.004, s * 8.36);
      shadow.rotation.x = (s * PI) / 2;
      root.add(shadow);
    }
  }
  blocks.finish();
  let total = 0,
    cheer = -100;
  function update(s, reduced) {
    board.update(s);
    if (s.score[0] + s.score[1] !== total) {
      total = s.score[0] + s.score[1];
      cheer = s.time;
    }
    if (reduced) return;
    const t = s.time - cheer;
    const bounce = Math.max(0, 1 - t * 0.46);
    fans.forEach((obj, i) => {
      obj.position.y =
        bounce * (0.053 + 0.05 * Math.sin(12 * t + i * 1.52)) + Math.sin(s.time * 3 + i) * 0.009;
    });
  }
  return { root, update };
}
