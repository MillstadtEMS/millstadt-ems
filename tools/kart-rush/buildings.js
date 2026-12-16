// Local architecture. All buildings share one paint atlas and one material.
// Front is +Z. Each prototype returns one static mesh suitable for batching.
import * as THREE from 'three';

const tiles = {
  brick: [0, 0, 4, 4],
  siding: [4, 0, 4, 4],
  roof: [8, 0, 4, 4],
  wood: [12, 0, 4, 4],
  window: [0, 4, 2, 2],
  shop: [2, 4, 3, 2],
  door: [5, 4, 1, 2],
  lancet: [6, 4, 1, 3],
  bay: [7, 4, 3, 3],
  flag: [10, 4, 2, 1],
  white: [10, 5, 1, 1],
  clock: [11, 5, 1, 1],
  panel: [12, 4, 4, 4],
  garage: [0, 6, 3, 2],
  loft: [3, 6, 2, 2],
  grille: [5, 6, 1, 2],
  tower: [0, 8, 8, 4],
  ems: [8, 8, 8, 1],
  police: [8, 9, 8, 1],
  grain: [8, 10, 6, 2],
  shield: [14, 10, 2, 2],
  insignia: [10, 6, 2, 2],
  stripes: [6, 7, 4, 1],
  diner: [0, 12, 5, 1],
  bakes: [5, 12, 5, 1],
  shoppe: [10, 12, 5, 1],
  ice: [0, 13, 5, 1],
  market: [5, 13, 5, 1],
  bike: [10, 13, 5, 1],
  hall: [0, 14, 8, 2],
  cornice: [8, 14, 8, 2],
};
const signNames = ['diner', 'bakes', 'shoppe', 'ice', 'market', 'bike'];
const signColors = ['#be3436', '#008e88', '#26477e', '#cd516a', '#327d43', '#c55722'];
const cream = '#fff5d9',
  white = '#fffdf1',
  ink = '#213b57';
let atlasMaterial;

