import * as T from 'three';
import { batch, paint } from './athlete.js';
import { gameClock } from './presentation.js';

// The street and plaza are stadium scenery. Distances are in field yards,
// with a compressed skyline and slightly exaggerated silhouettes.
const steel = 0xa9b5c2,
  silver = 0xd7dedf,
  ink = 0x141b27,
  white = 0xfdfbf2;
const yellow = 0xf7f615,
  red = 0xd71926;
const fullTurn = 2 * Math.PI;
const dye = (v) => '#' + v.toString(16).padStart(6, '0');
const finish = () => new T.MeshLambertMaterial({ vertexColors: true });

function sign(parent, map, x, y, z, width, height, angle = 0) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }));
  mesh.position.set(x, y, z);
  mesh.rotation.y = angle;
  parent.add(mesh);
  return mesh;
}

// A dusk panorama with hand-painted cloud banks, a rural tree line and a
// faint scatter of early stars. Its radius only needs to clear the near plane.
function horizon(scene, rand) {
  const map = paint(2048, 768, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    for (const [stop, color] of [
      [0, '#07152c'],
      [0.2, '#152f59'],
      [0.3, '#3c5680'],
      [0.365, '#7d83a5'],
      [0.421, '#e5977a'],
      [0.477, '#ffc778'],
      [0.51, '#fa9959'],
      [0.61, '#465568'],
      [1, '#121928'],
    ])
      sky.addColorStop(stop, color);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 540; i++) {
      c.fillStyle = 'rgba(255,248,217,' + (0.15 + rand() * 0.63) + ')';
      const r = 0.3 + rand() * 0.92;
      c.fillRect(rand() * w, (0.13 + rand() * 0.236) * h, r, r);
    }
    for (let i = 0; i < 120; i++) {
      const x = rand() * w,
        y = (0.324 + 0.136 * rand()) * h;
      c.fillStyle = rand() > 0.48 ? 'rgba(241,179,157,.21)' : 'rgba(53,62,94,.22)';
      c.beginPath();
      for (let n = 0; n < 7; n++) {
        const px = x + n * 10,
          py = y + rand() * 3.8;
        c.moveTo(px, py);
        c.ellipse(px, py, 12 + rand() * 24, 0.44 + rand() * 3.3, -0.016, 0, fullTurn);
      }
      c.fill();
    }
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#80515a', '#503b4d', '#263040'][j];
      for (let i = -17; i < w + 17; i += 4) {
        const y = h * (0.46 + 0.012 * j) + 5 * Math.sin(i * 0.038 + j) + 3 * Math.cos(i * 0.072) + 4 * rand();
        c.beginPath();
        c.arc(i, y, 3 + 6 * rand(), 0, fullTurn);
        c.fill();
        c.fillRect(i - 3, y, 8, 64);
      }
    }
  });
  const sky = new T.Mesh(
    new T.SphereGeometry(145, 48, 28),
    new T.MeshBasicMaterial({
      map,
      fog: false,
      depthWrite: false,
      side: T.BackSide,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -5;
  sky.onBeforeRender = (_r, _scene, camera) => sky.matrixWorld.setPosition(camera.position);
  scene.add(sky);
}

// Shared nameplate for the 3D tank and the Canvas fallback.
export function villageName(c, host) {
  const w = 2048;
  c.save();
  c.fillStyle = '#141b27';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 74px Arial,sans-serif';
  const cap = 'VILLAGE OF';
  for (let i = 0; i < cap.length; i++) {
    const offset = (i - 4.5) * 54;
    c.save();
    c.translate(w / 2 + offset, 244 + offset * offset * 0.00052);
    c.rotate(offset * 0.00096);
    c.fillText(cap[i], 0, 0, 53);
    c.restore();
  }
  if (host?.naturalWidth) {
    // The top of the site's unmodified transparent EMS mark contains
    // the town name. Use its alpha as the black stencil on the drum.
    const stencil = document.createElement('canvas');
    stencil.width = 832;
    stencil.height = 292;
    const ctx = stencil.getContext('2d');
    ctx.drawImage(host, 0, 0, host.naturalWidth, host.naturalHeight * 0.548, 0, -143, 832, 435);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#11131b';
    ctx.fillRect(0, 0, 832, 292);
    c.drawImage(stencil, w / 2 - 416, 297);
  } else {
    c.font = '900 118px Arial,sans-serif';
    c.fillText('MILLSTADT', w / 2, 422, 645);
  }

  c.restore();
}

// The high silver drum, four tapering columns, central riser, cross-braces,
// railing, dish, ladder and conical roof identify the South Breese Tin Man.
function tinMan(scene) {
  const structure = new T.Group();
  structure.name = 'Tin Man • Millstadt';
  structure.position.set(23.5, 0, -138);
  structure.scale.setScalar(1.108);
  structure.rotation.y = -0.34;
  scene.add(structure);
  const frame = batch(structure, finish());
  const deck = 31.4,
    top = 42.2,
    rad = 5;
  const point = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
  const leg = (i, y) => point(((i + 0.5) * Math.PI) / 2, 7.4 - (2.31 * y) / deck, y);
  const cylinder = (r1, r2, y, h, color) =>
    frame.surface(new T.CylinderGeometry(r1, r2, h, 36).translate(0, y, 0), color);
  cylinder(0.59, 0.72, deck / 2, deck, silver);
  for (let i = 0; i < 4; i++) {
    frame.rod(leg(i, 0), leg(i, deck), 0.277, silver);
    for (let k = 0; k < 4; k++) {
      const a = (deck * k) / 4,
        b = (deck * (k + 1)) / 4;
      if (k !== 3) {
        frame.rod(leg(i, a), leg(i + 1, b), 0.068, steel);
        frame.rod(leg(i + 1, a), leg(i, b), 0.068, steel);
      }
      frame.rod(leg(i, a), leg(i + 1, a), 0.123, steel);
      frame.rod(leg(i, a), leg(i, a + 0.28), 0.356, steel);
    }
  }
  for (let y = 7; y < deck - 4; y += 5) cylinder(0.68, 0.68, y, 0.12, steel);
  const step = (s, y) => {
    const [x, , z] = leg(0, y);
    return [x + 0.66 + 0.32 * s, y, z + 0.52 - 0.32 * s];
  };
  for (const s of [-1, 1]) frame.rod(step(s, 3), step(s, deck + 0.9), 0.064, silver);
  for (let y = 3.25; y < deck; y += 0.62) frame.rod(step(-1, y), step(1, y), 0.039, steel);
  frame.surface(
    new T.SphereGeometry(rad, 30, 7, 0, fullTurn, Math.PI / 2, Math.PI / 2).translate(0, deck, 0),
    steel,
  );
  cylinder(5.77, 5.77, deck - 0.12, 0.26, steel);
  for (const y of [deck + 0.55, deck + 1.3]) {
    frame.surface(new T.TorusGeometry(5.68, 0.058, 4, 36).rotateX(Math.PI / 2).translate(0, y, 0), silver);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * fullTurn) / 16;
    frame.rod(point(a, 5.68, deck), point(a, 5.68, deck + 1.3), 0.055, silver);
    frame.rod(point(a, 4.74, deck - 1.42), point(a, 5.66, deck - 0.1), 0.077, steel);
    frame.rod(point(a, 5.44, top + 0.04), point(a, 0.16, top + 2.77), 0.043, silver);
  }
  frame.puff(-3.85, deck + 0.92, 4.4, 1.08, 1.08, 0.48, silver);
  cylinder(5.44, 5.44, top - 0.08, 0.16, steel);
  cylinder(0.16, 5.44, top + 1.365, 2.73, 0xb2bdc1);
  cylinder(0.38, 0.31, top + 2.89, 0.46, steel);
  cylinder(0.063, 0.48, top + 3.29, 0.42, silver);
  for (const [x, h] of [
    [0.63, 5.12],
    [0.95, 4.9],
    [-4.12, 2.15],
  ]) {
    frame.rod([x, top, 0.26], [x, top + h, 0.26], 0.052, silver);
  }
  frame.finish();

  const tank = new T.Mesh(
    new T.CylinderGeometry(rad, rad, top - deck, 48, 1, true),
    new T.MeshBasicMaterial(),
  );
  tank.position.y = (top + deck) / 2;
  tank.rotation.y = Math.PI;
  structure.add(tank);
  return (host) => {
    tank.material.map?.dispose();
    tank.material.map = paint(2048, 704, (c, w, h) => {
      const base = c.createLinearGradient(0, 0, 0, h);
      for (const [s, color] of [
        [0, '#798798'],
        [0.105, '#c6d2de'],
        [0.41, '#dee1e3'],
        [0.84, '#c0cbd5'],
        [1, '#929fae'],
      ])
        base.addColorStop(s, color);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 4; j++) {
        const y = (j * h) / 4;
        c.fillStyle = '#49597078';
        c.fillRect(0, y, w, 2.3);
        c.fillStyle = '#f6f7fa8c';
        c.fillRect(0, y + 2.3, w, 1.8);
        for (let x = j % 2 ? 0 : 128; x < w; x += 256) {
          c.fillStyle = '#5b687b38';
          c.fillRect(x, y, 2, h / 4);
          for (let k = 6; k < 174; k += 10) c.fillRect(x - 3, y + k, 2, 2);
        }
      }
      villageName(c, host);
      const shine = c.createLinearGradient(0, 0, w, 0);
      for (const [s, color] of [
        [0, '#263e6166'],
        [0.27, '#37476955'],
        [0.38, '#13254142'],
        [0.51, '#ffffff00'],
        [0.63, '#fff1d873'],
        [0.68, '#fffbde33'],
        [0.76, '#28385166'],
        [1, '#263e6166'],
      ])
        shine.addColorStop(s, color);
      c.fillStyle = shine;
      c.fillRect(0, 0, w, h);
    });
    tank.material.needsUpdate = true;
  };
}

