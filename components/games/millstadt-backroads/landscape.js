import { at, ground, length, unit } from './ride.js';

// Seeded detail maps are generated once. The racing line follows the survey
// rows of the dirt mesh, while the stones and grass live in world coordinates.
const tau = 2 * Math.PI;
function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function texture(T, w, h, pixels, anisotropy = 2) {
  const tex = new T.DataTexture(pixels, w, h, T.RGBAFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// Interpolate a periodic grid of random heights. Each octave wraps at both
// borders, even when the stride differs across and along a wheel groove.
function octave(out, w, h, nx, ny, amplitude, random) {
  const a = new Float32Array(nx * ny);
  for (let i = 0; i < a.length; i++) a[i] = (random() - 0.5) * amplitude;
  const row = new Float32Array(nx);
  for (let y = 0; y < h; y++) {
    const t = (y * ny) / h,
      j = Math.floor(t),
      v = t - j;
    const f = v * v * (3 - 2 * v);
    for (let i = 0; i < nx; i++) row[i] = a[j * nx + i] * (1 - f) + a[((j + 1) % ny) * nx + i] * f;
    for (let x = 0; x < w; x++) {
      const s = (x * nx) / w,
        k = Math.floor(s),
        u = s - k;
      out[y * w + x] += row[k] + (row[(k + 1) % nx] - row[k]) * u * u * (3 - 2 * u);
    }
  }
}
function aggregate(T, mobile, random) {
  const n = mobile ? 128 : 256;
  const height = new Float32Array(n * n);
  for (let cells = 8; cells <= n; cells *= 2)
    octave(height, n, n, cells, cells, 1.85 / Math.sqrt(cells), random);

  // Chip pockets and fractured clods cast short irregular highlights. A
  // separate height field prevents road grooves repeating in the stone grain.
  for (let i = 0; i < (n * n) / 26; ++i) {
    const x = Math.floor(random() * n),
      y = Math.floor(random() * n);
    const r = 1.2 + random() ** 3 * 4,
      spread = 0.58 + 0.52 * random();
    const peak = 0.23 + random() * 0.58;
    for (let j = -5; j <= 5; j++)
      for (let k = -5; k <= 5; k++) {
        const d = (k * k * spread + (j * j) / spread) / (r * r);
        if (d > 1) continue;
        height[((y + j + n) % n) * n + ((x + k + n) % n)] += peak * (1 - d);
      }
  }
  const data = new Uint8ClampedArray(n * n * 4),
    grit = new Uint8ClampedArray(data.length);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const at = j * n + i,
        o = at * 4;
      const x = (height[j * n + ((i + n - 1) % n)] - height[j * n + ((i + 1) % n)]) * 1.65;
      const y = (height[((j + n - 1) % n) * n + i] - height[((j + 1) % n) * n + i]) * 1.65;
      const z = 127 / Math.sqrt(x * x + y * y + 1);
      data[o] = 128 + x * z;
      data[o + 1] = 128 + y * z;
      data[o + 2] = 128 + z;
      data[o + 3] = 255;
      const light = 175 + (height[at] + 0.32 * (random() - 0.5)) * 120;
      grit[o] = grit[o + 1] = grit[o + 2] = light;
      grit[o + 3] = 255;
    }
  const normal = texture(T, n, n, new Uint8Array(data.buffer));
  const ao = texture(T, n, n, new Uint8Array(grit.buffer));
  normal.channel = ao.channel = 1;
  return { normal, ao };
}

function clayTile(T, mobile, rand) {
  const w = mobile ? 768 : 1024,
    h = w / 2;
  const soil = new Float32Array(w * h),
    pixels = new Uint8ClampedArray(w * h * 4);
  for (const [x, y, power] of [
    [15, 9, 0.32],
    [71, 21, 0.32],
    [180, 63, 0.24],
    [360, 165, 0.24],
    [w, h, 0.36],
  ])
    octave(soil, w, h, x, y, power, rand);
  const wear = new Float32Array(w * h);
  // Tires follow slightly different arcs. Each rut has a packed center,
  // interrupted tread blocks and a raised windrow on the outside.
  for (const [center, strength, phase] of [
    [0, 0.83, 1],
    [-3, 0.49, 3.3],
    [3, 0.45, 5.8],
    [-1.31, 0.34, 0.7],
    [1.6, 0.29, 2.4],
  ]) {
    for (const side of [-1, 1]) {
      for (let y = 0; y < h; y++) {
        const v = y / h,
          a = tau * v + phase,
          s = y * w;
        const line = center + side * 0.47 + 0.084 * Math.sin(a) + 0.04 * Math.sin(2 * a + side * 0.34);
        const weight = strength * (0.65 + 0.28 * Math.cos(2 * a + phase) + 0.08 * Math.sin(7 * a));
        const x0 = ((line + 9) * w) / 18;
        for (let x = Math.floor(x0 - w * 0.025); x <= x0 + w * 0.025; x++) {
          const d = ((x - x0) * 18) / w,
            abs = Math.abs(d);
          const trench = unit((0.21 - abs) * 9.5);
          const ridge = unit(1 - Math.abs(abs - 0.185) * 17);
          const rubber = unit((0.115 - abs) * 44);
          const block = unit((Math.sin(tau * (41 * v + 0.4 * phase - abs * 2.1)) + 0.24) * 3);
          const fissure = 0.037 * Math.sin(410 * d + 3 * Math.sin(a)) + 0.04 * Math.sin(121 * d);
          wear[s + x] += weight * (0.23 * trench + 0.45 * rubber * block - 0.18 * ridge + fissure * trench);
        }
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    const light = 205 + soil[i] * 211 - wear[i] * 200;
    const o = i * 4;
    pixels[o] = light;
    pixels[o + 1] = light * 0.974 + soil[i] * 29;
    pixels[o + 2] = light * 0.93 + soil[i] * 40;
    pixels[o + 3] = 255;
  }
  return texture(T, w, h, new Uint8Array(pixels.buffer), mobile ? 2 : 6);
}

function fabric(T, size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}
function pasture(T, mobile, rand) {
  const tile = fabric(T, mobile ? 256 : 512, (c, n) => {
    const field = new Float32Array(n * n),
      im = c.createImageData(n, n);
    for (let k = 4; k <= n; k *= 2) octave(field, n, n, k, k, 0.32, rand);
    for (let i = 0; i < n * n; i++) {
      const value = 175 + field[i] * 149;
      im.data[i * 4] = value + field[i] * 61;
      im.data[i * 4 + 1] = value + 10;
      im.data[i * 4 + 2] = value * 0.82;
      im.data[i * 4 + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    for (const color of ['#372f17aa', '#57451a88', '#a0ba66af', '#f3e79da8', '#f5ffe66a']) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < (mobile ? 1250 : 3690); i++) {
        const x = rand() * n,
          y = rand() * n,
          a = rand() * tau,
          len = (0.006 + rand() * 0.028) * n;
        const dx = Math.cos(a),
          dy = Math.sin(a);
        c.moveTo(x, y);
        c.lineTo(x + dx * len, y + dy * len);
        c.lineTo(x + dx * len * 0.34 - dy * 1.7, y + dy * len * 0.34 + dx * 1.7);
        c.closePath();
      }
      c.fill();
    }
  });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  return tile;
}

// A 2 m ground-light lattice captures canopy and hedgerow shade even beyond
// the near shadow camera. Accumulate by max so overlapping trees stay legible.
function canopyShade() {
  const cells = new Float32Array(322 * 258);
  return {
    put(x, z, r, weight) {
      const cx = 160 + x * 0.5,
        cz = 128 + z * 0.5,
        width = r * 0.5;
      for (let j = Math.max(0, Math.floor(cz - width)); j <= Math.min(257, cz + width); j++) {
        for (let i = Math.max(0, Math.floor(cx - width)); i <= Math.min(321, cx + width); i++) {
          const value = 1 - ((i - cx) ** 2 + (j - cz) ** 2) / (width * width);
          cells[j * 322 + i] = Math.max(cells[j * 322 + i], weight * value);
        }
      }
    },
    sample(x, z) {
      if (Math.abs(x) > 320 || Math.abs(z) > 256) return 0;
      return cells[Math.round(128 + z * 0.5) * 322 + Math.round(160 + x * 0.5)];
    },
  };
}

// Localize bounds so Three can omit entire micro-detail sectors beyond
// their readable distance. This does not change the authored world transform.
function nearOnly(T, mesh, parent, range) {
  const gate = new T.LOD();
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
  gate.position.copy(mesh.geometry.boundingSphere.center);
  mesh.position.copy(gate.position).multiplyScalar(-1);
  gate.addLevel(mesh, 0);
  gate.addLevel(new T.Group(), range, 0.11);
  parent.add(gate);
}
function surfaces(T, course, shade, mobile, rand) {
  const { normal, ao } = aggregate(T, mobile, rand);
  const clay = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.91,
    map: clayTile(T, mobile, rand),
    normalMap: normal,
    aoMap: ao,
    aoMapIntensity: 0.58,
  });
  clay.normalScale.setScalar(0.66);
  clay.addEventListener('dispose', () => {
    normal.dispose();
    ao.dispose();
  });
  const grass = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: pasture(T, mobile, rand),
  });
  const rock = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  // MBW1 course exports contain the field grid followed by interleaved road
  // and aggregate batches. Boundary rows are repeated to keep tiles cullable.
  const roads = [],
    stones = [];
  course.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry,
      { position: p, color } = g.attributes;
    if (p.count === 49 * 49 && g.index.count === 48 * 48 * 6) {
      const uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i);
        uv[2 * i] = (x + 0.34 * z) * 0.244;
        uv[2 * i + 1] = (z - 0.34 * x) * 0.244;
        const mottling = Math.sin(0.24 * x + Math.cos(z * 0.2)) * 0.19 + Math.sin(0.29 * z + 0.5 * x) * 0.11;
        const canopy = 1 - shade.sample(x, z);
        const dry = unit(0.5 + 0.32 * Math.cos(x * 0.046 + 1.8 * Math.sin(z * 0.049)) + mottling);
        const light = (0.93 + mottling * 0.38) * canopy;
        color.setXYZ(
          i,
          color.getX(i) * (0.56 + 0.82 * dry) * light,
          color.getY(i) * (1.1 + 0.15 * dry) * light,
          color.getZ(i) * (1.23 - 0.32 * dry) * light,
        );
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      color.needsUpdate = true;
      m.material = grass;
    } else if (p.count % 71 === 0 && g.index.count === (p.count / 71 - 1) * 70 * 6) {
      roads.push(m);
    } else if (p.count > 3000) {
      m.material = rock;
      stones.push(m);
    }
  });
  for (const m of stones) nearOnly(T, m, m.parent, mobile ? 86 : 129);

  // Derive station and cross-track position from the two verge samples.
  // Use projected metres instead of the vertex index: shoulder cells are
  // several times wider than the samples at the bottom of the wheel ruts.
  let distance = 0,
    lastX,
    lastZ;
  for (const m of roads) {
    const p = m.geometry.attributes.position;
    const grooves = new Float32Array(2 * p.count),
      grain = new Float32Array(2 * p.count);
    for (let row = 0; row < p.count; row += 71) {
      const x = p.getX(row),
        z = p.getZ(row),
        dx = p.getX(row + 70) - x,
        dz = p.getZ(row + 70) - z;
      const xx = x + dx * 0.5,
        zz = z + dz * 0.5;
      if (row !== 0) distance += Math.hypot(xx - lastX, zz - lastZ);
      lastX = xx;
      lastZ = zz;
      const u = (tau * distance) / length;
      const drift = 0.54 * Math.sin(11 * u) + 0.37 * Math.sin(23 * u) + 0.25 * Math.cos(34 * u);
      const line = ((p.getX(row + 35) - xx) * dx) / 18 + ((p.getZ(row + 35) - zz) * dz) / 18;
      const offset = 0.76 * line + 0.24 * drift;
      for (let i = row; i < row + 71; i++) {
        const px = p.getX(i),
          pz = p.getZ(i);
        const d = ((px - x) * dx + (pz - z) * dz) / 324;
        grooves[i * 2] = d - (offset * unit(1 - Math.abs(d - 0.5) * 2)) / 18;
        grooves[i * 2 + 1] = (distance * 163) / length;
        grain[i * 2] = (px + 0.26 * pz) * 0.39;
        grain[i * 2 + 1] = (pz - 0.26 * px) * 0.39;
      }
    }
    m.geometry.setAttribute('uv', new T.BufferAttribute(grooves, 2));
    m.geometry.setAttribute('uv1', new T.BufferAttribute(grain, 2));
    m.material = clay;
  }
  return { clay, grass, rock };
}

