import * as T from 'three';
import { fitMark } from './kits.js';
const TAU = Math.PI * 2;
export const courts = ['Station 39', 'Night watch', 'Heat wave'];
export function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'));
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function surface(map, w, h) {
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
}
function rng(seed = 23) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function hardwood(kit, index) {
  const random = rng();
  const map = texture(2048, 1216, (c) => {
    c.fillStyle = ['#1a2335', '#0b1528', '#3e1721'][index];
    c.fillRect(0, 0, 2048, 1216);
    c.translate(1024, 608);
    c.scale(64, 64);
    const cream = ['#fff6db', '#91fffb', '#ffef9d'][index],
      stripe = ['#ef461f', '#19eada', '#fd8836'][index];
    function rect(x, z, w, h, color) {
      c.fillStyle = color;
      c.fillRect(x, z, w, h);
    }
    function circle(x, z, r, color) {
      c.beginPath();
      c.arc(x, z, r, 0, TAU);
      if (color) {
        c.fillStyle = color;
        c.fill();
      } else c.stroke();
    }
    function words(text, x, y, size, color, font = 'Fast') {
      c.fillStyle = color;
      c.font = size + 'px ' + font + ', sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, x, y);
    }
    c.save();
    c.beginPath();
    c.rect(-14, -7.5, 28, 15);
    c.clip();
    for (let row = 0; row < 72; row++) {
      const y = -7.5 + row * 0.215;
      for (let x = -18 + random() * 3; x < 14; x += 3.5) {
        const val = random() * 13;
        rect(
          x,
          y,
          3.51,
          0.22,
          [
            'hsl(33 69% ' + (65 + val) + '%)',
            'hsl(210 48% ' + (19 + val * 0.55) + '%)',
            'hsl(17 61% ' + (49 + val) + '%)',
          ][index],
        );
        rect(x, y, 3.5, 0.011, '#4f270a33');
        rect(x, y, 0.014, 0.21, '#4f270a44');
        for (let j = 0; j < 9; j++)
          rect(
            x + random() * 2.1,
            y + random() * 0.19,
            random() * 1.3,
            0.016,
            random() < 0.5 ? '#3312060f' : '#ffffff18',
          );
      }
    }
    c.strokeStyle = cream;
    c.lineWidth = 0.074;
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.beginPath();
      c.moveTo(14, -6.59);
      c.lineTo(11.1, -6.59);
      c.arc(12.4, 0, 6.72, 4.516, 1.767, true);
      c.lineTo(14, 6.59);
      c.stroke();
      c.fillStyle = '#34130311';
      c.fill();
      rect(8.2, -2.45, 5.8, 4.9, ['#c23e25', '#125085', '#912639'][index]);
      rect(8.2, -2.35, 5.8, 4.7, ['#162e44', '#18304f', '#4c2132'][index]);
      for (let i = 0; i < 16; i++) rect(8.2 + i * 0.36, -2.35, 0.18, 4.7, '#ffffff04');
      c.strokeRect(8.2, -2.45, 5.8, 4.9);
      for (const a of [-1, 1])
        for (const x of [9.1, 10.1, 11.1, 12]) rect(x, a * 2.45, 0.09, a * 0.22, cream);
      c.beginPath();
      c.arc(8.2, 0, 1.8, Math.PI / 2, Math.PI * 1.5);
      c.stroke();
      c.setLineDash([0.25, 0.25]);
      c.beginPath();
      c.arc(8.2, 0, 1.8, -Math.PI / 2, Math.PI / 2);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(12.4, 0, 1.25, Math.PI / 2, Math.PI * 1.5);
      c.stroke();
      c.restore();
    }
    for (const x of [-11, -5, 0, 5, 11]) {
      const g = c.createLinearGradient(x - 1, 0, x + 1, 0);
      g.addColorStop(0, '#ffffff00');
      g.addColorStop(0.46, '#fffdeb1d');
      g.addColorStop(0.78, '#ffffff15');
      g.addColorStop(1, '#ffffff00');
      rect(x - 1, -7.5, 2, 15, g);
    }
    c.restore();
    c.strokeStyle = cream;
    c.lineWidth = 0.067;
    c.strokeRect(-14, -7.5, 28, 15);
    rect(-0.033, -7.5, 0.066, 15, cream);
    circle(0, 0, 2.57, '#151c2b');
    circle(0, 0, 2.51, kit.accent);
    circle(0, 0, 2.46, kit.body);
    circle(0, 0, 2.36, '#0e1726');
    if (kit.logo) {
      const image = kit.logo.image;
      const [w, h] = fitMark(image, 4.26, 4.26);
      c.save();
      c.shadowColor = '#000b';
      c.shadowBlur = 6;
      c.shadowOffsetY = 3;
      c.drawImage(image, -w / 2, -h / 2, w, h);
      c.restore();
    } else words(kit.abbr, 0, 0.06, 1.28, cream);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * 14.9, 0);
      c.rotate((-side * Math.PI) / 2);
      words('MILLSTADT', 0, 0, 1.02, cream);
      for (let i = 0; i < 7; i++) {
        rect(-7.42 + i * 0.51, -0.62, 0.28, 1.25, stripe);
        rect(7.14 - i * 0.51, -0.62, 0.28, 1.25, stripe);
      }
      c.restore();
    }
    words('CODE 3 JAM', 0, 8.27, 1.09, cream);
    words(courts[index].toUpperCase(), 0, -8.21, 0.84, cream);
    for (let i = 0; i < 2; i++)
      for (const s of [-1, 1]) {
        rect(s * (i === 0 ? 4 : 5), i === 0 ? -8.25 : 8.15, s * (i === 0 ? 10 : 9), 0.15, stripe);
      }
  });
  const mesh = surface(map, 32, 19);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
