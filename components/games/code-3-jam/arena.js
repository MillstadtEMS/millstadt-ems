import * as T from 'three';
import { texture, hardwood, crowd } from './art.js';
import { isGym } from './courts.js';
import { makeGym } from './gyms.js';
import { makePlayer } from './players.js';
const TAU = Math.PI * 2;
export const markers = ['#ffdb34', '#64faff', '#ff6149', '#bcff63'];
const flat = (color) => new T.MeshBasicMaterial({ color });
function hoop(scene, side, suspended) {
  const group = new T.Group();
  scene.add(group);
  group.position.x = side * 12.4;
  group.scale.x = side;
  function box(x, y, z, a, b, d, color, parent = group) {
    const obj = new T.Mesh(
      new T.BoxGeometry(a, b, d),
      typeof color === 'object' ? color : new T.MeshLambertMaterial({ color }),
    );
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const base = 0x212b4c,
    wire = 0xf5ffff;
  if (!suspended) {
    box(2.71, 1.36, 0, 0.47, 2.72, 0.78, base);
    box(2.71, 0.18, 0, 1.43, 0.36, 1.25, base);
    box(2.48, 1.17, 0, 0.09, 1.87, 0.81, 0xe03f22);
    box(1.77, 2.92, 0, 2.37, 0.23, 0.24, base).rotation.z = -0.46;
  }
  const board = new T.Group();
  group.add(board);
  box(
    0.6,
    3.58,
    0,
    0.08,
    1.48,
    2.59,
    new T.MeshBasicMaterial({ color: 0x9bdbff, transparent: true, opacity: 0.36 }),
    board,
  );
  for (const s of [-1, 1]) {
    box(0.6, 3.58 + s * 0.76, 0, 0.14, 0.075, 2.75, wire, board);
    box(0.6, 3.58, s * 1.34, 0.14, 1.48, 0.08, wire, board);
    box(0.54, 3.37 + s * 0.326, 0, 0.07, 0.056, 1.13, wire, board);
    box(0.54, 3.37, s * 0.56, 0.07, 0.65, 0.052, wire, board);
  }
  box(0.5, 3.03, 0, 0.32, 0.115, 0.29, 0xff400e);
  const rim = new T.Mesh(new T.TorusGeometry(0.395, 0.048, 8, 36), flat(0xff4612));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 3.05;
  group.add(rim);
  const cords = [];
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < 6; j++) {
      const point = (k, n) => [
        Math.sin(k) * (0.39 - n * 0.023),
        -n * 0.099,
        Math.cos(k) * (0.39 - n * 0.023),
      ];
      const theta = (TAU * (i + 0.5 * (j % 2))) / 13;
      for (const k of [-1, 1])
        cords.push(...point(theta, j), ...point(theta + (k * Math.PI) / 13, j + 1));
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(cords, 3));
  const net = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff }));
  net.position.y = 3.03;
  group.add(net);
  return { board, net };
}
function basketball() {
  const tex = texture(512, 256, (c) => {
    c.fillStyle = '#ff710a';
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#ad381858';
    for (let j = 0; j < 256; j += 5) for (let i = 0; i < 512; i += 5) c.fillRect(i, j, 2, 2);
    c.strokeStyle = c.fillStyle = '#2b1209';
    c.lineWidth = 6;
    c.fillRect(0, 125, 512, 6);
    for (let i = 0; i <= 512; i += 128) c.fillRect(i - 3, 0, 6, 256);
    for (const x of [0, 256, 512])
      for (const sign of [-1, 1]) {
        c.beginPath();
        c.moveTo(x - 134, 128);
        c.bezierCurveTo(x - 80, 128, x - 60, 128 + sign * 83, x, 128 + sign * 83);
        c.bezierCurveTo(x + 60, 128 + sign * 83, x + 80, 128, x + 134, 128);
        c.stroke();
      }
  });
  return new T.Mesh(new T.SphereGeometry(0.244, 24, 16), new T.MeshLambertMaterial({ map: tex }));
}
function disc(parent, r, mat) {
  const m = new T.Mesh(new T.CircleGeometry(r, 32), mat);
  m.rotation.x = -Math.PI / 2;
  parent.add(m);
  return m;
}
function effect(scene, n, geo) {
  const inst = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide }), n);
  scene.add(inst);
  inst.frustumCulled = false;
  inst.visible = false;
  const particle = new T.Object3D();
  return (f) => {
    inst.visible = !!f;
    if (!f) return;
    for (let i = 0; i < n; i++) {
      particle.scale.set(1, 1, 1);
      const color = f(particle, i);
      particle.updateMatrix();
      inst.setMatrixAt(i, particle.matrix);
      inst.setColorAt(i, new T.Color(color));
    }
    inst.instanceMatrix.needsUpdate = inst.instanceColor.needsUpdate = true;
  };
}
export function stage(canvas, kits, bigHead, court, appearances) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(35, 1, 0.25, 155);
  const { gym, hoops } = courtScene(scene, kits[0], court);
  const ball = basketball();
  scene.add(ball);
  const shade = new T.MeshBasicMaterial({
    color: 0x1e0c06,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const bounce = disc(scene, 0.198, shade);
  const models = [0, 1, 2, 3].map((i) => {
    const m = makePlayer(i, kits[i >> 1], bigHead, appearances?.[i]);
    scene.add(m.root);
    m.shadow = disc(scene, 0.6, shade);
    m.ring = new T.Mesh(new T.RingGeometry(0.67, 0.765, 32), flat(markers[i]));
    scene.add(m.ring);
    m.ring.rotation.x = -Math.PI / 2;
    return m;
  });
  const glass = effect(scene, 54, new T.TetrahedronGeometry(0.19));
  const flames = effect(scene, 26, new T.ConeGeometry(0.15, 0.57, 5));
  const speed = effect(scene, 20, new T.BoxGeometry(1, 0.021, 0.035));
  const point = new T.Vector3();
  let sw = 0,
    sh = 0,
    offset = 0,
    burst = -10,
    side = 0,
    lastEvent = -1,
    cz = 0,
    zoom = 1;
  function draw(s, delta, labels, humans) {
    const { players, ball: b, time: t } = s;
    gym?.update(s, reduceMotion);
    if (canvas.clientWidth !== sw || canvas.clientHeight !== sh) {
      sw = canvas.clientWidth;
      sh = canvas.clientHeight;
      zoom = Math.max(1, (1.28 * sh) / sw);
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.7, 1950 / sw));
      gl.setSize(sw, sh, false);
      cam.aspect = sw / sh;
      cam.updateProjectionMatrix();
    }
    if (s.event.id !== lastEvent) {
      lastEvent = s.event.id;
      if (s.event.shatter) {
        burst = t;
        side = s.event.team;
      }
    }
    const fx = t - burst,
      sgn = side ? -1 : 1;
    glass(
      fx < 1.22 &&
        ((p, i) => {
          const a = i * 2.494,
            r = 1 + (i % 9) * 0.48;
          p.position.set(
            12.96 * sgn + Math.cos(a) * fx * r,
            Math.max(0.06, 3.6 + Math.sin(i) * 0.63 + fx * (i % 7) - 9.81 * fx * fx),
            Math.sin(a) * (0.8 + fx * r),
          );
          p.rotation.set(a + fx * r, fx * i, a);
          p.scale.set(1, 0.23, 1.6);
          return [0xf0fbff, 0x5ddaff, 0x94bcd8][i % 3];
        }),
    );
    hoops.forEach(({ board, net }, i) => {
      board.visible = side !== i || fx > 1.35;
      net.scale.y =
        b.mode === 'net' && s.event.team === i
          ? 1 + Math.sin(Math.min(1, b.t * 3) * Math.PI) * 0.65
          : 1;
    });
    speed(
      players.some((p) => Math.hypot(p.vx, p.vz) > 7.1) &&
        ((v, i) => {
          const a = i >> 2,
            p = players[i % 4],
            swift = Math.hypot(p.vx, p.vz) > 7.1;
          const phase = (t * 3 + a * 0.381) % 1,
            behind = 0.035 + 0.093 * phase;
          v.position.set(
            p.x - p.vx * behind + Math.sin(a) * 0.21,
            0.22 + a * 0.16,
            p.z - p.vz * behind + Math.cos(a) * 0.18,
          );
          v.rotation.y = -Math.atan2(p.vz, p.vx);
          v.scale.set(swift ? 0.28 + 0.83 * (1 - phase) : 0, 1, 1);
          return a % 2 ? markers[i % 4] : 0xfff2bb;
        }),
    );
    const lit = players.find((p) => p.fire);
    flames(
      lit &&
        ((v, i) => {
          const k = (t * 1.5 + i * 0.21) % 1,
            a = i * 2.39;
          v.position.set(
            lit.x + Math.sin(a) * 0.51 - lit.vx * k * 0.15,
            lit.y + 0.12 + k * 1.41,
            lit.z + Math.cos(a) * 0.49 - lit.vz * k * 0.15,
          );
          v.rotation.set(0, a, Math.cos(a) * 0.31);
          v.scale.setScalar((1 - k * 0.79) * 1.35);
          return k < 0.3 ? 0xffdd25 : k < 0.63 ? 0xff7806 : 0xff3711;
        }),
    );
    // When teammates split across both ends, widen the shot to keep each human visible.
    const aspect = cam.aspect;
    const targets = [b, ...players.filter((_, i) => humans[i])];
    const minX = Math.min(...targets.map((p) => p.x)),
      maxX = Math.max(...targets.map((p) => p.x));
    const half = (maxX - minX) * 0.5;
    const desired = Math.max(1, 1.28 / aspect, (half + 1.45) / (6.22 * aspect));
    zoom += (desired - zoom) * (1 - Math.exp(-delta * (desired > zoom ? 9 : 3)));
    const scale = zoom;
    const easing = 1 - Math.exp(-delta * 5.8);
    const bound = Math.max(0, 15.9 - 6.68 * aspect * scale);
    const center = (maxX + minX) * 0.5;
    const follow = T.MathUtils.clamp(b.x * 0.64, -bound, bound);
    const slack = Math.max(0, 6.22 * aspect * scale - half - 1.35);
    offset += (T.MathUtils.clamp(follow, center - slack, center + slack) - offset) * easing;
    cz += (b.z * 0.22 - cz) * easing;
    const shake = reduceMotion ? 0 : Math.max(0, 0.32 - fx) * 0.45;
    // Tilt down on narrow screens so the painted floor fills more of the frame.
    const pitch = gym ? 0.507 + T.MathUtils.clamp(1.12 - aspect, 0, 0.83) * 0.62 : 0;
    cam.position.set(
      offset * 0.85,
      (gym ? 24.5 * Math.sin(pitch) : 15.6) * scale + shake * Math.sin(107 * t),
      (gym ? 24.5 * Math.cos(pitch) : 18.9) * scale + cz,
    );
    cam.lookAt(offset, 1.03 + Math.max(0, b.y - 4) * 0.33, cz);
    cam.updateMatrixWorld();
    ball.position.set(b.x, b.y, b.z);
    ball.rotation.z = (s.offense ? 1 : -1) * t * 7;
    bounce.position.set(b.x, 0.024, b.z);
    for (const [i, p] of players.entries()) {
      const m = models[i];
      m.update(p, t, b.owner === i, b);
      m.shadow.scale.set(1, 0.78, 1);
      m.shadow.position.set(p.x, 0.013, p.z);
      m.ring.position.set(p.x, 0.02, p.z);
      m.ring.visible = humans[i] || b.owner === i;
      const tag = labels[i];
      point.set(p.x, p.y + (bigHead ? 3.03 : 2.57), p.z).project(cam);
      tag.style.transform =
        'translate(' +
        (1 + point.x) * sw * 0.5 +
        'px,' +
        (1 - point.y) * sh * 0.5 +
        'px) translate(-50%,-100%)';
      tag.firstElementChild.style.transform = 'scaleX(' + p.turbo + ')';
      tag.classList.toggle('carrier', b.owner === i);
      tag.classList.toggle('fire', p.fire);
      tag.classList.toggle('hot', s.lastScorer === i && s.streak === 2);
    }
    gl.render(scene, cam);
  }
  return {
    draw,
    dispose() {
      disposeScene(scene);
      gl.dispose();
    },
  };
}