// Individual leaf sprays are arranged along a forked stem, rather than a
// uniform circular mask. The crown interior is kept opaque for the skyline.
function leafSpray(T, mobile, rand) {
  return fabric(T, mobile ? 256 : 384, (c, n) => {
    c.scale(n / 384, n / 384);
    // Deep leaf clusters never leave a transparent hole over the crown core.
    c.fillStyle = '#686f46';
    for (let i = 0; i < 16; i++) {
      const angle = i * 0.39;
      c.beginPath();
      c.ellipse(190 + 44 * Math.cos(angle), 188 + 39 * Math.sin(angle), 52, 39, angle, 0, tau);
      c.fill();
    }
    const leaves = [];
    function branch(x, y, a, len, width, depth) {
      const dx = Math.cos(a),
        dy = Math.sin(a);
      const xx = x + dx * len,
        yy = y + dy * len;
      c.strokeStyle = '#50442a';
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + xx) * 0.5, (y + yy) * 0.5 + 6, xx, yy);
      c.stroke();
      if (depth > 0) {
        branch(xx, yy, a + (rand() - 0.6) * 0.7, len * 0.6, width * 0.59, depth - 1);
        branch(x + 0.74 * dx * len, y + 0.74 * dy * len, a + 0.78, len * 0.54, width * 0.54, depth - 1);
        branch(x + 0.57 * dx * len, y + 0.57 * dy * len, a - 0.79, len * 0.66, width * 0.53, depth - 1);
      }
      for (let i = 0; i < (depth === 0 ? 15 : 7); i++) {
        const t = rand(),
          off = (rand() - 0.5) * (depth === 0 ? 32 : 46);
        const bx = x + dx * t * len + off * dy,
          by = y + dy * t * len - off * dx;
        const shade = 0.49 + 0.29 * (1 - by / 384) + 0.26 * rand() - 0.078 * depth;
        leaves.push([bx, by, shade, a + rand() * 1.7 - 0.85]);
      }
    }
    for (let j = 0; j < 13; j++) branch(191, 199, (tau * j) / 13 + rand() * 0.35, 52 + 27 * rand(), 4.5, 2);
    leaves.sort((a, b) => a[2] - b[2]);
    for (const [x, y, v, a] of leaves) {
      const r = 4.2 + rand() * 6;
      c.fillStyle =
        'rgb(' + Math.round(v * 246) + ',' + Math.round(v * 271) + ',' + Math.round(v * 203) + ')';
      c.beginPath();
      c.ellipse(x, y, r, r * (0.34 + 0.32 * rand()), a, 0, tau);
      c.fill();
    }
  });
}

