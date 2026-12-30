// Coordinates on each inside face are in metres, measured up from the floor.
import { texture } from './art.js';

function painter(c, width, height) {
  c.scale(c.canvas.width / width, c.canvas.height / height);
  c.translate(width / 2, height);
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, -y - h, w, h);
  };
  function words(str, x, y, size, ink, max, font = 'Fast, Impact, sans-serif') {
    c.fillStyle = ink;
    c.font = 'bold ' + size + 'px ' + font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(str, x, -y, max);
  }
  const shade = (x, y, w, h, a, b, vertical = false) => {
    const g = c.createLinearGradient(x, -y, vertical ? x : x + w, vertical ? -y - h : -y);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    rect(x, y, w, h, g);
  };
  return { rect, words, shade };
}

function flag({ rect }, x, y, w) {
  const h = w * 0.54;
  rect(x - 0.04, y - 0.08, w + 0.08, h + 0.12, '#34221f66');
  for (let row = 0; row < 13; row++)
    rect(x, y + (row * h) / 13, w, h / 13 + 0.01, row % 2 ? '#f9f2dc' : '#a92936');
  rect(x, y + (6 * h) / 13, 0.4 * w, (7 * h) / 13, '#223955');
  for (let row = 0; row < 9; row++)
    for (let i = 0; i < (row % 2 ? 5 : 6); i++)
      rect(
        x + w * (0.025 + i * 0.064 + (row % 2) * 0.032),
        y + h * (0.484 + row * 0.057),
        0.012 * w,
        0.012 * w,
        '#f4eddb',
      );
}

function doorway({ rect, words, shade }, x, west, james) {
  const door = west ? '#742735' : james ? '#c29869' : '#ab7041';
  rect(x - 1.04, 0, 2.08, 2.36, '#2c2826');
  for (const s of [-1, 1]) {
    const dx = x + s * 0.49;
    rect(dx - 0.47, 0.035, 0.94, 2.24, door);
    shade(dx - 0.47, 0, 0.94, 2.23, '#180e1840', '#fae7c522', true);
    rect(dx - 0.1, 1.32, 0.2, 0.67, '#574c48');
    rect(dx - 0.075, 1.36, 0.15, 0.59, '#28323a');
    rect(dx - 0.4, 0.92, 0.8, 0.088, '#372f2f');
    rect(dx - 0.39, 0.977, 0.78, 0.05, '#c1c5c3');
    rect(dx - 0.45, 0.03, 0.9, 0.22, '#958982');
  }
  rect(x - 0.27, 2.36, 0.54, 0.23, '#302621');
  words('EXIT', x, 2.466, 0.187, '#ff6953', 0.48, 'Arial');
}

function pennant(p, c, x, y, w, h, ink, school) {
  const { rect, words } = p;
  c.beginPath();
  c.moveTo(x - w / 2, -y);
  c.lineTo(x + w / 2, -y);
  c.lineTo(x + w / 2, h * 0.84 - y);
  c.lineTo(x, h - y);
  c.lineTo(x - w / 2, h * 0.84 - y);
  c.closePath();
  c.fillStyle = ink;
  c.shadowColor = '#2a0e1c66';
  c.shadowOffsetY = 4;
  c.shadowBlur = 6;
  c.fill();
  c.shadowBlur = c.shadowOffsetY = 0;
  rect(x - 0.43 * w, y - h * 0.26, 0.86 * w, 0.17 * h, '#eee6da');
  words(school, x, y - 0.167 * h, h * 0.143, ink, 0.8 * w);
  for (let i = 0; i < 4; i++)
    rect(x - w * 0.32, y - h * (0.38 + i * 0.087), 0.64 * w, h * 0.035, '#e1cfbd');
  words('★', x, y - h * 0.82, h * 0.19, '#fff7dc', w * 0.33, 'Arial');
}

