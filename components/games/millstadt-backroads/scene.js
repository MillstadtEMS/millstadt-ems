import { freeland } from './freeland.js';
import { contactAt, fieldDetails } from './fields.js';
import { water } from './range.js';
import { woodland, wheelTracks } from './details.js';
import * as T from 'three';
import { atmosphere } from './atmosphere.js';
import { raceway } from './raceway.js';
import { landscape } from './landscape.js';
import { loadArt } from './art/mesh.js';
import { at, clip, unit } from './ride.js';

function texture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}
function softDisc(tone) {
  return texture(128, (c, w) => {
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, tone);
    grad.addColorStop(0.37, tone + '99');
    grad.addColorStop(1, tone + '00');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, w);
  });
}
function lightBox() {
  const t = texture(256, (c, w) => {
    const g = c.createLinearGradient(0, 0, 0, w);
    for (const [i, col] of [
      [0, '#799cc8'],
      [0.34, '#c2e7ff'],
      [0.46, '#fffadc'],
      [0.49, '#424930'],
      [0.53, '#54452d'],
      [1, '#825238'],
    ])
      g.addColorStop(i, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    c.fillStyle = 'white';
    c.fillRect(18, 24, 15, 82);
    c.fillRect(140, 50, 22, 29);
  });
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function particles(scene, camera) {
  const dustMap = softDisc('#f5c188');
  const dust = Array.from({ length: 32 }, () => {
    let sprite = new T.Sprite(new T.SpriteMaterial({ map: dustMap, depthWrite: false, transparent: true }));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, t: 0, v: new T.Vector3() };
  });
  let i = 0,
    delay = 0;
  return function (r, dt, gas, show, wet) {
    delay -= dt;
    if (r.grounded && show && r.speed > 2 && delay <= 0) {
      delay = 0.026;
      for (const side of [-1, 1]) {
        const a = dust[i++ % dust.length],
          p = contactAt(r, -0.68, r.profile?.bike ? 0 : side * 0.44),
          splash = r.surface === 'creek';
        a.t = 0.65;
        a.sprite.visible = true;
        a.sprite.material.color.setHex(splash ? 0xacffff : wet || r.surface === 'mud' ? 0x744934 : 0xffebcb);
        a.sprite.position.set(p.x, splash ? Math.max(water, p.z) + 0.16 : p.z + 0.16, p.y);
        a.strength = (0.32 + gas * 0.4 + Math.abs(r.steer) * 0.24) * unit(r.speed / 10);
        a.v.set(
          -p.fx * 3 + side * 2 * p.fy,
          (splash ? 3 : 1) + Math.random() * 1.1,
          -p.fy * 3 - side * 2 * p.fx,
        );
      }
    }
    for (const a of dust) {
      if (!a.sprite.visible) continue;
      a.t -= dt;
      if (a.t <= 0 || !show) {
        a.sprite.visible = false;
        continue;
      }
      a.sprite.position.addScaledVector(a.v, dt);
      a.sprite.material.opacity =
        a.strength * a.t * 0.78 * unit((a.sprite.position.distanceTo(camera.position) - 1.6) * 0.5);
      a.sprite.scale.setScalar(0.46 + (0.65 - a.t) * 3.2);
    }
  };
}

export async function createScene(view, resources) {
  const gl = view.getContext('webgl2', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('WebGL 2 is unavailable. Enable hardware acceleration and reopen the game.');
  const renderer = new T.WebGLRenderer({ canvas: view, context: gl, antialias: true, alpha: false });
  const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 820;
  const camera = new T.PerspectiveCamera(53, 1, 0.06, 660),
    scene = new T.Scene();
  scene.background = new T.Color(0x97c4e4);
  scene.fog = new T.FogExp2(0xeaddca, 0.00345);

  const hemi = new T.HemisphereLight(0xe0eeff, 0xd79569, 1.16);
  const sun = new T.DirectionalLight(0xffe6bc, 2.68);
  scene.add(hemi, sun, sun.target);
  const sky = atmosphere(scene, sun, hemi, mobile);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { near: 0.5, far: 140, left: -24, right: 24, top: 24, bottom: -24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  sun.shadow.bias = -0.00014;
  sun.shadow.normalBias = 0.027;
  let {
    loadRide,
    world,
    quad,
    pose,
    setLivery: paintQuad,
    cloneRacer,
  } = await loadArt(
    {
      Group: T.Group,
      Matrix4: T.Matrix4,
      SkinnedMesh: T.SkinnedMesh,
      Skeleton: T.Skeleton,
      Bone: T.Bone,
      BufferAttribute: T.BufferAttribute,
      BufferGeometry: T.BufferGeometry,
      Mesh: T.Mesh,
      Vector3: T.Vector3,
      MeshStandardMaterial: T.MeshStandardMaterial,
      DoubleSide: T.DoubleSide,
    },
    new URL('art/', document.baseURI),
    async (url) => resources[url.pathname.split('/').pop()],
  );
  const pivot = new T.Group();
  pivot.add(quad);
  quad.position.y = -0.67;
  scene.add(world, pivot);
  woodland(world.children[1]);
  const terrain = landscape(
    {
      DataTexture: T.DataTexture,
      RGBAFormat: T.RGBAFormat,
      RepeatWrapping: T.RepeatWrapping,
      LinearFilter: T.LinearFilter,
      LinearMipmapLinearFilter: T.LinearMipmapLinearFilter,
      CanvasTexture: T.CanvasTexture,
      MeshStandardMaterial: T.MeshStandardMaterial,
      DoubleSide: T.DoubleSide,
      MeshLambertMaterial: T.MeshLambertMaterial,
      BufferAttribute: T.BufferAttribute,
      BufferGeometry: T.BufferGeometry,
      Float32BufferAttribute: T.Float32BufferAttribute,
      Uint8BufferAttribute: T.Uint8BufferAttribute,
      Mesh: T.Mesh,
      LOD: T.LOD,
      Group: T.Group,
      MeshBasicMaterial: T.MeshBasicMaterial,
      SRGBColorSpace: T.SRGBColorSpace,
    },
    world,
    mobile,
  );
  raceway(world);
  const marks = wheelTracks(scene);
  const env = lightBox();
  quad.traverse((m) => {
    if (m.isMesh) {
      m.material.envMap = env;
      m.material.envMapIntensity = 0.86;
      m.castShadow = true;
    }
  });

  const fields = new T.Group(),
    garage = new T.Group();
  fields.visible = garage.visible = false;
  scene.add(fields, garage);
  let sandbox, animateRiver;
  function initRoam() {
    if (!sandbox) {
      sandbox = freeland(null, fields, mobile);
      animateRiver = fieldDetails(fields, env);
    }
    sandbox.wet(weather === 2 ? 1 : 0);
    return sandbox.obstacles;
  }
  async function selectRide(index) {
    const machine = await loadRide(index);
    if (quad === machine.quad) return;
    garage.add(quad);
    ({ quad, pose, setLivery: paintQuad } = machine);
    pivot.add(quad);
    quad.position.y = -0.67;
    quad.traverse((m) => {
      if (!m.isMesh) return;
      m.material.envMap = env;
      m.material.envMapIntensity = 0.86;
      m.castShadow = true;
    });
  }
  const dust = particles(scene, camera);
  const contact = new T.Mesh(
    new T.PlaneGeometry(2.75, 1.74),
    new T.MeshBasicMaterial({
      map: softDisc('#1b1008'),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  contact.geometry.rotateX(-Math.PI / 2);
  scene.add(contact);
  const rivals = [1, 2, 3].map((n) => {
    const rival = cloneRacer(n),
      base = new T.Group(),
      shadow = contact.clone();
    shadow.material = contact.material.clone();
    base.visible = shadow.visible = false;
    base.add(rival.quad);
    rival.quad.position.y = -0.67;
    const finishes = new Set();
    rival.quad.traverse((m) => {
      if (m.isMesh) {
        m.material.envMap = env;
        m.material.envMapIntensity = 0.85;
        m.material.alphaHash = true;
        finishes.add(m.material);
      }
    });
    scene.add(base, shadow);
    return { ...rival, base, shadow, finishes };
  });
  const trail = roost(scene, mobile, camera);
  let weather = 0;
  function setLivery(index) {
    paintQuad(index);
    rivals.forEach((bot, i) => bot.setLivery((index + i + 1) % 4));
  }
  function setLight(index) {
    weather = index;
    sky.select(index);
    terrain?.wet?.(index === 2 ? 1 : 0);
  }
  function competition(bots, p, dt) {
    for (let i = 0; i < 3; i++) {
      const b = bots?.[i],
        { base, shadow, pose } = rivals[i];
      if (!b || b.retired) {
        base.visible = shadow.visible = false;
        continue;
      }
      const q = at(b.s, b.d),
        dist = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      base.visible = shadow.visible = dist < (mobile ? 125 : 205) ** 2;
      if (!base.visible) continue;
      const a = -Math.atan2(q.fy, q.fx) - b.yaw;
      const pitch = b.spin === 'frontflip' ? -b.spinAngle : b.spin === 'backflip' ? b.spinAngle : 0;
      const spin = b.spin === 'left360' ? b.spinAngle : b.spin === 'right360' ? -b.spinAngle : 0;
      base.position.set(q.x, b.z + 0.685, q.y);
      base.rotation.set(b.roll, a + spin, b.pitch + pitch, 'YZX');
      pose(b.steer, b.wheel, b.compression, b.steer * unit(b.speed / 12), b.preload, b.trick, b.move, {
        speed: b.speed,
        time,
        air: b.grounded ? 0 : b.air,
        boost: b.boosting,
      });
      shadow.position.set(q.x, q.z + 0.04, q.y);
      shadow.rotation.set(0, a, Math.atan(at(b.s + 0.5, b.d).z - at(b.s - 0.5, b.d).z), 'YZX');
      shadow.material.opacity = 0.98 * unit(1 - (b.z - q.z) * 0.32);
    }
    trail(dt, bots, weather);
  }
  // Dither only the rival directly between the chase camera and the rider.
  // Keep the tires' contact shadow and full collision response throughout a pass.
  const ray = new T.Vector3(),
    offset = new T.Vector3();
  function clearView() {
    ray.subVectors(pivot.position, camera.position);
    const focusRange = ray.length();
    ray.normalize();
    for (const rival of rivals) {
      if (!rival.base.visible) continue;
      offset.subVectors(rival.base.position, camera.position);
      const depth = offset.dot(ray);
      const lateral = offset.addScaledVector(ray, -depth).length();
      const opacity = 1 - unit((focusRange - depth - 0.8) / 1.35) * unit((1.66 - lateral) / 0.88);
      for (const mat of rival.finishes) mat.opacity = opacity;
    }
  }
  let quality = 1;
  function resize() {
    let w = view.clientWidth || innerWidth,
      h = view.clientHeight || innerHeight;
    let ratio = Math.min(devicePixelRatio || 1, 1.7, Math.sqrt((mobile ? 1100000 : 2250000) / (w * h)));
    renderer.setPixelRatio(ratio * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  const focus = new T.Vector3(),
    desired = new T.Vector3(),
    look = new T.Vector3(),
    target = new T.Vector3();
  let lastMode = '',
    time = 0,
    camTurn = 0,
    trickView = 0,
    boostEase = 0,
    landing = 0,
    rollEase = 0,
    measured = 0,
    frames = 0;
  // Use sustained frame times, avoiding the initial compilation frames.
  function budget(dt) {
    if (dt <= 0 || dt >= 0.1 || time < 2) return;
    measured += dt;
    frames++;
    if (measured < 2.5) return;
    const fps = frames / measured;
    const next = clip(quality + (fps < 43 ? -0.12 : fps > 57 ? 0.05 : 0), 0.68, 1);
    if (next !== quality) {
      quality = next;
      resize();
    }
    frames = measured = 0;
  }
  function render(r, dt, mode, gas, bots, impact = 0, wide = false) {
    const home = mode === 'home',
      vertical = camera.aspect < 0.8;
    const roam = !!r.roam && !home;
    world.visible = !roam;
    fields.visible = roam;
    if (roam) {
      sandbox.update(r.x, r.y);
      animateRiver(time);
    }
    const ahead = (dist) => (home ? at(154 + dist, r.d) : contactAt(r, dist));
    const p = ahead(0),
      angle = Math.atan2(p.fy, p.fx),
      heading = angle + r.yaw;
    const snap = lastMode !== mode;
    lastMode = mode;
    time += dt;
    if (!home) budget(dt);
    competition(home ? null : bots, p, dt);
    if (snap) {
      boostEase = landing = rollEase = camTurn = trickView = 0;
    }
    boostEase += (+r.boosting - boostEase) * (1 - Math.exp(-dt * 7));
    landing = Math.max(landing * Math.exp(-dt * 10), impact);
    rollEase += (r.steer * unit(r.speed / 25) * 0.036 - rollEase) * (1 - Math.exp(-dt * 6));
    const level = home ? p.z : r.z;
    pivot.position.set(p.x, level + 0.685, p.y);
    const flip = r.spin === 'frontflip' ? -r.spinAngle : r.spin === 'backflip' ? r.spinAngle : 0;
    const spin = r.spin === 'left360' ? r.spinAngle : r.spin === 'right360' ? -r.spinAngle : 0;
    const side = r.move === 'superman' || r.move === 'heel' || flip ? 1 : 0.48;
    trickView +=
      ((!r.grounded ? Math.max(r.trick, flip ? 1 : 0) * side : 0) - trickView) * (1 - Math.exp(-dt * 5));
    pivot.rotation.set(r.roll, -heading + spin, r.pitch + flip, 'YZX');
    pose(r.steer, r.wheel, r.compression, r.steer * unit(r.speed / 12), r.preload, r.trick, r.move, {
      time,
      speed: r.speed,
      air: r.grounded ? 0 : r.air,
      boost: r.boosting,
    });
    const grad = Math.atan((ahead(0.45).z - ahead(-0.45).z) / 0.9);
    if (home) pivot.rotation.z = grad;
    contact.scale.y = r.profile?.bike ? 0.42 : 1;
    contact.position.set(p.x, p.z + 0.033, p.y);
    contact.rotation.set(0, -heading, grad, 'YZX');
    contact.material.opacity = 0.92 * unit(1 - (level - p.z) * 0.35);
    dust(r, dt, gas, !home && (!!r.speed || r.s > 0), weather === 2);
    marks(r, dt, gas, !home);
    const pos = { x: p.x, y: level + 0.015, z: p.y };

    if (home) {
      const a = angle - 1.05 + 0.12 * Math.sin(time * 0.32);
      const radius = vertical ? 4.24 : 4.55;
      camera.fov = vertical ? 64 : clip(56 / camera.aspect, 30, 53);
      desired.set(
        pos.x + Math.cos(a) * radius,
        pos.y + 1.21 + 0.085 * Math.sin(time * 0.44),
        pos.z + Math.sin(a) * radius,
      );
      let shift = vertical ? 0 : Math.min(0.88, 0.54 * camera.aspect);
      target.set(pos.x - Math.sin(a) * shift, pos.y + (vertical ? 0.68 : 0.72), pos.z + Math.cos(a) * shift);
    } else {
      const k = unit(r.speed / 36);
      camTurn = snap ? r.travel : camTurn + (r.travel - camTurn) * (1 - Math.exp(-8 * dt));
      const a = angle + camTurn * 0.69 + 0.78 * trickView + clip((r.yaw - r.travel) * 0.2, -0.08, 0.08);
      const grid = bots ? unit(1 - r.speed / 15) : 0;
      const back = (vertical ? 5.35 : 4.01) + 0.46 * k + 0.53 * trickView + (wide ? 1.46 : 0) + grid * 0.65;
      const h =
        (vertical ? 2.58 : 1.77 + 0.32 * k) +
        grid * 0.63 -
        0.34 * trickView +
        (wide ? 0.79 : 0) -
        landing * 0.23 +
        Math.sin(time * 39) * k * 0.008;
      const rise = clip(r.vz * 0.05, -0.55, 0.75);
      camera.fov = (vertical ? 72 : 51) + k * 9 + 6.5 * boostEase;
      desired.set(
        pos.x - Math.cos(a) * back,
        Math.max(ahead(-back).z + 1.3, pos.y + h - rise),
        pos.z - Math.sin(a) * back,
      );
      let future = ahead(6);
      target.set(
        pos.x + (future.x - pos.x) * (0.32 - 0.24 * trickView),
        pos.y + 1.05 + clip((future.z - p.z) * 0.22, -0.6, 0.8) + rise * 0.42,
        pos.z + (future.y - pos.z) * (0.32 - 0.24 * trickView),
      );
      if (!r.grounded) target.y -= Math.min(0.68, (pos.y - p.z) * 0.07);
    }
    camera.updateProjectionMatrix();
    if (snap || home) {
      camera.position.copy(desired);
      look.copy(target);
    } else {
      const lag = 1 - Math.exp(-24 * dt);
      focus.subVectors(desired, camera.position);
      camera.position.addScaledVector(focus, lag);
      look.lerp(target, lag);
    }
    camera.lookAt(look);
    if (!home) camera.rotateZ(rollEase + Math.sin(time * 26) * landing * 0.013);
    if (bots) clearView();
    sky.update(camera, pos, time, r.speed);
    renderer.render(scene, camera);
  }
  function dispose() {
    window.removeEventListener('resize', resize);
    scene.traverse((m) => {
      if (m.isInstancedMesh) m.dispose();
      m.geometry?.dispose();
      m.skeleton?.dispose();
      m.material?.bumpMap?.dispose();
      m.material?.normalMap?.dispose();
      m.material?.map?.dispose();
      m.material?.dispose();
    });
    env.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  function reset() {
    lastMode = '';
    landing = 0;
    trail(0, null, weather);
  }
  return { render, setLivery, setLight, reset, dispose, initRoam, selectRide };
}
// Shared quad billboards let the entire pack kick up a single batch of dust.
function roost(scene, mobile, camera) {
  const max = mobile ? 64 : 128;
  const geom = new T.PlaneGeometry(1, 1);
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: softDisc('#f4d19e'),
    opacity: 0.24,
    side: T.FrontSide,
  });
  const cloud = new T.InstancedMesh(geom, mat, max);
  cloud.frustumCulled = false;
  cloud.count = 0;
  scene.add(cloud);
  const obj = new T.Object3D(),
    parts = Array.from({ length: max }, () => ({ life: 0 }));
  let slot = 0,
    delay = 0;
  return function (dt, bots, weather) {
    cloud.count = 0;
    if (!bots) {
      for (const a of parts) a.life = 0;
      return;
    }
    mat.color.setHex(weather === 2 ? 0x66544c : 0xffddb3);
    delay -= dt;
    if (delay < 0) {
      delay = mobile ? 0.066 : 0.042;
      for (const b of bots)
        if (!b.retired && b.grounded && b.speed > 4) {
          const q = at(b.s - 0.86, b.d + Math.random() - 0.5),
            a = parts[slot++ % max];
          Object.assign(a, {
            life: 1,
            x: q.x,
            z: q.y,
            y: q.z + 0.21,
            phase: Math.random() * 6.28,
            dy: Math.random() * 1.2 + 0.5,
            vx: Math.random() * 1.8 - 0.65,
            vz: Math.random() * 1.8 - 0.9,
            size: 0.75 + Math.random() * 0.49,
          });
        }
    }
    for (const a of parts) {
      if (a.life <= 0) continue;
      a.life -= dt;
      a.y += dt * a.dy;
      a.x += dt * a.vx;
      a.z += dt * a.vz;
      obj.position.set(a.x, a.y, a.z);
      // Dust behind the player must not grow into a screen-filling sprite.
      const clear = unit((obj.position.distanceTo(camera.position) - 3.8) * 0.36);
      if (!clear) continue;
      obj.rotation.copy(camera.rotation);
      obj.rotateZ(a.phase);
      obj.scale.setScalar(clear * a.size * (0.66 + 2.6 * (1 - a.life)) * unit(a.life * 3.2));
      obj.updateMatrix();
      cloud.setMatrixAt(cloud.count++, obj.matrix);
    }
    cloud.instanceMatrix.needsUpdate = true;
  };
}
