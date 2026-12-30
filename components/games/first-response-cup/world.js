// Trackside scenery for First Response Cup. All distances are in metres.
// Build once per circuit. Static faces sharing paint are submitted in one draw.
import * as THREE from "three";
import { fleet } from "../redline/roster.ts";

const tau = Math.PI * 2;
const { cos, sin, tan, PI, round, max, min } = Math;
const white = new THREE.Color(0xffffff);
const pigment = (c) => (c?.isColor ? c : new THREE.Color(c));
const tint = (c, k) => pigment(c).clone().multiplyScalar(k);
const mix = (c, d, k) => pigment(c).clone().lerp(pigment(d), k);
const offset = ([x, y, z], h) => [x, y + h, z];
const palette = {
  sunset: ["#173c77", "#608ed4", "#ffaf82", "#ffebbc", "#a26460", "#ad7692", 0.094],
  morning: ["#18468d", "#609bec", "#ffe0ac", "#fff6e8", "#a1b7d5", "#c2c0ca", 0.23],
  dusk: ["#09103b", "#343f87", "#db748e", "#ffb16c", "#4b446b", "#815188", 0.039],
  noon: ["#064596", "#318fe4", "#9cd9fd", "#fffde5", "#afcae4", "#ccd8ef", 0.58],
  night: ["#030711", "#0a1742", "#384476", "#dbe6ff", "#212e52", "#28365f", 0.31],
};
const accents = [
  "#e02331",
  "#116ed2",
  "#f98622",
  "#0a956c",
  "#e33528",
  "#e74813",
  "#1686ce",
  "#a344e4",
  "#006c9c",
  "#e51b35",
];

function paint(w, h, draw, repeat = true) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(el);
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Seamless fractal cloud cover. Evaluate the layers only in the visible sky.
function clouds(c, w, h, rand, base, night) {
  const noise = new Float32Array(w * h);
  for (let k = 0; k < 7; k++) {
    const nx = 24 << k,
      ny = 6 << k,
      amp = 1.15 * Math.pow(0.6, k);
    const row = new Float32Array(nx * 2);
    let last = -2;
    for (let y = 0; y < h; y++) {
      const yf = (y / h) * ny,
        iy = Math.floor(yf),
        fy = yf - iy;
      if (last !== iy) {
        if (last === -2) for (let i = 0; i < nx; i++) row[i] = rand() - 0.5;
        else row.copyWithin(0, nx);
        for (let i = nx; i < nx * 2; i++) row[i] = rand() - 0.5;
        last = iy;
      }
      const t = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < w; x++) {
        const xf = (x / w) * nx,
          l = Math.floor(xf),
          r = (l + 1) % nx,
          fx = xf - l;
        const a = row[l] + (row[l + nx] - row[l]) * t,
          b = row[r] + (row[r + nx] - row[r]) * t;
        noise[y * w + x] += amp * (a + (b - a) * fx * fx * (3 - 2 * fx));
      }
    }
  }
  const im = c.createImageData(w, h);
  const stub = document.createElement("canvas");
  stub.width = w;
  stub.height = h;
  const ctx = stub.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1, 1);
  const rgb = ctx.getImageData(0, 0, 1, 1).data;
  for (let i = 0; i < noise.length; i++) {
    const y = Math.floor(i / w),
      n = noise[i],
      rim = max(0, min(1, (noise[min(i + 4 * w, noise.length - 1)] - n) * 4));
    const hi = night ? 0 : 0.25 + rim * 0.75;
    for (let j = 0; j < 3; j++) im.data[4 * i + j] = rgb[j] * (1 - hi) + [255, 241, 226][j] * hi;
    im.data[4 * i + 3] = min(1, max(0, (n - 0.04) * 3)) * Math.pow(sin((PI * y) / h), 0.65) * (night ? 100 : 181);
  }
  ctx.putImageData(im, 0, 0);
  c.drawImage(stub, 0, 0, w, h);
}

