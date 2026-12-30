import * as T from 'three';
import { village } from './village.js';
import { batch, paint } from './athlete.js';

const white = '#fafbfa',
  gold = '#f7f615',
  silver = '#adb6bc',
  charcoal = '#111519';
export const edge = 80 / 3;

function lettering(c, word, x, y, size, width, fill = white, stroke = 0) {
  c.save();
  c.translate(x, y);
  c.transform(1, 0, -0.19, 1, 0, 0);
  c.font = '900 ' + size + 'px Anton, "Arial Black", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = charcoal;
    c.strokeText(word, 0, 0, width);
  }
  c.fillStyle = fill;
  c.fillText(word, 0, 0, width);
  c.restore();
}

function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function decal(c, image, x, y, size) {
  const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
  const w = image.naturalWidth * scale,
    h = image.naturalHeight * scale;
  c.drawImage(image, x - w / 2, y - h / 2, w, h);
}

export function turf(hostLogo) {
  // x = [-32,32], y = [-14,114]. Draw midfield once at 24 pixels per yard.
  const tex = paint(1536, 3072, (c, w, h) => {
    c.fillStyle = '#186a4d';
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.scale(24, 24);
    function rect(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    const chalk = '#e3f8da';
    rect(-edge - 0.95, -60.95, edge * 2 + 1.9, 121.9, chalk);
    rect(-edge, -60, 2 * edge, 120, charcoal);
    for (const s of [-1, 1]) {
      rect(-edge, -55 * s - 4.67, 2 * edge, 0.14, gold);
      rect(-edge, -55 * s + 4.53, 2 * edge, 0.14, gold);
      lettering(
        c,
        s === 1 ? 'MILLSTADT EMS' : 'CODE 3 BLITZ',
        0,
        -55 * s + 0.53,
        7.9,
        38.8,
        s === 1 ? gold : white,
      );
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          c.save();
          c.translate((21.3 + i * 1.51) * sign, -55 * s);
          c.transform(1, 0, -0.21, 1, 0, 0);
          rect(-0.5, -3, 1, 6, i === 2 ? silver : white);
          c.restore();
        }
      }
      rect(s * 28.93 - 0.14, -60, 0.28, 120, chalk);
    }
    for (let i = -50; i < 50; i += 5) {
      rect(-edge, i, 2 * edge, 5.01, i % 10 === 0 ? '#248055' : '#278c5c');
    }
    // Overprinted cut lines soften the regular five-yard panels.
    c.save();
    c.beginPath();
    c.rect(-edge, -50, 2 * edge, 100);
    c.clip();
    c.transform(1, 0, -0.6, 1, 0, 0);
    for (let i = -62; i < 62; i += 2.5) rect(i, -50, 1.25, 100, 'rgba(255,255,209,.022)');
    c.restore();
    for (let i = -50; i <= 50; i++) {
      if (i % 5 === 0) rect(-edge, i - 0.07, 2 * edge, 0.14, chalk);
      for (const sign of [-1, 1]) {
        rect(sign * 3.1 - 0.38, i - 0.069, 0.76, 0.138, chalk);
        rect(sign * (edge - 0.78) - 0.39, i - 0.07, 0.78, 0.14, chalk);
        if (i % 10 === 0 && Math.abs(i) < 50) {
          c.save();
          c.translate(sign * 18.6, i);
          c.rotate((-sign * Math.PI) / 2);
          c.font = '900 3.65px Anton, "Arial Black", sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const yard = 50 - Math.abs(i);
          c.fillText(Math.floor(yard / 10), -1.04, 0.21, 1.62);
          c.fillText('0', 1.04, 0.21, 1.62);
          if (i) {
            const dir = Math.sign(i) * sign;
            c.beginPath();
            c.moveTo(2.94 * dir, 0);
            c.lineTo(2.2 * dir, 0.36);
            c.lineTo(2.2 * dir, -0.36);
            c.fill();
          }
          c.restore();
        }
      }
    }
    // Small, muted local stencils stay clear of the hashes and first-down line.
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(-10.61 * sign, sign * 22.5);
      c.globalAlpha = 0.48;
      c.fillStyle = '#0e432f';
      c.strokeStyle = '#def7dc';
      c.lineWidth = 0.108;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(-2.75 + 0.742 * side, 2.012);
        c.lineTo(-2.75 + 0.485 * side, -0.42);
        c.lineTo(-2.75 - 0.641 * side, 0.707);
        c.lineTo(-2.75 + 0.712 * side, 2.012);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(-3.574, -1.81);
      c.lineTo(-2.75, -2.197);
      c.lineTo(-1.927, -1.81);
      c.lineTo(-2.01, -0.477);
      c.quadraticCurveTo(-2.75, 0.294, -3.49, -0.477);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#def7dc';
      c.fillRect(-3.61, -0.534, 1.72, 0.118);
      lettering(c, 'TIN MAN', 0.981, -0.474, 2.11, 5.3, '#e4f4dd');
      lettering(c, 'F I E L D', 0.88, 1.256, 1.15, 4.5, '#e4f4dd');
      c.restore();
    }
    // Keep the source art upright on the slanted midfield panel, beneath
    // the same grass grain as the yard numbers and end-zone lettering.
    c.save();
    c.transform(1, 0, -0.153, 1, 0, 0);
    rect(-6.8, -5.25, 13.6, 10.5, charcoal);
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        rect((7.14 + j * 0.59) * sign - 0.187, -5.25, 0.375, 10.5, [gold, white, gold][j]);
    }
    c.restore();
    if (hostLogo?.naturalWidth) decal(c, hostLogo, 0, 0, 12.8);
    else {
      lettering(c, 'MILLSTADT', 0, -1.9, 3.8, 11, white);
      lettering(c, 'EMS', 0, 2.5, 4.6, 10, gold);
    }
    c.restore();
    const data = c.getImageData(0, 0, w, h);
    const rand = random(719);
    for (let i = 0; i < data.data.length; i += 4) {
      const noise = (rand() - 0.5) * 37;
      for (let j = 0; j < 3; j++) data.data[i + j] += noise;
    }
    c.putImageData(data, 0, 0);
  });
  tex.anisotropy = 4;
  return tex;
}