// Game-scale tributes to Medic 3935 and Engine 3911. Each has a single
// body mesh, a painted compartment side, and a stationary light bar.
function apparatus(scene, fire) {
  const rig = new T.Group();
  rig.name = fire ? 'Engine 3911' : 'Medic 3935';
  rig.position.set(fire ? -15 : 15, 2.53, -117.83);
  rig.rotation.y = fire ? 0.23 : 0.29;
  rig.scale.setScalar(1.27);
  scene.add(rig);
  const parts = batch(rig, finish());
  const { box } = parts;
  const rubber = 0x1a1c23,
    glass = 0x1a3649,
    chrome = 0xd3d9de,
    paintColor = fire ? red : yellow;
  const front = fire ? -5.22 : -4.25,
    rear = fire ? 5.22 : 4.25,
    cab = fire ? -1.1 : -0.49;
  const center = (rear + cab) / 2,
    length = rear - cab - 0.085;
  box(0, 0.69, 0, rear * 2 - 0.26, 0.49, 2.41, ink);
  box(center, 1.36, 0, length, 1.29, 2.71, paintColor);
  box(center, 2.75, 0, length, 1.52, 2.7, fire ? red : 0x24292d);
  box(center, 3.52, 0, length + 0.04, 0.085, 2.73, steel);
  // Contact shade on the station apron is baked into the rig batch.
  parts.surface(
    new T.CircleGeometry(1, 24)
      .scale(rear * 1.22, 2.38, 1)
      .rotateX(-Math.PI / 2)
      .translate(0.27, -0.001, 0),
    0x545d70,
  );
  parts.surface(
    new T.CircleGeometry(1, 24)
      .scale(rear * 1.06, 1.868, 1)
      .rotateX(-Math.PI / 2)
      .translate(0, 0.006, 0),
    0x303949,
  );
  const axle = [front + 1.2, rear - 1.5];
  for (const x of axle) {
    for (const [r, w, z, color] of [
      [0.692, 2.91, 0, rubber],
      [0.428, 2.943, 0, chrome],
      [0.328, 2.954, 0, 0x697783],
      [0.183, 2.99, 0, chrome],
    ]) {
      parts.surface(new T.CylinderGeometry(r, r, w, 18).rotateX(Math.PI / 2).translate(x, 0.697, z), color);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      box(x + 0.256 * Math.cos(a), 0.697 + 0.256 * Math.sin(a), 1.493, 0.081, 0.081, 0.051, chrome);
    }
    box(x, 1.443, 1.386, 1.72, 0.13, 0.133, chrome);
  }
  const cabW = cab - front,
    cabX = front + cabW / 2;
  box(cabX, 1.38, 0, cabW, 1.252, 2.546, paintColor);
  const hood = fire ? 0 : 1.17,
    roof = fire ? 3.543 : 2.976;
  const windowX = cabX + hood / 2,
    windowW = cabW - hood;
  box(windowX, 2.36, 0, windowW, 2 * roof - 4.72, 2.53, fire ? white : 0x262d32);
  box(windowX, roof + 0.012, 0, windowW + 0.08, 0.09, 2.58, fire ? white : steel);
  box(windowX, roof - 0.638, 1.281, windowW - 0.242, 0.997, 0.065, glass);
  if (fire) {
    box(windowX - 0.202, roof - 0.628, 1.33, 0.31, 1.05, 0.084, white);
    box(cabX, 1.097, 1.281, cabW, 0.216, 0.067, white);
    box(cabX, 1.94, 1.29, cabW, 0.24, 0.068, red);
  } else {
    box(front + 0.61, 1.874, 0, 1.26, 0.238, 2.583, 0x22292b);
    box(windowX, 1.782, 1.287, windowW, 0.183, 0.038, 0x232a2f);
  }
  box(windowX - windowW / 2 - 0.022, roof - 0.611, 0, 0.062, 1.025, 2.269, glass);
  box(windowX - windowW / 2 - 0.07, roof - 0.61, 0, 0.065, 1.05, 0.078, steel);
  box(front - 0.045, 1.411, 0, 0.122, fire ? 1.31 : 0.85, 2.273, steel);
  for (let i = 0; i < 6; i++) box(front - 0.119, 1.088 + i * 0.119, 0, 0.068, 0.053, 1.627, ink);
  box(front - 0.127, 0.769, 0, 0.44, 0.299, 2.86, chrome);
  box(rear + 0.05, 0.738, 0, 0.282, 0.171, 2.8, chrome);
  for (const s of [-1, 1]) {
    box(front - 0.133, 1.454, s * 1.025, 0.089, 0.392, 0.345, white);
    box(front - 0.133, 1.704, s * 1.037, 0.11, 0.092, 0.337, 0xff8a27);
    box(windowX - 0.35, roof - 0.791, s * 1.462, 0.11, 0.082, 0.521, steel);
    box(windowX - 0.35, roof - 0.7, s * 1.697, 0.182, 0.447, 0.229, rubber);
    box(cab - 0.31, roof - 1.28, s * 1.294, 0.224, 0.098, 0.06, steel);
    box(windowX - windowW * 0.4, roof + 0.145, s * 0.838, 0.379, 0.178, 0.741, red);
    box(windowX - windowW * 0.4, roof + 0.145, s * 0.295, 0.379, 0.178, 0.302, white);
    for (let i = 0; i < 4; i++) {
      box(cab + 0.32 + (i * (length - 0.5)) / 3, 3.288, s * 1.378, 0.367, 0.228, 0.082, i % 2 ? white : red);
    }
    box(rear - 0.129, 1.192, s * 1.386, 0.174, 0.566, 0.082, red);
  }
  for (const i of [-1, 1]) {
    box(windowX + i * windowW * 0.26, roof - 0.595, 1.318, 0.085, 0.886, 0.012, 0x668299, -0.41);
    box(windowX + i * windowW * 0.26 + 0.121, roof - 0.595, 1.319, 0.033, 0.886, 0.012, 0x435966, -0.41);
  }
  parts.finish();
  const side = sign(rig, null, center, 2.32, 1.364, length, 2.33);
  return (host) => {
    side.material.map?.dispose();
    side.material.map = paint(576, 256, (c, w, h) => {
      c.fillStyle = fire ? dye(red) : '#242a2e';
      c.fillRect(0, 0, w, h);
      c.fillStyle = fire ? 'white' : dye(yellow);
      c.beginPath();
      c.moveTo(0, 172);
      c.lineTo(346, 172);
      c.lineTo(458, fire ? 92 : 54);
      c.lineTo(w, fire ? 92 : 54);
      c.lineTo(w, fire ? 113 : h);
      c.lineTo(464, fire ? 113 : h);
      c.lineTo(351, fire ? 193 : h);
      c.lineTo(0, fire ? 193 : h);
      c.fill();
      c.strokeStyle = '#14233d85';
      c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const x = 5 + i * 143;
        c.strokeRect(x, 46, 137, 206);
        c.fillStyle = fire ? '#e2d1c4' : '#82919e';
        c.fillRect(x + 11, 129, 8, 20);
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (fire) {
        c.fillStyle = '#bb1117';
        c.fillRect(0, 39, w, 50);
        c.font = '900 45px Georgia,serif';
        c.strokeStyle = '#5a1414';
        c.lineWidth = 5;
        c.strokeText('MILLSTADT FIRE', w / 2, 64, 521);
        c.fillStyle = '#ffe39d';
        c.fillText('MILLSTADT FIRE', w / 2, 64, 521);
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 ? '#c7d1da' : '#8b9bad';
          c.fillRect(38, 101 + 6 * i, 95, 5.5);
        }
      } else if (host?.naturalWidth) {
        c.drawImage(host, 149, -2, 186, 184);
      }
      c.fillStyle = fire ? '#ffe39d' : '#11151b';
      c.font = '900 43px Arial,sans-serif';
      c.fillText(fire ? '3911' : '3935', 479, 153, 115);
      c.font = '900 26px Arial,sans-serif';
      c.fillText(fire ? 'ENGINE' : 'PARAMEDIC', 103, 222, 164);
    });
    side.material.needsUpdate = true;
  };
}

