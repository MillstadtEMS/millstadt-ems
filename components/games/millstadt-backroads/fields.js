import * as T from 'three';
import { extent, creek, water, height, ramps, surface } from './range.js';
import { at } from './ride.js';

export function contactAt(r, f = 0, side = 0) {
  if (!r.roam) return at(r.s + f, r.d + side);
  const fx = Math.cos(r.angle),
    fy = Math.sin(r.angle),
    x = r.x + fx * f - fy * side,
    y = r.y + fy * f + fx * side;
  return { x, y, z: height(x, y), fx, fy };
}

// Narrow ribbon. The land itself masks the edges and creates shallow banks.
export function fieldDetails(group, env) {
  const vertices = [],
    uv = [],
    indices = [];
  for (let x = -extent; x <= extent; x += 2) {
    const i = vertices.length / 3;
    for (const k of [-1, 1]) {
      vertices.push(x, water, creek(x) + k * 11);
      uv.push(x / 8, k * 2);
    }
    if (i) indices.push(i - 2, i - 1, i, i, i - 1, i + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const a = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < a.length; i += 4) {
    const x = ((i % 512) * Math.PI) / 256,
      y = (Math.floor(i / 512) * Math.PI) / 64;
    a[i] = 128 + 10 * Math.sin(x * 6 + 3 * Math.sin(y * 11)) + 6 * Math.sin(y * 17 + x * 9);
    a[i + 1] = 128 + 17 * Math.cos(y * 11 + 3 * Math.cos(x * 4)) + 10 * Math.cos(y * 25 + x * 3);
    a[i + 2] = 253;
    a[i + 3] = 255;
  }
  const normalMap = new T.DataTexture(a, 128, 128);
  normalMap.magFilter = T.LinearFilter;
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
  normalMap.needsUpdate = true;
  const stream = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      normalMap,
      color: 0x468991,
      transparent: true,
      opacity: 0.78,
      roughness: 0.29,
      metalness: 0.35,
      envMap: env,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  stream.receiveShadow = true;
  group.add(stream);

  // Paired orange slalom markers sit outside the playable centre of each lip.
  const pole = new T.InstancedMesh(
    new T.CylinderGeometry(0.075, 0.1, 3.7, 6),
    new T.MeshLambertMaterial({ color: 0x271f20 }),
    ramps.length * 2,
  );
  const flag = new T.InstancedMesh(
    new T.BoxGeometry(0.045, 1.49, 0.62),
    new T.MeshLambertMaterial({ color: 0xff5b17, emissive: 0x7b2403 }),
    ramps.length * 2,
  );
  const stripe = new T.InstancedMesh(
    new T.BoxGeometry(0.06, 0.22, 0.63),
    new T.MeshBasicMaterial({ color: 0xfff1c6 }),
    ramps.length * 4,
  );
  const ob = new T.Object3D();
  let n = 0;
  for (const r of ramps)
    for (const s of [-1, 1]) {
      const x = r.x - r.fy * r.width * s * 0.31,
        y = r.y + r.fx * r.width * s * 0.31,
        z = height(x, y);
      ob.rotation.set(0, -r.angle, 0);
      ob.position.set(x, z + 1.73, y);
      ob.updateMatrix();
      pole.setMatrixAt(n, ob.matrix);
      ob.position.set(x - r.fy * s * 0.25, z + 2.83, y + r.fx * s * 0.25);
      ob.updateMatrix();
      flag.setMatrixAt(n, ob.matrix);
      for (let i = 0; i < 2; i++) {
        ob.rotation.x = 0.43 * s;
        ob.rotation.order = 'YXZ';
        ob.position.y = z + 2.5 + i * 0.55;
        ob.updateMatrix();
        stripe.setMatrixAt(n * 2 + i, ob.matrix);
      }
      n++;
    }
  group.add(pole, flag, stripe);
  return (t) => {
    normalMap.offset.set(t * 0.071, t * 0.014);
  };
}

// Cache the same ground classification that the tires use. Rotate the local
// map with the rider so the arrows show which way to approach each lip.
let chart;
function drawChart() {
  const map = document.createElement('canvas');
  map.width = map.height = extent;
  const c = map.getContext('2d'),
    data = c.createImageData(extent, extent);
  const palette = {
    grass: [14, 36, 33, 181],
    mud: [123, 74, 45, 238],
    gravel: [255, 244, 218, 235],
    creek: [62, 180, 217, 235],
    dirt: [208, 151, 98, 235],
  };
  for (let y = 0; y < extent; y++)
    for (let x = 0; x < extent; x++) {
      const px = x * 2 - extent,
        py = y * 2 - extent;
      data.data.set(palette[surface(px, py)], 4 * (y * extent + x));
    }
  c.putImageData(data, 0, 0);
  return map;
}
export function fieldMap(c, r, found, overview) {
  chart ||= drawChart();
  c.save();
  c.translate(200, 143);
  const scale = overview ? 0.15 : 0.66;
  if (!overview) c.rotate(-r.angle - Math.PI * 0.5);
  c.scale(scale, scale);
  if (!overview) c.translate(-r.x, -r.y);
  c.drawImage(chart, -extent, -extent, 2 * extent, 2 * extent);
  c.lineWidth = 3 / scale;
  c.strokeStyle = '#ff7339';
  c.strokeRect(-extent, -extent, extent * 2, extent * 2);
  for (const ramp of ramps) {
    c.save();
    c.translate(ramp.x, ramp.y);
    c.rotate(ramp.angle);
    if (overview) c.scale(2.45, 2.45);
    c.beginPath();
    c.moveTo(13, 0);
    c.lineTo(-7, 11);
    c.lineTo(-7, -11);
    c.closePath();
    c.lineWidth = overview ? 2.3 : 1.8 / scale;
    c.strokeStyle = '#101726';
    c.stroke();
    c.fillStyle = found.has(ramp) ? '#74ff94' : '#ff7630';
    c.fill();
    c.restore();
  }
  c.restore();
  if (overview) {
    c.fillStyle = '#fff4dd';
    c.font = '14px Race, sans-serif';
    c.textAlign = 'center';
    c.fillText('N', 32, 26);
    c.font = '9px Pit, sans-serif';
    c.fillText('JUMPS', 32, 69);
    c.fillStyle = '#ff8852';
    c.fillText('OPEN', 32, 86);
    c.fillStyle = '#74ff94';
    c.fillText('CLEARED', 32, 101);
    c.fillStyle = '#ffed70';
    c.fillText('YOU', 32, 116);
    c.fillStyle = '#fff4dd';
    c.fillText('PAUSED', 368, 26);
    c.fillText('TAP TO', 368, 244);
    c.fillText('RETURN', 368, 258);
    c.font = '14px Race, sans-serif';
    c.fillText(found.size + ' / ' + ramps.length, 32, 49);
  }
}
export function ahead(r) {
  const cos = Math.cos(r.angle),
    sin = Math.sin(r.angle);
  let best = null;
  for (const ramp of ramps) {
    const x = ramp.x - r.x,
      y = ramp.y - r.y,
      d = x * cos + y * sin;
    if (
      d <= 0 ||
      d > 55 ||
      Math.abs(x * sin - y * cos) > ramp.width * 0.39 ||
      cos * ramp.fx + sin * ramp.fy < 0.67
    )
      continue;
    if (!best || d < best.d) best = { ramp, d };
  }
  return best;
}
