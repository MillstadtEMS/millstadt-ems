// Hand-shaped clay crew. Every mark on the face is geometry or vertex tint.
// One shared head profile is reshaped at the jaw, eyes, cheeks, nose and mouth
// by each driver's proportions. Local +Y is up. The face points toward -Z.
import * as T from 'three';

const pi = Math.PI,
  tau = pi * 2,
  sides = [-1, 1],
  lash = 0x291725;
const color = (c) => new T.Color(c);
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const f = clamp((x - a) / (b - a));
  return f * f * (3 - 2 * f);
};
const blur = (x, y, a, b) => Math.exp(-((x / a) ** 2 + (y / b) ** 2));
const v = (x, y, d) => new T.Vector3(x, y, -d);
const defaults = {
  skin: 0xffb783,
  cheek: 0xfa765c,
  hair: 0x61311f,
  iris: 0x79452b,
  width: 1,
  jaw: 1,
  nose: 1,
  lips: 0.009,
  lift: 0.042,
  smile: 0.161,
  open: 0.072,
  brow: 0.019,
  bend: 0.033,
  eye: 0.071,
  spread: 0.14,
  aperture: 0.105,
  eyeY: -0.045,
  tilt: 0.003,
  arch: 0.006,
  stubble: 0,
  smirk: 0,
  look: 0.0,
  chin: 0,
  high: 0,
};
const styles = {
  kenny: {
    skin: 0xffb280,
    hair: 0x66341f,
    iris: 0x338798,
    jaw: 0.981,
    chin: -0.008,
    eye: 0.081,
    high: 0.012,
    nose: 1.035,
    brow: 0.021,
    open: 0.115,
    smile: 0.171,
    lift: 0.036,
    stubble: 0.96,
    moustache: true,
    smirk: 0.009,
    tilt: -0.006,
  },
  jen: {
    skin: 0xffc293,
    hair: 0x9b5731,
    iris: 0x528899,
    width: 1.065,
    jaw: 1.02,
    eye: 0.069,
    tilt: 0.006,
    spread: 0.145,
    brow: 0.014,
    lash: true,
    lips: 0.014,
    open: 0.134,
    smile: 0.148,
    lift: 0.026,
    high: 0.011,
    bend: 0.041,
    nose: 0.93,
    freckles: true,
  },
  mcgarry: {
    skin: 0xed9e71,
    hair: 0x51261b,
    jaw: 0.988,
    eye: 0.059,
    eyeY: -0.045,
    aperture: 0.096,
    spread: 0.144,
    nose: 1.07,
    open: 0.067,
    smile: 0.16,
    lift: 0.037,
    brow: 0.017,
    glasses: 'rect',
    stubble: 1,
    moustache: true,
  },
  aspen: {
    skin: 0xffbd92,
    hair: 0x91522c,
    iris: 0x539799,
    lash: true,
    jaw: 0.923,
    width: 0.981,
    eye: 0.068,
    eyeY: -0.03,
    spread: 0.147,
    tilt: 0.013,
    open: 0.069,
    smile: 0.168,
    lift: 0.048,
    lips: 0.013,
    brow: 0.015,
    nose: 0.885,
    smirk: 0.004,
    bend: 0.039,
    stud: true,
  },
  brad: {
    skin: 0xe49762,
    hair: 0x492222,
    iris: 0x64361c,
    width: 0.987,
    jaw: 1.095,
    tilt: 0.01,
    look: 0.023,
    stubble: 0.9,
    moustache: true,
    eye: 0.069,
    brow: 0.029,
    bend: 0.016,
    arch: 0.025,
    nose: 1.045,
    lift: 0.028,
    smile: 0.132,
    open: 0.012,
    smirk: 0.024,
  },
  mylie: {
    skin: 0xffb687,
    hair: 0x693522,
    iris: 0x839653,
    width: 1.012,
    jaw: 0.923,
    lash: true,
    eye: 0.072,
    high: 0.006,
    aperture: 0.111,
    spread: 0.145,
    tilt: 0.011,
    lift: 0.046,
    open: 0.07,
    smile: 0.167,
    brow: 0.016,
    bend: 0.039,
    nose: 0.888,
    lips: 0.015,
    stud: true,
    freckles: true,
    smirk: 0.016,
  },
  gabby: {
    skin: 0xffb580,
    hair: 0x402020,
    iris: 0x854a21,
    jaw: 0.902,
    tilt: 0.009,
    lash: true,
    eye: 0.065,
    aperture: 0.1,
    spread: 0.149,
    nose: 0.895,
    glasses: 'cat',
    smile: 0.168,
    open: 0.054,
    brow: 0.015,
    lips: 0.012,
    bend: 0.034,
  },
  braeden: {
    skin: 0xe99a60,
    hair: 0x30171b,
    iris: 0x663116,
    width: 0.979,
    jaw: 0.948,
    eye: 0.091,
    spread: 0.143,
    aperture: 0.107,
    nose: 1.014,
    brow: 0.026,
    high: 0.018,
    bend: 0.038,
    smile: 0.185,
    open: 0.128,
    lift: 0.04,
    moustache: true,
  },
  dylan: {
    skin: 0xffaa76,
    hair: 0x88472b,
    iris: 0x63865a,
    width: 1.02,
    jaw: 0.974,
    eye: 0.077,
    spread: 0.145,
    nose: 1.036,
    brow: 0.018,
    bend: 0.039,
    high: 0.014,
    open: 0.144,
    lift: 0.026,
    smile: 0.161,
    smirk: 0.003,
    freckles: true,
  },
  kalista: {
    skin: 0xe9986b,
    hair: 0x361c22,
    iris: 0x5e341d,
    width: 0.966,
    jaw: 0.898,
    nose: 0.909,
    glasses: 'aviator',
    lash: true,
    brow: 0.02,
    bend: 0.048,
    open: 0.018,
    lift: 0.028,
    smirk: 0.019,
    lips: 0.016,
    smile: 0.123,
    stud: true,
  },
  hsu: {
    skin: 0xf9bb86,
    hair: 0x2b2230,
    iris: 0x48281f,
    width: 1.057,
    jaw: 1.015,
    nose: 1.052,
    glasses: 'round',
    eye: 0.049,
    eyeY: -0.048,
    spread: 0.15,
    tilt: 0.006,
    brow: 0.018,
    bend: 0.018,
    open: 0.036,
    smile: 0.137,
    lift: 0.035,
    smirk: 0.006,
  },
  audrey: {
    skin: 0xffb582,
    hair: 0x61301f,
    iris: 0x6b4c34,
    width: 1.055,
    jaw: 1.013,
    nose: 0.955,
    eye: 0.047,
    lash: true,
    wink: 1,
    tilt: 0.005,
    open: 0.014,
    lips: 0.013,
    smile: 0.144,
    smirk: -0.015,
    brow: 0.015,
    bend: 0.026,
    lift: 0.046,
    stud: true,
  },
  debbie: {
    skin: 0xffbc8d,
    hair: 0x422026,
    iris: 0x66816e,
    width: 0.988,
    jaw: 0.918,
    lash: true,
    wink: -1,
    eye: 0.057,
    tilt: 0.008,
    nose: 0.969,
    open: 0.077,
    smile: 0.166,
    lips: 0.012,
    brow: 0.017,
    bend: 0.033,
    lift: 0.042,
    smirk: -0.008,
    stud: true,
  },
};
const profile = (id) => ({
  ...defaults,
  ...styles[id],
  hiddenEars: ['jen', 'aspen', 'audrey', 'debbie', 'gabby'].includes(id),
});
export const skinTone = (id) => profile(id).skin;

