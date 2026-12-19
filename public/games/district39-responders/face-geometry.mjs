import { drawLikenessHead } from "./likeness.mjs";

// Shared, unit-size 12 x 7 sphere. Keep Three's pole and seam vertices and
// Float32 rounding so the oval transforms match the existing responder rig.
const sphere = [],
  triangles = [];
for (let j = 0; j <= 7; j++) {
  const theta = (j * Math.PI) / 7;
  for (let k = 0; k <= 12; k++) {
    const phi = (k * 2 * Math.PI) / 12;
    sphere.push([
      Math.fround(-Math.cos(phi) * Math.sin(theta)),
      Math.fround(Math.cos(theta)),
      Math.fround(Math.sin(phi) * Math.sin(theta)),
    ]);
    if (j === 7 || k === 12) continue;
    const b = j * 13 + k;
    if (j > 0) triangles.push(b + 1, b, b + 14);
    if (j < 6) triangles.push(b, b + 13, b + 14);
  }
}

// Build only. The caller owns replacement, placement, painting and disposal.
export function makeHeadGeometry(mesh, identity) {
  if (identity !== "ethan" && identity !== "emma") throw Error("Unknown responder identity");
  const original = mesh.geometry,
    geo = new original.constructor();
  const color = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material).color.clone();
  const vector = mesh.position.clone(),
    rotation = mesh.rotation.clone(),
    q = mesh.quaternion.clone();
  const vertices = [],
    colors = [],
    indices = [];
  function vertex(x, y, z) {
    vertices.push(x, y, z);
    colors.push(color.r, color.g, color.b);
  }
  function shape(hex, rings, segments = 12, power = 1) {
    const start = vertices.length / 3;
    color.setHex(hex);
    const scale = (v) => Math.sign(v) * Math.abs(v) ** power;
    for (const [y, rx, rz, cz = 0] of rings) {
      for (let i = 0; i < segments; i++) {
        const a = (2 * Math.PI * i) / segments;
        vertex(rx * scale(Math.sin(a)), y, cz + rz * scale(Math.cos(a)));
      }
    }
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < segments; i++) {
        const row = start + (j - 1) * segments,
          a = row + i,
          b = row + ((i + 1) % segments);
        indices.push(a, b, a + segments, b, b + segments, a + segments);
      }
    const top = start + (rings.length - 1) * segments;
    for (let i = 1; i < segments - 1; i++)
      indices.push(start, start + i + 1, start + i, top, top + i, top + i + 1);
  }
  function oval(hex, x, y, z, rx, ry, rz, yaw = 0, roll = 0, pitch = 0) {
    const start = vertices.length / 3;
    color.setHex(hex);
    const rotate = yaw || roll || pitch;
    if (rotate) q.setFromEuler(rotation.set(pitch, yaw, roll, "YXZ"));
    for (const [a, b, c] of sphere) {
      vector.set(a * rx, b * ry, c * rz);
      if (rotate) vector.applyQuaternion(q);
      vertex(x + vector.x, y + vector.y, z + vector.z);
    }
    for (const i of triangles) indices.push(start + i);
  }
  drawLikenessHead({ shape, oval }, { identity }, mesh.position.constructor);
  const { position, color: rgb } = original.attributes;
  geo.setAttribute("position", new position.constructor(new Float32Array(vertices), 3));
  geo.setAttribute("color", new (rgb || position).constructor(new Float32Array(colors), 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