function crowd() {
  return paint(1024, 512, (c, w, h) => {
    const rand = random(213);
    c.fillStyle = '#192941';
    c.fillRect(0, 0, w, h);
    const colors = ['#d72e28', '#fff4dc', '#f43d21', '#fbda21', '#273343', '#377795', '#d0dfe8', '#283843'];
    // Fan rows have separate seats, baseball caps, scarves and raised arms.
    const skin = ['#edb181', '#945844', '#bc8158', '#704435', '#f0c092'];
    for (let i = 0; i < 12; i++) {
      const row = i * 42;
      c.fillStyle = '#3e4a59';
      c.fillRect(0, row + 29, w, 9);
      for (let j = 0; j < 28; j++) {
        const x = 54 + j * 35 + rand() * 8,
          y = row + rand() * 8;
        const shirt = colors[(rand() * colors.length) | 0],
          face = skin[(rand() * skin.length) | 0];
        c.fillStyle = '#0f1724';
        c.fillRect(x - 14, y + 10, 32, 29);
        c.fillStyle = shirt;
        c.fillRect(x - 13, y + 11, 27, 24);
        if (rand() > 0.5) {
          c.fillStyle = '#fff7';
          c.fillRect(x - 13, y + 22, 27, 5);
        }
        for (const side of [-1, 1]) {
          c.save();
          c.translate(x + side * 12, y + 14);
          c.rotate(side * (rand() * 0.46 + 0.12));
          c.fillStyle = shirt;
          const cheering = rand() > 0.52;
          c.fillRect(-4, cheering ? -16 : -2, 8, 19);
          c.fillStyle = face;
          c.fillRect(-3, cheering ? -21 : 11, 6, 7);
          c.restore();
        }
        c.fillStyle = face;
        c.beginPath();
        c.arc(x, y + 4, 9, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = rand() > 0.62 ? shirt : '#172432';
        c.fillRect(x - 9, y - 5, 18, 7);
        c.fillRect(x - 8, y - 1, 21, 3);
      }
      c.fillStyle = '#020e2177';
      c.fillRect(0, row + 23, w, 19);
    }
    for (let j = 0; j < h; j += 17) {
      c.fillStyle = '#122033';
      c.fillRect(0, j, 42, 17);
      c.fillStyle = '#8691a1';
      c.fillRect(0, j, 42, 4);
    }
  });
}

function banner(kits) {
  return paint(1536, 128, (c, w, h) => {
    c.fillStyle = charcoal;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 2; j++) {
      const k = kits[j],
        x = j * 768;
      c.fillStyle = k.jersey;
      c.fillRect(x, 0, 283, 128);
      if (k.logo?.naturalWidth) {
        decal(c, k.logo, x + 64, 64, 110);
        lettering(c, k.short, x + 198, 68, 75, 145, k.ink);
      } else lettering(c, k.short, x + 140, 69, 103, 239, k.ink);
      c.fillStyle = k.trim;
      c.fillRect(x + 286, 0, 12, 128);
      if (j === 0) {
        lettering(c, 'CODE', x + 420, 69, 84, 193, white);
        lettering(c, '3', x + 545, 69, 84, 48, gold);
        lettering(c, 'BLITZ', x + 661, 69, 84, 168, gold);
      } else {
        lettering(c, 'MILLSTADT', x + 456, 68, 77, 272, white);
        lettering(c, 'EMS', x + 681, 68, 77, 131, gold);
      }
    }
    c.fillStyle = gold;
    c.fillRect(0, 0, w, 5);
  });
}

function surface(parent, map, x, y, z, w, h, rx = 0, ry = 0, repeat = 1) {
  const mat = new T.MeshBasicMaterial({ map });
  if (repeat > 1) {
    map.wrapS = T.RepeatWrapping;
    map.repeat.x = repeat;
  }
  const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(rx, ry, 0);
  parent.add(m);
  return m;
}