function sky(scene, track, rand) {
  const night = track.mood === "night",
    late = night || track.mood === "dusk";
  const [zenith, blue, horizon, glare, shadow, haze, elev] = palette[track.mood];
  const color = night ? "#465689" : track.mood === "noon" ? "#c3dff4" : horizon;
  scene.background = new THREE.Color(color);
  scene.fog = new THREE.FogExp2(color, track.theme === "arch" ? 0.00073 : 0.00118);
  const tx = paint(
    2048,
    1024,
    (c, w, h) => {
      const y0 = h * 0.5;
      const grad = c.createLinearGradient(0, y0 - 386, 0, y0 + 5);
      grad.addColorStop(0, zenith);
      grad.addColorStop(0.56, blue);
      grad.addColorStop(0.89, night ? haze : horizon);
      grad.addColorStop(1, night ? horizon : glare);
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      if (night) {
        for (let i = 0; i < 1000; i++) {
          c.globalAlpha = rand() * 0.65;
          c.fillStyle = "#ffffff";
          c.fillRect(rand() * w, rand() * 462, 1 + rand(), 1);
        }
        c.globalAlpha = 1;
      }
      c.save();
      c.translate(0, y0 - 235);
      clouds(c, w, 233, rand, shadow, night);
      c.restore();
      const sunAngle = track.theme === "arch" ? 0.776 : night ? 0.782 : track.index % 2 ? 0.69 : 0.805;
      const sx = w * sunAngle,
        sy = y0 - (elev * w) / tau;
      const glow = (r, a, b) => {
        const g = c.createRadialGradient(sx, sy, 0, sx, sy, r);
        g.addColorStop(0, a);
        g.addColorStop(1, b);
        c.fillStyle = g;
        c.fillRect(sx - r, sy - r, r * 2, r * 2);
      };
      glow(night ? 72 : 234, glare + (night ? "36" : "9c"), glare + "00");
      glow(46, glare + "f6", glare + "00");
      c.fillStyle = "#fffbe6";
      c.beginPath();
      c.arc(sx, sy, night ? 7 : 9, 0, tau);
      c.fill();
    },
    false,
  );
  tx.anisotropy = 1;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(2000, 64, 32),
    new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, depthWrite: false, fog: false }),
  );
  mesh.renderOrder = -5;
  // Keep the panorama effectively at infinity as the chase camera moves.
  mesh.onBeforeRender = (_r, _s, cam) => mesh.matrixWorld.copyPosition(cam.matrixWorld);
  mesh.frustumCulled = false;
  scene.add(mesh);
  scene.add(new THREE.HemisphereLight(late ? 0xc4dcff : 0xf8faff, late ? 0x65708a : 0xb5ac9b, late ? 1.64 : 1.95));
  const sun = new THREE.DirectionalLight(
    late ? 0xdaebff : track.mood === "sunset" ? 0xffe3bf : 0xfff6e4,
    late ? 1.65 : 2.25,
  );
  sun.position.set(track.index % 2 ? 4 : -4, 6, -3);
  scene.add(sun);
}

class Batch {
  constructor(map, opts = {}) {
    this.map = map;
    this.opts = opts;
    this.pos = [];
    this.rgb = [];
    this.uv = [];
    this.indices = [];
  }
  quad(a, b, c, d, base = white, top = base, u = 0, v = 0, U = 1, V = 1) {
    const i = this.pos.length / 3;
    this.pos.push(...a, ...b, ...c, ...d);
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    const l = pigment(base),
      h = pigment(top);
    this.rgb.push(l.r, l.g, l.b, l.r, l.g, l.b, h.r, h.g, h.b, h.r, h.g, h.b);
    if (this.map) this.uv.push(u, v, U, v, U, V, u, V);
  }
  addTo(scene) {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.rgb, 3));
    if (this.map) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.indices);
    const mesh = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        map: this.map || null,
        ...this.opts,
      }),
    );
    if (this.update) mesh.onBeforeRender = this.update;
    scene.add(mesh);
  }
}

function block(batch, [x, y, z], w, h, l, c, yaw = 0, floor = false) {
  const a = cos(yaw) * w * 0.5,
    b = sin(yaw) * w * 0.5,
    f = sin(yaw) * l * 0.5,
    g = cos(yaw) * l * 0.5;
  const p = [
    [x - a + f, y, z + b + g],
    [x + a + f, y, z - b + g],
    [x + a - f, y, z - b - g],
    [x - a - f, y, z + b - g],
  ];
  const q = p.map((v) => offset(v, h));
  const shades = [0.87, 0.57, 0.72, 0.68];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      s = shades[i];
    batch.quad(p[i], p[j], q[j], q[i], tint(c, s * 0.81), tint(c, s));
  }
  batch.quad(...q, c);
  if (floor) batch.quad(...p, tint(c, 0.36));
}

function beam(batch, a, b, r, c, r2 = r) {
  const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
  const u = new THREE.Vector3(Math.abs(dir.y) > 0.85 ? 1 : 0, Math.abs(dir.y) > 0.85 ? 0 : 1, 0)
    .cross(dir)
    .normalize();
  const v = new THREE.Vector3().crossVectors(dir, u);
  const p = [],
    q = [];
  for (let k = 0; k < 4; k++) {
    const n = u
      .clone()
      .multiplyScalar(cos((k * PI) / 2))
      .addScaledVector(v, sin((k * PI) / 2));
    p.push([a[0] + r * n.x, a[1] + r * n.y, a[2] + r * n.z]);
    q.push([b[0] + r2 * n.x, b[1] + r2 * n.y, b[2] + r2 * n.z]);
  }
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4;
    batch.quad(p[k], p[j], q[j], q[k], tint(c, [0.69, 0.48, 0.74, 1][k]));
  }
}

function grit(c, w, h, rand, amount) {
  const data = c.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const d = (rand() - 0.5) * amount;
    for (let j = 0; j < 3; j++) data.data[i + j] += d;
  }
  c.putImageData(data, 0, 0);
}