// A batch of curved patches with independent gradients and shared material.
// Each patch may supply an alternate position for the closed-eyelid shape.
class Clay {
  positions = [];
  colors = [];
  indices = [];
  closed = [];
  patch(cols, rows, fn) {
    const base = this.positions.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [p, tint, blink] = fn(i / cols, j / rows);
        const c = tint.isColor ? tint : color(tint);
        this.positions.push(p.x, p.y, p.z);
        this.colors.push(c.r, c.g, c.b);
        if (blink) this.closed.push(blink.x, blink.y, blink.z);
        if (i && j) {
          const k = base + j * (cols + 1) + i;
          this.indices.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1);
        }
      }
  }
  oval(tint, x, y, d, w, h, r, cols = 9, rows = 6) {
    this.patch(cols, rows, (u, t) => {
      const a = pi * (t - 0.5),
        b = tau * u;
      return [v(x + w * Math.cos(a) * Math.sin(b), y + h * Math.sin(a), d + r * Math.cos(a) * Math.cos(b)), tint];
    });
  }
  cord(tint, fn, width, segments = 16, n = 6, close) {
    // Transport a cross section along a tapered rolled strand of clay.
    const path = Array.from({ length: segments + 1 }, (_, i) => fn(i / segments));
    const radius = (t) => (typeof width === 'function' ? width(t) : width);
    const depth = new T.Vector3(0, 0, -1);
    const rings = path.map((p, i) => {
      const tangent = path[Math.min(i + 1, segments)]
        .clone()
        .sub(path[Math.max(0, i - 1)])
        .normalize();
      const across = new T.Vector3().crossVectors(depth, tangent).normalize();
      const out = new T.Vector3().crossVectors(tangent, across).normalize();
      return { across, out };
    });
    this.patch(segments, n, (t, q) => {
      const i = Math.round(t * segments),
        { across, out } = rings[i],
        r = radius(t);
      const disp = across
        .clone()
        .multiplyScalar(Math.sin(tau * q) * r)
        .addScaledVector(out, Math.cos(tau * q) * r);
      return [path[i].clone().add(disp), tint, close ? close(t).add(disp) : undefined];
    });
  }
  mesh(head, shine = 0x160d08) {
    const shape = new T.BufferGeometry();
    shape.setIndex(this.indices);
    shape.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    shape.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    if (this.closed.length) shape.morphAttributes.position = [new T.Float32BufferAttribute(this.closed, 3)];
    shape.computeVertexNormals();
    const mesh = new T.Mesh(
      shape,
      new T.MeshPhongMaterial({ vertexColors: true, specular: shine, shininess: 13, side: T.DoubleSide }),
    );
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    head.add(mesh);
    return mesh;
  }
}

