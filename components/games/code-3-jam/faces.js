import { Color } from 'three';

const white = '#fffcf0',
  black = '#14121c',
  tau = Math.PI * 2;
const tint = (color, brightness) => new Color(color).multiplyScalar(brightness);
const shine = (color) => new Color(color).lerp(new Color('#dec7be'), 0.038);

// All of the features share the head's vertex-colored mesh. The close-up
// viewer and the game use the same geometry, lighting and head animation.
export function sculptHead(face, profile, kit) {
  const { skin, hair, jaw, eyes, brow, smile, beard, freckles } = profile;
  const { oval, section } = face;
  section(
    skin,
    0,
    0,
    0,
    [
      [-0.293, 0.139 * jaw, 0.153, 0.056],
      [-0.247, 0.243 * jaw, 0.237, 0.039],
      [-0.115, 0.31, 0.292, 0.016],
      [0.082, 0.331, 0.317],
      [0.24, 0.27, 0.273],
      [0.3, 0.154, 0.161],
    ],
    24,
  );
  if (beard === 'full') {
    section(
      hair,
      0,
      0,
      0,
      [
        [-0.332, 0.105 * jaw, 0.126, 0.083],
        [-0.297, 0.178 * jaw, 0.194, 0.057],
        [-0.246, 0.251 * jaw, 0.241, 0.042],
        [-0.202, 0.277 * jaw, 0.266, 0.028],
        [-0.17, 0.283, 0.258, 0.02],
      ],
      24,
    );
  } else if (beard === 'chin') {
    oval(hair, 0, -0.264, 0.232, 0.095, 0.058, 0.042);
  }
  for (const s of [-1, 1]) {
    oval(skin, s * 0.314, -0.048, -0.018, 0.064, 0.086, 0.054);
    oval(tint(skin, 0.72), s * 0.338, -0.048, 0.011, 0.025, 0.045, 0.021);
    // White, iris, pupil and one shared light direction.
    oval(white, s * 0.128, -0.042, 0.278, 0.082, 0.063, 0.036, s * 0.13, s * 0.4);
    oval(eyes, s * 0.117, -0.04, 0.307, 0.041, 0.05, 0.017, 0, s * 0.38);
    oval(black, s * 0.114, -0.038, 0.317, 0.027, 0.04, 0.013, 0, s * 0.38);
    oval(white, s * 0.11 - 0.009, -0.023, 0.33, 0.011, 0.013, 0.006);
    oval(tint(hair, 0.58), s * 0.133, 0.022, 0.293, 0.111, 0.029, 0.023, s * brow, s * 0.45);
    if (freckles) {
      for (let i = 0; i < 4; i++) {
        const x = 0.126 + i * 0.022;
        const z = 0.016 + 0.292 * Math.sqrt(1 - (x / 0.31) ** 2);
        oval(tint(skin, 0.49), s * x, -0.114 + (i % 2) * 0.016, z, 0.009, 0.009, 0.007);
      }
    }
    if (beard === 'full') {
      oval(hair, s * 0.26, -0.149, 0.105, 0.042, 0.104, 0.056, -s * 0.43);
      oval(hair, s * 0.059, -0.15, 0.3, 0.068, 0.016, 0.015, -s * 0.21, s * 0.22);
    }
  }
  oval(skin, 0, -0.1, 0.305, 0.052 * jaw, 0.043, 0.047);
  const width = 0.108 + 0.06 * (jaw - 1);
  oval(black, 0, -0.181, 0.281, width, 0.038, 0.018, smile);
  oval(white, 0, -0.173, 0.287, width - 0.013, 0.021, 0.017, smile);
  hairstyle(face, profile, kit);
}