function stageCurtain(p) {
  const { rect, words, shade } = p;
  for (const [w, h, color] of [
    [12, 6.98, '#763942'],
    [11.27, 6.62, '#2e2427'],
    [10.96, 6.49, '#91555b'],
    [10.66, 6.32, '#2d111e'],
  ])
    rect(-w / 2, 0, w, h, color);
  for (let i = 0; i < 120; i++) {
    const x = -5.24 + i * 0.0875;
    const l = 27 + Math.cos(i * 1.53) * 6 + Math.sin(i * 0.82) * 5;
    const tone = (k) => 'hsl(350 54% ' + (l + k) + '%)';
    shade(x, 0.05, 0.098, 6.1, tone(0), tone(4));
    shade(x, 5.15, 0.098, 1.04, tone(2), tone(-6));
    rect(x, 5.11 + Math.cos(i * 0.77) * 0.032, 0.101, 0.09, '#e3daca');
  }
  shade(-5.25, 4.28, 10.5, 0.84, '#230a1400', '#190610ca', true);
  shade(-5.25, 0.02, 10.5, 1.12, '#1e071399', '#1e071300', true);
  shade(-5.25, 5.6, 10.5, 0.7, '#22081600', '#140812bf', true);
  words('M C S', 0, 5.72, 0.54, '#fff4df', 2.1);
  for (const sign of [-1, 1]) {
    const x = sign * 5.88;
    rect(x - 0.32, 2.63, 0.64, 0.88, '#1b191d');
    for (let j = 0; j < 9; j++) rect(x - 0.26, 2.7 + j * 0.079, 0.52, 0.024, '#434043');
  }
}

export function wallMap(index, side, w, h) {
  const west = index === 5,
    james = index === 4,
    end = side === 'east' || side === 'west';
  const px = end ? 1536 : 1280;
  return texture(px, Math.round((h * px) / w), (c) => {
    const p = painter(c, w, h);
    const { rect, shade, words } = p;
    const left = -w / 2,
      burgundy = west ? '#691d33' : '#77303b';
    rect(left, 0, w, h, west ? '#e6e4df' : james ? '#f3edd9' : '#eee9df');
    if (james) {
      rect(left, 0, w, 3.16, '#c9ad8b');
      rect(left, 3.16, w, 0.245, '#29272b');
    } else if (west) {
      rect(left, 0, w, 2.64, burgundy);
      rect(left, 3.37, w, 0.86, burgundy);
    } else {
      rect(left, 2.71, w, 1.0, burgundy);
      rect(left, 2.88, w, 0.28, '#261d24');
    }
    for (let j = 0; j < h / 0.205; j++) {
      rect(left, j * 0.205, w, 0.013, '#43332117');
      for (let x = left + (j % 2) * 0.205; x < w * 0.5; x += 0.41)
        rect(x, j * 0.205, 0.012, 0.205, '#39271b12');
    }
    rect(left, 0, w, 0.17, '#292226');
    if (end) {
      const stage = index === 3 && side === 'east';
      if (stage) {
        stageCurtain(p);
        flag(p, -9.74, 3.04, 3.32);
      } else if (west) {
        for (const sign of [-1, 1]) {
          for (let i = 0; i < 10; i++)
            for (let r = 0; r < 3; r++)
              pennant(
                p,
                c,
                sign * (3.09 + i * 0.88),
                8.35 - r * 1.63,
                0.725,
                1.26,
                burgundy,
                'WEST',
              );
          for (let i = 0; i < 12; i++)
            rect(sign * 2.42 - 0.79, 8.49 + i * 0.08, 1.58, 0.042, '#a1a2a0');
        }
        flag(p, 5.97, 8.59, 3.29);
      } else if (!james) {
        for (let i = -5; i <= 5; i++) pennant(p, c, i * 1.03, 6.95, 0.86, 1.71, burgundy, 'MCS');
      }
      for (const sign of [-1, 1]) {
        doorway(p, sign * (stage ? 7.76 : west ? 8.85 : james ? 7.32 : 1.72), west, james);
        if (james) {
          const x = sign * 4.41;
          rect(x - 0.56, 0.24, 0.08, 2.27, '#734627');
          rect(x + 0.48, 0.24, 0.08, 2.27, '#734627');
          for (let k = 0; k < 12; k++) rect(x - 0.48, 0.38 + k * 0.18, 0.96, 0.075, '#9c683d');
        }
      }
      if (james) {
        rect(-0.29, 2.37, 0.58, 0.54, '#966239');
        c.beginPath();
        c.arc(0, -2.64, 0.23, 0, Math.PI * 2);
        c.fillStyle = '#252426';
        c.fill();
        rect(-0.018, 2.64, 0.036, 0.18, '#fff');
        rect(-0.14, 2.62, 0.14, 0.03, '#fff');
      }
    } else if (james) {
      for (let bay = -2; bay <= 2; bay++) {
        const x = bay * 5.3;
        if (!bay && side === 'north') {
          rect(x - 0.055, 4.12, 0.11, 1.36, '#70452f');
          rect(x - 0.434, 5.02, 0.868, 0.1, '#70452f');
        } else
          for (const sign of [-1, 1]) {
            const a = x + sign * 1.06;
            rect(a - 0.84, 5.6, 1.68, 0.98, '#eee4c9');
            rect(a - 0.78, 5.66, 1.56, 0.88, '#816e52');
            shade(
              a - 0.75,
              5.68,
              1.5,
              0.79,
              sign < 0 ? '#38332f' : '#c5b597',
              sign < 0 ? '#17151a' : '#aa926d',
              true,
            );
            rect(a - 0.76, 5.63, 1.52, 0.048, '#725e4e');
          }
      }
      if (side === 'south') {
        rect(-3, 1.01, 6, 1.14, '#4d4034');
        rect(-2.89, 1.12, 5.78, 0.95, '#baa589');
        for (let j = 0; j < 12; j++) rect(-2.9, 1.14 + j * 0.075, 5.8, 0.021, '#76614b');
        doorway(p, 6, false, true);
      }
    } else if (west) {
      words('BELLEVILLE  WEST', 0, 8.09, 1.22, burgundy, 17);
      for (const x of [-13, -11, -9, 9, 11, 13])
        pennant(p, c, x, 9.43, 1.28, 2.48, burgundy, 'WEST');
    } else {
      for (let i = 0; i < 20; i++)
        pennant(p, c, (i - 9.5) * 1.23, 5.25, 0.91, 1.36, burgundy, 'MCS');
    }
    for (const s of [-1, 1]) shade(s * w * 0.5, 0, -s * 1.1, h, '#311a1740', '#311a1700');
    shade(left, 0, w, 1.15, '#2d161e5e', '#2d161e00', true);
    shade(left, h - 1.85, w, 1.85, '#41373700', '#31202170', true);
  });
}