// Sculpt horizontal cross sections, with a projected chin and a round crown.
// y, half-width, front projection, rear projection. Measurements in kart units.
const sections = [
  [-0.452, 0.001, 0.176, -0.174],
  [-0.444, 0.079, 0.242, -0.112],
  [-0.42, 0.153, 0.295, -0.037],
  [-0.375, 0.216, 0.34, 0.054],
  [-0.319, 0.27, 0.358, 0.157],
  [-0.245, 0.309, 0.366, 0.246],
  [-0.167, 0.343, 0.37, 0.309],
  [-0.1, 0.359, 0.378, 0.35],
  [-0.04, 0.36, 0.384, 0.369],
  [0.056, 0.357, 0.388, 0.394],
  [0.145, 0.35, 0.37, 0.391],
  [0.245, 0.329, 0.33, 0.354],
  [0.342, 0.268, 0.258, 0.279],
  [0.412, 0.171, 0.162, 0.16],
  [0.441, 0.076, 0.066, 0.049],
  [0.449, 0.001, -0.008, 0.01],
];
function section(y, p) {
  let i = 0;
  while (i < sections.length - 2 && y > sections[i + 1][0]) i++;
  const a = sections[Math.max(0, i - 1)],
    b = sections[i],
    c = sections[i + 1],
    d = sections[Math.min(i + 2, sections.length - 1)];
  const span = c[0] - b[0],
    t = clamp((y - b[0]) / span);
  const interp = (k) =>
    mix(b[k], c[k], t * t * (3 - 2 * t)) +
    span * t * (1 - t) * (((1 - t) * (c[k] - a[k])) / (c[0] - a[0]) - (t * (d[k] - b[k])) / (d[0] - b[0]));
  const jaw = smooth(-0.116, -0.391, y);
  return [interp(1) * mix(p.width, p.jaw, jaw), interp(2) + p.chin * jaw, interp(3)];
}
function relief(x, y, p) {
  const ax = Math.abs(x),
    sx = ax - p.spread,
    eyeY = y - p.eyeY;
  return (
    -0.032 * blur(sx, eyeY, 0.106, 0.076) + // sockets
    0.018 * blur(sx, y - 0.043, 0.106, 0.055) + // brows
    0.029 * blur(ax - 0.206, y + 0.149, 0.105, 0.07) - // apples of cheeks
    0.007 * blur(ax - p.smile - 0.012, y + 0.228, 0.028, 0.028) + // dimples
    0.018 * blur(x, y + 0.271, 0.166, 0.073) + // muzzle
    0.018 * blur(x, y + 0.385, 0.137, 0.041) + // chin
    p.nose *
      (0.027 * blur(x, y + 0.049, 0.057, 0.127) +
        0.077 * blur(x, y + 0.138, 0.067, 0.046) +
        0.029 * blur(ax - 0.05, y + 0.16, 0.034, 0.028))
  );
}
function surface(x, y, p) {
  const [w, f, b] = section(y, p),
    q = clamp(x / w, -1, 1),
    c = Math.sqrt(1 - q * q);
  return (f - b) * 0.5 + c * ((f + b) * 0.5 + relief(x, y, p));
}
function skin(m, p) {
  const main = color(p.skin),
    rose = color(p.cheek),
    shade = color(0xc15c48),
    under = color(0x7d3735);
  // Concentrate vertices at the nose, eyelids and chin rather than under hats.
  m.patch(54, 46, (u, t) => {
    const q = 2 * u - 1;
    const a = pi * q * (0.578 + 0.422 * Math.abs(q));
    const y = t < 0.78 ? mix(-0.452, 0.122, t / 0.78) : mix(0.122, 0.449, (t - 0.78) / 0.22);
    const [w, f, b] = section(y, p);
    const x = w * Math.sin(a),
      c = Math.cos(a),
      ax = Math.abs(x);
    const d = (f - b) * 0.5 + c * ((f + b) * 0.5 + (c > 0 ? relief(x, y, p) : 0));
    const tint = main.clone();
    if (c > 0) {
      const cheek = blur(ax - 0.226, y + 0.153, 0.111, 0.077),
        nose = blur(x, y + 0.154, 0.071, 0.039);
      tint.lerp(rose, 0.55 * cheek + 0.44 * nose);
      tint.lerp(under, 0.19 * blur(ax - p.spread, y - p.eyeY, 0.13, 0.08));
      tint.lerp(
        shade,
        0.34 * blur(x, y + 0.18, 0.062, 0.015) + 0.11 * blur(ax - p.smile - 0.016, y + 0.23, 0.021, 0.036),
      );
      tint.lerp(shade, 0.25 * blur(x, y + 0.294, 0.207, 0.087));
      if (p.stubble) {
        const jaw = smooth(-0.2, -0.41, y);
        const side = smooth(0.247, 0.334, ax) * smooth(0.025, -0.196, y);
        tint.lerp(color(p.hair), p.stubble * clamp(side * 0.84 + jaw * 0.78));
      }
    }
    tint.lerp(under, 0.19 * smooth(-0.32, -0.45, y));
    return [v(x, y, d), tint];
  });
  for (const s of sides) {
    // Shell-like ears with a pressed-in center and lobe.
    const ex = (p.hiddenEars ? 0.314 : 0.355) * s * p.width;
    m.patch(14, 7, (u, t) => {
      const a = u * tau,
        r = Math.sin(t * pi),
        dx = 0.072 * r * Math.cos(a);
      const ear = main
        .clone()
        .lerp(rose, 0.43)
        .lerp(shade, 0.47 * blur(t - 0.22, 0, 0.083, 1));
      return [
        v(
          ex + s * (dx + 0.014 * Math.sin(a) * r),
          -0.102 + 0.103 * r * Math.sin(a),
          0.012 - 0.03 * dx + 0.059 * Math.cos(pi * t) - 0.023 * blur(t - 0.235, 0, 0.094, 1),
        ),
        ear,
      ];
    });
    m.oval(0xc96b54, ex + s * 0.023, -0.094, 0.058, 0.025, 0.048, 0.008);
    if (p.stud) m.oval(0xffcd4a, ex + s * 0.024, -0.176, 0.062, 0.021, 0.021, 0.017);
    const x = 0.041 * s * p.nose;
    m.oval(0xad5a42, x, -0.17, surface(x, -0.17, p), 0.011, 0.005, 0.006);
    if (p.freckles)
      for (const [tx, ty, r] of [
        [0.192, -0.142, 0.0046],
        [0.217, -0.13, 0.0062],
        [0.23, -0.156, 0.0038],
        [0.257, -0.14, 0.005],
      ]) {
        m.oval(0xc36a44, tx * s, ty, surface(tx, ty, p) + 0.002, r, r, r, 6, 4);
      }
  }
}