function asphalt(rand) {
  return paint(1024, 1024, (c, w, h) => {
    const across = c.createLinearGradient(0, 0, w, 0);
    for (const [u, col] of [
      [0, "#797877"],
      [0.035, "#68686b"],
      [0.18, "#545458"],
      [0.55, "#656569"],
      [0.91, "#717075"],
      [0.985, "#64656a"],
      [1, "#363942"],
    ])
      across.addColorStop(u, col);
    c.fillStyle = across;
    c.fillRect(0, 0, w, h);
    // Tar seams, a polished groove and faint tire scrub.
    for (let j = 0; j < 3; j++) {
      const x = round((0.19 + 0.31 * j) * w);
      if (j < 2) {
        c.fillStyle = "#0c101640";
        c.fillRect(x + 0.15 * w, 0, 2, h);
        c.fillStyle = "#faf6f919";
        c.fillRect(x + 0.15 * w + 2, 0, 1, h);
      }
      for (let i = 0; i < 60; i++) {
        const d = (rand() + rand() - 1) * 100,
          y = rand() * h,
          l = h * (0.2 + rand() * 0.8);
        c.strokeStyle = "rgba(20,19,28," + (0.016 + rand() * 0.043) + ")";
        c.lineWidth = 2 + rand() * 14;
        const sway = rand() * 24 - 12;
        for (let k = -1; k <= 0; k++)
          for (const side of [-1, 1]) {
            const u = x + d + side * 48,
              v = y + k * h;
            c.beginPath();
            c.moveTo(u, v);
            c.quadraticCurveTo(u + sway, v + 0.65 * l, u + 1.3 * sway, v + l);
            c.stroke();
          }
      }
    }
    for (let i = 0; i < 2100; i++) {
      c.fillStyle = rand() > 0.5 ? "#0c0a1a15" : "#ede9e615";
      c.fillRect(rand() * w, rand() * h, 1, rand() * 42);
    }
    c.fillStyle = "#efefed";
    c.fillRect(993, 0, 9, h);
    c.fillStyle = "#ffd44b";
    c.fillRect(17, 0, 10, h);
    c.fillRect(33, 0, 5, h);
    for (const x of [349, 667]) {
      c.fillStyle = "#eeeedaad";
      c.fillRect(x, 96, 5, h * 0.255);
    }
    grit(c, w, h, rand, 34);
  });
}

function billboards(track, rand) {
  return paint(2048, 80, (c, w, h) => {
    c.fillStyle = "#f5f2e8";
    c.fillRect(0, 0, w, h);
    const accent = accents[track.index];
    const bands = [
      ["#141c32", "#ffffff", "FIRST RESPONSE CUP"],
      [accent, "#ffffff", track.name.toUpperCase()],
      ["#fbfcfa", "#15274c", "MILLSTADT EMS"],
      ["#ffcc29", "#111a30", "DISTRICT 39"],
      ["#f1f1ef", "#192333", track.name.toUpperCase()],
      ["#181f34", "#f9e451", "REDLINE EMS"],
    ];
    const bw = w / bands.length;
    for (let j = 0; j < bands.length; j++) {
      const [bg, fg, text] = bands[j];
      c.save();
      c.translate(j * bw, 0);
      c.fillStyle = bg;
      c.fillRect(0, 0, bw + 1, h);
      c.fillStyle = fg;
      c.font = "italic 900 40px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText(text, bw * 0.5, 52, bw - 40);
      c.restore();
    }
    c.fillStyle = "#00000030";
    c.fillRect(0, 69, w, 11);
    c.fillStyle = "#02021255";
    c.fillRect(0, 77, w, 3);
    for (let i = 0; i < 150; i++) {
      c.fillStyle = "#00000026";
      c.fillRect(rand() * w, 48 + rand() * 30, rand() * 56, 1 + rand() * 2);
    }
    grit(c, w, h, rand, 10);
  });
}

function fenceMap() {
  return paint(192, 192, (c, w, h) => {
    c.fillStyle = "#525868";
    c.fillRect(0, 0, 4, h);
    c.fillRect(w - 2, 0, 2, h);
    c.fillStyle = "#b0aeb2";
    c.fillRect(3, 0, 1, h);
    c.fillStyle = "#212334";
    for (let y = 0; y < h; y += 48) c.fillRect(0, y, w, 2);
    c.beginPath();
    for (let i = -w; i < w; i += 12) {
      c.moveTo(i, 0);
      c.lineTo(w + i, h);
      c.moveTo(i, h);
      c.lineTo(w + i, 0);
    }
    c.strokeStyle = "#171e28a3";
    c.lineWidth = 0.8;
    c.stroke();
  });
}

function turf(rand) {
  return paint(512, 512, (c, w, h) => {
    c.fillStyle = "#82aa4a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#142f140e";
    c.fillRect(0, 0, w / 2, h);
    for (let i = 0; i < 7000; i++) {
      c.fillStyle = rand() < 0.5 ? "#13290211" : "#fffcc811";
      c.fillRect(rand() * w, rand() * h, 4 + rand() * 4, 2 + rand() * 12);
    }
    grit(c, w, h, rand, 20);
  });
}