export function padMap(index) {
  return texture(768, 384, (c) => {
    const { rect, shade, words } = painter(c, 4, 2);
    rect(-2, 0, 4, 2, index === 4 ? '#212025' : '#651d2c');
    for (let i = 0; i < 6; i++) {
      const x = (i * 2) / 3 - 2;
      shade(x, 0, 0.04, 2, '#0d0d10a0', '#ffffff0d');
      shade(x + 0.585, 0, 0.09, 2, '#ffffff08', '#090609b5');
    }
    shade(-2, 0, 4, 2, '#140f1944', '#fff3d706', true);
    if (index === 4) {
      words('ST. JAMES', 0, 1.6, 0.48, '#f1bd5d', 3.43, 'Rockwell, Georgia, serif');
      words('TROJANS', 0, 0.39, 0.42, '#f1bd5d', 3.34, 'Rockwell, Georgia, serif');
    }
  });
}

export function scorePanel(index) {
  const map = texture(512, 256, () => {});
  const c = map.image.getContext('2d');
  let last = '';
  function update({ clock, score, quarter }) {
    const seconds = Math.ceil(clock);
    const key = [seconds, ...score, quarter].join('/');
    if (key === last) return;
    last = key;
    const west = index === 5,
      panthers = index === 3;
    const label = (str, x, y, size, color = '#fff9eb', max = 500) => {
      c.font = 'bold ' + size + 'px Arial, sans-serif';
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = color;
      c.fillText(str, x, y, max);
    };
    c.fillStyle = '#141518';
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = west ? '#6f1c31' : '#262329';
    c.fillRect(4, 4, 504, 248);
    if (panthers) {
      c.fillStyle = '#ebdfd2';
      c.fillRect(4, 196, 504, 56);
      label('HOME OF THE PANTHERS', 256, 226, 34, '#682533', 476);
    }
    for (const [n, x] of [west ? 125 : 83, west ? 387 : 429].entries()) {
      label(n ? 'GUEST' : 'HOME', x, 41, 21);
      label(String(score[n]), x, 102, 61, '#ffbe54', 106);
      if (west) {
        const a = n ? 465 : 47;
        label('PTS', a, 26, 15);
        for (let i = 0; i < 5; i++) label('–  –', a, 63 + i * 39, 20, '#ffd684');
      }
    }
    label(
      Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'),
      256,
      52,
      56,
      west ? '#ffb427' : '#ff5541',
      139,
    );
    label('PERIOD', 256, 105, 18);
    label(quarter <= 4 ? String(quarter) : 'OT', 256, 146, 43, '#ffcb5a');
    map.needsUpdate = true;
  }
  update({ clock: 120, score: [0, 0], quarter: 1 });
  return { map, update };
}