// Architectural cues from Laurel Street and the Breese Street engine bays.
function streetscape(scene, rand) {
  const masonry = batch(scene, finish());
  const { box } = masonry;
  const trim = 0xf3e7cb,
    brick = 0x9e513c,
    slate = 0x41414f;
  box(0, 1.12, -136, 148, 2.21, 44, 0x4f5661);
  box(0, 2.27, -119.3, 63, 0.51, 10.55, 0x7b8188);
  for (const side of [-1, 1]) {
    const x = 15 * side;
    for (const col of [-1, 0, 1]) {
      const u = x + col * 6.011;
      box(u, 6.56, -127.84, 5.998, 8.68, 8.1, brick);
      box(u, 5.39, -123.74, 5.25, 5.96, 0.22, trim);
      box(u, 5.39, -123.6, 4.879, 5.78, 0.14, steel);
      for (let j = 1; j < 7; j++) box(u, 2.57 + j * 0.824, -123.515, 4.86, 0.041, 0.055, 0x68747b);
      for (let j = -1; j <= 1; j++) box(u + 1.55 * j, 6.217, -123.473, 1.357, 0.65, 0.088, 0x2b4351);
      for (const side of [-1, 1]) {
        box(u + side * 2.5, 3.182, -122.952, 0.14, 1.302, 0.143, yellow);
        box(u + side * 2.5, 3.481, -122.952, 0.143, 0.14, 0.15, ink);
      }
      box(u, 8.733, -123.52, 1.387, 0.202, 0.68, 0xffda8b);
    }
    box(x, 11.04, -127.72, 18.32, 0.424, 8.537, trim);
    box(x, 10.55, -123.57, 18.1, 0.29, 0.38, 0x743727);
    const map = paint(768, 88, (c, w, h) => {
      c.fillStyle = '#652b25';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffedc9';
      c.font = '900 61px Arial,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(side > 0 ? 'MILLSTADT AMBULANCE' : 'MILLSTADT FIRE', w / 2, h * 0.54, w * 0.92);
    });
    sign(scene, map, x, 9.731, -123.534, 17.717, 1.396);
  }
  // The dark cornice, brick facades and lit second-story window rows read
  // through the steelwork of the goalposts and the tower.
  for (let i = 0; i < 11; i++) {
    const x = -61 + i * 12,
      h = 9 + rand() * 7;
    box(x, h / 2, -145, 11.92, h, 13, i % 2 ? brick : 0x884839);
    box(x, h - 0.17, -145, 12.22, 0.495, 13.754, trim);
    box(x, h - 0.942, -138.37, 12.096, 0.249, 0.656, slate);
    for (let j = -1; j <= 1; j++) {
      box(x + j * 3.644, h - 3.302, -138.322, 2.15, 3, 0.436, trim);
      box(x + j * 3.644, h - 3.3, -138.065, 1.634, 2.663, 0.12, rand() > 0.3 ? 0xffca7a : 0x303f51);
      box(x + j * 3.644, h - 3.305, -137.954, 0.136, 2.744, 0.143, slate);
    }
  }
  const cx = -31,
    cz = -142.5;
  box(cx, 11.6, cz, 7.57, 23.2, 8.05, brick);
  for (const y of [16.72, 22.96, 27.77]) box(cx, y, cz, 8.07, 0.42, 8.567, trim);
  box(cx, 25.27, cz, 6.64, 4.56, 6.64, slate);
  for (const dx of [-1, 1]) {
    box(cx + dx * 2.873, 25.35, cz + 0.24, 0.456, 4.41, 7.072, trim);
    box(cx + dx * 1.622, 25.35, cz + 3.333, 1.156, 3.214, 0.192, ink);
  }
  masonry.surface(new T.ConeGeometry(5.87, 13.2, 4).rotateY(Math.PI / 4).translate(cx, 34.54, cz), slate);
  masonry.rod([cx, 39, cz], [cx, 42.24, cz], 0.119, trim);
  masonry.rod([cx - 0.881, 41.476, cz], [cx + 0.881, 41.476, cz], 0.116, trim);
  masonry.puff(cx, 19.94, cz + 4.03, 4.29, 4.29, 0.44, trim, 16);
  box(cx, 20.478, cz + 4.323, 0.182, 1.225, 0.081, ink);
  box(cx + 0.49, 19.945, cz + 4.326, 1.09, 0.174, 0.094, ink);
  for (let i = 0; i < 33; i++) {
    const x = (rand() - 0.5) * 65,
      z = -134 - rand() * 2,
      y = 6 + rand() * 5;
    masonry.rod([x, 0, z], [x, y, z], 0.315, 0x7e533a);
    for (let j = -1; j <= 1; j++)
      masonry.surface(
        new T.DodecahedronGeometry(2.4 + rand() * 1.77).translate(x + 2.3 * j, y + rand() * 3.4, z),
        [0x21423b, 0x386348, 0x4d7445, 0x9e6a39][(j + i + 4) % 4],
      );
  }
  // Shrubs and masonry return walls visually join the plaza to the stands.
  for (const s of [-1, 1]) {
    box(s * 28.55, 3.69, -125.17, 8.99, 4.21, 5.85, brick);
    box(s * 28.55, 5.913, -125.17, 9.187, 0.346, 6.21, trim);
    box(s * 29.47, 2.311, -118.26, 5.191, 0.562, 7.69, 0x77808a);
    box(s * 27.15, 2.65, -118.18, 0.145, 0.264, 7.968, trim);
    box(s * 6.33, 2.59, -118.27, 0.127, 0.097, 6.86, trim);
    for (let i = 0; i < 9; i++) {
      masonry.surface(
        new T.DodecahedronGeometry(1.5 + rand() * 0.61).translate(
          s * (24.45 + i * 1.02),
          6.14 + rand() * 1.17,
          -125,
        ),
        i % 2 ? 0x18432c : 0x365d34,
      );
    }
  }
  masonry.finish();
}