function circuit(env) {
  const { track, rand, color, point, solid, make } = env;
  const { length, half } = track;
  const n = Math.ceil(length / 3),
    accent = color(accents[track.index]);
  const road = make(asphalt(rand)),
    ads = make(billboards(track, rand));
  const fence = make(fenceMap(), { transparent: true, depthWrite: false, forceSinglePass: true });
  const grass = make(turf(rand));
  // Adjacent strips share exactly the same longitudinal subdivisions.
  for (let i = 0; i < n; i++) {
    const f = i / n,
      g = (i + 1) / n;
    const a = point(length * f),
      b = point(length * g);
    function strip(batch, x1, h1, x2, h2, base, top = base, period = 0, u = 0, U = 1) {
      if (!period) {
        batch.quad(a(x1, h1), a(x2, h2), b(x2, h2), b(x1, h1), base, top);
        return;
      }
      const reps = round(length / Math.abs(period));
      if (period > 0) batch.quad(a(x1, h1), a(x2, h2), b(x2, h2), b(x1, h1), base, top, u, f * reps, U, g * reps);
      else batch.quad(a(x1, h1), b(x1, h1), b(x2, h2), a(x2, h2), base, top, -f * reps, u, -g * reps, U);
    }
    strip(road, -half, 0, half, 0, color(0xffffff), color(0xffffff), 22);
    strip(solid, -half - 4, 0, -half, 0, color(0x60616a));
    strip(solid, -half - 4.24, 0, -half - 4, 0, color(0xf4f7f4));
    strip(solid, -half - 5.65, 0, -half - 4.24, 0, i % 2 ? accent : color(0xdcded9));
    strip(grass, -half - 23, -0.15, -half - 5.65, 0, color(0xffffff), color(0xffffff), 15, 0, 2);
    strip(solid, -half - 25, -10, -half - 23, -0.15, color(0x4f7c3c));
    strip(ads, half, 0, half, 1.22, color(0xd3d3d3), color(0xfdfdfd), -37);
    strip(solid, half, 1.22, half + 0.47, 1.22, color(0xf4ede4));
    strip(solid, half + 0.47, 1.22, half + 0.47, -1, color(0x8b8e90));
    strip(fence, half + 0.18, 1.22, half + 0.18, 5.15, white, white, -4.4);
    strip(fence, half + 0.18, 5.15, half - 0.48, 6, white, white, -4.4, 0, 0.25);
    strip(solid, half - 0.48, 5.99, half - 0.48, 6.06, color(0x3f4550));
    strip(solid, half + 0.47, -0.13, half + 21, -0.25, color(0x79776d));
    strip(solid, half + 21, -0.25, half + 28, -10, color(0x6e8c45));
    if (i % 5 === 0) {
      const p = a(half + 0.12, 1.11),
        q = a(half + 0.12, 5.18);
      beam(solid, p, q, 0.11, color(0x555866));
      beam(solid, q, a(half - 0.49, 6), 0.1, color(0x555866));
    }
  }
  // Checkered stripe across the racing surface at s=0.
  const checks = round(half * 4),
    size = (2 * half) / checks;
  for (let row = 0; row < 4; row++) {
    const a = point((row - 2) * size),
      b = point((row - 1) * size);
    for (let i = 0; i < checks; i++) {
      const x = -half + i * size;
      solid.quad(
        a(x, 0.026),
        a(x + size, 0.026),
        b(x + size, 0.026),
        b(x, 0.026),
        color((row + i) % 2 ? 0xfaf9ed : 0x151824),
      );
    }
  }
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000),
    new THREE.MeshBasicMaterial({ color: color(0x719848) }),
  );
  ground.rotation.x = -PI / 2;
  ground.position.y = -8;
  env.scene.add(ground);
}

