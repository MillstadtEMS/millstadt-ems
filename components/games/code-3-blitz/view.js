import * as T from 'three';
import { makeAthlete, football, paint } from './athlete.js';
import { stadium } from './stadium.js';

const seatColors = ['#f7f615', '#39edff', '#fe667e', '#9eff63'];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ink = '#14171a';
export function release(root) {
  const disposed = new Set();
  root.traverse((m) => {
    if (m.isInstancedMesh) m.dispose();
    for (const resource of [m.geometry, m.material?.map, m.material]) {
      if (resource && !disposed.has(resource)) {
        resource.dispose();
        disposed.add(resource);
      }
    }
  });
}

// Render marker geometry in screen space to stay legible at the edge of a
// wide passing play, even when the receiver is outside a portrait camera.
function overlay() {
  const layer = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  camera.position.z = 1;
  function badge(text, color, player = false) {
    const map = paint(128, 128, (c) => {
      c.lineWidth = 9;
      c.fillStyle = color;
      c.strokeStyle = ink;
      c.beginPath();
      c.arc(64, 64, 51, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.font = '900 ' + (player ? 60 : 81) + 'px "Arial Black", Arial, sans-serif';
      c.fillStyle = ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, 64, 69, 82);
    });
    const marker = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false }));
    layer.add(marker);
    return marker;
  }
  const players = seatColors.map((c, i) => badge('P' + (i + 1), c, true));
  const arrows = ['A', 'B', 'C'].map((t) => {
    const directions = [-1, 1].map((sign) => {
      const m = badge(t, '#fff8de');
      const map = m.material.map,
        c = map.image.getContext('2d');
      c.fillStyle = ink;
      c.beginPath();
      c.moveTo(64 + sign * 33, 45);
      c.lineTo(64 + sign * 48, 64);
      c.lineTo(64 + sign * 33, 83);
      c.fill();
      map.needsUpdate = true;
      return m;
    });
    return directions;
  });
  const targets = ['A', 'B', 'C'].map((t) => badge(t, '#fff8de'));
  const v = new T.Vector3();
  function update(s, lens, h, quiet) {
    const scale = clamp(36 / h, 0.047, 0.085),
      aspect = lens.aspect;
    const occupied = [];
    function place(marker, p, above, size, pair) {
      v.set(p.x, above ? p.z + 3.35 : 0.16, -p.y).project(lens);
      if (pair) {
        pair[0].visible = pair[1].visible = false;
        if (Math.abs(v.x) > 1 - (size * 2) / aspect) {
          marker.visible = false;
          marker = pair[+(v.x > 0)];
          marker.visible = true;
        }
      }
      const below = v.z > 1 || v.z < 0;
      const w = size / aspect;
      const x = clamp(v.x, -0.975 + w, 0.975 - w);
      const ceiling = (x) => (Math.abs(x) < 0.28 ? Math.min(0.67, 1 - 158 / h) : 0.67);
      let y = clamp(below ? -0.65 : v.y + (above ? 0.65 : -1.85) * size, -0.676, ceiling(x));
      marker.material.opacity = below || Math.abs(v.x) > 0.994 || v.y > 0.92 ? 0.65 : 1;
      const free = (xx, yy) =>
        occupied.every((prev) => Math.abs(prev.x - xx) > w * 1.83 || Math.abs(prev.y - yy) > size * 1.88);
      let dx = x;
      if (!free(x, y)) {
        const delta = above ? -1 : 1;
        for (const [i, j] of [
          [0, delta],
          [1, 0],
          [-1, 0],
          [0, -delta],
          [1, delta],
          [-1, delta],
          [0, 2 * delta],
          [2, 0],
          [-2, 0],
        ]) {
          const nx = clamp(x + i * w * 2.16, -0.975 + w, 0.975 - w),
            ny = clamp(y + j * size * 2.16, -0.72, ceiling(nx));
          if (free(nx, ny)) {
            dx = nx;
            y = ny;
            break;
          }
        }
      }
      marker.position.set(dx, y, 0);
      marker.scale.set(2 * w, 2 * size, 1);
      occupied.push(marker.position);
    }
    targets.forEach((m, i) => {
      arrows[i][0].visible = arrows[i][1].visible = false;
      // Three skips only literal false. The exchange count is numeric, including zero.
      m.visible = !quiet && (s.canPass === true || (s.exchange > 0 && s.attack === 4));
      if (m.visible) place(m, s.players[s.off * 7 + 1 + i], true, scale * 1.13, arrows[i]);
    });
    players.forEach((m, i) => {
      m.visible = !quiet && !!s.players[s.controls[i]];
      if (m.visible) place(m, s.players[s.controls[i]], false, scale * 0.921);
    });
  }
  return { layer, camera, update };
}

