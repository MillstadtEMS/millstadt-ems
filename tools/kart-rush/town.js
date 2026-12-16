import * as T from 'three';
import { building } from './buildings.js';
import { prop } from './props.js';
import { landmarks } from './routes.js';
import { streets } from './streets.js';
import { xy, random } from './race.js';

const TAU = 2 * Math.PI,
  sides = [-1, 1];
export const sites = landmarks.map((a) => ({ ...a, ...xy(a.lon, a.lat) }));
const palette = [
  ['#168afa', '#c3edff', '#fffce6', '#8dce54', '#fc384a'],
  ['#1588e1', '#f7f1cf', '#ffefc3', '#8acd52', '#147ce7'],
  ['#348cd9', '#ffdfb2', '#ffdfaa', '#caaf4d', '#ff6b19'],
  ['#5979ed', '#ffc7bf', '#ffdbbd', '#79b956', '#8c51e8'],
  ['#332b97', '#ff9975', '#ffb375', '#6c9d59', '#e62b66'],
];
export function tex(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function noise(c, w, h) {
  const rng = random(312);
  c.fillStyle = '#525972';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 72000; i++) {
    c.fillStyle = i % 2 ? '#fffff61a' : '#000e2724';
    c.fillRect(rng() * w, rng() * h, 1 + rng() * 2, rng() * 2 + 1);
  }
  for (const x of [0.14, 0.32, 0.66, 0.84]) {
    const grad = c.createLinearGradient((x - 0.07) * w, 0, (x + 0.07) * w, 0);
    grad.addColorStop(0, '#00051f00');
    grad.addColorStop(0.5, '#00051f30');
    grad.addColorStop(1, '#00051f00');
    c.fillStyle = grad;
    c.fillRect((x - 0.07) * w, 0, 0.14 * w, h);
  }
  c.fillStyle = '#fffcdb';
  for (const x of [36, 470]) c.fillRect(x, 0, 6, h);
  c.fillStyle = '#fff2ae';
  c.fillRect(252, 0, 8, h * 0.47);
}
function pad(c, w, h) {
  c.fillStyle = '#fafffa';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#055dbe';
  c.fillRect(7, 5, w - 14, h - 10);
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(w / 2, 90 + i * 81);
    c.fillStyle = ['#fbfcff', '#7bfcff', '#14caff'][i];
    c.beginPath();
    for (let [x, y] of [
      [-110, 0],
      [0, -73],
      [110, 0],
      [110, 44],
      [0, -28],
      [-110, 44],
    ])
      c.lineTo(x, y);
    c.fill();
    c.restore();
  }
}
function check(c, w, h) {
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#11152e';
  const a = w / 28;
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 4; j++) if ((i + j) % 2 === 1) c.fillRect(i * a, (j * h) / 4, a, h / 4);
}
function sign(c, w, h, word, color = '#17275e', fg = '#fff') {
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  c.fillStyle = fg;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'italic 900 ' + Math.floor(h * 0.74) + 'px "Block",Arial';
  c.fillText(word, w * 0.5, h * 0.56, w * 0.94);
}
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry();
function mesh(parent, g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.scale.set(sx, sy, sz);
  parent.add(o);
  return o;
}
const models = new Map();
function get(kind, v) {
  const key = kind + v;
  if (!models.has(key))
    models.set(
      key,
      ['house', 'store', 'tower', 'barn', 'church', 'mill', 'police', 'ems', 'rocket', 'cityhall'].includes(kind)
        ? building(kind, v).children[0]
        : prop(kind, v),
    );
  return models.get(key);
}
export function daylight(scene, index, shadows) {
  const [top, fog, sun] = palette[index],
    late = index === 4;
  const hemi = new T.HemisphereLight(late ? 0xdfe2ff : 0xfffeff, late ? 0xb595ce : 0xccbfed, late ? 1.48 : 1.92);
  const key = new T.DirectionalLight(sun, late ? 1.81 : 2.32);
  key.position.set(-42, 61, -32);
  key.castShadow = shadows;
  if (shadows) {
    Object.assign(key.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 0.3, far: 170 });
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.normalBias = 0.042;
    key.shadow.bias = -0.00042;
    key.shadow.radius = 2;
  }
  scene.add(hemi, key, key.target);
  scene.fog = new T.Fog(fog, 54, 246);
  scene.background = new T.Color(fog);
  const sky = new T.Mesh(
    new T.SphereGeometry(390, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new T.Color(top) },
        bottomColor: { value: new T.Color(fog) },
        sunColor: { value: new T.Color(sun) },
      },
      vertexShader:
        'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 pos;uniform vec3 topColor,bottomColor,sunColor;
  void main(){
   vec3 n=normalize(pos);
   float d=max(dot(n,normalize(vec3(-.6,.38,-.5))),0.);
   vec3 c=mix(bottomColor,topColor,smoothstep(-.04,.53,n.y));
   c=mix(c,sunColor,pow(d,17.)*.5)+sunColor*(.63*pow(d,200.)+1.4*smoothstep(.996,.9965,d));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
  );
  sky.renderOrder = -20;
  scene.add(sky);
  return (camera, p) => {
    sky.position.copy(camera.position);
    const x = Math.round(p.x),
      z = Math.round(p.z);
    key.target.position.set(x, 0, z);
    key.position.set(x - 42, 61, z - 32);
  };
}
export function makeTown(scene, road, shadow = true) {
  const { index, length, at, points } = road;
  const [, , , grass, highlight] = palette[index];
  const light = daylight(scene, index, shadow),
    rng = random(7109 + index),
    park = index === 1,
    autumn = index === 2;
  const mats = new Map(),
    paint = (color, lit = true) => {
      let key = color.uuid || color;
      key += lit ? 'y' : 'n';
      if (!mats.has(key))
        mats.set(
          key,
          new (lit ? T.MeshLambertMaterial : T.MeshBasicMaterial)(color.isTexture ? { map: color } : { color }),
        );
      return mats.get(key);
    };
  const batch = new Map(),
    proxy = new T.Object3D();
  function put(g, m, x, y, z, yaw = 0, sx = 1, sy = 1, sz = 1, cast = true) {
    const key = g.uuid + m.uuid + (cast ? 'C' : '') + Math.floor(x / 165) + '/' + Math.floor(z / 165);
    proxy.position.set(x, y, z);
    proxy.rotation.set(0, yaw, 0);
    proxy.scale.set(sx, sy, sz);
    proxy.updateMatrix();
    if (!batch.has(key)) batch.set(key, { g, m, cast, list: [] });
    batch.get(key).list.push(proxy.matrix.clone());
  }
  function model(kind, p, yaw, v = 0, size = 1, y = 0) {
    const { geometry, material } = get(kind, v);
    put(geometry, material, p.x, y, p.z, yaw, size, size, size);
  }
  const floor = mesh(scene, plane, paint(grass), 0, -0.075, 0, 5100, 5100);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const paved = paint(0x828996);
  for (const [x, z, b, d] of streets)
    put(
      cube,
      paved,
      (x + b) / 2,
      -0.06,
      (z + d) / 2,
      Math.atan2(b - x, d - z),
      8,
      0.052,
      Math.hypot(b - x, d - z) + 3,
      false,
    );
  const asphalt = tex(512, 512, noise);
  asphalt.wrapT = T.RepeatWrapping;
  // All ribbons share the exact centerline used for physics, with no seams at the finish.
  function strip(l, r, y, h, mat, period = 0, alternate = null) {
    const n = Math.ceil(length / 1.25),
      pos = [],
      uv = [],
      colors = [],
      white = new T.Color(0xfffdf0),
      painted = new T.Color(alternate || 0xffffff);
    for (let i = 0; i < n; i++) {
      let s = (i / n) * length,
        t = ((i + 1) / n) * length;
      let a = at(s, l),
        b = at(s, r),
        c = at(t, l),
        d = at(t, r);
      const col = Math.floor(s / 3.75) % 2 ? white : painted;
      for (const [pt, height, u, dist] of [
        [a, y, 0, s],
        [b, h, 1, s],
        [c, y, 0, t],
        [b, h, 1, s],
        [d, h, 1, t],
        [c, y, 0, t],
      ]) {
        pos.push(pt.x, height, pt.z);
        uv.push(u, period ? dist / period : 0);
        if (alternate) colors.push(col.r, col.g, col.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (alternate) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    mat.side = T.DoubleSide;
    g.computeVertexNormals();
    const obj = mesh(scene, g, mat);
    obj.receiveShadow = true;
    return obj;
  }
  strip(-7.65, 7.65, 0, 0, paint(asphalt), 12);
  const chalk = new T.MeshLambertMaterial({ vertexColors: true }),
    rail = chalk.clone();
  for (const side of sides) {
    strip(7.09 * side, 7.64 * side, 0.014, 0.12, chalk, 0, highlight);
    strip(7.64 * side, 10.65 * side, 0.12, 0.12, paint(0xd2ced0));
    strip(7.64 * side, 7.84 * side, 0.1, 0.76, rail, 0, index === 0 ? '#1752a1' : highlight);
    strip(7.84 * side, 8.23 * side, 0.76, 0.76, rail, 0, index === 0 ? '#1752a1' : highlight);
    strip(8.23 * side, 8.33 * side, 0.76, 0.1, rail, 0, index === 0 ? '#1752a1' : highlight);
  }
  // Building footprints respect the actual side streets and rounded race course.
  const taken = [],
    grid = new Map();
  for (const [x, z, b, d] of streets) {
    const n = Math.ceil(Math.hypot(b - x, d - z) / 5);
    for (let i = 0; i <= n; i++) {
      const u = x + ((b - x) * i) / n,
        v = z + ((d - z) * i) / n,
        key = Math.floor(u / 20) + '/' + Math.floor(v / 20);
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push({ x: u, z: v });
    }
  }
  const close = (a, b, r) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < r * r;
  function onStreet(p, r) {
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const list = grid.get(Math.floor(p.x / 20) + i + '/' + (Math.floor(p.z / 20) + j));
        if (list && list.some((a) => close(p, a, r))) return true;
      }
    return false;
  }
  function nearRoad(p, r) {
    for (let j = 0; j < points.length; j += 4) if (close(points[j], p, r)) return true;
    return false;
  }
  function overlaps(p, r) {
    return taken.some((a) => close(p, a, r + a.radius));
  }
  for (const a of sites) {
    const kind = a.type;
    if (kind === 'lake') {
      const water = mesh(scene, new T.CircleGeometry(1, 40), paint('#46b8e4'), a.x, -0.055, a.z, 36, 21);
      water.rotation.x = -Math.PI / 2;
      taken.push({ ...a, radius: 34 });
      continue;
    }
    if (kind === 'park' || kind === 'downtown') continue;
    const face = kind === 'tower' ? 0.18 : kind === 'ems' || kind === 'police' ? Math.PI : 0;
    // Enlarge the open frame for a readable silhouette at race speed. Leave room for the slide.
    const size = kind === 'rocket' ? 1.5 : 1;
    model(kind, a, face, 0, size);
    taken.push({ ...a, radius: kind === 'tower' ? 16 : 11 * size });
  }

  // Leave the sightline across the Parkview bend open on the playground side.
  const parkApproach = (s) => park && s >= 128 && s <= 260;
  for (const side of sides) {
    let lastShop = -1;
    for (let s = 0; s < length; s += 16) {
      const q = at(s),
        angle = q.yaw - (Math.PI / 2) * side,
        v = Math.floor(rng() * 6);
      const onCorner = Math.abs(q.k) > 0.004 && Math.sign(q.k) === side;
      const festiv = s < 55 || s > length - 36;
      const center = sites.some((a) => a.type === 'downtown' && close(q, a, 150)),
        country = index >= 3 && !center;
      const lawn = (park && s < 430) || (index === 3 && s < 255 && side < 0);
      const kind = festiv
        ? v % 3
          ? 'grandstand'
          : 'tent'
        : center || (index === 0 && v % 3)
          ? 'store'
          : country && v === 4
            ? 'barn'
            : 'house';
      const spot = at(s, side * (festiv ? 13.7 : kind === 'store' ? 16.7 : 19.5 + rng() * 4));
      if (
        !lawn &&
        !onCorner &&
        !overlaps(spot, 7) &&
        !onStreet(spot, festiv ? 5 : 9) &&
        !nearRoad(spot, festiv ? 11 : 15) &&
        (!country || rng() > 0.46)
      ) {
        const variant = kind === 'store' && lastShop === v ? (v + 1 + ((s / 16) % 5)) % 6 : v;
        if (kind === 'store') lastShop = variant;
        model(kind, spot, angle, variant);
        taken.push({ ...spot, radius: 7 });
      }
      const decor = at(s, side * 9.45);
      const playground = side < 0 && parkApproach(s);
      if (playground) model('flowers', decor, angle, v, 1, 0.11);
      else if (s % 48 === 0) model('lamp', decor, angle, 0, 1, 0.11);
      else if (festiv || s % 64 === 0) model('flag', decor, angle, v % 3, 1, 0.11);
      else if (v === 2) model('hydrant', decor, angle, 0, 1, 0.11);
      else if (v % 2) model('flowers', decor, angle, v, 1, 0.11);
      for (let j = 0; j < 3; j++) {
        const a = at(s + 4 + rng() * 6, side * ([12, 30, 58][j] + rng() * [0.6, 17, 37][j]));
        if (j === 0 && (festiv || playground)) continue;
        if (nearRoad(a, 11) || overlaps(a, 2.4) || onStreet(a, 5)) continue;
        if (j === 0 && rng() < 0.46) model('hedge', a, angle, v % 2, 1.1);
        else
          model(
            rng() > 0.82 ? 'pine' : 'tree',
            a,
            angle + rng() * 5,
            autumn ? 4 + (v % 3) : v % 4,
            0.7 + rng() * 0.66,
          );
      }
    }
  }
  for (const [s, l, kind] of [
    [0.47, 48, 'church'],
    [0.69, -62, 'mill'],
    [0.25, 55, 'barn'],
  ]) {
    const a = at(length * s, l);
    if (!nearRoad(a, 17) && !overlaps(a, 10) && !onStreet(a, 9))
      model(kind, a, a.yaw - (Math.sign(l) * Math.PI) / 2, 0);
  }
  for (let j = 0; j < 7; j++) {
    const p = at((length * (j + 0.06)) / 7, (j % 2 ? 1 : -1) * (42 + rng() * 74));
    model('balloon', p, rng() * 6, j % 4, 0.8 + rng() * 0.6, 21 + rng() * 29);
  }
  const cloud = new T.IcosahedronGeometry(1, 1);
  for (let j = 0; j < 34; j++) {
    const c = at((length * j) / 34, (rng() - 0.5) * 330);
    const h = 63 + 15 * rng();
    for (let k = -2; k <= 2; k++)
      put(
        cloud,
        paint(index === 4 ? '#ffbdba' : '#fffef3', false),
        c.x + 8 * k,
        h + 2 * rng(),
        c.z,
        0,
        9,
        5 + (2 - Math.abs(k)) * 3 * rng(),
        8,
        false,
      );
  }
  // Turn chevrons, road signs, pennants, start gantry.
  const seen = [];
  for (const turn of road.turnsList) {
    if (seen.some((s) => Math.abs(s - turn.s) < 22)) continue;
    seen.push(turn.s);
    const dir = turn.dir;
    for (const delta of [-8, 0, 8]) {
      const a = at(turn.s + delta, -dir * 8.8);
      put(cube, paint('#101a38'), a.x, 1.5, a.z, a.yaw + dir * 0.78, 2.1, 1.7, 0.15);
      const b = at(turn.s + delta - 0.13, -dir * 8.65);
      for (const side of sides) {
        const bar = mesh(scene, cube, paint('#ffef17', false), b.x, 1.5 + side * 0.31, b.z, 0.95, 0.31, 0.19);
        bar.rotation.order = 'YXZ';
        bar.rotation.y = a.yaw + dir * 0.78;
        bar.rotation.z = -dir * side * 0.82;
      }
    }
    const p = at(turn.s - 19, -dir * 9.6),
      name = at(turn.s + 18).road;
    put(cube, paint('#535774'), p.x, 2.05, p.z, 0, 0.13, 4.1, 0.13);
    const st = mesh(
      scene,
      plane,
      paint(
        tex(512, 128, (c, w, h) => sign(c, w, h, name, '#00754d')),
        false,
      ),
      p.x,
      3.7,
      p.z,
      5.5,
      1.36,
    );
    st.rotation.y = p.yaw;
  }
  const stripe = paint(tex(1024, 144, check), false);
  const start = road.at(0);
  const gantry = new T.Group();
  gantry.position.set(start.x, 0, start.z);
  gantry.rotation.y = start.yaw;
  scene.add(gantry);
  mesh(gantry, plane, stripe, 0, 0.025, 0, 15.1, 2.1).rotation.x = -Math.PI / 2;
  for (const side of sides) {
    mesh(gantry, cube, paint('#0f244d'), 8.6 * side, 3.3, 0, 0.88, 6.6, 0.84);
    mesh(gantry, cube, paint('#ffce11'), 8.6 * side, 2.9, 0, 1.13, 3.7, 1);
  }
  mesh(gantry, cube, paint('#101833'), 0, 6.4, 0, 18.15, 2.4, 0.95);
  mesh(
    gantry,
    plane,
    paint(
      tex(1536, 200, (c, w, h) => sign(c, w, h, 'MILLSTADT  KART RUSH', '#11264e', '#fff')),
      false,
    ),
    0,
    6.51,
    0.49,
    15.9,
    1.84,
  );
  mesh(gantry, plane, stripe, 0, 5.55, 0.5, 18.1, 0.45);
  const tri = new T.ConeGeometry(0.4, 1.05, 3);
  for (let s = 24; s < length; s += 127) {
    if (parkApproach(s)) continue;
    const a = at(s),
      cloth = [0xffcf08, 0x187ad5, 0xff3852, 0xffffff];
    for (const d of sides)
      put(cube, paint('#555774'), a.x - a.dz * 9 * d, 3.9, a.z + a.dx * 9 * d, 0, 0.09, 7.8, 0.09);
    for (let j = -11; j <= 11; j++) {
      const x = j * 0.74;
      put(
        tri,
        paint(cloth[(j + 11) % 4], false),
        a.x - a.dz * x,
        5.91 + 0.022 * x * x,
        a.z + a.dx * x,
        a.yaw,
        0.97,
        -0.94,
        0.12,
        false,
      );
      const wire = mesh(
        scene,
        cube,
        paint('#273248'),
        a.x - a.dz * x,
        6.41 + 0.022 * x * x,
        a.z + a.dx * x,
        0.78,
        0.03,
        0.03,
      );
      wire.rotation.order = 'YXZ';
      wire.rotation.y = a.yaw;
      wire.rotation.z = x * 0.044;
    }
  }
  for (const { g, m, cast, list } of batch.values()) {
    const group = new T.InstancedMesh(g, m, list.length);
    list.forEach((mat, i) => group.setMatrixAt(i, mat));
    group.castShadow = cast;
    group.receiveShadow = true;
    scene.add(group);
  }
  return light;
}
export function placeItems(scene, items, road) {
  const gold = new T.MeshPhongMaterial({ color: 0xffc500, specular: 0xffee8a, shininess: 45 });
  const amber = new T.MeshBasicMaterial({ color: 0xff6116 }),
    white = new T.MeshBasicMaterial({ color: 0xffffff }),
    blue = new T.MeshBasicMaterial({ color: 0x0d4696 });
  const arrow = new T.MeshBasicMaterial({ map: tex(256, 256, pad) });
  const heart = new T.Shape();
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24 + Math.PI / 12,
      r = i % 4 < 2 ? 0.56 : 0.265;
    heart[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  heart.closePath();
  const star = new T.ExtrudeGeometry(heart, {
    depth: 0.09,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  const token = new T.TorusGeometry(0.73, 0.109, 8, 28),
    base = new T.CylinderGeometry(0.15, 0.53, 1.44, 12),
    band = new T.CylinderGeometry(0.27, 0.374, 0.33, 12);
  const meshes = items.map((item) => {
    const { s, l, kind } = item,
      p = road.at(s, l),
      g = new T.Group();
    scene.add(g);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.yaw;
    if (kind === 'cone') {
      mesh(g, base, amber, 0, 0.72).castShadow = true;
      mesh(g, band, white, 0, 0.79);
      mesh(g, cube, amber, 0, 0.08, 0, 1.25, 0.16, 1.25);
    } else if (kind === 'box') {
      mesh(g, token, gold);
      mesh(g, star, blue, 0, 0, -0.045);
      mesh(g, star, white, 0, 0, -0.037, 0.84, 0.84, 1.22);
      mesh(g, cube, blue, 0, 0, 0.087, 0.057, 0.55, 0.04);
    } else {
      const lift = kind === 'ramp';
      const m = mesh(g, cube, blue, 0, lift ? 0.29 : 0.014, 0, 3.85, 0.035, 5.8);
      m.rotation.x = lift ? 0.094 : 0;
      mesh(g, plane, arrow, 0, lift ? 0.32 : 0.04, 0, 3.78, 5.76).rotation.x = -Math.PI / 2 + m.rotation.x;
    }
    return g;
  });
  return (car, t) =>
    meshes.forEach((m, i) => {
      const item = items[i],
        d = m.position.distanceToSquared(car.position);
      if (!(m.visible = item.cool <= 0 && d < 165 ** 2)) return;
      if (item.kind === 'box') {
        m.position.y = 1.3 + 0.2 * Math.sin(t * 4 + i);
        m.rotation.y = road.at(item.s).yaw + Math.sin(t * 3 + i * 0.2) * 0.92;
      }
    });
}

// Each postcard uses the same landmark mesh as the race, with a clear foreground
// for the orbit camera and a smaller streetscape behind it.
export function makeLandmark(scene, index) {
  const kind = sites[index].type;
  const park = kind === 'rocket' || kind === 'tower';
  const light = daylight(scene, 0, true),
    rng = random(68 + index);
  const sun = scene.children.find((o) => o.isDirectionalLight);
  const ground = new T.BoxGeometry();
  const slab = (x, y, z, width, depth, col) => {
    const floor = mesh(scene, ground, new T.MeshLambertMaterial({ color: col }), x, y - 0.05, z, width, 0.1, depth);
    floor.receiveShadow = true;
  };
  function place(name, x, z, variant = 0, size = 1, y = 0, rotation = 0) {
    const o = get(name, variant).clone();
    o.position.set(x, y, z);
    o.scale.setScalar(size);
    o.rotation.y = rotation;
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
  }
  slab(0, -0.07, 0, 650, 650, 0x8ece54);
  place(kind, 0, 0);
  if (park) {
    slab(0, -0.049, 7, 130, 2.8, 0xe4d2b9);
    slab(0, -0.04, 4.3, 3.8, 3, 0xe4d2b9);
    if (kind === 'tower') slab(0, -0.03, 0, 10.6, 10.6, 0xd4c8b8);
  } else {
    slab(0, -0.04, 7.3, 16, 4.4, 0xb8bcbe);
    slab(0, -0.027, 9.7, 130, 2.8, 0xe1d9d0);
    slab(0, -0.05, 16, 130, 10, 0x59647c);
    for (let i = -8; i <= 8; i++) slab(i * 8, -0.035, 16, 3.8, 0.16, 0xfff3ad);
    slab(0, -0.048, 22.3, 130, 2.6, 0xe1d9d0);
  }
  for (const d of sides) {
    for (let i = 0; i < 5; i++) {
      place(park ? 'house' : 'store', d * (19 + i * 14), -5 - rng() * 9, (index + i + (d < 0 ? 2 : 0)) % 6);
      place(i % 3 === 1 ? 'pine' : 'tree', d * (12 + i * 8), rng() * 6 - 1, i % 4, 1.2 + rng() * 0.6);
    }
    place('lamp', d * (park ? 9 : 11), park ? 5 : 9);
    for (let i = 0; i < 5; i++) place('flowers', d * ((park ? 5.5 : 9) + i * 2.3), park ? 4.3 : 7.2, i);
    if (!park) place(d < 0 ? 'hydrant' : 'flag', d * 8.6, 8.1, index % 3);
    for (let i = 0; i < 13; i++) place('tree', d * (i * 6 + 3), -20 - rng() * 33, i % 4, 1 + rng() * 0.81);
  }
  for (let i = -6; i <= 6; i++) {
    place('house', i * 17, -69 + 5 * rng(), (i + 6) % 6);
    for (let j = 0; j < 3; j++) place('tree', i * 17 + j * 5, -84 - rng() * 7, j, 1.3 + rng());
  }
  const puff = new T.IcosahedronGeometry(1, 2),
    white = new T.MeshBasicMaterial({ color: 0xfffefa });
  for (let i = -4; i <= 4; i++) {
    const x = 43 * i + 20 * rng(),
      y = 18 + 36 * rng(),
      z = -90 - rng() * 40;
    for (let j = -2; j <= 2; j++) mesh(scene, puff, white, x + 7 * j, y, z, 9, 4 + 2.5 * (2 - Math.abs(j)), 7);
  }
  return (cam) => {
    light(cam, { x: 0, z: 0 });
    sun.position.set(-38, 61, 42);
  };
}
