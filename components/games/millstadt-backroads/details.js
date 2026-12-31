import * as T from 'three';
import { unit } from './ride.js';
import { contactAt } from './fields.js';

let seed = 193522;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function leafAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  // Individual sprays with a darker core, serrated edges and sunlit tips.
  for (let layer = 0; layer < 5; layer++) {
    for (let j = 0; j < 33; j++) {
      const angle = rand() * Math.PI * 2,
        r = Math.sqrt(rand()) * (96 - layer * 9);
      const x = 128 + r * Math.sin(angle),
        y = 128 + r * Math.cos(angle) - layer * 4;
      const l = 0.36 + 0.07 * layer + (1 - y / 250) * 0.22 + rand() * 0.18;
      for (let k = 0; k < 24; k++) {
        const v = l * (0.63 + 0.48 * rand());
        c.fillStyle =
          'rgb(' + Math.floor(242 * v) + ',' + Math.floor(255 * v) + ',' + Math.floor(196 * v) + ')';
        c.beginPath();
        c.ellipse(
          x + (rand() - 0.5) * 38,
          y + (rand() - 0.5) * 42,
          3 + rand() * 5,
          1.8 + rand() * 2.6,
          angle + rand() * 3,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
    }
  }
  const tex = new T.CanvasTexture(canvas);
  return tex;
}
export function woodland(group) {
  const leaf = new T.MeshBasicMaterial({
    map: leafAtlas(),
    alphaTest: 0.43,
    side: T.DoubleSide,
    vertexColors: true,
  });
  // Every exported crown begins with its upper and lower pole. Strip out
  // the faceted outer hull, retain a shaded core and surround it with leaf sprays.
  const sections = [];
  group.traverse((obj) => {
    if (obj.isMesh) sections.push(obj);
  });
  for (const m of sections) {
    const { position: p, color: col, normal: n } = m.geometry.attributes;
    const xyz = [],
      rgb = [],
      idx = [],
      uv = [];
    for (let i = 0; i < p.count - 14; i++) {
      if (n.getY(i) < 0.998 || n.getY(i + 1) > -0.998 || col.getY(i) <= col.getX(i)) continue;
      const x = p.getX(i),
        z = p.getZ(i),
        h = (p.getY(i) - p.getY(i + 1)) * 0.5;
      if (h < 0.55 || Math.abs(x - p.getX(i + 1)) > 0.02 || Math.abs(z - p.getZ(i + 1)) > 0.02) continue;
      const y = p.getY(i) - h;
      let w = 0,
        j = i + 2;
      while (
        j < p.count - 1 &&
        j < i + 20 &&
        Math.abs(n.getY(j) - 0.61) < 0.03 &&
        Math.abs(n.getY(j + 1) + 0.37) < 0.03
      ) {
        w = Math.max(w, Math.hypot(p.getX(j) - x, p.getZ(j) - z));
        j += 2;
      }
      if (j <= i + 8 || w < 0.3) continue;
      const cr = col.getX(i),
        cg = col.getY(i),
        cb = col.getZ(i);
      for (let k = i; k < j; k++) {
        p.setXYZ(k, x + (p.getX(k) - x) * 0.68, y + (p.getY(k) - y) * 0.72, z + (p.getZ(k) - z) * 0.68);
        col.setXYZ(k, cr * 0.33, cg * 0.32, cb * 0.34);
      }
      const branches = h > 4 ? 13 : 10;
      for (let a = 0; a < branches; a++) {
        let t = a * 2.4 + rand(),
          sin = Math.sin(t),
          cos = Math.cos(t),
          level = (a / branches - 0.5) * 1.5;
        const width = w * (0.69 + 0.18 * rand()),
          height = h * (0.55 + 0.18 * rand()),
          off = a === 0 ? 0 : (0.57 - 0.22 * Math.abs(level)) * w;
        const xx = x + off * sin,
          yy = y + level * h,
          zz = z + off * cos,
          k = xyz.length / 3;
        const light = 0.68 + rand() * 0.38 + level * 0.5 + 0.24 * (sin - cos);
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          xyz.push(
            xx + width * u * cos + v * 0.14 * w * sin,
            yy + v * height,
            zz - width * u * sin + v * 0.14 * w * cos,
          );
          const f = light * (1.02 + 0.22 * v);
          rgb.push(cr * f * 0.84, cg * f * 0.87, cb * f * 1.28);
          uv.push(0.5 + 0.5 * u, 0.5 + 0.5 * v);
        }
        idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      i = j - 1;
    }
    if (!idx.length) continue;
    const g = new T.BufferGeometry();
    for (const [key, data, stride] of [
      ['position', xyz, 3],
      ['color', rgb, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, stride));
    g.setIndex(idx);
    const foliage = new T.Mesh(g, leaf);
    m.parent.add(foliage);
  }
}
export function wheelTracks(scene) {
  const slots = 330,
    verts = new Float32Array(slots * 4 * 3),
    geom = new T.BufferGeometry();
  const pts = new T.BufferAttribute(verts, 3);
  pts.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position', pts);
  const index = [];
  for (let k = 0; k < slots * 4; k += 4) index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  geom.setIndex(index);
  const treads = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      color: 0x321b11,
      transparent: true,
      opacity: 0.32,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      depthWrite: false,
    }),
  );
  treads.frustumCulled = false;
  scene.add(treads);
  const count = 78,
    stone = new T.InstancedMesh(
      new T.DodecahedronGeometry(0.032),
      new T.MeshLambertMaterial({ color: 0x6c3921 }),
      count,
    );
  const transform = new T.Object3D(),
    rocks = Array.from({ length: count }, () => ({ ttl: 0 }));
  stone.frustumCulled = false;
  scene.add(stone);
  let prev = null,
    k = 0,
    next = 0;
  function mark(a, b, off) {
    for (const [j, r, s] of [
      [0, a, -1],
      [1, a, 1],
      [2, b, 1],
      [3, b, -1],
    ]) {
      let p = contactAt(r, -0.67, off + s * 0.103);
      pts.setXYZ(4 * k + j, p.x, p.z + 0.012, p.y);
    }
    k = (k + 1) % slots;
    pts.needsUpdate = true;
  }
  return (r, dt, gas, live) => {
    stone.visible = treads.visible = live;
    if (!live || (!r.speed && !r.s && !r.odometer)) {
      if (prev || k) {
        verts.fill(0);
        k = 0;
        for (const q of rocks) q.ttl = 0;
        stone.count = 0;
        pts.needsUpdate = true;
      }
      prev = null;
      return;
    }
    if (r.grounded && r.speed > 2) {
      const distance = r.roam ? r.odometer : r.s;
      if (prev && distance > prev.distance && distance - prev.distance < 3.7) {
        if (r.profile?.bike) mark(prev, r, 0);
        else {
          mark(prev, r, -0.41);
          mark(prev, r, 0.41);
        }
      }
      prev = { s: r.s, d: r.d, roam: r.roam, x: r.x, y: r.y, angle: r.angle, distance };
    } else prev = null;
    if (r.grounded && r.speed > 5 && (gas > 0.25 || Math.abs(r.steer) > 0.25)) {
      for (let j = 0; j < 3; j++) {
        const side = rand() > 0.5 ? 1 : -1,
          p = contactAt(r, -0.87, r.profile?.bike ? 0 : side * 0.43),
          v = rand() * 4 + 1.2;
        const q = rocks[next++ % count];
        Object.assign(q, {
          x: p.x,
          y: p.z + 0.13,
          z: p.y,
          vx: -p.fx * v - p.fy * side * rand() * 2,
          vy: 1 + 3.7 * rand(),
          vz: -p.fy * v + p.fx * side * rand() * 2,
          ttl: 0.38,
          q: 0.32 + rand() * 0.83,
        });
      }
    }
    let num = 0;
    for (const q of rocks) {
      if ((q.ttl -= dt) < 0) continue;
      q.x += q.vx * dt;
      q.z += q.vz * dt;
      q.vy -= 17 * dt;
      q.y += q.vy * dt;
      transform.position.set(q.x, q.y, q.z);
      transform.rotation.set(q.ttl * 18, q.vy, q.ttl * 7);
      transform.scale.setScalar(q.q * unit(q.ttl * 5));
      transform.updateMatrix();
      stone.setMatrixAt(num++, transform.matrix);
    }
    stone.count = num;
    stone.instanceMatrix.needsUpdate = true;
  };
}