function board(scene) {
  const frame = batch(scene, finish());
  const x = -2.7,
    y = 19.4,
    z = -126;
  for (const s of [-1, 1]) frame.box(x + s * 5.27, y / 2, z, 0.73, y, 0.826, ink);
  frame.box(x, y, z, 19.271, 10.143, 1.18, ink);
  frame.box(x, y, z + 0.61, 18.797, 9.643, 0.188, steel);
  for (let j = 0; j < 23; j++)
    frame.box(x + (j - 11) * 0.823, y + 4.916, z + 0.621, 0.262, 0.174, 0.122, 0xffc844);
  frame.finish();
  const map = paint(768, 384, () => {});
  sign(scene, map, x, y, z + 0.72, 18.432, 9.216);
  const c = map.image.getContext('2d');
  let previous;
  return (s, kits) => {
    if (!kits) return;
    const time = gameClock(s);
    const message = s.end?.kind === 'touchdown' ? 'TOUCHDOWN!' : 'MILLSTADT EMS';
    const state = [message, s.quarter, time, ...s.score, ...kits.map((k) => k.short)].join('/');
    if (state === previous) return;
    previous = state;
    c.fillStyle = '#101721';
    c.fillRect(0, 0, 768, 384);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#f7f615';
    c.fillRect(0, 0, 768, 86);
    c.fillStyle = '#16181c';
    c.font = '900 64px Arial,sans-serif';
    c.fillText(message, 384, 47, 692);
    for (let j = 0; j < 2; j++) {
      const mid = 128 + 512 * j;
      c.fillStyle = '#fff';
      c.font = '900 72px Arial,sans-serif';
      c.fillText(kits[j].short, mid, 155, 191);
      c.fillStyle = '#ffe443';
      c.font = '900 165px monospace';
      c.fillText(String(s.score[j]), mid, 290, 193);
      c.fillStyle = '#4d5864';
      c.fillRect(250 + 263 * j, 99, 5, 267);
    }
    c.fillStyle = '#ffae58';
    c.font = '900 85px monospace';
    c.fillText(time, 384, 201, 223);
    c.fillStyle = '#fff';
    c.font = '900 60px Arial,sans-serif';
    const period = s.quarter > 4 ? (s.score[0] === s.score[1] ? 'LIVE' : 'FINAL') : 'Q' + s.quarter;
    c.fillText(period, 384, 305, 223);
    map.needsUpdate = true;
  };
}

