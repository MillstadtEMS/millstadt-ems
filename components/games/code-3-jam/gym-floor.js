import { fitMark } from './kits.js';
import { texture, surface } from './art.js';
export function gymFloor(kit, index) {
  const west = index === 5,
    james = index === 4;
  let seed = 359;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const court = surface(
    texture(2048, 1792, (c) => {
      c.translate(1024, 896);
      c.scale(2048 / 36, 56);
      const ink = west ? '#361e24' : '#241f1d',
        edge = west ? '#6e1b30' : '#181518';
      const rect = (x, z, w, h, color) => {
        c.fillStyle = color;
        c.fillRect(x, z, w, h);
      };
      const arc = (x, z, r, a = 0, b = Math.PI * 2, rev = false) => {
        c.beginPath();
        c.arc(x, z, r, a, b, rev);
        c.stroke();
      };
      for (let i = 0; i < 189; i++) {
        const z = -16 + i * 0.17;
        for (let x = -18 - rnd() * 3; x < 18;) {
          const l = 1 + rnd() * 2.4,
            v = (west ? 76 : james ? 63 : 66) + rnd() * 10;
          rect(
            x,
            z,
            l + 0.015,
            0.19,
            'hsl(' + (34 + rnd() * 5) + ' ' + (west ? 53 : 68) + '% ' + v + '%)',
          );
          rect(x, z, l, 0.012, '#32150330');
          rect(x, z, 0.012, 0.168, '#5b2c102f');
          for (let j = 0; j < 8; j++)
            rect(
              x + rnd() * 0.49 * l,
              z + 0.16 * rnd(),
              l * rnd() * 0.51,
              0.016,
              j % 2 ? '#e5b97626' : '#89461811',
            );
          x += l;
        }
      }
      const word = (text, x, z, size, color) => {
        c.font = 'bold ' + size + 'px Block,Arial';
        c.fillStyle = color;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(text, x, z, 12.6);
      };
      c.lineWidth = 0.028;
      c.strokeStyle = james ? '#a22931c0' : west ? '#922a3c80' : '#47362a71';
      c.strokeRect(-9, -4.5, 18, 9);
      for (const s of [-1, 1]) {
        c.strokeRect(s * 3, -4.5, s * 6, 9);
        c.strokeRect(s * 6, -7.5, s * 4, 15);
      }
      c.strokeStyle = ink;
      c.lineWidth = 0.068;
      c.strokeRect(-14, -7.5, 28, 15);
      for (const s of [-1, 1]) {
        if (!james) {
          rect(-15.29, s * 7.5, 30.58, 0.69 * s, edge);
          rect(s * 14, -7.5, 1.29 * s, 15, edge);
        }
        c.save();
        c.translate(14.65 * s, 0);
        c.rotate((-s * Math.PI) / 2);
        word(
          james
            ? 'S T .  J A M E S'
            : west
              ? s > 0
                ? 'M A R O O N S'
                : 'B E L L E V I L L E   W E S T'
              : 'M I L L S T A D T',
          0,
          0,
          1.22,
          james ? ink : '#f0ce97',
        );
        c.restore();
        c.save();
        c.scale(s, 1);
        c.beginPath();
        c.moveTo(14, -6.62);
        c.lineTo(11.1, -6.62);
        c.arc(12.4, 0, 6.75, 4.518, 1.765, true);
        c.lineTo(14, 6.62);
        c.stroke();
        c.strokeRect(8.2, -1.85, 5.8, 3.7);
        for (const d of [-1, 1])
          for (const x of [9.15, 10.1, 11.05, 12.1])
            rect(x, d * 1.85, x > 12 ? 0.25 : 0.075, 0.2 * d, ink);
        arc(8.2, 0, 1.85, Math.PI / 2, 1.5 * Math.PI);
        c.setLineDash([0.26, 0.24]);
        arc(8.2, 0, 1.85, -Math.PI / 2, Math.PI / 2);
        c.restore();
      }
      rect(-0.033, -7.5, 0.066, 15, ink);
      c.beginPath();
      c.arc(0, 0, 2.63, 0, Math.PI * 2);
      c.fillStyle = west ? '#731933' : james ? '#17161b' : '#731a27';
      c.fill();
      arc(0, 0, 2.65);
      c.strokeStyle = james ? '#e6b953' : '#efd0a0';
      arc(0, 0, 2.49);
      if (kit.logo) {
        const image = kit.logo.image,
          [w, h] = fitMark(image, 4.34, 4.34);
        c.drawImage(image, -w / 2, -h / 2, w, h);
      } else word(kit.abbr, 0, 0, 1.32, '#fffbe8');
      for (const x of [-14, -10, -6, -2, 2, 6, 10, 14]) {
        const g = c.createLinearGradient(x - 1, 0, x + 1, 0);
        g.addColorStop(0, '#ffffff00');
        g.addColorStop(0.45, '#fffae426');
        g.addColorStop(0.61, '#fffbea2c');
        g.addColorStop(1, '#fffff100');
        rect(x - 1, -9, 2, 18, g);
        for (const z of [-5.8, 0.43, 6.2]) {
          c.save();
          c.translate(x, z);
          c.scale(0.53, 1.16);
          const pool = c.createRadialGradient(0, 0, 0.025, 0, 0, 1);
          pool.addColorStop(0, '#fffef340');
          pool.addColorStop(0.3, '#fffae420');
          pool.addColorStop(1, '#fff5dc00');
          rect(-1, -1, 2, 2, pool);
          c.restore();
        }
      }
      for (const sign of [-1, 1]) {
        const g = c.createLinearGradient(0, sign * 6.65, 0, sign * 11.5);
        g.addColorStop(0, '#32182a00');
        g.addColorStop(1, '#241a1eab');
        rect(-18, sign * 6.65, 36, 9.4 * sign, g);
      }
    }),
    36,
    32,
  );
  court.rotation.x = -Math.PI / 2;
  return court;
}