function roadsideAtlas(T, mobile, rand) {
  return fabric(T, mobile ? 384 : 640, (c, n) => {
    c.scale(n / 640, n / 640);
    // Fine redtop, yellow foxtail, field daisies and black-eyed susans.
    for (let t = 0; t < 4; t++) {
      c.save();
      c.translate((t % 2) * 320, (t >> 1) * 320);
      c.beginPath();
      c.rect(2, 2, 316, 316);
      c.clip();
      for (let j = 0; j < 152; j++) {
        const x = 45 + rand() * 230,
          y = 304 - rand() * 26;
        const h = (0.34 + 0.66 * rand()) * (214 - (70 * Math.abs(x - 160)) / 116);
        const bend = (x - 160) * 0.23 + rand() * 102 - 42;
        const lum = 0.46 + 0.52 * rand();
        const r = t === 1 ? 251 : 184,
          g = t === 1 ? 202 : 237,
          b = t === 1 ? 115 : 92;
        c.fillStyle =
          'rgb(' + Math.round(r * lum) + ',' + Math.round(g * lum) + ',' + Math.round(b * lum) + ')';
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + bend * 0.18, y - h * 0.62, x + bend, y - h);
        c.quadraticCurveTo(x + bend * 0.22 + 4, y - h * 0.58, x + 3.8 + rand() * 4, y);
        c.fill();
      }
      for (let j = 0; j < (t > 1 ? 9 : 15); j++) {
        const x = 43 + rand() * 229,
          y = 38 + rand() * 128;
        c.strokeStyle = t === 1 ? '#bd9949' : '#87964d';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + 21, 290);
        c.quadraticCurveTo(x - 13, y + 78, x, y);
        c.stroke();
        if (t < 2) {
          c.strokeStyle = t === 1 ? '#ffe784' : '#c7cc69';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(x, y + 3);
          c.quadraticCurveTo(x + 1, y - 13, x + 9, y - 26);
          c.stroke();
        } else {
          c.fillStyle = t === 2 ? '#fffdf1' : '#ffb915';
          for (let i = 0; i < 9; i++) {
            const a = (i * tau) / 9;
            c.beginPath();
            c.ellipse(x + 8 * Math.cos(a), y + 8 * Math.sin(a), 6, 3.3, a, 0, tau);
            c.fill();
          }
          c.fillStyle = t === 2 ? '#f4b132' : '#48250c';
          c.beginPath();
          c.arc(x, y, 5, 0, tau);
          c.fill();
        }
      }
      c.restore();
    }
  });
}

