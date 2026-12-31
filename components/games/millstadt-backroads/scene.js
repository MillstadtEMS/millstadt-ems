import { woodland, wheelTracks, verge } from './details.js';
import * as T from 'three';
import { loadArt } from './art/mesh.js';
import { at, clip, unit, length } from './ride.js';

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
function skyDome() {
  const sky = new T.Mesh(
    new T.SphereGeometry(590, 32, 16),
    new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;
  float h(vec2 p){return fract(43758.5453*sin(dot(p,vec2(127.1,311.7))));}
  float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+vec2(1,1)),f.x),f.y);}
  void main(){
    vec3 d=normalize(dir);
    float t=smoothstep(-.04,.64,d.y);
    vec3 tone=mix(vec3(1.,.88,.7),vec3(.024,.235,.58),pow(t,.26));
    vec2 uv=d.xz/(max(d.y,.008)+.11)*2.;
    float n=.53*noise(uv)+.26*noise(uv*2.04)+.13*noise(uv*4.2)+.08*noise(uv*9.1);
    tone=mix(tone,vec3(1.,.97,.93),smoothstep(.46,.71,n)*.98*smoothstep(.015,.18,d.y));
    float sun=max(0.,dot(d,normalize(vec3(.52,.7,-.56))));
    gl_FragColor=vec4(tone+vec3(1.,.82,.48)*(.34*pow(sun,14.)+1.6*pow(sun,390.)+5.*pow(sun,3200.)),1.);
    #include <colorspace_fragment>
  }`,
    }),
  );
  sky.renderOrder = -100;
  return sky;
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
function dirtDetail(world) {
  const t = texture(768, (c, w) => {
    let state = 3941;
    function rnd() {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    }
    const data = c.createImageData(w, w);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = 88 + Math.round(rnd() * 120 + rnd() * 46);
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = 255;
    }
    c.putImageData(data, 0, 0);
    for (let i = 0; i < 9900; i++) {
      c.fillStyle = i % 2 ? '#50342b9f' : '#fffad57b';
      c.beginPath();
      c.ellipse(w * rnd(), w * rnd(), rnd() * 2 + 0.6, rnd() + 0.5, 5 * rnd(), 0, Math.PI * 2);
      c.fill();
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  const mats = new Map();
  world.children[0].traverse((m) => {
    if (!m.isMesh || m.material.metalness > 0.1) return;
    const mat = m.material;
    if (!mats.has(mat))
      mats.set(
        mat,
        new T.MeshStandardMaterial({
          map: t,
          bumpMap: t,
          bumpScale: 0.014,
          roughness: 0.91,
          vertexColors: true,
          side: T.DoubleSide,
        }),
      );
    m.material = mats.get(mat);
    const p = m.geometry.attributes.position,
      uv = new Float32Array(p.count * 2);
    for (let j = 0; j < p.count; j++) {
      uv[j * 2] = p.getX(j) * 0.36;
      uv[j * 2 + 1] = p.getZ(j) * 0.36;
    }
    m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  });
}
function particles(scene) {
  const dustMap = softDisc('#f5c188');
  const dust = Array.from({ length: 32 }, () => {
    let sprite = new T.Sprite(new T.SpriteMaterial({ map: dustMap, depthWrite: false, transparent: true }));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, t: 0, v: new T.Vector3() };
  });
  let i = 0,
    delay = 0;
  return function (r, dt, gas, show) {
    delay -= dt;
    if (r.grounded && show && r.speed > 2 && delay <= 0) {
      delay = 0.026;
      for (const side of [-1, 1]) {
        const a = dust[i++ % dust.length],
          p = at(r.s - 0.68, r.d + side * 0.44);
        a.t = 0.65;
        a.sprite.visible = true;
        a.sprite.position.set(p.x, p.z + 0.16, p.y);
        a.strength = (0.32 + gas * 0.4 + Math.abs(r.steer) * 0.24) * unit(r.speed / 10);
        a.v.set(-p.fx * 3 + side * 2 * p.fy, 1 + Math.random() * 1.1, -p.fy * 3 - side * 2 * p.fx);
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
      a.sprite.material.opacity = a.strength * a.t * 0.86;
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
  const sky = skyDome();
  scene.add(sky);
  const hemi = new T.HemisphereLight(0xe0eeff, 0xd79569, 1.16);
  const sun = new T.DirectionalLight(0xffe6bc, 2.68);
  scene.add(hemi, sun, sun.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { near: 0.5, far: 140, left: -24, right: 24, top: 24, bottom: -24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  sun.shadow.bias = -0.00014;
  sun.shadow.normalBias = 0.027;
  const { world, quad, pose, setLivery } = await loadArt(
    {
      Group: T.Group,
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
  verge(world, length);
  const marks = wheelTracks(scene);
  const env = lightBox();
  quad.traverse((m) => {
    if (m.isMesh) {
      m.material.envMap = env;
      m.material.envMapIntensity = 0.86;
      m.castShadow = true;
    }
  });
  dirtDetail(world);
  const dust = particles(scene);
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
  function resize() {
    let w = view.clientWidth || innerWidth,
      h = view.clientHeight || innerHeight;
    let ratio = Math.min(devicePixelRatio || 1, 1.7, Math.sqrt((mobile ? 1100000 : 2250000) / (w * h)));
    renderer.setPixelRatio(ratio);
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
    trickView = 0;
  function render(r, dt, mode, gas) {
    const home = mode === 'home',
      vertical = camera.aspect < 0.8;
    const p = at(home ? 154 : r.s, r.d),
      angle = Math.atan2(p.fy, p.fx),
      heading = angle + r.yaw;
    const snap = lastMode !== mode;
    lastMode = mode;
    time += dt;
    const level = home ? p.z : r.z;
    pivot.position.set(p.x, level + 0.685, p.y);
    const flip = r.spin === 'frontflip' ? -r.spinAngle : r.spin === 'backflip' ? r.spinAngle : 0;
    const spin = r.spin === 'left360' ? r.spinAngle : r.spin === 'right360' ? -r.spinAngle : 0;
    const side = r.move === 'superman' || r.move === 'heel' || flip ? 1 : 0.48;
    trickView +=
      ((!r.grounded ? Math.max(r.trick, flip ? 1 : 0) * side : 0) - trickView) * (1 - Math.exp(-dt * 5));
    pivot.rotation.set(r.roll, -heading + spin, r.pitch + flip, 'YZX');
    pose(r.steer, r.wheel, r.compression, r.steer * unit(r.speed / 12), r.preload, r.trick, r.move);
    const grad = Math.atan(
      (at((home ? 154 : r.s) + 0.45, r.d).z - at((home ? 154 : r.s) - 0.45, r.d).z) / 0.9,
    );
    if (home) pivot.rotation.z = grad;
    contact.position.set(p.x, p.z + 0.033, p.y);
    contact.rotation.set(0, -heading, grad, 'YZX');
    contact.material.opacity = 0.92 * unit(1 - (level - p.z) * 0.35);
    dust(r, dt, gas, !home);
    marks(r, dt, gas, !home);
    const pos = { x: p.x, y: level + 0.015, z: p.y };
    sun.target.position.copy(pos);
    sun.position.set(pos.x + 30, pos.y + 40, pos.z - 32);
    if (home) {
      const a = angle - 1.05 + 0.12 * Math.sin(time * 0.32);
      const radius = vertical ? 4.08 : 4.22;
      camera.fov = vertical ? 64 : clip(56 / camera.aspect, 30, 53);
      desired.set(
        pos.x + Math.cos(a) * radius,
        pos.y + 1.21 + 0.085 * Math.sin(time * 0.44),
        pos.z + Math.sin(a) * radius,
      );
      let shift = vertical ? 0 : Math.min(0.88, 0.54 * camera.aspect);
      target.set(pos.x - Math.sin(a) * shift, pos.y + (vertical ? 0.73 : 0.77), pos.z + Math.cos(a) * shift);
    } else {
      const k = unit(r.speed / 36);
      camTurn = snap ? r.travel : camTurn + (r.travel - camTurn) * (1 - Math.exp(-8 * dt));
      const a = angle + camTurn * 0.58 + 0.59 * trickView;
      const back = vertical ? 5.45 : 4.4 + 0.38 * k + 0.6 * trickView;
      const h = (vertical ? 2.7 : 1.96 + 0.33 * k) - 0.38 * trickView;
      const rise = clip(r.vz * 0.05, -0.55, 0.75);
      camera.fov = (vertical ? 73 : 52) + k * 7 + (r.boosting ? 4 : 0);
      desired.set(
        pos.x - Math.cos(a) * back,
        Math.max(at(r.s - back, r.d).z + 1.3, pos.y + h - rise),
        pos.z - Math.sin(a) * back,
      );
      let future = at(r.s + 6, r.d);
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
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }
  function dispose() {
    window.removeEventListener('resize', resize);
    scene.traverse((m) => {
      m.geometry?.dispose();
      m.material?.map?.dispose();
      m.material?.dispose();
    });
    env.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return { render, setLivery, dispose };
}