function groundMarkers(scene) {
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,10,22,.8)');
    g.addColorStop(0.55, 'rgba(0,10,22,.42)');
    g.addColorStop(1, 'rgba(0,10,22,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const surface = new T.PlaneGeometry(1, 1);
  const shadowMat = new T.MeshBasicMaterial({ transparent: true, map: shade, depthWrite: false });
  const shadows = Array.from({ length: 15 }, () => {
    const m = new T.Mesh(surface, shadowMat);
    m.rotation.x = -Math.PI / 2;
    scene.add(m);
    return m;
  });
  function ring(parent, r1, r2, color) {
    const m = new T.Mesh(new T.RingGeometry(r1, r2, 40), new T.MeshBasicMaterial({ color }));
    m.rotation.x = -Math.PI / 2;
    parent.add(m);
    return m;
  }
  const seats = seatColors.map((color) => {
    const g = new T.Group();
    ring(g, 0.872, 1.181, ink);
    ring(g, 0.942, 1.109, color).position.y = 0.016;
    scene.add(g);
    return g;
  });
  const halo = ring(scene, 0.618, 0.799, 0xffbe18);
  return (s, replay) => {
    shadows.forEach((m, i) => {
      const p = i === 14 ? s.ball : s.players[i];
      const size = i === 14 ? 0.94 : p.down ? 3.85 : 2.72;
      m.position.set(p.x + 0.19, 0.028, -p.y - 0.14);
      m.scale.set(size, size * 0.831, 1);
    });
    seats.forEach((g, i) => {
      const p = s.players[s.controls[i]];
      g.visible = !!p && !replay;
      if (g.visible) g.position.set(p.x, 0.039, -p.y);
    });
    const runner = s.players[s.carrier];
    halo.position.set(runner.x, 0.043, -runner.y);
    halo.visible = !s.flight && !replay;
  };
}