// Each undergrowth sector is one indexed draw. A grass card contains more
// than a hundred tapered blades, plus individual flowers or seed heads.
function cards(T, material) {
  const xyz = [],
    colors = [],
    uv = [],
    index = [];
  return {
    add(x, y, z, width, height, angle, tip, shade, color, atlas) {
      const k = xyz.length / 3;
      const dx = Math.cos(angle) * width * 0.5,
        dz = Math.sin(angle) * width * 0.5;
      const ax = -Math.sin(angle) * tip,
        az = Math.cos(angle) * tip;
      xyz.push(
        x - dx,
        y,
        z - dz,
        x + dx,
        y,
        z + dz,
        x + dx + ax,
        y + height,
        z + dz + az,
        x - dx + ax,
        y + height,
        z - dz + az,
      );
      for (let i = 0; i < 4; i++) {
        const f = 255 * (i < 2 ? shade : 1);
        colors.push(Math.min(255, color[0] * f), Math.min(255, color[1] * f), Math.min(255, color[2] * f));
      }
      const u = atlas === undefined ? 0 : (atlas % 2) * 0.5;
      const v = atlas === undefined ? 0 : (1 - (atlas >> 1)) * 0.5;
      const size = atlas === undefined ? 1 : 0.5;
      uv.push(u, v, u + size, v, u + size, v + size, u, v + size);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    finish(group, far) {
      if (!index.length) return;
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      geometry.setAttribute('color', new T.Uint8BufferAttribute(colors, 3, true));
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.computeBoundingSphere();
      const mesh = new T.Mesh(geometry, material);
      if (far) nearOnly(T, mesh, group, far);
      else group.add(mesh);
    },
  };
}

// Distant shelterbelts reuse the same hand-built leaf sprays. The underlying
// branch silhouettes vary between wide oak, open elm and narrower crowns.
function windbreaks(T, farm, leaf, shade, mobile, rand) {
  const map = fabric(T, mobile ? 384 : 640, (c, n) => {
    c.scale(n / 640, n / 640);
    for (let q = 0; q < 4; q++) {
      c.save();
      c.translate((q % 2) * 320, (q >> 1) * 320);
      c.beginPath();
      c.rect(3, 3, 314, 314);
      c.clip();
      const lean = rand() * 28 - 14;
      const axis = 160 + lean;
      const wide = [99, 63, 92, 85][q],
        high = [74, 98, 85, 92][q];
      c.fillStyle = '#62432b';
      c.beginPath();
      c.moveTo(153, 316);
      c.quadraticCurveTo(163, 271, axis - 4, 150);
      c.lineTo(axis + 2, 150);
      c.quadraticCurveTo(162, 278, 167, 316);
      c.fill();
      const tips = [];
      for (let j = 0; j < 26; j++) {
        const a = j * 2.399,
          r = 0.33 + 0.7 * rand();
        const x = axis + wide * r * Math.cos(a),
          y = 141 + high * r * Math.sin(a);
        c.lineWidth = 1.1 + 2.5 * rand();
        c.strokeStyle = '#513d27';
        c.beginPath();
        c.moveTo(axis, 235 + 19 * rand());
        c.quadraticCurveTo(x * 0.69 + 0.31 * axis, y * 0.46 + 115, x, y);
        c.stroke();
        tips.push([x, y]);
      }
      tips.sort((a, b) => b[1] - a[1]);
      for (const [x, y] of tips) {
        const spread = (0.74 + 0.32 * rand()) * wide;
        c.drawImage(leaf.image, x - spread * 0.64, y - 46, spread * 1.27, 110);
        c.drawImage(leaf.image, x - spread * 0.79 + rand() * 22, y - 52, spread * 1.34, 96);
      }
      c.globalCompositeOperation = 'source-atop';
      const light = c.createLinearGradient(0, 6, 0, 273);
      light.addColorStop(0, '#fff5ba30');
      light.addColorStop(0.48, '#3d4d3640');
      light.addColorStop(1, '#151e1bba');
      c.fillStyle = light;
      c.fillRect(0, 0, 320, 320);
      c.restore();
    }
  });
  const trees = new T.MeshBasicMaterial({
    map,
    alphaTest: 0.33,
    alphaToCoverage: true,
    vertexColors: true,
    side: T.DoubleSide,
  });
  const survey = [];
  for (let s = 0; s < length; s += 8) survey.push(at(s));
  for (let start = 0; start < length; start += 186) {
    const stand = cards(T, trees);
    for (const side of [-1, 1]) {
      for (let s = start; s < Math.min(length, start + 186); s += 3.9 + rand() * 6) {
        if (side > 0 && s < 278) continue;
        if (Math.cos(s * 0.049 + side * 4) < -0.64) continue;
        const dist = side < 0 ? 64 + rand() * 33 : 43 + rand() * 29;
        const p = at(s, side * dist);
        if (Math.abs(p.x + 29) < 65 && Math.abs(p.y + 99) < 35) continue;
        if (survey.some((a) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 < 34 * 34)) continue;
        for (let i = 0; i < (mobile ? 2 : 3); i++) {
          const x = p.x + rand() * 13 - 6,
            z = p.y + rand() * 13 - 6;
          const height = 8 + rand() * 12,
            width = height * (0.65 + 0.57 * rand());
          const kind = Math.floor(rand() * 4),
            angle = Math.atan2(p.fy, p.fx) + rand() * 0.6 - 0.3;
          const light = 0.65 + 0.6 * rand();
          const color = [(0.064 + 0.094 * rand()) * light, (0.163 + 0.105 * rand()) * light, 0.047 * light];
          const base = ground(x, z) - height * 0.105;
          stand.add(x, base, z, width, height, angle, 0.35, 0.64, color, kind);
          stand.add(
            x,
            base,
            z,
            width * 0.84,
            height * 0.986,
            angle + 1.53,
            -0.36,
            0.61,
            color,
            (kind + 1) % 4,
          );
          shade.put(x, z, width * 0.49, 0.42);
        }
      }
    }
    stand.finish(farm);
  }
  return trees;
}
function greenery(T, farm, shade, mobile, rand) {
  const map = leafSpray(T, mobile, rand);
  const leaf = new T.MeshBasicMaterial({
    map,
    alphaTest: 0.42,
    vertexColors: true,
    side: T.DoubleSide,
    alphaToCoverage: true,
  });
  // Keep the authored trunks and woodland's radial branch placement. The
  // simple root triangles are replaced by the clustered meadow below.
  const gaps = cards(T, leaf);
  let previous;
  farm.traverse((m) => {
    if (!m.isMesh) return;
    const { position: p, normal: n, color: c } = m.geometry.attributes;
    if (m.material.isMeshBasicMaterial && m.material.alphaTest > 0 && !n) {
      // Enlarge each outer spray slightly, breaking up the faceted core
      // silhouettes through the lower edge of the tree.
      for (let i = 0; i + 3 < p.count; i += 4) {
        const x = 0.5 * (p.getX(i) + p.getX(i + 2)),
          y = 0.5 * (p.getY(i) + p.getY(i + 2)),
          z = 0.5 * (p.getZ(i) + p.getZ(i + 2));
        for (let j = i; j < i + 4; j++) {
          p.setXYZ(j, x + 1.19 * (p.getX(j) - x), y + 1.17 * (p.getY(j) - y), z + 1.19 * (p.getZ(j) - z));
        }
      }
      p.needsUpdate = true;
      m.geometry.computeBoundingSphere();
      previous = m.material;
      m.material = leaf;
      return;
    }
    if (!m.castShadow && p.count === m.geometry.index.count) {
      m.visible = false;
      return;
    }
    // The five exported corn plots retain their planted rows. Tint the
    // lower stalks and carry small, irregular gold patches across the field.
    if (!m.castShadow && p.count > 30000) {
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          h = unit((p.getY(i) - ground(x, z)) * 0.52);
        const value = 0.44 + 0.55 * h;
        const gold = 0.83 + 0.24 * Math.sin(x * 0.17 + Math.sin(z * 0.32));
        c.setXYZ(i, c.getX(i) * value * gold, c.getY(i) * value, c.getZ(i) * (0.57 + 0.54 * h));
      }
      c.needsUpdate = true;
      return;
    }
    if (!n) return;
    for (let i = 0; i < p.count - 1; i++) {
      if (n.getY(i) < 0.998 || n.getY(i + 1) > -0.998 || c.getY(i) <= c.getX(i)) continue;
      const x = p.getX(i),
        z = p.getZ(i),
        h = p.getY(i) - p.getY(i + 1);
      if (h < 0.8 || Math.abs(x - p.getX(i + 1)) > 0.06 || Math.abs(z - p.getZ(i + 1)) > 0.06) continue;
      shade.put(x - h * 0.56, z + h * 0.56, h * 1.26, 0.42);
      let end = i + 2;
      while (
        end < i + 20 &&
        end + 1 < p.count &&
        Math.abs(n.getY(end) - 0.61) < 0.03 &&
        Math.abs(n.getY(end + 1) + 0.37) < 0.03
      )
        end += 2;
      if (end - i > 8) {
        const y = 0.5 * (p.getY(i) + p.getY(i + 1));
        // Tiny crowns at the end of a mesh can lack surrounding leaf sprays.
        // Restore their silhouette using two crossing boughs.
        if (Math.abs(c.getY(i) - c.getY(i + 1)) > 0.035) {
          const tint = [c.getX(i) * 0.64, c.getY(i) * 0.73, c.getZ(i) * 0.77];
          let radius = 0;
          for (let j = i + 2; j < end; j++)
            radius = Math.max(radius, Math.hypot(p.getX(j) - x, p.getZ(j) - z));
          for (let a = 0; a < 3; a++)
            gaps.add(x, y - h * 0.72, z, radius * 2.98, h * 1.59, a * 1.04, 0.14, 0.47, tint);
        }
        for (let j = i; j < end; j++) {
          const tone = 0.88 + 0.19 * Math.sin(j * 23.4);
          p.setXYZ(j, x + 0.72 * (p.getX(j) - x), y + 0.74 * (p.getY(j) - y), z + 0.72 * (p.getZ(j) - z));
          c.setXYZ(j, c.getX(j) * tone, c.getY(j) * tone, c.getZ(j) * tone);
        }
        p.needsUpdate = c.needsUpdate = true;
        i = end - 1;
      }
    }
  });
  gaps.finish(farm);
  if (previous) {
    previous.map.dispose();
    previous.dispose();
  }

  // Dogwood, blackberry and sumac between the windbreaks. The open sightline
  // from the front straight to the barn and the wind pump stays unobstructed.
  for (let start = 0; start < length; start += 127) {
    const b = cards(T, leaf);
    for (const side of [-1, 1]) {
      for (let s = start + rand() * 3; s < Math.min(length, start + 127); s += 3 + rand() * 8) {
        const nearFarm = s < 309;
        if (nearFarm && side < 0) continue;
        const backing = rand() > 0.53;
        const line = nearFarm ? 14.5 : backing ? 25 + rand() * 21 : 15 + rand() * 4;
        const h = (0.48 + rand() ** 2 * 2.2) * (nearFarm ? 0.53 : backing ? 1.52 : 1);
        const color = [0.064 + rand() * 0.115, 0.124 + 0.145 * rand(), 0.024 + 0.035 * rand()];
        for (let i = 0; i < (mobile ? 3 : 5); i++) {
          const p = at(s + rand() * 6, side * (line + rand() * 3));
          const height = h * (0.71 + 0.5 * rand()),
            width = height * (1.18 + 0.62 * rand());
          const angle = rand() * tau;
          shade.put(p.x, p.y, Math.max(1.6, width * 0.88), 0.41);
          for (let j = 0; j < (mobile ? 2 : 3); j++)
            b.add(
              p.x,
              p.z - height * 0.22,
              p.y,
              width,
              height * 1.33,
              angle + j * 1.14,
              rand() * height * 0.39,
              0.26,
              color,
            );
        }
      }
    }
    b.finish(farm);
  }
  return leaf;
}
function meadow(T, farm, mobile, rand) {
  const map = roadsideAtlas(T, mobile, rand);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: 0.36,
    alphaToCoverage: true,
  });
  for (let start = 0; start < length; start += 62) {
    const field = cards(T, mat);
    for (const side of [-1, 1]) {
      for (let s = start; s < Math.min(length, start + 62); s += mobile ? 0.89 : 0.56) {
        const patch =
          Math.sin(0.095 * s + 1.36 * side) + 0.57 * Math.sin(0.48 * s) + 0.3 * Math.cos(0.79 * s);
        const variety = patch > 0.38 ? 1 : 0;
        const flowers = patch < -1.17 || patch > 1.24;
        const h = 0.34 + 0.18 * (1 + Math.sin(0.55 * s + side)) + 0.1 * rand();
        for (let k = 0; k < (mobile ? 3 : 4); k++) {
          const dist = k === 0 ? 7.79 + rand() * 0.82 : k === 1 ? 8.67 + rand() * 1.23 : 9.35 + rand() * 5.4;
          const p = at(s + rand() * 0.83, side * dist);
          const size = h * (0.84 + 0.57 * rand()) * (k === 0 ? 0.61 : k === 1 ? 0.85 : 1.34);
          const yaw = Math.atan2(p.fy, p.fx) + rand() * 1.68 - 0.84;
          const width = 0.85 + 0.42 * rand() + 0.24 * k;
          const type = flowers && k && rand() > 0.43 ? (side < 0 ? 2 : 3) : variety;
          const light = 0.57 + rand() * 0.28;
          const tint = type < 2 ? [light * 0.88, light, light * 0.91] : [1, 0.99, 0.97];
          field.add(p.x, p.z - size * 0.21, p.y, width, size, yaw, rand() * 0.23, 0.31, tint, type);
          if (k === 0 || (!mobile && k < 3))
            field.add(
              p.x,
              p.z - size * 0.19,
              p.y,
              width * 0.79,
              size * 0.94,
              yaw + 1.41,
              -rand() * 0.13,
              0.36,
              tint,
              variety,
            );
        }
      }
    }
    field.finish(farm, mobile ? 95 : 142);
  }
  return mat;
}