function makeMaterial() {
  if (typeof document === 'undefined') return new THREE.MeshLambertMaterial({ vertexColors: true });
  const c = document.createElement('canvas');
  c.width = c.height = 2048;
  const g = c.getContext('2d');
  let seed = 21;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function tile(id, fill, draw) {
    const [x, y, w, h] = tiles[id].map((a) => a * 128);
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    rect(0, 0, w, h, fill);
    if (draw) draw(w, h);
    g.restore();
  }
  const rect = (x, y, w, h, f) => {
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
  };
  function poly(f, ...pts) {
    g.fillStyle = f;
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    g.fill();
  }
  function gradient(y, h, ...colors) {
    let a = g.createLinearGradient(0, y, 0, h + y);
    colors.forEach((co, i) => a.addColorStop(i / (colors.length - 1), co));
    return a;
  }
  function foil(w, h, x = 0, y = 0) {
    rect(x, y, w, h, gradient(y, h, '#19335a', '#326898', '#76b7d9'));
    poly('#d6f5ff3a', x, y + h * 0.5, x + w, y + h * 0.14, x + w, y + h * 0.42, x, y + h * 0.95);
    poly('#defaff36', x + w * 0.35, y + h, x + w, y + h * 0.6, x + w, y + h * 0.71, x + w * 0.56, y + h);
  }
  function print(str, x, y, size, maxW, col, font = 'Arial') {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = col;
    g.font = '900 ' + size + 'px ' + font;
    g.fillText(str, x, y, maxW);
  }
  tile('white', '#fff');
  tile('brick', '#dfdbd4', () => {
    for (let i = 0; i < 29; i++)
      for (let j = -1; j < 13; j++) {
        const x = j * 42 + (i % 2) * 21,
          y = i * 18;
        rect(x, y, 40, 16, '#fff');
        rect(x, y + 2, 40, 14, 'rgba(75,33,10,' + (0.02 + rand() * 0.12) + ')');
      }
    rect(0, 0, 512, 512, gradient(0, 512, '#182b4430', '#20395500', '#20395508', '#1e213e23'));
  });
  tile('siding', '#dedde2', () => {
    for (let i = 0; i < 23; i++)
      rect(0, i * 23, 512, 23, gradient(i * 23, 23, '#d2d5e1', '#f3f3f7', '#fff', '#fff'));
    rect(0, 0, 512, 72, gradient(0, 72, '#1927444d', '#19274400'));
  });
  tile('roof', '#cdccda', () => {
    for (let i = 0; i < 18; i++)
      for (let j = -1; j < 18; j++) {
        let x = j * 34 + (i % 2) * 17,
          y = i * 30;
        rect(x, y, 33, 28, '#fff');
        rect(x, y, 33, 27, 'rgba(20,12,30,' + rand() * 0.15 + ')');
      }
  });
  tile('wood', '#b5b5c3', () => {
    for (let i = 0; i < 20; i++) {
      rect(i * 27, 0, 25, 512, gradient(0, 512, '#c3c0cc', '#fff', '#f8f5ec', '#bdb9ba'));
      rect(i * 27, 0, 3, 512, '#ffffff6e');
    }
  });
  tile('window', cream, (w, h) => {
    rect(8, 8, 240, 240, '#c7c6bd');
    foil(w - 36, h - 36, 18, 18);
    rect(18, 18, 220, 16, '#15274742');
    rect(122, 12, 12, 236, white);
    rect(12, 111, 232, 14, white);
    rect(24, 24, 208, 5, '#fffaff52');
  });
  tile('shop', cream, () => {
    foil(360, 232, 12, 12);
    for (const x of [122, 256]) rect(x, 12, 9, 232, cream);
    rect(10, 68, 364, 9, cream);
    for (const x of [33, 168, 302]) {
      rect(x + 15, 14, 2, 23, ink);
      poly('#ffd172', x + 15, 32, x + 34, 49, x - 3, 49);
      rect(x + 11, 48, 9, 5, '#fffbd4');
    }
  });
  tile('door', cream, () => {
    rect(8, 7, 112, 249, ink);
    foil(92, 122, 18, 18);
    rect(18, 162, 92, 74, '#426182');
    rect(85, 151, 22, 6, '#ffcf66');
    rect(63, 18, 4, 122, '#eee');
    rect(18, 60, 92, 5, '#eee');
  });
  function arch(x, y, w, h, f) {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, Math.PI * 2);
    g.lineTo(x + w, y + h);
    g.lineTo(x, y + h);
    g.closePath();
    g.fill();
  }
  tile('lancet', '#b0583a', () => {
    arch(6, 9, 116, 375, cream);
    arch(16, 20, 96, 355, gradient(10, 380, ink, '#396495', '#318db0'));
    for (let y = 72; y < 365; y += 50) {
      for (const x of [42, 86]) {
        poly(y % 100 > 50 ? '#ffab4e' : '#e57950', x, y - 21, x + 17, y, x, y + 21, x - 17, y);
      }
      rect(15, y + 24, 96, 4, ink);
    }
    rect(62, 24, 5, 352, ink);
  });
  tile('grille', '#b0583a', () => {
    arch(8, 8, 112, 242, '#ffffed');
    arch(18, 20, 92, 220, '#263553');
    for (let i = 64; i < 232; i += 15) rect(18, i, 92, 6, '#ededdb');
  });
  tile('bay', '#e9f0ef', () => {
    for (let i = 0; i < 6; i++) {
      rect(0, i * 64 + 1, 384, 60, gradient(i * 64, 60, '#ccd2db', '#fff', '#ffffff', '#e5e7ea'));
      if (i === 2 || i === 3)
        for (let j = 0; j < 4; j++) {
          rect(8 + j * 94, 7 + i * 64, 86, 53, '#1b3352');
          foil(76, 42, 13 + j * 94, 12 + i * 64);
        }
    }
    rect(0, 374, 384, 10, ink);
  });
  tile('garage', cream, () => {
    for (let y = 0; y < 256; y += 52) {
      rect(0, y, 384, 3, '#c2bfb3');
      for (let x = 0; x < 384; x += 96) {
        rect(x + 9, y + 7, 78, 39, '#d6d4cc');
        rect(x + 12, y + 10, 72, 34, '#fffef7');
        if (y === 0) foil(72, 34, x + 12, y + 10);
      }
    }
  });
  tile('flag', '#fff', () => {
    for (let y = 0; y < 13; y += 2) rect(0, (y * 128) / 13, 256, 10, '#d82c3b');
    rect(0, 0, 112, 69, '#1d3e78');
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 6 - (y % 2); x++) rect(8 + x * 18 + (y % 2) * 9, 5 + y * 7, 4, 4, '#fff');
  });
  tile('panel', '#f9f5ed', () => {
    for (let x = 0; x < 512; x += 21) {
      rect(x + 2, 0, 3, 512, '#d3dae1');
      rect(x, 0, 2, 512, '#fff');
    }
  });
  tile('loft', '#a51e28', () => {
    for (let x = 0; x < 256; x += 23) rect(x, 0, 3, 256, '#7c1924');
    poly(cream, 0, 0, 24, 0, 256, 232, 256, 256, 232, 256, 0, 24);
    poly(cream, 0, 232, 232, 0, 256, 0, 256, 24, 24, 256, 0, 256);
    for (let x of [0, 242]) {
      rect(x, 0, 14, 256, cream);
      rect(0, x, 256, 14, cream);
    }
  });
  tile('stripes', '#ffd242', () => {
    for (let i = -1; i < 11; i++) poly(ink, i * 64, 0, i * 64 + 32, 0, i * 64 - 8, 128, i * 64 - 40, 128);
  });
  tile('insignia', white, () => {
    g.translate(128, 128);
    for (let i = 0; i < 3; i++) {
      g.rotate(Math.PI / 3);
      rect(-36, -115, 72, 230, '#1659b1');
    }
    g.rotate(Math.PI);
    rect(-5, -79, 10, 158, white);
    g.strokeStyle = white;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-19, -65);
    g.bezierCurveTo(66, -60, -53, -9, -13, 8);
    g.bezierCurveTo(37, 24, 33, 43, -8, 54);
    g.stroke();
  });
  tile('shield', ink, () => {
    poly('#f5be48', 128, 14, 226, 46, 218, 151, 190, 194, 128, 238, 66, 194, 38, 151, 30, 46);
    poly('#254877', 128, 28, 212, 57, 205, 149, 181, 183, 128, 221, 75, 183, 51, 149, 44, 57);
    print('★', 128, 126, 150, 170, '#ffd568');
  });
  tile('clock', cream, () => {
    g.translate(64, 64);
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI / 6);
      rect(-2, -51, 4, 11, ink);
    }
    g.rotate(0.9);
    rect(-3, -43, 6, 45, ink);
    g.rotate(-1.8);
    rect(-4, -31, 8, 35, ink);
  });
  tile('tower', '#cfdae1', (w, h) => {
    // Two opposing inscriptions. Riveted seams stagger across four rings.
    rect(0, 0, w, h, gradient(0, h, '#9aabba', '#d6dfe6', '#e0e6ec', '#d7dfe6', '#c4d0da'));
    for (let x = 0; x < w; x += 4) rect(x, 0, 3, h, 'rgba(68,78,87,' + rand() * 0.04 + ')');
    for (let y = 0; y < h; y += 128) {
      if (y) {
        rect(0, y, w, 1.25, '#24344560');
        for (let x = 0; x < w; x += 5) rect(x, y - 1.5, 1.6, 1.7, '#24344570');
      }
      for (let x = y % 256 ? 222 : 44; x < w; x += 352) {
        rect(x, y, 1.2, 128, '#24344539');
        for (let j = 1; j < 128; j += 5) rect(x - 1.4, y + j, 1.7, 1.7, '#24344560');
      }
    }
    // Hand-drawn details based on post-restoration views of both sides,
    // including the arched caption, lowercase m and crossed mill sails.
    const black = '#101924';
    const letters = 'VILLAGE OF',
      offsets = [-232, -191, -153, -103, -44, 20, 83, 0, 182, 241];
    for (let i = 0; i < letters.length; i++) {
      let dx = offsets[i];
      g.save();
      g.translate(512 + dx, 206 + dx * dx * 0.00059);
      g.rotate(dx * 0.00105);
      g.scale(1.57, 1);
      print(letters[i], 0, 0, 51, 42, black);
      g.restore();
    }
    g.fillStyle = black;
    function trace(d) {
      g.fill(new Path2D(d), 'evenodd');
    }
    trace(
      'M177 351L195 343L199 346L222 338L228 340L250 331L269 342V377H275L266 387L249 381V349Q248 342 235 346V377H241L232 386L217 380V354Q216 347 202 353V377H210L200 386L185 381V354Z',
    );
    trace('M290 341L305 333L317 340V378H324L314 386L296 380V344Z M290 320L304 316L312 324L297 328Z');
    trace('M343 302L362 296V378H373L361 386L343 380Z M389 290L407 282V378H416L407 388L389 380Z');
    trace(
      'M459 297V284Q457 274 478 268L490 277Q474 279 484 290L474 297L466 293Z M488 262L505 254H514L533 263L521 270L510 265L500 269Z M544 274L556 265Q568 265 582 258Q568 273 544 274Z',
    );
    trace(
      'M471 311C478 326 535 342 533 376L515 371L519 363L509 370Q459 372 448 386C439 399 465 402 492 383L512 394L539 385C575 352 528 331 504 312L517 305L508 299L486 310C503 325 551 342 544 362C538 342 501 321 481 306Z M457 390Q465 384 483 382Q468 393 457 390Z',
    );
    trace(
      'M467 295L477 301L509 282L475 264L469 267L432 241L448 236L486 257L481 261L514 279L546 262L541 258L575 239L586 247L550 267L546 264L519 282L547 299L551 296L585 319L573 327L539 304L543 301L514 285L482 304L484 307L439 325L424 316Z',
    );
    trace('M603 272L622 277V299H636V304H622V376L632 374L623 386L603 381V304H586V299H603Z');
    trace(
      'M665 331Q689 323 709 339L711 377H723L713 386L693 380L677 386C641 384 650 367 664 347C637 338 644 325 665 331Z M665 339Q688 331 691 353Z M675 352Q647 383 691 370V363Z',
    );
    trace(
      'M715 304L752 313L794 349L796 376L768 386L737 377L736 349L754 333Z M764 343L755 351L757 373Q768 379 776 371V355Z',
    );
    trace('M821 334L839 339V352H851V356H839V379H847L836 387L821 381V356H809V352H821Z');
  });
  function sign(id, str, bg, fg, sz) {
    tile(id, bg, (w, h) => {
      rect(8, 8, w - 16, h - 16, fg);
      rect(12, 12, w - 24, h - 24, bg);
      print(str, w / 2 + 1, h / 2 + 7, sz, w - 46, '#14182d5e');
      print(str, w / 2, h / 2 + 3, sz, w - 46, fg);
    });
  }
  sign('ems', 'MILLSTADT  AMBULANCE  SERVICE', '#b52b33', white, 70);
  sign('police', 'MILLSTADT  POLICE', ink, '#ffe295', 87);
  sign('grain', 'MILLSTADT   •   GRAIN', '#eee9ca', '#3c7248', 101);
  ['CORNER DINER', 'BAKERY', 'MAIN STREET', 'ICE CREAM', 'MARKET', 'BIKE SHOP'].forEach((text, i) =>
    sign(signNames[i], text, signColors[i], cream, 89),
  );
  sign('hall', 'VILLAGE OF MILLSTADT', '#246454', cream, 109);
  tile('cornice', white, () => {
    for (let i = 0; i < 19; i++) {
      rect(i * 54 + 8, 30, 40, 198, '#adb2c4');
      rect(i * 54 + 10, 4, 38, 142, '#fff');
    }
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshLambertMaterial({ map, vertexColors: true });
}

export function building(kind, variant = 0) {
  const v = (Math.abs(variant) | 0) % 6;
  const coords = [],
    tints = [],
    uvs = [];
  let co = new THREE.Color();
  // Atlas coordinates are in 128px units, with a gutter for filtering.
  function face(a, b, c, d, tint, tile = 'white', u0 = 0, u1 = 1, shade = 1) {
    const [x, y, w, h] = tiles[tile];
    co.set(tint);
    const gutter = tile === 'white' ? 0.44 : 0.032;
    function pt(p, u, bottom) {
      const q = bottom ? shade : 1;
      coords.push(...p);
      tints.push(co.r * q, co.g * q, co.b * q);
      uvs.push((x + gutter + (w - 2 * gutter) * u) / 16, 1 - (y + (bottom ? h - gutter : gutter)) / 16);
    }
    pt(a, u0, true);
    pt(b, u1, true);
    pt(c, d ? u1 : (u0 + u1) / 2, false);
    if (d) {
      pt(c, u1, false);
      pt(d, u0, false);
      pt(a, u0, true);
    }
  }
  function box(x, y, z, w, h, d, tint, tile = 'white', shade = 0.85) {
    const l = x - w / 2,
      r = x + w / 2,
      b = y - h / 2,
      t = y + h / 2,
      n = z - d / 2,
      f = z + d / 2;
    const a = [l, b, f],
      q = [r, b, f],
      c = [r, b, n],
      e = [l, b, n],
      A = [l, t, f],
      Q = [r, t, f],
      C = [r, t, n],
      E = [l, t, n];
    face(a, q, Q, A, tint, tile, 0, 1, shade);
    face(q, c, C, Q, tint, tile, 0, 1, shade);
    face(c, e, E, C, tint, tile, 0, 1, shade);
    face(e, a, A, E, tint, tile, 0, 1, shade);
    face(A, Q, C, E, tint);
    face(e, c, q, a, tint);
  }
  function plate(x, y, z, w, h, tile, tint = white, side = 0) {
    const a = (w / 2) * (side ? 0 : 1),
      b = (-w / 2) * side;
    face(
      [x - a, y - h / 2, z - b],
      [x + a, y - h / 2, z + b],
      [x + a, y + h / 2, z + b],
      [x - a, y + h / 2, z - b],
      tint,
      tile,
    );
  }
  function beam(a, b, w, tint) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b),
      v = end.clone().sub(start).normalize();
    const e = new THREE.Vector3(...(Math.abs(v.z) < 0.9 ? [0, 0, 1] : [1, 0, 0])).cross(v).normalize();
    const f = v.clone().cross(e);
    const ring = (p) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) =>
        p
          .clone()
          .addScaledVector(e, (i * w) / 2)
          .addScaledVector(f, (j * w) / 2)
          .toArray(),
      );
    const bot = ring(start),
      top = ring(end);
    for (let i = 0; i < 4; i++) face(bot[i], bot[(i + 1) % 4], top[(i + 1) % 4], top[i], tint);
    face(...top, tint);
    face(...bot.reverse(), tint);
  }
  function drum(x, y, z, r, R, h, tint, n = 16, tile = 'white', repeats = 1, caps = true, shade = 0.83) {
    const angle = (i) => ((i / n) * 2 - 1 / repeats) * Math.PI;
    const p = (i, u, t) => [x + Math.sin(angle(i)) * u, t, z + Math.cos(angle(i)) * u];
    for (let i = 0; i < n; i++) {
      const a = p(i, r, y),
        b = p(i + 1, r, y),
        c = p(i + 1, R, y + h),
        d = p(i, R, y + h);
      const u = ((i % (n / repeats)) * repeats) / n;
      face(a, b, c, d, tint, tile, u, u + repeats / n, shade);
      if (caps) {
        face(d, c, [x, y + h, z], null, tint);
        face(b, a, [x, y, z], null, tint);
      }
    }
  }
  // Traditional gable. The local ridge follows the Z axis unless rotated.
  function roof(x, y, z, w, d, rise, tint, wall, turn = false, trim = cream) {
    const p = (r, t, s) => (turn ? [x + s, y + t, z - r] : [x + r, y + t, z + s]);
    const a = w / 2,
      b = d / 2,
      m = a + 0.32,
      n = b + 0.32,
      drop = (-rise * 0.32) / a;
    for (const s of [-1, 1]) {
      face(p(-a * s, 0, b * s), p(a * s, 0, b * s), p(0, rise, b * s), null, wall, 'siding');
      const left = p(m * s, drop, n * s),
        right = p(m * s, drop, -n * s),
        far = p(0, rise, -n * s),
        near = p(0, rise, n * s);
      face(left, right, far, near, tint, 'roof');
      face(near, far, right, left, trim);
      beam(left, right, 0.21, trim);
      beam(left, near, 0.18, trim);
      beam(right, far, 0.18, trim);
    }
    beam(p(0, rise, -n), p(0, rise, n), 0.18, tint);
  }
  function windowFront(x, y, z, w = 1.45, h = 1.82, shutters = null) {
    box(x, y, z + 0.03, w + 0.15, h + 0.15, 0.16, '#865853');
    plate(x, y, z + 0.12, w, h, 'window');
    box(x, y - h / 2 - 0.08, z + 0.15, w + 0.34, 0.14, 0.27, cream);
    if (shutters) for (let s of [-1, 1]) box(x + s * (w / 2 + 0.28), y, z + 0.06, 0.39, h, 0.16, shutters, 'wood');
  }
  function windowsSide(w, y, start, step, count, style = 'window', ww = 1.38, hh = 1.7) {
    for (const s of [-1, 1])
      for (let i = 0; i < count; i++) {
        const z = start + i * step;
        plate((w / 2 + 0.035) * s, y, z, ww, hh, style, white, s);
        box((w / 2 + 0.075) * s, y - hh / 2 - 0.08, z, 0.18, 0.15, ww + 0.24, cream);
      }
  }
  function planter(x, z, span) {
    box(x, 0.29, z, span, 0.54, 0.86, '#ad583c', 'wood');
    box(x, 0.62, z, span + 0.17, 0.14, 0.96, '#e1885d');
    box(x, 0.93, z, span - 0.06, 0.5, 0.82, '#59b04b', 'white', 0.52);
    for (let s of [-1, 0, 1])
      box(x + span * 0.32 * s, 1.2, z + 0.1, 0.24, 0.22, 0.32, s === 0 ? '#fff58d' : '#ff6970');
  }
  function poleFlag(x, z) {
    box(x, 4.8, z, 0.105, 9.6, 0.105, '#b1bfcd');
    drum(x, 9.56, z, 0.15, 0.1, 0.24, '#ffca40', 7);
    for (let i = 0; i < 6; i++) {
      const p = (j, h) => [x + 0.51 * j, 9.32 + h - 0.18 * Math.sin(j * 0.9), z + 0.31 * Math.sin(j * 1.47)];
      const a = p(i, -1.63),
        b = p(i + 1, -1.63),
        c = p(i + 1, 0),
        d = p(i, 0);
      face(a, b, c, d, white, 'flag', i / 6, (i + 1) / 6);
      face(b, a, d, c, white, 'flag', (i + 1) / 6, i / 6);
    }
  }

  if (kind === 'store') {
    const brick = ['#cd7956', '#dfa87c', '#b44f42', '#f0cba5', '#c9764b', '#994a3f'][v],
      accent = signColors[v];
    const h = [8.6, 8.25, 9.3, 8.4, 8.8, 9.6][v],
      w = 11.65;
    box(0, h / 2, -0.45, w, h, 8.8, brick, 'brick', 0.68);
    box(0, 0.25, -0.45, w + 0.06, 0.5, 8.88, '#beab96', 'brick');
    box(0, h - 0.72, -0.45, w + 0.18, 0.3, 8.96, cream);
    box(0, h - 0.36, 4.035, w, 0.35, 0.19, '#a2553e');
    plate(0, h - 0.36, 4.16, w, 0.31, 'cornice', cream);
    box(0, h - 0.08, -0.45, w + 0.32, 0.26, 9.06, cream);
    if (v % 2 === 0) {
      box(0, h + 0.26, 3.59, 5, 0.6, 0.72, brick, 'brick');
      box(0, h + 0.64, 3.59, 5.2, 0.17, 0.86, cream);
      box(0, h + 0.38, 3.98, 3.2, 0.23, 0.1, cream);
    }
    for (const s of [-1, 1]) {
      box(s * 5.49, h / 2, 4.04, 0.57, h - 0.2, 0.21, brick, 'brick');
      box(s * 5.49, 0.43, 4.07, 0.68, 0.86, 0.38, cream);
      box(s * 3, 1.65, 4.04, 4, 2.68, 0.23, accent);
      plate(s * 3, 1.75, 4.18, 3.7, 2.12, 'shop');
      box(s * 3, 0.58, 4.14, 4.06, 0.18, 0.33, cream);
      for (const t of [1.25, 3.88]) {
        const yh = h - 0.95 - (h - 5.73) / 2;
        windowFront(s * t, yh, 3.97, 1.46, h - 5.93);
        box(s * t, h - 1.06, 4.1, 1.93, 0.2, 0.29, cream);
      }
    }
    windowsSide(w, h - 2.31, -3.11, 2.65, 3);
    windowsSide(w, 1.86, -3.11, 2.65, 3);
    box(0, 1.48, 4.04, 1.79, 2.96, 0.22, ink);
    plate(0, 1.43, 4.17, 1.49, 2.83, 'door');
    box(0, 4.31, 4.08, 10.48, 1.23, 0.3, accent);
    plate(0, 4.31, 4.26, 9.9, 1.18, signNames[v]);
    const n = v % 2 ? 13 : 17;
    for (let i = 0; i < n; i++) {
      const x = 10.45 * (i / n - 0.5),
        ex = x + 10.45 / n,
        col = i % 2 ? cream : accent;
      face([x, 3.14, 5.31], [ex, 3.14, 5.31], [ex, 3.78, 4.11], [x, 3.78, 4.11], col);
      face([x, 3.78, 4.11], [ex, 3.78, 4.11], [ex, 3.14, 5.31], [x, 3.14, 5.31], col);
      box((x + ex) / 2, 2.98, 5.31, ex - x, 0.34, 0.07, col);
    }
    for (const s of [-1, 1]) planter(4.79 * s, 4.81, 1.3);
  } else if (kind === 'house') {
    const siding = ['#ffdf94', '#a9d5d7', '#df886a', '#f0e8b0', '#c6d8fa', '#b7d094'][v];
    const accent = ['#366b83', '#284762', '#783c3c', '#57817d', '#3f5886', '#337566'][v];
    const roofColor = ['#4b6179', '#82463f', '#344965', '#637887', '#796257', '#745b5b'][v];
    const h = v % 2 ? 5.97 : 3.72;
    box(0, h / 2, -0.86, 11, h, 8.31, siding, v === 2 ? 'brick' : 'siding');
    box(0, 0.31, -0.86, 11.15, 0.62, 8.41, '#ae9381', 'brick');
    roof(0, h, -0.86, 8.31, 11, 2.56, roofColor, cream, true);
    box(-3.97, h + 1.33, 0, 1, 3.85, 1.04, '#aa5947', 'brick');
    box(-3.97, h + 3.24, 0, 1.23, 0.19, 1.24, cream);
    for (const s of [-1, 1]) {
      box(s * 5.44, h / 2, 3.27, 0.24, h, 0.2, cream);
      if (s === 1 && v % 3 === 1) {
        box(3.33, 1.43, 3.39, 3.79, 2.91, 0.22, accent);
        plate(3.33, 1.37, 3.52, 3.54, 2.73, 'garage');
      } else windowFront(s * 3.35, 1.91, 3.32, 1.94, 1.7, accent);
      if (h > 4) windowFront(s * 3.23, 4.65, 3.32, 1.55, 1.42, accent);
    }
    box(0, 1.64, 3.36, 1.68, 2.56, 0.2, accent);
    plate(0, 1.64, 3.48, 1.41, 2.52, 'door');
    windowsSide(11, 1.97, -3.45, 2.64, 3);
    if (h > 4) windowsSide(11, 4.6, -3.45, 2.64, 3, 'window', 1.31, 1.52);
    for (const s of [-1, 1]) {
      box(s * 1.14, 1.77, 4.89, 0.19, 2.69, 0.19, cream);
      box(s * 1.14, 0.84, 4.89, 0.37, 0.97, 0.37, accent);
    }
    box(0, 0.24, 4.14, 2.98, 0.48, 1.82, '#b69c83', 'brick');
    box(0, 0.115, 5.22, 2.4, 0.23, 0.46, '#cbbba1');
    box(0, 3.03, 4.32, 2.97, 0.2, 2.1, cream);
    roof(0, 3.11, 4.29, 2.78, 1.91, 0.91, roofColor, siding);
    planter(-3.63, 4.09, 2.55);
    if (v % 3 !== 1) planter(3.63, 4.09, 2.55);
  } else if (kind === 'barn') {
    const red = ['#d13930', '#b74934', '#ac3632'][v % 3],
      roofTint = '#455571';
    box(0, 2.14, 0, 10.9, 4.28, 9.82, red, 'wood');
    box(0, 0.26, 0, 11.07, 0.5, 9.97, '#988477', 'brick');
    for (let s of [-1, 1]) {
      const l = [5.75 * s, 4.04, 5.18 * s],
        r = [5.75 * s, 4.04, -5.18 * s],
        u = [3.24 * s, 7.43, 5.18 * s],
        q = [3.24 * s, 7.43, -5.18 * s];
      face(l, r, q, u, roofTint, 'panel');
      beam(l, r, 0.18, cream);
      beam(l, u, 0.2, cream);
      beam(r, q, 0.2, cream);
      face(
        [-5.45 * s, 4.28, 4.91 * s],
        [5.45 * s, 4.28, 4.91 * s],
        [3.17 * s, 7.41, 4.91 * s],
        [-3.17 * s, 7.41, 4.91 * s],
        red,
        'wood',
      );
      box(5.38 * s, 2.15, 4.88, 0.23, 4.29, 0.28, cream);
      plate(s * 1.29, 1.94, 4.97, 2.58, 3.88, 'loft');
      windowFront(s * 4, 2.66, 4.94, 1.17, 1.45);
    }
    roof(0, 7.41, 0, 6.37, 9.82, 1.63, roofTint, red);
    windowsSide(10.9, 2.6, -3.35, 2.28, 4);
    plate(0, 5.95, 4.975, 2.25, 2.18, 'loft');
    box(0, 9.54, 0, 1.63, 1.45, 1.63, cream, 'siding');
    plate(0, 9.6, 0.84, 0.73, 0.95, 'window');
    roof(0, 10.21, 0, 1.64, 1.64, 0.7, roofTint, red);
  } else if (kind === 'tower') {
    // Old Tin Man. The 164-foot overall height is documented. Proportions
    // of the 100,000-gallon bowl and four-stage frame are from photos.
    const steel = '#c3cfda',
      metal = '#94a4b5',
      light = '#dae4eb',
      legTop = 38.48,
      R = 3.35;
    drum(0, 0, 0, 0.47, 0.46, 35.44, steel, 16);
    drum(0, 0, 0, 0.74, 0.74, 0.66, '#9a9a99', 14);
    drum(0, 35.05, 0, 0.74, 0.81, 0.19, metal, 16);
    for (let y = 3.5; y < 35; y += 4.7) drum(0, y, 0, 0.49, 0.49, 0.072, metal, 16);
    function leg(i, y, across = 0, outward = 0) {
      const a = ((i + 0.5) * Math.PI) / 2,
        r = 6.82 - ((6.82 - R) * y) / legTop + outward;
      return [Math.sin(a) * r + Math.cos(a) * across, y, Math.cos(a) * r - Math.sin(a) * across];
    }
    for (let i = 0; i < 4; i++) {
      const [x, , z] = leg(i, 0);
      box(x, 0.43, z, 1.07, 0.86, 1.07, '#a6a4a0');
      box(x, 0.92, z, 0.85, 0.15, 0.85, metal);

      // Recessed web behind the lacing keeps the four posts distinct in the distance.
      beam(leg(i, 0.96, 0, -0.17), leg(i, legTop, 0, -0.17), 0.245, '#708298');
      for (const s of [-1, 1]) beam(leg(i, 0.95, s * 0.152), leg(i, legTop, s * 0.152), 0.082, steel);
      // Openwork steel lacing on each girder.
      for (let j = 0; j < 100; j++) {
        const y = 1 + (j * (legTop - 1)) / 100,
          t = y + 0.375,
          s = (j % 2 ? 1 : -1) * 0.15;
        const a = leg(i, y - 0.031, s),
          b = leg(i, y + 0.031, s),
          c = leg(i, t + 0.031, -s),
          d = leg(i, t - 0.031, -s);
        face(a, b, c, d, light);
        face(d, c, b, a, light);
      }
      for (let j = 0; j < 4; j++) {
        const y = 1 + (j * (legTop - 1)) / 4,
          h = y + (legTop - 1) / 4;
        if (j !== 3) beam(leg(i, h), leg(i + 1, h), 0.148, metal);
        beam(leg(i, y), leg(i + 1, h), 0.05, metal);
        beam(leg(i, h), leg(i + 1, y), 0.05, metal);
        beam(leg(i, h - 0.26), leg(i, h + 0.01), 0.355, metal);
      }
    }
    // Hemispherical belly and overhung gallery.
    let lastR = 0.5,
      lastY = 35.14;
    for (let i = 1; i <= 9; i++) {
      const r = R * Math.sin((i * Math.PI) / 18),
        y = legTop - R * Math.cos((i * Math.PI) / 18);
      const seam = (j, r, y) => [
        Math.sin((j * Math.PI) / 20) * r * 1.004,
        y - 0.008,
        Math.cos((j * Math.PI) / 20) * r * 1.004,
      ];
      for (let seg = 0; seg < 40; seg += 2)
        face(
          seam(seg - 0.03, lastR, lastY),
          seam(seg + 0.03, lastR, lastY),
          seam(seg + 0.03, r, y),
          seam(seg - 0.03, r, y),
          metal,
        );
      drum(0, lastY, 0, lastR, r, y - lastY, '#afbfcf', 40, 'white', 1, false, 0.965);
      lastR = r;
      lastY = y;
    }
    drum(0, legTop - 0.02, 0, 4.02, 4.02, 0.133, metal, 40);
    drum(0, 38.59, 0, R, R, 8.44, '#ffffff', 64, 'tower', 2, false, 0.96);
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12;
      box(3.97 * Math.sin(a), 39.09, 3.97 * Math.cos(a), 0.047, 1.03, 0.047, metal);
    }
    for (const y of [39.02, 39.56]) drum(0, y, 0, 3.99, 3.99, 0.057, metal, 48, 'white', 1, false);
    // Conical hat, rooftop vent, finial and side access ladder.
    drum(0, 46.99, 0, 3.78, 3.78, 0.079, metal, 40);
    drum(0, 47.06, 0, 3.78, 0.27, 2.14, steel, 40);
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      beam(
        [Math.sin(a) * 3.77, 47.08, Math.cos(a) * 3.77],
        [Math.sin(a) * 0.27, 49.2, Math.cos(a) * 0.27],
        0.023,
        metal,
      );
    }
    drum(0, 49.2, 0, 0.3, 0.28, 0.25, metal, 14);
    drum(0, 49.42, 0, 0.4, 0.37, 0.069, metal, 14);
    drum(0, 49.48, 0, 0.061, 0.061, 0.245, metal, 8);
    drum(0, 49.71, 0, 0.115, 0.15, 0.15, steel, 10);
    drum(0, 49.86, 0, 0.15, 0.066, 0.127, steel, 10);
    for (const s of [-1, 1]) {
      box(-3.95, 42.79, s * 0.23, 0.06, 8.52, 0.06, metal);
      beam([-3.95, 47.03, s * 0.23], [-0.55, 49.2, s * 0.23], 0.055, metal);
      for (let y of [39.5, 42.8, 46.92]) box(-3.65, y, s * 0.23, 0.68, 0.054, 0.05, metal);
    }
    for (let j = 0; j < 27; j++) box(-3.95, 38.8 + j * 0.31, 0, 0.038, 0.037, 0.45, metal);
    for (let j = 0; j < 12; j++) box(-3.83 + j * 0.291, 47.13 + j * 0.185, 0, 0.04, 0.04, 0.47, metal);
    for (let s of [-1, 1]) box(s * 2.63, 48.02, 0, 0.055, 0.72, 0.055, metal);
  } else if (kind === 'rocket') {
    // The red, white and blue open-frame climbing tower at Rocket Ship Park.
    const blue = '#2753bf',
      red = '#e02b35';
    drum(0, 0.003, 0, 3.71, 3.63, 0.079, '#956042', 22);
    drum(0, 0.054, 0, 0.1, 0.1, 8.35, blue, 8);
    for (const y of [1.58, 4.2, 6.84]) drum(0, y, 0, 1.21, 1.21, 0.14, white, 28);
    // The slide runs west-southwest from an opening in the middle deck.
    const angle = (-9 * Math.PI) / 22;
    const slide = (d, y, side) => [
      d * Math.sin(angle) + side * Math.cos(angle),
      y,
      d * Math.cos(angle) - side * Math.sin(angle),
    ];
    for (let i = -22; i < 22; i++) {
      const a = (i * Math.PI) / 22;
      const p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
      const opening = Math.abs(i + 9) <= 2;
      beam(p(1.18, 1.53), p(1.18, opening ? 4.28 : 6.9), 0.069, white);
      if (opening) beam(p(1.18, 5.88), p(1.18, 6.9), 0.069, white);
      beam(p(1.18, 6.9), p(0.49, 9.75), 0.069, white);
    }
    beam(slide(1.08, 5.88, -0.5), slide(1.08, 5.88, 0.5), 0.09, white);
    const chute = [
      [1.04, 4.34],
      [1.52, 4.29],
      [5.76, 0.76],
      [6.25, 0.52],
      [7.06, 0.39],
    ];
    for (let i = 1; i < chute.length; i++) {
      const [d, y] = chute[i - 1],
        [end, h] = chute[i];
      const panel = [slide(d, y, -0.42), slide(d, y, 0.42), slide(end, h, 0.42), slide(end, h, -0.42)];
      face(...panel, '#7588a2');
      face(...panel.reverse(), '#d5e7f2');
      for (const side of [-0.42, 0.42]) {
        beam(slide(d, y + 0.06, side), slide(end, h + 0.06, side), 0.14, '#a6bac9');
        beam(slide(d, y + 0.15, side), slide(end, h + 0.15, side), 0.06, red);
      }
    }
    for (const side of [-0.39, 0.39]) {
      beam(slide(5.76, 0.76, side), slide(5.76, -0.07, side), 0.075, '#8599aa');
      beam(slide(1.1, 4.99, side), slide(1.67, 4.98, side), 0.055, red);
      beam(slide(1.67, 4.98, side), slide(2.12, 3.93, side), 0.055, red);
    }
    // The low swing set beside the rocket shares its mesh and material.
    beam([3.7, 3.1, -6.5], [10.1, 3.1, -6.5], 0.13, red);
    for (const x of [3.8, 6.9, 10])
      for (const s of [-1, 1]) beam([x, 3.1, -6.5], [x, -0.07, -6.5 + s * 1.2], 0.098, white);
    for (const x of [4.6, 6.1, 7.7, 9.2]) {
      for (const s of [-1, 1]) {
        beam([x + s * 0.4, 3.1, -6.5], [x + s * 0.31, 0.64, -6.5], 0.029, '#495469');
        beam([x + s * 0.31, 0.64, -6.5], [x, 0.54, -6.5], 0.095, '#273142');
      }
      drum(x, -0.06, -6.5, 0.69, 0.69, 0.063, '#ad754e', 12);
    }
    for (const s of [-1, 1]) box(s * 0.39, 3.49, 0, 0.091, 6.9, 0.091, blue);
    for (let i = 0; i < 21; i++) box(0, 0.26 + i * 0.32, 0, 0.83, 0.077, 0.077, blue);
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * Math.PI) / 2;
      const p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
      const pts = [p(1.16, 0.62), p(2.32, 0.07), p(1.16, 3.78)];
      face(...pts, null, red);
      face(...pts.reverse(), null, red);
      for (let j = 0; j < 3; j++) beam(pts[j], pts[(j + 1) % 3], 0.1, red);
      beam(p(1.13, 0.61), p(1.13, 0.04), 0.088, red);
    }
    for (let i = 0; i < 6; i++) {
      const radius = (t) => 0.503 * Math.sqrt(Math.max(0, 1 - (t * t) / 36));
      drum(0, 9.72 + i * 0.118, 0, radius(i), Math.max(0.008, radius(i + 1)), 0.12, red, 18, 'white', 1, i === 0);
    }
  } else if (kind === 'cityhall') {
    const brick = '#be5844',
      copper = '#28847d';
    box(0, 3.74, -0.43, 14.27, 7.48, 9.12, brick, 'brick');
    box(0, 0.33, -0.43, 14.43, 0.66, 9.27, '#b5a597', 'brick');
    box(0, 7.35, -0.43, 14.63, 0.28, 9.45, cream);
    roof(0, 7.48, -0.43, 9.12, 14.27, 2.37, copper, brick, true);
    for (let s of [-1, 1]) {
      for (let x of [2.81, 5.61]) {
        windowFront(x * s, 1.87, 4.16, 1.44, 2);
        windowFront(x * s, 5.62, 4.16, 1.35, 1.92);
      }
      plate(0.69 * s, 1.56, 4.2, 1.37, 3.11, 'door');
      box(1.66 * s, 1.77, 5.03, 0.25, 3.62, 0.25, cream);
    }
    windowsSide(14.27, 1.97, -3.18, 2.74, 3);
    windowsSide(14.27, 5.62, -3.18, 2.74, 3);
    box(0, 3.54, 4.67, 4.17, 0.31, 1.73, copper);
    box(0, 4.02, 5.38, 6.62, 0.91, 0.39, copper);
    plate(0, 4.02, 5.59, 6.5, 0.89, 'hall');
    windowFront(0, 5.78, 4.16, 1.39, 1.65);
    box(0, 10.31, -0.47, 2.74, 2.96, 2.74, cream, 'siding');
    plate(0, 10.71, 0.924, 1.68, 1.68, 'clock');
    for (let s of [-1, 1]) plate(1.39 * s, 10.71, -0.44, 1.68, 1.68, 'clock', white, s);
    box(0, 11.71, -0.47, 3.08, 0.23, 3.08, cream);
    drum(0, 11.8, -0.47, 2.19, 0.11, 1.31, copper, 4);
    drum(0, 13.05, -0.47, 0.11, 0.03, 0.97, '#eeab35', 8);
    poleFlag(-7.46, 4.85);
  } else if (kind === 'ems') {
    // Millstadt Ambulance Service's two bays and offset entrance.
    box(0, 2.94, -0.51, 15.12, 5.88, 8.77, '#e9d5b6', 'brick');
    box(0, 1.35, -0.51, 15.23, 0.21, 8.86, '#a44f43', 'brick');
    box(0, 0.2, -0.51, 15.25, 0.39, 8.91, '#827675');
    roof(0, 5.88, -0.51, 8.77, 15.12, 2.19, '#686471', cream, true);
    for (const x of [-0.45, 4.62]) {
      box(x, 2.14, 3.987, 4.35, 4.32, 0.34, '#934439', 'brick');
      box(x, 2.11, 4.15, 4.09, 4.18, 0.1, ink);
      plate(x, 2.02, 4.24, 3.91, 4.04, 'bay');
      box(x, 4.24, 4.08, 4.72, 0.21, 0.32, '#af6151', 'brick');
      for (const s of [-1, 1]) {
        box(x + 2.07 * s, 0.74, 4.22, 0.18, 1.48, 0.13, '#eabb50');
        plate(x + 2.07 * s, 0.74, 4.31, 0.18, 1.48, 'stripes');
      }
    }
    box(-5.31, 1.67, 4.24, 3.76, 3.33, 1.06, cream, 'brick');
    roof(-5.31, 3.33, 4.22, 3.76, 1.19, 0.95, '#5c5764', white);
    plate(-5.31, 1.39, 4.82, 1.49, 2.78, 'door');
    for (const s of [-1, 1]) plate(-5.31 + s * 1.24, 1.77, 4.81, 0.75, 1.77, 'window');
    box(0.03, 5.05, 4.04, 13.3, 1.3, 0.36, '#862a28');
    plate(0.08, 5.05, 4.24, 10.7, 1.28, 'ems');
    for (const s of [-1, 1]) plate(0.05 + s * 5.99, 5.05, 4.24, 1.27, 1.27, 'insignia');
    for (const s of [-1, 1]) {
      box(7.43 * s, 2.41, -0.47, 0.57, 1.54, 5.13, white);
      plate(7.76 * s, 2.41, -0.47, 1.51, 1.51, 'insignia', white, s);
    }
    poleFlag(-7.63, 5.03);
  } else if (kind === 'police') {
    const gold = '#edc474',
      brick = '#b66548';
    box(0, 2.17, -0.55, 15, 4.34, 8.31, brick, 'brick');
    box(0, 0.42, -0.55, 15.18, 0.84, 8.4, cream, 'brick');
    box(0, 4.12, -0.55, 15.6, 0.51, 8.7, ink);
    box(0, 4.4, -0.55, 15.82, 0.16, 8.89, gold);
    box(0, 2.83, 1.71, 5.81, 5.66, 5.55, '#ead0ad', 'brick');
    box(0, 5.65, 1.71, 6.14, 0.18, 5.8, cream);
    roof(0, 5.71, 1.71, 6.11, 5.8, 1.95, ink, cream);
    for (const s of [-1, 1]) {
      for (const x of [4.15, 6.23]) windowFront(s * x, 2.13, 3.64, 1.6, 2.27);
      box(2.56 * s, 1.75, 4.63, 0.45, 3.5, 0.56, white);
      box(2.56 * s, 0.46, 4.63, 0.78, 0.92, 0.79, ink);
      plate(s * 0.71, 1.59, 4.56, 1.4, 3.05, 'door');
      planter(5.28 * s, 4.38, 3.39);
    }
    box(0, 3.44, 4.55, 6.58, 0.4, 1.68, ink);
    box(0, 3.28, 4.55, 6.67, 0.13, 1.73, gold);
    box(0, 4.52, 4.59, 9.73, 1.47, 0.29, ink);
    plate(0, 4.52, 4.77, 7.04, 1.27, 'police');
    for (const s of [-1, 1]) plate(s * 4.08, 4.52, 4.77, 1.26, 1.26, 'shield');
    windowsSide(15, 2.17, -3.78, 2.65, 3);
    poleFlag(-7.33, 5.07);
  } else if (kind === 'church') {
    const brick = '#b95f42',
      slate = '#8593a6';
    box(0, 3.88, -0.82, 9.2, 7.76, 11.78, brick, 'brick');
    box(0, 0.38, -0.82, 9.39, 0.76, 11.88, '#b39783', 'brick');
    roof(0, 7.76, -0.82, 9.2, 11.78, 4.69, slate, brick, false, '#c5dccb');
    for (const s of [-1, 1]) {
      box(s * 4.58, 7, -0.82, 0.27, 0.19, 11.76, '#8f493d');
      for (let i = 0; i < 5; i++) {
        const z = -6.45 + i * 2.82;
        box(s * 4.62, 3.85, z, 0.47, 7.7, 0.41, '#af563a', 'brick');
        box(s * 4.62, 6.22, z, 0.52, 0.18, 0.5, cream);
      }
      plate(3.24 * s, 4.02, 5.11, 1.61, 4.67, 'lancet');
      box(3.24 * s, 1.66, 5.16, 1.8, 0.18, 0.28, white);
    }
    windowsSide(9.2, 4.02, -5.04, 2.82, 4, 'lancet', 1.51, 4.67);
    box(0, 6.75, 4.88, 3.81, 13.5, 3.95, brick, 'brick');
    box(0, 9.57, 4.88, 4.03, 0.25, 4.14, cream);
    box(0, 13.29, 4.88, 4.18, 0.3, 4.28, cream);
    box(0, 13.53, 4.88, 4.32, 0.21, 4.44, slate);
    plate(0, 5.97, 6.89, 1.68, 4.39, 'lancet');
    plate(0, 11.46, 6.89, 1.43, 2.56, 'grille');
    for (const s of [-1, 1]) {
      plate(s * 1.94, 11.46, 4.88, 1.43, 2.56, 'grille', white, s);
      plate(s * 0.61, 1.51, 6.89, 1.2, 3.01, 'door');
    }
    box(0, 3.12, 6.86, 2.82, 0.24, 0.75, cream);
    drum(0, 13.62, 4.88, 2.06, 1.81, 0.58, slate, 8);
    drum(0, 14.19, 4.88, 1.8, 1.04, 4.04, '#bdc9d2', 8, 'panel');
    drum(0, 18.23, 4.88, 1.06, 0.97, 0.92, '#4c6175', 8);
    drum(0, 19.14, 4.88, 1.09, 0.087, 5.28, '#e2ebee', 8);
    box(0, 24.89, 4.88, 0.13, 1.71, 0.13, '#f5c54b');
    box(0, 25.04, 4.88, 0.98, 0.13, 0.13, '#f5c54b');
  } else if (kind === 'mill') {
    for (const s of [-1, 1]) {
      const x = 5.05 * s,
        r = 2.63;
      drum(x, 0, 0.42, r, r, 11.76, '#e5e9eb', 24, 'panel', 4);
      for (let i = 0; i < 10; i++)
        drum(x, 1.1 + i * 1.16, 0.42, r + 0.04, r + 0.04, 0.086, '#8492a0', 24, 'white', 1, false);
      drum(x, 11.74, 0.42, 2.77, 0.33, 1.64, '#94a1b1', 24);
      drum(x, 13.35, 0.42, 0.34, 0.34, 0.49, ink, 9);
      beam([0, 17.58, 0.42], [x, 13.57, 0.42], 0.28, '#637b82');
    }
    box(0, 9.26, -0.35, 4.78, 18.52, 5.8, '#e8dbc6', 'panel');
    box(0, 18.46, -0.35, 5.04, 0.48, 6.11, '#3b7169');
    box(0, 19.97, -0.35, 5.77, 2.7, 6.38, '#f0dabe', 'siding');
    roof(0, 21.31, -0.35, 5.77, 6.38, 1.42, '#43746e', cream);
    for (const s of [-1, 1]) windowFront(s * 1.33, 19.9, 2.86, 1.67, 1.82);
    box(0, 15.43, 2.68, 8.1, 2.41, 0.39, cream);
    plate(0, 15.43, 2.91, 7.97, 2.26, 'grain');
    box(0, 2.08, 3.55, 7.36, 4.16, 2.99, '#b5664f', 'wood');
    roof(0, 4.16, 3.55, 7.36, 2.99, 1.78, '#43746e', '#b5664f');
    plate(0, 1.68, 5.08, 4.98, 3.37, 'garage');
  } else throw new RangeError('Unknown building ' + kind);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  geometry.computeVertexNormals();
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, (atlasMaterial ??= makeMaterial()));
  mesh.receiveShadow = mesh.castShadow = true;
  group.name = 'Millstadt ' + kind;
  group.add(mesh);
  return group;
}