function bleachers(env) {
  const { track, rand, solid, make, point, color, late } = env;
  const { length, half } = track;
  const accent = accents[track.index];
  const crowd = make(
    paint(1024, 384, (c, w, h) => {
      const shirts = [
        "#22374d",
        "#1b3865",
        "#434463",
        "#b54042",
        "#3d5165",
        "#162535",
        "#f8f3db",
        accent,
        "#178dd3",
        "#9ab6c4",
        "#efb431",
        "#f05338",
      ];
      for (let j = 0; j < 23; j++) {
        const y = j * 16;
        c.fillStyle = "#41485d";
        c.fillRect(0, y, w, 16);
        c.fillStyle = "#798699";
        c.fillRect(0, y, w, 2);
        for (let i = 0; i < 100; i++) {
          const x = 10 * i + rand() * 3;
          if (rand() < 0.13) continue;
          c.fillStyle = shirts[Math.floor(rand() * shirts.length)];
          c.fillRect(x, y + 6, 9, 9);
          c.fillStyle = ["#c69874", "#e7b087", "#8f614a"][Math.floor(rand() * 3)];
          c.fillRect(x + 2, y + 1, 5, 6);
          c.fillStyle = shirts[Math.floor(rand() * shirts.length)];
          c.fillRect(x + 1, y, 7, 3);
        }
      }
      for (let x = 0; x < 1024; x += 256) {
        c.fillStyle = "#9297a1";
        c.fillRect(x, 0, 29, h);
        c.fillStyle = "#eef1f4";
        c.fillRect(x + 13, 0, 3, h);
        c.fillStyle = "#4b4b55";
        for (let y = 0; y < h; y += 9) c.fillRect(x, y, 29, 2);
      }
      c.fillStyle = "#2e3744";
      c.fillRect(0, h - 16, w, 16);
      grit(c, w, h, rand, 15);
    }),
  );
  const canopies = make(
    paint(1024, 64, (c, w, h) => {
      c.fillStyle = "#111f34";
      c.fillRect(0, 0, w, h);
      c.fillStyle = accent;
      c.fillRect(0, 0, w, 9);
      c.fillRect(0, h - 6, w, 6);
      c.fillStyle = "#ffffff";
      c.font = "italic 900 41px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText(track.name.toUpperCase() + "   //   " + track.place.toUpperCase(), w / 2, 46, w - 60);
    }),
  );
  function section(s, len, roof) {
    const n = Math.ceil(len / 6),
      x = half + 5,
      y = half + 26;
    const steel = color("#a5b5c5"),
      base = color("#505768"),
      dark = color("#323948");
    const a = point(s - len / 2),
      b = point(s + len / 2);
    for (const edge of [a, b]) {
      solid.quad(edge(x, -0.25), edge(x, 3), edge(y, 16), edge(y, -0.25), base);
    }
    for (let i = 0; i < n; i++) {
      const f = i / n,
        g = (i + 1) / n,
        a = point(s + (f - 0.5) * len),
        b = point(s + (g - 0.5) * len);
      const reps = round(len / 44);
      solid.quad(a(x, -0.23), b(x, -0.23), b(x, 3), a(x, 3), dark, base);
      crowd.quad(
        b(x, 3),
        a(x, 3),
        a(y, 16),
        b(y, 16),
        color(0xffffff),
        color(0xffffff),
        -g * reps,
        0,
        -f * reps,
        1,
      );
      solid.quad(a(y, -0.25), b(y, -0.25), b(y, 16), a(y, 16), base);
      solid.quad(a(y, 16), b(y, 16), b(y, 17), a(y, 17), steel);
      if (roof) {
        solid.quad(a(x + 3, 23), a(y + 4, 20), b(y + 4, 20), b(x + 3, 23), dark);
        canopies.quad(
          b(x + 3, 23),
          a(x + 3, 23),
          a(x + 3, 25.5),
          b(x + 3, 25.5),
          color(0xffffff),
          color(0xffffff),
          -g * reps,
          0,
          -f * reps,
          1,
        );
        if (i % 2 === 0) {
          beam(solid, a(y, 16), a(y, 20.6), 0.53, steel);
          beam(solid, a(y, 17), a(x + 4, 22.94), 0.33, steel);
        }
      }
    }
    const count = max(2, round(len / 15));
    for (let j = 0; j < count; j++) {
      const p = point(s + len * ((j + 0.5) / count - 0.5));
      const pos = p(y, roof ? 20.7 : 17);
      const top = offset(pos, 7.4);
      beam(solid, pos, top, 0.16, steel);
      const col = [accent, "#ffffff", "#133477", "#ffc634"][j % 4];
      solid.quad(
        offset(top, -2.2),
        [top[0] - 3.5, top[1] - 2.63, top[2] + 1.4],
        [top[0] - 3.5, top[1] - 0.4, top[2] + 1.4],
        top,
        color(col),
      );
    }
  }
  const len = Math.min(track.spans[0].len, 206);
  const rural = ["farm", "hills", "tower"].includes(track.theme);
  const covered = !rural && track.theme !== "bridge";
  section(-len * 0.49, len * 0.95, covered);
  section(len * (rural ? 0.27 : 0.5), len * (rural ? 0.45 : 0.91), covered);
  for (const f of [0.25, 0.49, 0.76]) {
    if (f === 0.25 && ["arch", "farm", "hills", "tower", "bridge"].includes(track.theme)) continue;
    if (f === 0.76 && rural) continue;
    section(f * length, Math.min(length * 0.13, rural ? 98 : 192), track.index === 9);
  }
  // Starter's station and outside floodlights.
  const light = color("#f5eee0"),
    blue = color("#15304b");
  const p = point(0);
  block(solid, p(half + 2.4, 0.05), 2.1, 6, 2.7, blue);
  block(solid, p(half + 0.4, 6), 5, 1.9, 4.5, color(accent), 0, true);
  block(solid, p(half + 0.4, 7.9), 5.01, 0.18, 4.6, light);
  // The starter's lights face approaching cars.
  block(solid, p(half + 0.4, 6.11), 4.66, 1.67, 4.56, color("#182338"));
  const lamps = make();
  const race = env.race;
  lamps.update = (_renderer, _scene, _camera, _geometry, material) => {
    material.color.set(race?.time === 0 ? "#ff3136" : race?.player.done ? "#f6f6ff" : "#62ff89");
  };
  for (let i = -1; i <= 1; i++) {
    block(lamps, [half - 2.15, 6.67, i * 1.16], 0.15, 0.66, 0.65, white);
    block(lamps, [half + 0.4 + i * 1.35, 6.56, 2.29], 0.88, 0.78, 0.08, white);
  }
  const halo = late
    ? make(
        paint(
          64,
          64,
          (c) => {
            const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, "#f4fbfff8");
            g.addColorStop(0.28, "#e2efff84");
            g.addColorStop(0.57, "#a8cfff32");
            g.addColorStop(1, "#83b1ef00");
            c.fillStyle = g;
            c.fillRect(0, 0, 64, 64);
          },
          false,
        ),
        { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, forceSinglePass: true },
      )
    : null;
  const count = round(length / 59);
  for (let i = 0; i < count; i++) {
    const s = (length * (i + 0.37)) / count,
      p = point(s),
      yaw = track.at(s).yaw;
    const base = p(half + 3.1, -0.25),
      top = offset(base, 21);
    beam(solid, base, top, 0.3, color("#666f7f"), 0.18);
    block(solid, top, 1, 2.4, 6.8, color("#3a4355"), yaw);
    if (halo) {
      for (const angle of [yaw, yaw + PI / 2]) {
        const l = [top[0] - 8 * sin(angle), top[1] - 6, top[2] - 8 * cos(angle)];
        const r = [top[0] + 8 * sin(angle), top[1] - 6, top[2] + 8 * cos(angle)];
        halo.quad(l, r, offset(r, 14), offset(l, 14));
      }
    }
    for (let j = -2; j <= 2; j++) {
      const l = p(half + 2.54, 21.04);
      l[0] += 1.31 * j * sin(yaw);
      l[2] += 1.31 * j * cos(yaw);
      block(solid, l, 0.18, 1.8, 1.11, late ? "#ffffff" : "#eae5da", yaw);
    }
  }
}