// One instanced draw for fire, speed streaks and impact stars. All effects
// use simulation time so a slow-motion replay retraces the same hit.
function particles(scene) {
  const m = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 320);
  m.frustumCulled = false;
  scene.add(m);
  const pose = new T.Object3D(),
    color = new T.Color();
  const boomMap = paint(512, 256, (c) => {
    c.translate(256, 128);
    c.rotate(-0.09);
    for (const [scale, fill] of [
      [1, ink],
      [0.934, '#ffce10'],
      [0.8, '#f43d21'],
    ]) {
      c.beginPath();
      for (let i = 0; i <= 36; i++) {
        const a = (Math.PI * i) / 18,
          r = (i % 2 ? 0.712 : 1) * scale;
        c.lineTo(Math.cos(a) * 239 * r, Math.sin(a) * 112 * r);
      }
      c.fillStyle = fill;
      c.fill();
    }
    c.transform(1, 0, -0.191, 1, 0, 0);
    c.font = '900 118px Anton, "Arial Black", sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 19;
    c.strokeStyle = ink;
    c.strokeText('WHAM!', 0, 7, 352);
    c.fillStyle = '#fff8de';
    c.fillText('WHAM!', 0, 7, 352);
  });
  const boom = new T.Sprite(new T.SpriteMaterial({ map: boomMap, depthTest: false }));
  boom.renderOrder = 3;
  scene.add(boom);
  function push(x, y, z, r, h, d, paint, rotation = 0) {
    pose.position.set(x, y, z);
    pose.scale.set(r, h, d);
    pose.rotation.set(0, -rotation, 0);
    pose.updateMatrix();
    m.setMatrixAt(m.count, pose.matrix);
    m.setColorAt(m.count++, color.set(paint));
  }
  return (s) => {
    m.count = 0;
    for (const p of s.players) {
      const t = s.playTime + p.id * 0.439;
      if (p.fire)
        for (let i = 0; i < 22; i++) {
          const a = i * 5.06 + t * 1.54,
            u = (t * 1.77 + 0.431 * i) % 1;
          const r = 0.22 * (1.18 - u);
          push(
            p.x + Math.cos(a) * 0.823 - p.vx * u * 0.119,
            p.z + 0.36 + u * 2.91,
            -p.y + Math.sin(a) * 0.836 + p.vy * u * 0.119,
            r,
            r * 2.5,
            r,
            [0xff3b0b, 0xff720c, 0xffe210][i % 3],
          );
        }
      if (p.boost && !p.down)
        for (let i = 0; i < 7; i++) {
          const u = (t * 3.92 + i * 0.27) % 1;
          const w = 0.053 * (1 - u);
          push(
            p.x - p.vx * (0.055 + u * 0.173) + Math.cos(i * 9) * 0.567,
            p.z + 0.367 + (1.21 * (i % 4)) / 4,
            -p.y + p.vy * (0.055 + u * 0.173) + Math.sin(i * 9) * 0.567,
            w,
            w,
            0.451,
            i % 2 ? 0xfffbbf : 0x9cfaed,
            Math.atan2(p.vx, p.vy),
          );
        }
    }
    if (s.flight) {
      // Reconstruct a tapered trail from the current throw, never from
      // previous frames, so seeking to the replay also gives a clean arc.
      const f = s.flight,
        u = f.elapsed / f.duration;
      const start = Math.max(0, u - 0.025 / f.duration);
      const dest = s.players[f.id];
      for (let i = 0; i < 13; i++) {
        const a = start - (i * 0.012) / f.duration;
        if (a < 0) break;
        const r = 0.185 - i * 0.013;
        push(
          f.x + (dest.x - f.x) * a,
          1.5 + 4 * a * (1 - a) * (1.4 + f.duration * 4),
          -f.y - (dest.y - f.y) * a,
          r,
          r,
          r * 1.7,
          i < 6 ? 0xfff2bd : 0xffc517,
          Math.atan2(dest.x - f.x, dest.y - f.y),
        );
      }
    }
    boom.visible = false;
    if (s.hit) {
      const { x, y, age: t, big } = s.hit;
      const u = clamp(t / 0.38, 0, 1);
      for (let i = 0; i < (big ? 31 : 15); i++) {
        const a = i * 6.083,
          r = (0.44 + u * 3.8) * (i % 3 === 0 ? 1.3 : 1);
        const w = 0.064 + 0.22 * (1 - u);
        push(
          x + Math.cos(a) * r,
          0.699 + Math.sin(u * 2.9) * (1 + (i % 4) * 0.74),
          -y + Math.sin(a) * r,
          w,
          w,
          w * 1.41,
          [0xffcf13, 0xfff9d9, 0xff6633][i % 3],
          a,
        );
      }
      if (big && u < 0.99) {
        boom.visible = true;
        boom.position.set(x, 3.46 + u * 1.61, -y);
        const size = (0.4 + Math.min(1, u * 6) * 0.6) * 2.32;
        boom.scale.set(2 * size, size, 1);
        boom.material.opacity = clamp((1 - u) * 3, 0, 1);
      }
    }
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  };
}

