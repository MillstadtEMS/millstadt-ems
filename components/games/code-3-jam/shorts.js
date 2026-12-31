import * as T from 'three';

// One fabric texture follows the entire garment, including the racing
// stripes and player number. UVs run from the back seam across the front.
function fabric({ body, trim, accent, ink, style = 0, variant = 0 }, s, number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext('2d');
  function band(color, x, y, w, h) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }
  band(body, 0, 0, 512, 160);
  context.save();
  const half = [26, 32, 23][variant];
  context.translate(256 + s * 128, 0);
  context.scale(s, 1);
  band(trim, -half, 0, 2 * half, 160);
  for (const side of [-1, 1]) {
    band(accent, side * (half + 2) - 2, 0, 4, 160);
    band(body, side * (half - 4) - 1, 0, 2, 160);
  }
  const span = half - 5;
  if (style === 2) {
    band(body, -span, 0, 2 * span, 160);
    band(accent, -9, 0, 18, 160);
    band(trim, -5, 0, 10, 160);
  } else {
    // Diagonal EMS slashes and fire chevrons follow the outer seam.
    for (let y = -20; y < 135; y += variant === 2 ? 26 : 35) {
      context.beginPath();
      context.moveTo(-span, y);
      context.lineTo(0, y + 13);
      context.lineTo(span, y + (style === 1 ? 0 : 26));
      context.strokeStyle = body;
      context.lineWidth = 15;
      context.stroke();
      context.strokeStyle = accent;
      context.lineWidth = 8;
      context.stroke();
    }
  }
  context.restore();
  band(body, 0, 124, 512, 36);
  band(accent, 0, 127, 512, 6);
  band(trim, 0, 136, 512, 24);
  band(variant === 1 ? body : accent, 0, 152, 512, 3);
  if (s === 1) {
    context.fillStyle = ink;
    context.strokeStyle = trim;
    context.lineWidth = 6;
    context.lineJoin = 'round';
    context.font = '900 70px Block, Arial, sans-serif';
    context.textAlign = 'center';
    context.strokeText(String(number), 261, 111, 79);
    context.fillText(String(number), 261, 111, 79);
  }
  // Mesh-knit perforations, yarn and double topstitch.
  for (let y = 0; y < 160; y += 5) {
    for (let x = y % 10 ? 0 : 3; x < 512; x += 6) {
      band('rgba(0,0,0,.14)', x, y, 2, 2);
      band('rgba(255,255,255,.1)', x, y + 2, 2, 1);
    }
  }
  for (let x = 0; x < 512; x += 5) {
    band('rgba(255,255,255,.11)', x, 0, 1, 160);
    band('rgba(0,0,0,.34)', x, 149, 3, 1);
    band('rgba(255,255,255,.4)', x, 150, 3, 1);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// y, half-width, depth, fraction attached to pelvis, seam shading.
// Two return rings fold each cuff inward to meet the skin behind the hem.
const rings = [
  [0.025, 0.17, 0.197, 1, 0.74],
  [-0.025, 0.175, 0.208, 1, 0.77],
  [-0.075, 0.185, 0.213, 0.94, 0.85],
  [-0.117, 0.19, 0.214, 0.74, 0.92],
  [-0.163, 0.19, 0.211, 0.47, 1],
  [-0.214, 0.186, 0.207, 0.15, 1],
  [-0.253, 0.188, 0.201, 0.025, 0.97],
  [-0.274, 0.19, 0.201, 0, 0.83],
  [-0.282, 0.196, 0.207, 0, 1],
  [-0.303, 0.194, 0.205, 0, 0.91],
  [-0.314, 0.198, 0.209, 0, 1],
  [-0.342, 0.198, 0.209, 0, 1],
  [-0.355, 0.2, 0.211, 0, 1],
  [-0.36, 0.194, 0.205, 0, 0.72],
  [-0.356, 0.179, 0.189, 0, 0.48],
  [-0.322, 0.114, 0.118, 0, 0.28],
];
const sides = 24;
const stride = sides + 1;

export function makeShorts(thigh, s, kit, number) {
  const geo = new T.BufferGeometry();
  const points = new T.BufferAttribute(new Float32Array(rings.length * stride * 3), 3);
  points.setUsage(T.DynamicDrawUsage);
  const colors = [],
    uv = [],
    indices = [],
    vertices = [];
  const half = [26, 32, 23][kit.variant || 0];
  for (const [row, [y, width, depth, anchor, shade]] of rings.entries()) {
    const free = (0.025 - y) / 0.385;
    for (let j = 0; j <= sides; j++) {
      const k = j - (12 + s * 6);
      // Align the two raised side seams with the printed piping.
      const u = Math.abs(k) === 1 ? (12 + s * 6) / sides + (k * half) / 512 : j / sides;
      const angle = (u - 0.5) * Math.PI * 2;
      const x = Math.sin(angle),
        z = Math.cos(angle),
        outer = s * x;
      const seam = Math.abs(k) === 1 ? 0.006 : 0;
      const notch = Math.max(0, (outer - 0.91) / 0.09) * free ** 3 * 0.018;
      const crease = Math.cos(7 * angle + free * 2.4 + s);
      const pleat = Math.sin(5 * angle - 3.2 * free);
      // The upper portion of each leg crosses the centerline so the
      // crotch stays closed when the thigh rises or pivots outward.
      const side = 0.163 + outer * (outer < 0 ? 0.197 : width);
      const belly = Math.sqrt(Math.max(0, 1 - (side / (0.163 + width)) ** 2));
      const fold = (crease * 0.006 + pleat * 0.004) * free + seam;
      vertices.push({
        x: x * (width + fold),
        z: z * (depth + fold),
        y: y + notch,
        free,
        anchor,
        px: s * (side - 0.16),
        py: y,
        pz: depth * belly * T.MathUtils.clamp(z * 3.8, -1, 1),
        dx: x * pleat,
        dz: z * crease,
        front: Math.max(0, z),
      });
      const tint = shade * (1 + 0.06 * crease - 0.18 * Math.max(0, -outer) ** 3);
      colors.push(tint, tint, tint);
      uv.push(u, 1 - free);
      if (row && j) {
        const a = row * stride + j - 1;
        indices.push(a, a + 1, a - stride, a + 1, a - stride + 1, a - stride);
      }
    }
  }
  geo.setAttribute('position', points);
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, -0.14, 0), 0.57);
  const material = new T.MeshLambertMaterial({ map: fabric(kit, s, number), vertexColors: true });
  const cloth = new T.Mesh(geo, material);
  cloth.name = s === 1 ? 'Shorts right' : 'Shorts left';
  thigh.add(cloth);

  const inverse = new T.Quaternion(),
    pinned = new T.Vector3();
  let last = -1,
    drift = 0,
    sway = 0;
  function update({
    time = 0,
    step = 0,
    run = 0,
    air = 0,
    lift = 0,
    hit = 0,
    lean = 0,
    reach = false,
    turn = 0,
  }) {
    // Damped inertia trails the stride, jump and change of direction.
    const follow = last < 0 || time < last ? 1 : 1 - Math.exp(-14 * (time - last));
    last = time;
    drift += (step * 0.021 + air * (reach ? 0.011 : 0.006) + 0.01 * lean - drift) * follow;
    sway += (T.MathUtils.clamp(turn, -1, 1) * 0.019 - sway) * follow;
    const compress = (lift + 0.6 * air + 0.8 * hit) * 0.016;
    const ripple = (0.006 * run + 0.003 * air) * Math.sin(time * 17 + s) + compress * 0.36;
    inverse.copy(thigh.quaternion).invert();
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i],
        t = v.free * v.free;
      const x = v.x + t * (v.dx * ripple - sway);
      const z = v.z + t * (v.dz * ripple - drift);
      const y = v.y + t * (v.front * compress + v.dx * drift * 0.35);
      if (v.anchor) {
        pinned.set(v.px, v.py, v.pz).applyQuaternion(inverse);
        points.setXYZ(
          i,
          x + (pinned.x - x) * v.anchor,
          y + (pinned.y - y) * v.anchor,
          z + (pinned.z - z) * v.anchor,
        );
      } else points.setXYZ(i, x, y, z);
    }
    points.needsUpdate = true;
    geo.computeVertexNormals();
  }
  update({});
  geo.attributes.normal.setUsage(T.DynamicDrawUsage);
  return update;
}
