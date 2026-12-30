import * as T from 'three';
import { makeRig } from './rigs.js';
import { rigs, LENGTH } from './sim.js';
import { road, blocks, sign, tower, sky, hazard, paint } from './town.js';

export function makeScene(canvas, logo) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  const camera = new T.PerspectiveCamera(51, 1, 0.15, 350);
  const scene = new T.Scene();
  // Project a common road centreline into the distance. Objects and road
  // share one bend so lane coordinates and the contact model stay aligned.
  const curve = { value: 0 };
  function bend(mat) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.roadCurve = curve;
      shader.vertexShader =
        'uniform float roadCurve;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 roadPos=modelMatrix * vec4(transformed,1.);
        float forwardZ=max(0.,-roadPos.z-7.);
        roadPos.x+=roadCurve*forwardZ*forwardZ;
        vec4 mvPosition=viewMatrix*roadPos;
        gl_Position=projectionMatrix*mvPosition;
      `,
        );
    };
    mat.customProgramCacheKey = () => 'code3Bend';
  }
  const sun = new T.DirectionalLight(0xffecd3, 2.03);
  sun.position.set(-53, 76, -42);
  const hemi = new T.HemisphereLight(0xfff8f0, 0xd2b2a1, 1.88);
  const town = blocks(),
    highway = road(),
    water = tower(),
    sunset = sky(true),
    day = sky(false);
  scene.fog = new T.Fog(0xefd3aa, 48, 195);
  scene.add(hemi, sun, highway, town, water);
  const signs = [
    [124, 'Millstadt', 'WELCOME TO'],
    [685, 'IL 158', 'EAST'],
    [1330, 'Rocket Park', 'NEXT EXIT'],
    [LENGTH, 'ON SCENE', 'DISTRICT 39'],
  ].map(([at, txt, sub]) => {
    const m = sign(txt, sub);
    m.position.x = 10.2;
    scene.add(m);
    return [at, m];
  });
  const finish = new T.Mesh(
    new T.PlaneGeometry(14, 2.2),
    new T.MeshBasicMaterial({
      map: paint(512, 96, (c, w, h) => {
        c.fillStyle = 'white';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1c1f2b';
        for (let j = 0; j < 3; j++) for (let k = j % 2; k < 16; k += 2) c.fillRect(k * 32, j * 32, 32, 32);
      }),
    }),
  );
  finish.rotation.x = -Math.PI / 2;
  scene.add(finish);
  for (const obj of [town, highway.children[0], water, finish, ...signs.map((a) => a[1])]) {
    obj.traverse((node) => {
      if (node.isMesh) bend(node.material);
    });
  }
  const shadow = paint(128, 128, (g, w, h) => {
    const gradient = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, '#090814ec');
    gradient.addColorStop(0.63, '#0a0b16b4');
    gradient.addColorStop(1, '#13162300');
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
  });
  const shading = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false });
  bend(shading);
  function cast(m, w, l) {
    const obj = new T.Mesh(new T.PlaneGeometry(w, l), shading);
    obj.rotation.x = -Math.PI / 2;
    obj.position.y = 0.026;
    m.add(obj);
  }
  const fleet = {},
    traffic = {},
    pool = {};
  let focus,
    ghost,
    oldGhost,
    oldW = 0,
    oldH = 0,
    oldRatio = 0,
    ratio = 1;
  function unit(id) {
    if (!fleet[id]) {
      const m = makeRig(id, logo);
      cast(m, rigs[id].width * 1.87, rigs[id].length * 1.45);
      fleet[id] = m;
      scene.add(m);
    }
    return fleet[id];
  }
  function rival(id) {
    if (oldGhost === id) return;
    if (ghost) {
      scene.remove(ghost);
      ghost.traverse((n) => {
        if (n.isMesh) n.material.dispose();
      });
    }
    const src = unit(id);
    if (src !== focus) src.visible = false;
    ghost = src.clone();
    ghost.traverse((child) => {
      if (!child.isMesh) return;
      child.material = child.material.clone();
      bend(child.material);
      child.material.transparent = true;
      child.material.opacity = 0.49;
      child.material.depthWrite = false;
    });
    scene.add(ghost);
    oldGhost = id;
  }
  function showItems(s, t) {
    const used = {};
    for (const item of s?.items || []) {
      const dz = s.d - item.d;
      if (item.hidden || dz > 13 || dz < -164) continue;
      const k = item.type;
      if (!traffic[k]) {
        traffic[k] = hazard(k);
        cast(traffic[k], k === 'tire' ? 1.7 : 4, k === 'car' || k === 'truck' ? 6.4 : 2.35);
        pool[k] = [];
      }
      const index = used[k] || 0;
      used[k] = index + 1;
      if (!pool[k][index]) {
        const m = traffic[k].clone();
        pool[k].push(m);
        scene.add(m);
      }
      const m = pool[k][index];
      m.visible = true;
      m.position.set(item.x, 0, dz);
      if (k === 'kit') {
        m.position.y = 0.13 + 0.12 * Math.sin(t * 5);
        m.rotation.y = 0.34 * Math.sin(t * 3);
      }
      if (k === 'tire') m.rotation.y = Math.atan2(item.dir * 3, 7);
      if (item.cleared)
        m.rotation.y = -Math.sign(item.x) * Math.min(0.33, Math.abs(7.4 - Math.abs(item.x)) * 0.14);
      else if (k === 'truck' || k === 'car') m.rotation.y = 0;
    }
    for (const k of Object.keys(pool))
      for (let i = used[k] || 0; i < pool[k].length; i++) pool[k][i].visible = false;
  }
  let w,
    h,
    low = 0,
    frames = 0,
    start = 0;
  function render(id, s, other, t, brake, reduce) {
    const menu = !s,
      d = s?.d || 0;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const aspect = w / h,
      portrait = aspect < 0.92;
    if (w !== oldW || h !== oldH || ratio !== oldRatio) {
      const resolution = Math.min(devicePixelRatio || 1, Math.sqrt(1850000 / (w * h)), 1.85) * ratio;
      renderer.setPixelRatio(resolution);
      renderer.setSize(w, h, false);
      oldW = w;
      oldH = h;
      oldRatio = ratio;
    }
    if (!menu && !reduce) {
      frames++;
      if (t - start > 2) {
        if (frames < 72 && ++low > 1 && ratio > 0.68) {
          ratio *= 0.85;
          low = 0;
        }
        frames = 0;
        start = t;
      }
    }
    const x = s?.x || 0;
    if (focus) focus.visible = false;
    focus = unit(id);
    focus.visible = true;
    const length = rigs[id].length,
      turn = (s?.vx || 0) * -0.017;
    focus.position.set(x, 0, 0);
    focus.rotation.set(brake ? -0.014 : 0, turn, turn * 0.21);
    focus.userData.update(reduce ? 0 : t, s?.speed || 0, brake, true);
    if (
      other &&
      s &&
      Math.abs(other.d - s.d) < 138 &&
      !other.done &&
      (Math.abs(other.d - d) > 4 || Math.abs(x - other.x) > 1.6)
    ) {
      rival(other.id);
      ghost.visible = true;
      ghost.position.set(other.x, 0, d - other.d);
    } else if (ghost) ghost.visible = false;
    showItems(s, t);
    town.userData.advance(d, menu);
    highway.userData.advance(d);
    for (const [at, m] of signs) {
      m.visible = !menu && Math.abs(d - at) < 165;
      m.position.z = d - at;
    }
    finish.position.set(0, 0.02, d - LENGTH);
    finish.visible = !menu && LENGTH - d < 140;
    const dusk = menu || d > 1330;
    scene.background = dusk ? sunset : day;
    scene.fog.color.setHex(dusk ? 0xf3bf92 : 0xf6dfc9);
    water.position.set(menu ? 43 : -17, 0, menu ? 49 : d - (d < 520 ? 416 : 1840));
    water.scale.setScalar(menu ? 0.59 : 1);
    water.rotation.y = menu ? 0.51 : 0.34;
    curve.value = menu ? 0 : Math.sin(d * 0.011) * 0.00132 + Math.sin(d * 0.023) * 0.00058;
    camera.aspect = aspect;
    camera.clearViewOffset();
    if (menu) {
      const angle = 0.88 + (reduce ? 0 : 0.065 * Math.sin(t * 0.42));
      const wide = portrait ? 0.93 : Math.min(0.55, (h <= 610 ? 0.9 : 1.02) / aspect);
      const dist = (length * 0.85 + 2.1) / wide / (2 * aspect * Math.tan(0.31));
      camera.fov = 35;
      camera.position.set(-Math.sin(angle) * dist, 1.85 + dist * 0.072, -Math.cos(angle) * dist);
      camera.lookAt(0, id === 'police' ? 1.05 : 1.45, 0);
      camera.setViewOffset(
        w,
        h,
        (portrait ? 0 : -0.177) * w,
        (portrait ? (h < 700 ? 0.105 : 0.055) : h < 520 ? 0.079 : 0.028) * h,
        w,
        h,
      );
    } else {
      const shake = reduce ? 0 : Math.max(0, s.impact - 0.55);
      const speed = s.speed / 34;
      camera.fov = portrait ? 62 : 52 + 4 * speed;
      const height = portrait ? 9.2 : 7.6,
        back = (portrait ? 14 : 11) + length * 0.43;
      camera.position.set(
        x * 0.54 + shake * Math.sin(t * 85) * 0.48,
        height + shake * Math.cos(t * 58),
        back,
      );
      camera.lookAt(x * 0.34, 0.3, -(portrait ? 15 : 10.5));
      camera.rotateZ(-turn * 0.15);
      if (portrait) camera.setViewOffset(w, h, 0, 0.056 * h, w, h);
    }
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    sunset.dispose();
    day.dispose();
    renderer.dispose();
  }
  return { render, dispose };
}