export function landscape(T, scene, mobile) {
  const course = scene.getObjectByName('course'),
    farm = scene.getObjectByName('farm');
  if (!course || !farm) return { wet() {} };
  const shade = canopyShade();
  const leaf = greenery(T, farm, shade, mobile, randomStream(71354));
  const trees = windbreaks(T, farm, leaf.map, shade, mobile, randomStream(71390));
  const blades = meadow(T, farm, mobile, randomStream(59753));
  const { clay, grass, rock } = surfaces(T, course, shade, mobile, randomStream(73193));
  function wet(level) {
    const a = unit(level);
    clay.roughness = 0.91 - 0.53 * a;
    clay.color.setRGB(1.045 - 0.49 * a, 1.01 - 0.47 * a, 0.99 - 0.4 * a);
    clay.normalScale.setScalar(0.66 - 0.14 * a);
    rock.color.setRGB(0.92 - 0.46 * a, 0.87 - 0.4 * a, 0.84 - 0.33 * a);
    grass.color.setRGB(0.98 - 0.34 * a, 1.01 - 0.21 * a, 0.96 - 0.19 * a);
    blades.color.setRGB(0.94 - 0.37 * a, 1 - 0.23 * a, 0.94 - 0.22 * a);
    leaf.color.setRGB(0.95 - 0.29 * a, 1.04 - 0.25 * a, 0.96 - 0.18 * a);
    trees.color.copy(leaf.color);
  }
  wet(0);
  return { wet };
}