export function stadium(scene) {
  scene.background = new T.Color(0x101c35);
  scene.fog = new T.Fog(0x584d5c, 63, 224);
  const key = new T.DirectionalLight(0xffedd9, 2.01);
  key.position.set(-21, 45, 19);
  const rim = new T.DirectionalLight(0xb0e9ff, 1.33);
  rim.position.set(16, 19, -29);
  scene.add(key, rim, new T.HemisphereLight(0xd5e5ff, 0x86a480, 1.87));

  const town = village(scene, random(3935));
  const field = surface(scene, null, 0, 0, -50, 64, 128, -Math.PI / 2);
  let host;
  const still = batch(scene, new T.MeshBasicMaterial({ vertexColors: true }));
  const stands = crowd();
  const displays = [];
  for (const end of [-1, 1]) {
    const z = end === -1 ? -110 : 10;
    still.box(0, 1.65, z, 0.36, 3.3, 0.36, 0xffb616);
    still.taper(0, 1, z, 0.72, 2.18, 0.72, 1, silver);
    still.box(0, 3.45, z, 6.54, 0.19, 0.19, gold);
    for (const s of [-1, 1]) {
      still.box(s * 3.18, 8.65, z, 0.177, 10.56, 0.177, gold);
      still.box(s * 3.18, 13.98, z, 0.205, 0.38, 0.205, silver);
      for (const zz of [z, z - 10 * end]) still.box(s * edge, 0.282, zz, 0.29, 0.564, 0.29, 0xff6124);
    }
    // Flood banks along the bowl. Lit faces are geometry, no postprocessing.
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const x = sign * 40,
          pz = -50 + end * (22 + i * 39);
        still.box(x, 11, pz, 0.6, 22, 0.6, 0x495471);
        still.box(x, 23, pz, 10.63, 4.79, 0.526, charcoal);
        for (let j = 0; j < 9; j++)
          for (let k = 0; k < 4; k++) {
            still.box(x + (j - 4) * 1.13, 21.44 + k * 1.05, pz, 0.987, 0.849, 0.65, k % 2 ? 0xdaf2ff : white);
          }
      }
    }
  }
  for (const [x, z, ry, width, n] of [
    [-43, -114, 0, 22, 1],
    [43, -114, 0, 22, 1],
    [-32, -50, Math.PI / 2, 128, 4],
    [32, -50, -Math.PI / 2, 128, 4],
    [0, 14, Math.PI, 108, 3],
  ]) {
    const dx = -Math.sin(ry),
      dz = -Math.cos(ry);
    const slab = (distance, height, w, h, d, color) =>
      still.box(
        x + distance * dx,
        height,
        z + distance * dz,
        Math.abs(dx) > 0.5 ? d : w,
        h,
        Math.abs(dx) > 0.5 ? w : d,
        color,
      );
    slab(1, 1.24, width, 2.55, 2, charcoal);
    for (let i = 0; i < 2; i++) {
      // Give the sloping decks a fascia so no sky shows between seats.
      slab(10.64 + i * 11, 4.16 + i * 8, width, 7.42, 3.33, 0x242c33);
      surface(
        scene,
        stands,
        x + dx * (6.91 + i * 11),
        5.72 + i * 8,
        z + dz * (6.91 + i * 11),
        width,
        12,
        -0.98,
        ry,
        n,
      );
      slab(12 + i * 11, 9.73 + i * 8, width, 1.83, 1, charcoal);
      slab(12 + i * 11, 10 + i * 8, width, 0.16, 1.03, i === 0 ? gold : silver);
      slab(12 + i * 11, 9.42 + i * 8, width, 0.27, 1.03, white);
    }
    displays.push(surface(scene, null, x - 0.025 * dx, 1.33, z - 0.025 * dz, width, 2.37, 0, ry));
  }
  still.box(0, 1.24, -115, 64, 2.55, 2, charcoal);
  displays.push(surface(scene, null, 0, 1.33, -113.975, 64, 2.37));
  still.finish();
  let previous = [];
  function setKits(kits) {
    town.dress(kits);
    if (!field.material.map || host !== kits[0].hostLogo) {
      host = kits[0].hostLogo;
      field.material.map?.dispose();
      field.material.map = turf(host);
      field.material.needsUpdate = true;
    }
    const next = banner(kits);
    next.wrapS = T.RepeatWrapping;
    next.repeat.x = 4;
    const narrow = next.clone();
    narrow.repeat.x = 2;
    displays.forEach((m) => {
      m.material.map = m.geometry.parameters.width < 90 ? narrow : next;
      m.material.needsUpdate = true;
    });
    for (const tex of previous) tex.dispose();
    previous = [next, narrow];
  }
  function stripe(color, w) {
    const m = new T.Mesh(new T.PlaneGeometry(2 * edge, w), new T.MeshBasicMaterial({ color }));
    m.rotation.x = -Math.PI / 2;
    scene.add(m);
    return m;
  }
  const line = stripe(0x159fff, 0.149),
    goal = stripe(0xf7f615, 0.213);
  return {
    setKits,
    lines(s) {
      town.play(s);
      line.position.set(0, 0.017, -s.los);
      goal.position.set(0, 0.021, -s.target);
    },
  };
}