function hairstyle({ section, oval }, { hair, cut, band }, { trim, accent }) {
  const highlight = shine(hair);
  if (cut !== 'shaved') {
    section(
      hair,
      0,
      0,
      0,
      [
        [0.107, 0.337, 0.324],
        [0.216, 0.312, 0.302],
        [0.302, 0.233, 0.236],
        [0.342, 0.109, 0.134],
      ],
      24,
    );
    // Taper the back below the hairline.
    oval(hair, 0, 0.065, -0.204, 0.259, 0.191, 0.136);
    for (const s of [-1, 1]) oval(hair, s * 0.296, 0.084, -0.041, 0.042, 0.112, 0.14, -s * 0.12);
  }
  if (cut === 'highTop' || cut === 'crew') {
    const top = cut === 'highTop' ? 0.432 : 0.346;
    section(
      hair,
      0,
      0,
      0,
      [
        [0.167, 0.32, 0.312],
        [top - 0.081, 0.301, 0.285],
        [top - 0.024, 0.277, 0.254],
        [top, 0.217, 0.21],
      ],
      20,
    );
    for (let i = -2; i <= 2; i++)
      oval(i % 2 ? highlight : hair, i * 0.085, top - 0.012, 0.027, 0.06, 0.026, 0.175, 0, i * 0.08);
  }
  if (cut === 'sweep' || cut === 'part' || cut === 'waves') {
    const part = cut === 'part',
      wave = cut === 'waves';
    // Overlapping locks of varying lengths shape a side part or a raised quiff.
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) / 3,
        side = part && i < 2 ? -1 : 1;
      const y = 0.294 - (band ? 0.014 : 0.084) * t * t + (wave ? 0.029 * Math.sin(5 * i) : 0);
      oval(
        i % 3 === 1 ? highlight : hair,
        0.088 * (i - 3),
        y,
        0.11,
        0.096,
        0.112,
        0.208,
        -side * 0.51,
        t * 0.48,
      );
    }
    if (part) {
      oval(hair, 0.095, 0.241, 0.27, 0.192, 0.077, 0.066, -0.56, 0.18);
      oval(highlight, -0.187, 0.217, 0.201, 0.128, 0.05, 0.058, 0.64, -0.61);
    } else if (!wave) {
      oval(hair, 0.013, 0.324, 0.213, 0.208, 0.109, 0.124, -0.21);
      oval(highlight, -0.032, 0.353, 0.301, 0.147, 0.037, 0.033, -0.25);
    }
  }
  if (['round', 'curls', 'tight'].includes(cut)) {
    const wide = cut === 'round',
      short = cut === 'tight';
    const size = wide ? 0.137 : short ? 0.069 : 0.104;
    for (let row = 0; row < 2; row++) {
      const radius = row ? 0.145 : 0.269;
      const count = row ? 7 : 14;
      for (let j = 0; j < count; j++) {
        const a = ((j + 0.21 * row) * tau) / count;
        const h = (row ? 0.319 : 0.216) + (wide ? 0.048 : band ? 0.051 : 0) + 0.021 * Math.cos(j * 9);
        oval(
          j % 5 === 2 ? highlight : hair,
          radius * Math.sin(a),
          h,
          radius * Math.cos(a),
          size,
          size * 1.07,
          size,
        );
      }
    }
    oval(hair, 0, wide ? 0.38 : 0.323, 0, size * 1.24, size, size * 1.18);
  }
  if (cut === 'knot') {
    oval(hair, 0, 0.286, -0.213, 0.184, 0.145, 0.171);
    section(accent, 0, 0.341, -0.225, [
      [0, 0.137, 0.139],
      [0.041, 0.132, 0.131],
    ]);
    oval(hair, 0, 0.422, -0.236, 0.169, 0.127, 0.141);
    oval(highlight, 0.062, 0.461, -0.167, 0.079, 0.079, 0.063);
  }
  if (cut === 'crest') {
    for (let j = 0; j < 8; j++) {
      const a = (j - 4) * 0.345;
      oval(
        j % 3 === 0 ? highlight : hair,
        0,
        0.147 + 0.263 * Math.cos(a),
        0.295 * Math.sin(a),
        0.097,
        0.083,
        0.113,
      );
    }
  }
  if (cut === 'twists' || cut === 'braids') {
    const short = cut === 'twists';
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        x = Math.sin(a),
        z = Math.cos(a);
      const strand = j % 4 === 0 ? highlight : hair;
      oval(strand, 0.199 * x, 0.31, 0.193 * z, 0.069, 0.117, 0.108, -x * 0.5, a);
      if (short) {
        oval(
          strand,
          0.278 * x,
          0.282 + 0.033 * Math.cos(5 * j),
          0.276 * z,
          0.062,
          0.125,
          0.065,
          -x * 0.37,
          a,
        );
      } else if (z < 0.45) {
        for (let k = 0; k < 5; k++) {
          const r = 0.306 + 0.047 * Math.sin(k * 0.58);
          oval(strand, r * x, 0.203 - k * 0.073, r * z, 0.05, 0.078, 0.057, 0, a);
        }
      }
    }
    oval(hair, 0, 0.339, 0, 0.186, 0.065, 0.171);
  }
  if (band) {
    // Raised binding clears the hair, even when viewed from behind.
    section(
      trim,
      0,
      0,
      0,
      [
        [0.075, 0.35, 0.35],
        [0.09, 0.354, 0.353],
        [0.185, 0.351, 0.35],
        [0.194, 0.348, 0.343],
      ],
      32,
    );
    section(
      accent,
      0,
      0,
      0,
      [
        [0.145, 0.354, 0.354],
        [0.169, 0.354, 0.354],
      ],
      32,
    );
  }
}