function paddock(env) {
  const { track, color, solid, make, late } = env;
  const { half } = track;
  const accent = accents[track.index];
  const rural = track.theme === "farm" || track.theme === "hills";
  const len = Math.max(1, Math.floor(Math.min(rural ? 76 : 170, track.spans[0].len - 24) / 16));
  const wall = color("#c1c5cb"),
    dark = color("#13223a");
  block(solid, [-half - 15, 0.022, 0], 19, 0.03, len * 32, wall);
  const badges = make(
    paint(1024, 128, (c, w, h) => {
      c.fillStyle = "#192439";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffd72c";
      c.fillRect(0, 0, 26, h);
      c.fillRect(38, 0, 10, h);
      c.fillRect(w - 26, 0, 26, h);
      c.fillRect(w - 48, 0, 10, h);
      c.fillStyle = "#ffffff";
      c.font = "italic 900 78px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText("FIRST RESPONSE CUP", w / 2, 92, w - 150);
    }),
  );
  for (let i = -len; i < len; i++) {
    const z = 16 * i + 8,
      col = color([accent, "#227edc", "#e83635", "#f0d434", "#2c3644", "#0d8967"][(i + len) % 6]);
    block(solid, [-half - 20, 0.04, z], 8.8, 3.9, 15.9, wall);
    block(solid, [-half - 15.44, 0.14, z], 0.4, 2.9, 14.6, dark);
    block(solid, [-half - 19.5, 3.88, z], 11, 0.53, 16, col);
    block(solid, [-half - 11, 0.06, z + 5.5], 9, 0.03, 0.17, color("#eeeae0"));
    for (let j = -1; j <= 1; j++) block(solid, [-half - 15.18, 0.1, z + 5 * j], 0.33, 3.8, 0.3, wall);
    if (i % 2 === 0) {
      const x = -half - 15.18;
      badges.quad([x, 4.34, z + 8], [x, 4.34, z - 8], [x, 6.34, z - 8], [x, 6.34, z + 8], color(0xffffff));
    }
    block(solid, [-half - 6.4, 0.08, z], 0.48, 0.74, 16, i % 2 ? color(0xeeeeee) : color(accent));
  }
  // The pylon only refreshes when the running order changes, at most
  // four times a second. Use the original unit or a short agency code.
  const race = env.race;
  const number = (id) => fleet[id][1].match(/[0-9][0-9A-Z]*/)?.[0] || id.slice(0, 3).toUpperCase();
  const draw = (c, w, h) => {
    c.fillStyle = "#09101b";
    c.fillRect(0, 0, w, h);
    c.fillStyle = accent;
    c.fillRect(0, 0, w, 65);
    c.fillStyle = "#ffffff";
    c.font = "italic 900 45px Arial";
    c.textAlign = "center";
    c.fillText("CUP", 64, 49, 112);
    c.font = "bold 30px monospace";
    if (!race || race.order.length === 1) {
      c.fillText("LAP", 64, 156);
      c.font = "bold 64px monospace";
      c.fillStyle = "#ffd32e";
      c.fillText(String(Math.min((race?.player.lap || 0) + 1, race?.laps || 1)), 64, 230, 112);
      c.font = "bold 28px monospace";
      c.fillStyle = "#fff";
      c.fillText("OF " + (race?.laps || 1), 64, 297, 112);
      return;
    }
    for (const [i, car] of race.order.entries()) {
      const y = 99 + i * 35;
      c.fillStyle = car === race.player ? "#2f7734" : "#09101b";
      c.fillRect(0, y - 28, w, 34);
      c.fillStyle = "#e7eef5";
      c.fillText(String(i + 1), 23, y);
      c.fillStyle = "#f4bd39";
      c.fillText(number(car.id), 85, y, 74);
    }
  };
  const sign = paint(128, 512, draw, false),
    digits = make(sign);
  let nextCheck = 0,
    previous = "";
  if (race)
    digits.update = () => {
      if (race.time < nextCheck) return;
      nextCheck = race.time + 0.25;
      const key = race.order.map((car) => car.i).join("/") + "-" + race.player.lap;
      if (key === previous) return;
      previous = key;
      draw(sign.image.getContext("2d"), 128, 512);
      sign.needsUpdate = true;
    };
  const x = -half - 31,
    z = ["bridge", "farm", "hills"].includes(track.theme) ? 6 : -len * 4.5;
  block(solid, [x, -8, z], 2.8, 15, 2.8, wall);
  block(solid, [x, 7, z], 6, 24, 6, dark);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      px = x + 3.03 * sin(a),
      pz = z + 3.03 * cos(a);
    const l = [px - 3 * cos(a), 7, pz + 3 * sin(a)],
      r = [px + 3 * cos(a), 7, pz - 3 * sin(a)];
    digits.quad(l, r, offset(r, 24), offset(l, 24), late ? white : color("#ffffff"));
  }
}