function lamps(scene) {
  const map = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#ffffffee');
    g.addColorStop(0.09, '#ffffffbc');
    g.addColorStop(0.33, '#fff7ed34');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const lights = [];
  function lamp(x, y, z, size, color, pulse = false) {
    const material = new T.SpriteMaterial({
      map,
      color,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    });
    const flare = new T.Sprite(material);
    flare.position.set(x, y, z);
    flare.scale.setScalar(size);
    scene.add(flare);
    if (pulse) lights.push(material);
  }
  for (const sign of [-1, 1]) {
    for (const z of [-111, -72, -28, 11]) lamp(sign * 39, 23, z + Math.sign(-50 - z) * 0.44, 19, 0xb9d9ff);
  }
  lamp(-17.04, 7.22, -115.03, 6.4, 0xff392b, true);
  lamp(-10.57, 6.72, -116.75, 4.3, 0xff392b, true);
  lamp(11.36, 6.52, -115.735, 4.4, 0xff392b, true);
  lamp(19.84, 6.76, -117.01, 6.1, 0xff392b, true);
  return (t) => {
    for (const [index, material] of lights.entries())
      material.opacity = 0.54 + 0.37 * Math.sin(t * 7 + index * Math.PI);
  };
}

export function village(scene, rand) {
  horizon(scene, rand);
  streetscape(scene, rand);
  const update = [tinMan(scene), apparatus(scene, true), apparatus(scene, false)];
  const score = board(scene),
    shine = lamps(scene);
  let kits, host;
  return {
    dress(next) {
      if (!kits || host !== next[0].hostLogo) {
        host = next[0].hostLogo;
        for (const draw of update) draw(host);
      }
      kits = next;
    },
    play(s) {
      score(s, kits);
      shine(s.playTime || 0);
    },
  };
}