function disposeScene(scene) {
  const materials = new Set(),
    geometries = new Set();
  scene.traverse((o) => {
    if (o.material) materials.add(o.material);
    if (o.geometry) geometries.add(o.geometry);
    if (o.isInstancedMesh) o.dispose();
  });
  for (const m of materials) {
    m.map?.dispose();
    m.dispose();
  }
  for (const g of geometries) g.dispose();

  scene.clear();
}

function courtScene(scene, kit, court, tour = false) {
  scene.background = new T.Color(0x080e1a);
  scene.add(new T.HemisphereLight(0xfffaf1, 0xf2c3b2, 1.88));
  const key = new T.DirectionalLight(0xfffbeb, 2.05);
  key.position.set(-4, 9, 5);
  scene.add(key);
  const back = new T.DirectionalLight(0xa1d8ff, 1.15);
  back.position.set(2, 4, -8);
  scene.add(back);

  const gym = isGym(court) ? makeGym(kit, court, tour) : null;
  if (gym) scene.add(gym.root);
  else scene.add(hardwood(kit, court), crowd(court));
  return { gym, hoops: [hoop(scene, 1, gym), hoop(scene, -1, gym)] };
}

// One context for the entire tour. Repaint only when the camera or viewport changes.
export function gymTour(canvas, kit) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.08, 100);
  let view = 0,
    sw = 0,
    sh = 0,
    dirty = true;
  function show(index) {
    disposeScene(scene);
    courtScene(scene, kit, index, true);
    dirty = true;
  }
  function flip() {
    view = (view + 1) % 3;
    dirty = true;
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (!dirty && sw === w && sh === h)) return;
    sw = w;
    sh = h;
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2, 2100 / w, 2100 / h));
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    const portrait = w / h < 0.93;
    cam.fov = portrait
      ? Math.min(96, 64 / Math.sqrt(w / h))
      : view === 1
        ? 63
        : Math.max(49, 71 - 13 * cam.aspect);
    if (view === 1) {
      cam.position.set(-1, 4.65, 8.24);
      cam.lookAt(0.2, 1.05, -3.1);
    } else {
      const side = view === 0 ? 1 : -1;
      cam.position.set(-side * (portrait ? 4.5 : 6.35), 3.84, portrait ? 3.1 : 6.94);
      cam.lookAt(side * (portrait ? 12 : 6.95), 1.67, portrait ? 0 : -0.35);
    }
    cam.updateProjectionMatrix();
    gl.render(scene, cam);
    dirty = false;
  }
  return {
    show,
    flip,
    draw,
    dispose() {
      disposeScene(scene);
      gl.dispose();
      kit.logo?.dispose();
    },
  };
}