function skyline(env, z) {
  const { solid, rand, make, late, color, track } = env;
  const glass = make(
    paint(256, 512, (c, w, h) => {
      c.fillStyle = "#435269";
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 32; j++)
        for (let i = 0; i < 16; i++) {
          c.fillStyle = late ? (rand() < 0.35 ? "#ffd686" : "#222b49") : rand() < 0.18 ? "#a6b8c6" : "#627a92";
          c.fillRect(i * 16 + 1, j * 16 + 1, 12, 10);
        }
    }),
  );
  const arch = track.theme === "arch";
  for (let i = 0; i < 40; i++) {
    const x = i * 37 - 900;
    const h = (rand() * 0.68 + 0.32) * (arch ? 154 : 196) * (arch && x > -230 && x < 24 ? 0.46 : 1);
    const w = 26 + rand() * 43,
      d = 26 + rand() * 35;
    const y = z - rand() * 170;
    const c = color(["#768196", "#597593", "#576282", "#857373"][i % 4]);
    block(solid, [x, -10, y], w, h, d, c);
    if (i % 4 === 0) block(solid, [x, h - 10, y], w * 0.68, 13, d * 0.75, c);
    if (i % 5 === 0) beam(solid, [x, h - 10, y], [x, h + 19, y], 1.05, c);
    const p = [x - w / 2 + 2, -8, y + d / 2 + 0.12],
      q = [x + w / 2 - 2, -8, y + d / 2 + 0.12];
    glass.quad(
      p,
      q,
      offset(q, h - 6),
      offset(p, h - 6),
      late ? white : c,
      late ? white : c,
      0,
      0,
      w / 60,
      h / 120,
    );
  }
}

// A tapering, triangular steel cross-section along a weighted catenary.
function gateway(env) {
  const { solid } = env;
  const center = -118,
    z = -695,
    height = 196;
  let previous;
  for (let i = 0; i <= 80; i++) {
    const t = i / 40 - 1,
      q = 2.64 * t;
    const x = center + height * 0.5 * t,
      y = 0.2 + height * (1 - (Math.cosh(q) - 1) / (Math.cosh(2.64) - 1));
    const slope = (-2 * 2.64 * Math.sinh(q)) / (Math.cosh(2.64) - 1),
      scale = 1 / Math.hypot(1, slope);
    const r = (4.7 + 6.15 * Math.abs(t) ** 2) * scale;
    const section = [
      [x - slope * r, y + r, z - 3],
      [x + slope * r, y - r, z - 3],
      [x + 0.12 * r * slope, y - 0.12 * r, z + 7.8],
    ];
    if (previous) {
      const shine = Math.exp(-((t + 0.37) ** 2) / 0.013) + 0.85 * Math.exp(-((t - 0.79) ** 2) / 0.02);
      solid.quad(previous[0], section[0], section[2], previous[2], mix("#d8e5ef", "#fff8da", 0.3 + shine * 0.7));
      solid.quad(previous[2], section[2], section[1], previous[1], mix("#374863", "#fefcf5", shine * 0.84));
      solid.quad(previous[1], section[1], section[0], previous[0], "#96b5cc");
    }
    previous = section;
  }
}

function landmark(env, z) {
  const { track, solid, color } = env;
  const steel = color("#c1d1db");
  if (track.theme === "arch") {
    skyline(env, -812);
    gateway(env);
  } else if (track.theme === "city") {
    skyline(env, z - 92);
  } else if (track.theme === "bridge") {
    const col = color("#dbd8d0");
    block(solid, [-105, 26, z], 920, 5, 21, color("#7189a1"));
    for (const x of [-330, 57]) {
      const peak = [x, 160, z];
      for (const s of [-1, 1]) {
        beam(solid, [x, -8, z + 32 * s], peak, 6.8, col, 3.5);
        for (let j = 1; j <= 11; j++) {
          const end = x + s * 16 * j;
          beam(solid, [x, 119 + 3 * j, z], [end, 30, z], 1.1, col);
          block(solid, [end, 31, z + 7], 2, 2, 2, "#ffb743");
        }
      }
      block(solid, [x - 1.6, 159, z], 3.2, 3.6, 3.2, "#ff4433");
    }
  } else if (track.theme === "farm") {
    for (let i = 0; i < 7; i++) {
      const x = i * 150 - 680,
        y = z - 126 * (i % 2);
      beam(solid, [x, -8, y], [x, 86, y], 5, steel, 2.4);
      for (let j = 0; j < 3; j++) {
        const a = i * 1.66 + (j * tau) / 3;
        beam(solid, [x, 85, y + 5], [x + 50 * cos(a), 85 + 50 * sin(a), y + 5], 3.4, "#fbf7eb", 0.58);
      }
    }
  } else if (track.theme === "mills") {
    for (let i = 0; i < 7; i++) {
      const x = -325 + i * 64,
        h = 56 + (i % 3) * 32;
      block(solid, [x, -8, z], 58, 48, 46, color("#8d748b"));
      beam(solid, [x, 38, z], [x, h + 30, z], 12, steel, 7);
      for (let k = 0; k < 3; k++) beam(solid, [x, h + 6 + k * 8, z], [x, h + 10 + k * 8, z], 9, "#e34236");
      block(solid, [x, h + 30, z], 3, 3, 3, "#ff4136");
    }
  } else if (track.theme === "tower") {
    const x = -55;
    const rings = [
      [0, 5],
      [9, 4],
      [35, 4],
      [36, 9],
      [42, 14],
      [54, 14],
      [64, 2],
      [68, 0.4],
    ];
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24,
        b = ((i + 1) * tau) / 24;
      const p = (j, q) => [x + rings[j][1] * sin(q), rings[j][0], z + 65 + rings[j][1] * cos(q)];
      for (let j = 0; j < rings.length - 1; j++)
        solid.quad(
          p(j, a),
          p(j, b),
          p(j + 1, b),
          p(j + 1, a),
          tint(j === 5 ? "#1f78bb" : "#f7f8eb", 0.75 + 0.25 * cos(a + 0.6)),
        );
    }
    for (let i = -1; i <= 1; i += 2) beam(solid, [x + i * 11, 0, z + 65], [x + i * 11, 42, z + 65], 0.88, steel);
    const name = env.make(
      paint(512, 96, (c, w, h) => {
        c.fillStyle = "#eff2fa";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#1755a1";
        c.font = "bold 67px Arial";
        c.textAlign = "center";
        c.fillText("MILLSTADT", 256, 72, 468);
      }),
    );
    const l = [x - 14, 44, z + 79.1],
      r = [x + 14, 44, z + 79.1];
    name.quad(l, r, offset(r, 6), offset(l, 6));
  }
}