export function createView(canvas) {
  const options = { antialias: true, alpha: false, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw new Error('Use the overhead camera because WebGL2 is unavailable.');
  const renderer = new T.WebGLRenderer({ canvas, context, ...options });
  renderer.autoClear = false;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.23, 196);
  const field = stadium(scene),
    overlayUI = overlay(),
    markers = groundMarkers(scene),
    sparks = particles(scene);
  const ball = football(new T.MeshPhongMaterial({ vertexColors: true, shininess: 17 }));
  const roster = new T.Group();
  scene.add(roster, ball);
  const aim = new T.Vector3();
  let actors = [],
    current = '',
    prevLogos = [],
    width = 0,
    height = 0,
    lastT = -1,
    wasReplay = false,
    quality = 1;
  function setTeams(kits, s) {
    const key = [
      kits[0].hostLogo?.naturalWidth,
      ...kits.flatMap((k) => [k.id, k.jersey, k.trim, k.pants, k.helmet, k.ink, k.logo?.naturalWidth]),
    ].join(',');
    if (key === current && kits.every((k, i) => k.logo === prevLogos[i])) return;
    current = key;
    prevLogos = kits.map((k) => k.logo);
    release(roster);
    roster.clear();
    field.setKits(kits);
    const pads = new T.MeshPhongMaterial({ vertexColors: true, shininess: 24, specular: 0x242324 });
    actors = s.players.map((p) => {
      const avatar = makeAthlete(kits[p.team], p.number, p.id, pads);
      roster.add(avatar.base);
      return avatar;
    });
  }
  let replaySide = -1;
  function moveCamera(s, dt, replay, opening) {
    if (opening != null) {
      const portrait = camera.aspect < 1;
      const sweep = opening * opening * (3 - 2 * opening);
      camera.position.set(-12 + sweep * 10, 14 + sweep * 2, -54 - sweep * 7);
      camera.lookAt(portrait ? 15 : 6, portrait ? 16 : 18, -122);
      camera.updateMatrixWorld();
      lastT = -1;
      return;
    }
    const a = camera.aspect;
    const reset = lastT < 0 || s.playTime < lastT || wasReplay !== replay || s.phase === 'pick';
    lastT = s.playTime;
    wasReplay = replay;
    const smooth = reset ? 1 : 1 - Math.exp(-dt * (s.flight ? 14 : 8));
    const ball = s.ball,
      runner = s.players[s.carrier];
    const x = s.flight ? ball.x : runner.x;
    const y = s.flight ? ball.y : runner.y;
    const leading = replay ? 4 : (s.canPass || s.flight ? 5.2 : 4) + 5 * clamp(1 - a, 0, 0.65);
    const targetX = replay ? x : clamp(x * 0.93, -21, 21);
    const targetY = clamp(y + leading, -4, 104);
    // Look back downfield at the runner’s chest and helmet on the replay.
    if (replay && reset) replaySide = (s.flight ? s.players[s.flight.id].x : x) > 10 ? -1 : 1;
    const span = clamp(1.74 / a, 0.82, 1.58);
    const zoom = s.canPass || s.flight || s.exchange ? 1 : 0.842;
    const dist = (replay ? 9.5 : 24.89) * span * zoom;
    const pitch = replay ? 0.254 : 0.623 - 0.16 * clamp(1 - a, 0, 0.65);
    const yaw = replay ? replaySide * 2.32 : 0;
    const height = replay ? 1.33 : 0;
    const centerZ = -targetY + (replay ? leading : 0);
    const altitude = height + (s.flight ? Math.max(0, ball.z - 1.5) * (replay ? 0.88 : 0.53) : 0);
    const cx = targetX + Math.sin(yaw) * dist * Math.cos(pitch);
    const cy = altitude + dist * Math.sin(pitch);
    const cz = centerZ + Math.cos(yaw) * dist * Math.cos(pitch);
    camera.position.x += (cx - camera.position.x) * smooth;
    camera.position.y += (cy - camera.position.y) * smooth;
    camera.position.z += (cz - camera.position.z) * smooth;
    aim.x += (targetX - aim.x) * smooth;
    aim.y += (altitude - aim.y) * smooth;
    aim.z += (centerZ - aim.z) * smooth;
    const shake = s.hit?.big ? Math.max(0, 1 - s.hit.age * 3) : 0;
    camera.lookAt(
      aim.x + shake * 0.32 * Math.sin(s.playTime * 91),
      aim.y + shake * 0.19 * Math.cos(s.playTime * 112),
      aim.z,
    );
    camera.updateMatrixWorld();
  }
  function render(s, kits, dt, replay = false, opening = null) {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.85, Math.sqrt(2100000 / (w * h)));
    if (width !== w || height !== h || scale !== quality) {
      quality = scale;
      width = w;
      height = h;
      renderer.setPixelRatio(scale);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = clamp(48 + Math.max(0, 1 - camera.aspect) * 32, 48, 67);
      camera.updateProjectionMatrix();
    }
    setTeams(kits, s);
    dt = clamp(dt || 1 / 60, 0.001, 0.14);
    moveCamera(s, dt, replay, opening);
    for (const p of s.players) {
      const receiving =
        s.flight?.id === p.id ? clamp((s.flight.elapsed / s.flight.duration - 0.72) * 4, 0, 1) : 0;
      actors[p.id].pose(
        p,
        s.playTime,
        dt,
        p.team === s.off,
        p.id === s.carrier && !s.flight,
        s.phase !== 'pick',
        receiving,
      );
    }
    if (s.flight || s.end?.kind === 'incomplete') {
      ball.position.set(s.ball.x, s.ball.z, -s.ball.y);
      const r = s.flight && s.players[s.flight.id];
      ball.rotation.order = 'YXZ';
      ball.rotation.set(0.182, r ? Math.atan2(r.x - s.flight.x, s.flight.y - r.y) : 0, s.playTime * 18);
      ball.scale.setScalar(1.355);
    } else {
      const pocket = actors[s.carrier].pocket;
      pocket.getWorldPosition(ball.position);
      pocket.getWorldQuaternion(ball.quaternion);
      ball.scale.setScalar(1);
    }
    field.lines(s);
    markers(s, replay || opening != null);
    sparks(s);
    overlayUI.update(s, camera, h, replay || opening != null || s.phase !== 'live' || !!s.end);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.clearDepth();
    renderer.render(overlayUI.layer, overlayUI.camera);
  }
  function dispose() {
    release(scene);
    release(overlayUI.layer);
    renderer.dispose();
  }
  return { render, dispose };
}