function eyes(m, eye, p) {
  for (const s of sides) {
    const cx = s * p.spread,
      cy = p.eyeY,
      w = p.aperture * 0.938,
      h = p.eye * 0.978;
    const center = (u) => cy + p.tilt * u + 0.008 * u * u;
    const span = (u) => Math.pow(Math.max(0, 1 - u * u), 0.67);
    const lid = (u, upper) => center(u) + h * span(u) * (upper ? 1.04 : -0.78);
    const seam = (u) => cy - 0.015 + 0.019 * (1 - u * u) + p.tilt * u;
    const depth = (u, y) =>
      surface(cx + s * w * u, y, p) + 0.005 + 0.043 * clamp(1 - u * u - ((y - center(u)) / h) ** 2 * 0.97);
    const blink = (u, r) => v(cx + s * w * u, seam(u), surface(cx + s * w * u, seam(u), p) + r);
    const shut = p.wink === s;
    const lashLine = (t, closed, upper, r) => {
      const u = t * 2 - 1,
        y = lid(u, upper);
      return closed ? blink(u, r) : v(cx + s * w * u, y, depth(u, y) + r);
    };
    if (!shut) {
      const white = color(0xfff7ed),
        shade = color(0xa27e77);
      eye.patch(18, 7, (t, q) => {
        const u = t * 2 - 1,
          y = mix(lid(u, false), lid(u, true), q);
        const c = white.clone().lerp(shade, 0.34 * q ** 6 + 0.15 * u ** 6);
        return [v(cx + s * w * u, y, depth(u, y)), c, blink(u, 0.002)];
      });
      // Raised concentric iris and pupil, trimmed to the almond of the lids.
      const dx = p.look - s * 0.008,
        dy = 0.006;
      const disc = (r, lift, tint, ax = 0, ay = 0, n = 18) => {
        eye.patch(n, lift > 0.01 ? 2 : 4, (t, q) => {
          const a = t * tau,
            u = clamp((s * (dx + ax + r * q * Math.cos(a))) / w, -0.998, 0.998);
          const y = clamp(cy + dy + ay + r * q * Math.sin(a), lid(u, false), lid(u, true));
          return [
            v(cx + s * w * u, y, depth(u, y) + lift),
            typeof tint === 'function' ? tint(a, q) : tint,
            blink(u, 0.002),
          ];
        });
      };
      const r = Math.min(h * 0.988, 0.067);
      disc(r, 0.003, (a, q) => color(p.iris).multiplyScalar((q > 0.87 ? 0.31 : 1) * (1 - 0.528 * Math.sin(a))));
      disc(0.675 * r, 0.007, 0x151222);
      disc(0.245 * r, 0.011, 0xffffff, r * 0.322, 0.39 * r, 10);
      disc(0.128 * r, 0.012, 0xffecd4, -r * 0.338, -0.214 * r, 8);
      eye.cord(
        0xdb7d62,
        (t) => lashLine(t, false, false, 0.002),
        (t) => 0.007 * Math.sin(t * pi),
        18,
        6,
        (t) => lashLine(t, true, false, 0.004),
      );
      eye.cord(
        lash,
        (t) => lashLine(t, false, true, 0.004),
        (t) => (p.lash ? 0.013 : 0.009) * Math.pow(Math.sin(t * pi), 0.41),
        20,
        6,
        (t) => lashLine(t, true, true, 0.012),
      );
    } else {
      m.cord(
        lash,
        (t) => blink(t * 2 - 1, 0.006),
        (t) => 0.016 * Math.pow(Math.sin(t * pi), 0.51),
        18,
      );
    }
    if (p.lash)
      for (const k of [0, 1]) {
        const lashTip = (t, close) => {
          const u = 0.88 - k * 0.16;
          return (shut || close ? blink(u, 0.009) : lashLine((u + 1) / 2, false, true, 0.006)).add(
            v(s * 0.034 * t, 0.026 * t * t, 0.004 * t),
          );
        };
        if (shut)
          m.cord(
            lash,
            (t) => lashTip(t, true),
            (t) => 0.011 * (1 - t),
            5,
            5,
          );
        else
          eye.cord(
            lash,
            (t) => lashTip(t, false),
            (t) => 0.011 * (1 - t),
            5,
            5,
            (t) => lashTip(t, true),
          );
      }
    // Pressed arch above each eye, asymmetrical for the winks and smirks.
    const brow = (t) => {
      const u = t * 2 - 1,
        x = cx + s * w * u * 0.995,
        y =
          0.049 +
          (p.glasses ? 0.012 : 0) +
          p.high +
          p.bend * Math.sin(t * pi) -
          0.008 * t +
          p.arch * u +
          s * p.smirk * 0.4 -
          (shut ? 0.015 : 0);
      return v(x, y, surface(x, y, p) + 0.008);
    };
    m.cord(p.hair, brow, (t) => p.brow * (1.25 - 0.55 * t) * Math.pow(Math.sin(pi * t), 0.31), 17, 7);
  }
}