function landscape(env) {
  const { track, rand, point, solid, make, color } = env;
  const { length, half } = track;
  let front = 0;
  // Distant ridges and several depths of hand-painted tree silhouettes.
  const forest = make(
    paint(1024, 192, (c, w, h) => {
      for (let i = 0; i < 98; i++) {
        const x = rand() * w,
          y = 52 + rand() * 70;
        const r = 19 + rand() * 22;
        c.fillStyle = "#2b423b";
        c.fillRect(x - 5, y, 10, h - y);
        const autumn = track.index === 8 || track.index === 9;
        const leaves = autumn
          ? ["#552f21", "#70462b", "#a65431", "#bf7934", "#b49431"]
          : ["#233a2e", "#2e4b32", "#435934", "#59693a", "#617e43"];
        for (let j = 0; j < 14; j++) {
          const bx = x + (rand() - 0.5) * r * 1.43,
            by = y + (rand() - 0.5) * r * 1.39,
            size = rand() * 0.36 * r + 0.25 * r;
          const shade = Math.min(3, Math.floor(rand() * 3 + (by < y ? 0.9 : 0)));
          c.fillStyle = leaves[shade];
          c.beginPath();
          c.arc(bx, by, size, 0, tau);
          c.fill();
          for (let k = 0; k < 15; k++) {
            const a = rand() * tau,
              d = size * (0.85 + rand() * 0.24);
            c.fillStyle = leaves[shade + (sin(a) < 0 ? 1 : 0)];
            c.beginPath();
            c.arc(bx + cos(a) * d, by + sin(a) * d, size * (0.09 + rand() * 0.24), 0, tau);
            c.fill();
          }
        }
      }
      c.fillStyle = "#374e32";
      c.fillRect(0, 137, w, 55);
      grit(c, w, h, rand, 18);
    }),
    { alphaTest: 0.46 },
  );
  const n = round(length / 15),
    hills = track.theme === "hills";
  const relief = (t) =>
    (hills ? 103 : 22) +
    (hills ? 40 : 12) * (sin(t * tau * 5) + cos(t * tau * 13) * 0.54 + sin(t * tau * 21) * 0.22);
  const ridge = color(hills ? "#41634d" : "#667b60");
  for (let i = 0; i < n; i++) {
    const f = i / n,
      g = (i + 1) / n,
      a = point(f * length),
      b = point(g * length);
    front = Math.min(front, a(0, 0)[2]);
    solid.quad(a(420, -15), b(420, -15), b(420, relief(g)), a(420, relief(f)), ridge, tint(ridge, 1.45));
    if (hills) {
      const secondary = (t) => 42 + 20 * (sin(t * tau * 7) + cos(t * tau * 21) * 0.43 + sin(t * tau * 61) * 0.12);
      solid.quad(a(210, -15), b(210, -15), b(210, secondary(g)), a(210, secondary(f)), ridge, tint(ridge, 1.5));
    }
    for (let j = 0; j < 2; j++) {
      const d = half + 58 + 46 * j,
        h = 12 + 9 * j + 3 * sin(f * tau * 11);
      const k = round(length / (j ? 127 : 99));
      const col = color(j ? "#b4b4b2" : "#ffffff");
      forest.quad(a(d, -9), b(d, -9), b(d, h), a(d, h), col, col, f * k, 0, g * k, 1);
    }
  }
  landmark(env, front - 225);
}

export function buildWorld(scene, track, race) {
  let seed = 97845 + track.index * 137;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  sky(scene, track, rand);
  const batches = [];
  const make = (...args) => {
    const b = new Batch(...args);
    batches.push(b);
    return b;
  };
  const late = track.mood === "night" || track.mood === "dusk";
  const daylight =
    track.mood === "night"
      ? "#9daae0"
      : track.mood === "dusk"
        ? "#c6c1e0"
        : track.mood === "sunset"
          ? "#fff0e0"
          : "#ffffff";
  const color = (c) => pigment(c).clone().multiply(pigment(daylight));
  const point = (s) => {
    const { x, z, yaw, bank } = track.at(s),
      a = cos(yaw),
      b = sin(yaw);
    return (d, h = 0) => [x + a * d, h + max(-track.half, min(track.half, d)) * tan(bank), z - b * d];
  };
  const env = { scene, track, race, rand, make, solid: make(), point, color, late };
  circuit(env);
  bleachers(env);
  paddock(env);
  landscape(env);
  for (const batch of batches) batch.addTo(scene);
}