export function crowd(index) {
  const random = rng(38);
  const paint = (ends) =>
    texture(2048, 448, (c) => {
      c.fillStyle = '#0a0e1b';
      c.fillRect(0, 0, 2048, 448);
      for (let y = 0; y < 11; y++) {
        c.fillStyle = '#171f2d';
        c.fillRect(0, y * 38 + 16, 2048, 9);
        for (let i = 0; i < 86; i++) {
          if (i % 17 === 0 || random() < 0.06) continue;
          const x = i * 24 + random() * 7,
            z = y * 38 + random() * 12;
          c.fillStyle = ['#673825', '#df9b71', '#7a4c36', '#f3b88f', '#a76537'][Math.floor(random() * 5)];
          c.beginPath();
          c.arc(x, z, 9, 0, TAU);
          c.fill();
          c.fillStyle = random() > 0.28 ? '#1e1621' : '#eab85b';
          c.beginPath();
          c.arc(x, z - 2, 9, Math.PI, 2 * Math.PI);
          c.fill();
          const shirt = [
            '#2699b0',
            '#c61d12',
            '#f4c859',
            '#405079',
            '#c7d9d7',
            '#142038',
            '#e35527',
            '#10131d',
          ][Math.floor(random() * 8)];
          c.fillStyle = shirt;
          c.fillRect(x - 10, z + 10, 20, 28);
          if (random() < 0.24) {
            c.strokeStyle = shirt;
            c.lineWidth = 6;
            c.beginPath();
            c.moveTo(x - 14, z - 7);
            c.lineTo(x - 8, z + 16);
            c.lineTo(x + 9, z + 16);
            c.lineTo(x + 14, z - 7);
            c.stroke();
          }
        }
      }
      const g = c.createLinearGradient(0, 0, 0, 448);
      g.addColorStop(0, '#070b16fb');
      g.addColorStop(1, '#080f25a1');
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 448);
      if (index) {
        // The secret courts move the game outside on opposite sides of sunset.
        const night = index === 1;
        const sky = c.createLinearGradient(0, 0, 0, 373);
        sky.addColorStop(0, night ? '#050b19' : '#30182a');
        sky.addColorStop(0.66, night ? '#0f394e' : '#ed4820');
        sky.addColorStop(1, night ? '#2a8b90' : '#ffce42');
        c.fillStyle = sky;
        c.fillRect(0, 0, 2048, 385);
        if (!ends) {
          c.fillStyle = night ? '#fff9db' : '#ffd64a';
          c.beginPath();
          c.arc(1470, night ? 212 : 270, night ? 53 : 128, 0, TAU);
          c.fill();
          if (!night)
            for (let i = 0; i < 7; i++) {
              c.fillStyle = '#f4561d';
              c.fillRect(1340, 245 + i * 16, 260, 2 + i * 1.2);
            }
        }
        for (let i = 0; i < 2; i++) {
          for (let x = 0; x < 2048;) {
            const width = 18 + random() * 62,
              height = 25 + random() * (i ? 90 : 146);
            c.fillStyle = i ? '#080e1b' : night ? '#14273b' : '#732434';
            c.fillRect(x, 382 - height, width, height);
            for (let u = 5; u < width - 4; u += 10)
              for (let v = 6; v < height; v += 13)
                if (random() < 0.28) {
                  c.fillStyle = night ? (random() < 0.5 ? '#99f3fb' : '#e89f5c') : '#fe8f39';
                  c.fillRect(x + u, 382 - height + v, 5, 6);
                }
            x += width;
          }
        }
        if (!ends) {
          c.fillStyle = '#060e1f';
          c.strokeStyle = '#060e1f';
          c.lineWidth = 7;
          for (const x of [540, 640]) {
            c.fillRect(x, 204, 8, 173);
            c.beginPath();
            c.moveTo(x, 234);
            c.lineTo(1188 - x, 365);
            c.stroke();
          }
          c.fillRect(532, 149, 124, 65);
          c.beginPath();
          c.moveTo(516, 150);
          c.lineTo(594, 107);
          c.lineTo(672, 150);
          c.fill();
          c.fillStyle = night ? '#83e6e4' : '#ffca7b';
          c.textAlign = 'center';
          c.font = '38px Fast';
          c.fillText('39', 594, 193);
        }
        for (let y = 0; y < 2; y++) {
          c.fillStyle = '#060d14';
          c.fillRect(0, 312 + y * 43, 2048, 7);
        }
        for (let x = 0; x < 2048; x += 128) c.fillRect(x, 305, 8, 80);
      }
      c.fillStyle = '#0b0f18';
      c.fillRect(0, 373, 2048, 75);
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.font = '42px Fast';
      for (let i = 0; i < 7; i++) {
        c.fillStyle = [
          ['#f75d22', '#ffcf42'],
          ['#20fdc7', '#77ddff'],
          ['#fbaa32', '#fa5141'],
        ][index][i % 2];
        c.fillRect(i * 293 + 3, 379, 286, 64);
        c.fillStyle = '#10111e';
        c.fillText(i % 2 ? 'CODE 3 JAM' : 'DISTRICT 39', i * 293 + 146, 413);
      }
      for (let i = 0; i < (index === 2 ? 0 : 120); i++) {
        c.fillStyle = '#fff9e288';
        c.fillRect(random() * 2048, random() * 350, 3, 3);
      }
    });
  // Only the far sideline has a water tower and a sun or moon.
  const map = paint(false),
    sideMap = index ? paint(true) : map;
  const crowd = new T.Group();
  for (const [x, z, ry] of [
    [0, -9.62, 0],
    [-16, 0, Math.PI / 2],
    [16, 0, -Math.PI / 2],
  ]) {
    const stands = surface(x === 0 ? map : sideMap, 46, 10);
    stands.position.set(x, 4.4, z);
    stands.rotation.order = 'YXZ';
    stands.rotation.y = ry;
    stands.rotation.x = -0.49;
    stands.position.x -= Math.sin(ry) * 2.34;
    stands.position.z -= Math.cos(ry) * 2.34;
    crowd.add(stands);
  }
  return crowd;
}