function smile(m, p) {
  const spread = p.smile;
  const y0 = (u) => -0.252 + p.lift * u * u + p.smirk * u;
  const y1 = (u) => y0(u) - p.open * (1 - u * u) ** 0.83;
  const base = (u, y, d) => v(spread * u, y, surface(spread * u, y, p) + d);
  const strip = (w, top, bottom, r, tint) =>
    m.patch(24, 4, (f, q) => {
      const u = (2 * f - 1) * w,
        y = mix(top(u), bottom(u), q);
      return [base(u, y, r), typeof tint === 'function' ? tint(u, q) : tint];
    });
  if (p.stubble) {
    // Beard follows the jaw and tapers from the sideburn to the mouth.
    const beard = color(p.hair),
      border = beard.clone().multiplyScalar(1.61);
    for (const s of sides)
      m.patch(23, 10, (u, q) => {
        const a = u * 1.65;
        const edge =
          mix(p.open > 0.08 ? -0.389 : -0.342, -0.047, u ** 1.42) +
          0.008 * blur(u - 0.633, 0, 0.197, 1) -
          0.033 * blur(u - 0.337, 0, 0.177, 1);
        const y = mix(-0.45, edge, q),
          [w, f, b] = section(y, p);
        const x = s * w * Math.sin(a),
          c = Math.cos(a),
          pad = 0.017 * Math.pow(Math.min(1, (1 - q) * 13), 0.72);
        const d = (f - b) * 0.5 + c * ((f + b) * 0.5 + relief(x, y, p) + pad);
        return [
          v(x + s * pad * Math.sin(a), y, d),
          beard.clone().lerp(border, 0.14 + 0.3 * q + 0.095 * Math.cos(56 * u)),
        ];
      });
  }
  strip(1, y0, y1, 0.012, (u, q) => color(0x361324).lerp(color(0x682337), q));
  if (p.open > 0.029) {
    const teeth = (u) => mix(y0(u), y1(u), Math.min(0.82, 0.045 / p.open) * (1 - 0.37 * (u / 0.947) ** 6));
    strip(0.947, y0, teeth, 0.016, (u, q) =>
      color(0xfff7e5).multiplyScalar(1 - 0.15 * Math.abs(u) ** 2 - 0.19 * (1 - q) ** 4),
    );
    if (p.open > 0.081)
      strip(
        0.619,
        (u) => mix(y1(u), y0(u), 0.285 * Math.sqrt(Math.max(0, 1 - (u / 0.619) ** 2))),
        y1,
        0.016,
        0xff6b73,
      );
  }
  const lip = p.lash ? 0xd86056 : 0xab493b;
  m.cord(
    lip,
    (t) => {
      const u = 2 * t - 1;
      return base(u, y0(u), 0.012);
    },
    (t) => p.lips * Math.sin(pi * t) ** 0.53,
    20,
    5,
  );
  m.cord(
    p.lash ? 0xee7466 : 0xde735b,
    (t) => {
      const u = 2 * t - 1;
      return base(u, y1(u), 0.012);
    },
    (t) => p.lips * 1.14 * Math.sin(pi * t) ** 0.58,
    20,
    5,
  );
  for (const s of sides) {
    const corner = base(s, y0(s), 0.007);
    if (!p.moustache) m.oval(0xb55343, corner.x, corner.y, -corner.z, 0.009, 0.006, 0.006, 8, 5);
    if (p.moustache) {
      m.cord(
        p.hair,
        (t) => {
          const x = spread * 1.138 * t * s;
          const y =
            -0.216 + 0.007 * Math.sin(t * pi) - (p.open > 0.029 ? 0.041 : 0.024) * t ** 3 + p.smirk * t * s;
          return v(x, y, surface(x, y, p) + 0.018);
        },
        (t) => 0.02 * (1.27 - 0.53 * t) * Math.pow(Math.sin(pi * t), 0.208),
        20,
        7,
      );
    }
  }
}
function frames(m, p) {
  if (!p.glasses) return;
  const round = p.glasses === 'round',
    aviator = p.glasses === 'aviator',
    cat = p.glasses === 'cat';
  const shape = round ? 0.96 : aviator ? 0.79 : cat ? 0.74 : 0.52;
  const ink = aviator ? 0x653d28 : 0x251920;
  const curve = (x) => 0.442 - 0.77 * x * x;
  const signed = (a) => Math.sign(a) * Math.abs(a) ** shape;
  const rest = (x, y, d = 0) => v(x, y, curve(x) + d);
  for (const s of sides) {
    const point = (t, k = 1, d = 0) => {
      const u = signed(Math.cos(t * tau)),
        q = signed(Math.sin(t * tau));
      const x = s * (0.154 + 0.125 * u * k);
      const y =
        p.eyeY +
        0.003 +
        (round ? 0.115 : cat ? 0.103 : aviator ? 0.114 : 0.084) * q * k +
        (cat ? 0.024 : aviator ? 0.012 : 0) * u;
      return rest(x, y, d);
    };
    m.cord(ink, (t) => point(t), cat ? 0.014 : round ? 0.01 : 0.012, 32, 6);
    if (aviator) {
      m.patch(32, 5, (t, k) => {
        const a = point(t, k, -0.001);
        return [a, color(0x241423).lerp(color(0x96513c), smooth(0.025, -0.14, a.y))];
      });
      m.cord(
        0xffe6c9,
        (t) => rest(s * (0.089 + 0.049 * t), 0.024 - 0.039 * t, 0.006),
        (t) => 0.006 * Math.sin(pi * t),
        7,
        4,
      );
    }
    const temple = point(0),
      end = v(0.361 * s, -0.017, 0.022);
    m.cord(
      ink,
      (t) =>
        temple
          .clone()
          .lerp(end, t)
          .add(v(s * 0.029 * Math.sin(pi * t), 0.015 * Math.sin(pi * t), 0)),
      0.012,
      10,
    );
    m.oval(0xcea05a, temple.x, temple.y, -temple.z + 0.011, 0.01, 0.008, 0.006, 8, 5);
  }
  m.cord(ink, (t) => rest(0.054 * (2 * t - 1), p.eyeY + 0.021 + 0.008 * Math.sin(pi * t)), 0.01, 12);
}

export function sculpt(head, driver) {
  const p = profile(driver.id),
    m = new Clay(),
    eye = new Clay();
  skin(m, p);
  smile(m, p);
  eyes(m, eye, p);
  frames(m, p);
  const model = m.mesh(head);
  model.name = 'Cheeks, nose, smile and frames';
  const eyesMesh = eye.mesh(head, 0x191312);
  eyesMesh.name = 'Inlaid eyes';
  return (time, phase) => {
    const beat = (time + phase) % 4.35;
    // A clay blink has a brief hold on the closed shape, with faster
    // movement between poses. Keep the static lineup at t=0 eyes open.
    const blink = time <= 0 ? 0 : 1 - smooth(0.042, 0.079, Math.abs(beat - 3.34));
    eyesMesh.morphTargetInfluences[0] = blink;
  };
}
