import * as T from 'three';
import { makeKart } from './kart.js';
import { makeTown, makeLandmark, placeItems, sites, tex } from './town.js';
import { crew, lerp, clamp } from './race.js';

function sphere(color) {
  const material = new T.MeshPhongMaterial({
    color,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    specular: '#fff',
    shininess: 20,
  });
  return new T.Mesh(new T.SphereGeometry(1.96, 20, 16), material);
}
function circle(color) {
  const m = new T.Mesh(
    new T.RingGeometry(0.94, 1, 48),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
function blob() {
  let map = tex(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, '#040623ed');
    g.addColorStop(0.58, '#030824b0');
    g.addColorStop(1, '#07062800');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const m = new T.Mesh(
    new T.PlaneGeometry(3.3, 4.5),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
const cameraTo = (cam, x, y, z, tx, ty, tz) => {
  cam.position.set(x, y, z);
  cam.lookAt(tx, ty, tz);
};
export class View {
  constructor(canvas, assets) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.type = T.PCFShadowMap;
    this.renderer.setClearColor(0, 0);
    this.camera = new T.PerspectiveCamera(60, 1, 0.12, 510);
    const manager = new T.LoadingManager();
    this.ready = new Promise((res, rej) => {
      manager.onLoad = res;
      manager.onError = rej;
    });
    this.loader = new T.TextureLoader(manager);
    this.brand = this.loader.load(assets.brand);
    this.brand.colorSpace = T.SRGBColorSpace;

    this.karts = [];
    this.small = matchMedia('(pointer:coarse)').matches;
    this.quality = 1;
    this.resize();
    this.showroom = new T.Scene();
    this.showroom.add(new T.HemisphereLight(0xffffff, 0xc5caff, 2.05));
    const lit = new T.DirectionalLight(0xfffae2, 2.1),
      rim = new T.DirectionalLight(0xb1eaff, 1.2);
    lit.position.set(-4, 8, -4);
    rim.position.set(4, 3, 4);
    this.turntable = new T.Group();
    this.showroom.add(lit, rim, this.turntable);
    const stand = new T.Mesh(
      new T.CylinderGeometry(2.65, 2.76, 0.28, 80),
      new T.MeshPhongMaterial({ color: 0x263d68, specular: 0x33467f, shininess: 8 }),
    );
    stand.position.y = -0.14;
    const disk = circle(0x5cdeff);
    disk.scale.setScalar(2.55);
    disk.position.y = 0.01;
    const line = circle(0xf4fbff);
    line.scale.setScalar(2.28);
    line.position.y = 0.012;
    line.material.opacity = 0.36;
    const m = blob();
    m.position.y = 0.02;
    this.turntable.add(stand, disk, line, m);
  }
  resize() {
    const w = innerWidth,
      h = innerHeight,
      ar = w / h;
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio || 1, Math.sqrt((this.small ? 1450000 : 2550000) / (w * h))) * this.quality,
    );
    this.renderer.setSize(w, h, false);
    this.camera.aspect = ar;
    this.camera.updateProjectionMatrix();
  }
  kart(i) {
    if (!this.karts[i]) {
      const k = makeKart(crew[i], null, this.brand);
      this.karts[i] = k;
    }
    return this.karts[i];
  }
  icons() {
    // Render the actual seated models into the roster once, without a remote sprite service.
    const r = this.renderer,
      cam = this.camera,
      shots = [];
    r.setPixelRatio(1);
    r.setSize(220, 220, false);
    cam.clearViewOffset();
    cam.aspect = 1;
    cam.fov = 16.9;
    cam.updateProjectionMatrix();
    cameraTo(cam, -2.9, 2.19, -5.48, 0, 1.69, 0);
    for (let i = 0; i < crew.length; i++) {
      const k = this.kart(i);
      k.userData.garage(true);
      this.turntable.add(k);
      k.rotation.y = 0.08;
      k.userData.animate(0, 0);
      r.render(this.showroom, cam);
      shots.push(r.domElement.toDataURL('image/webp', 0.93));
      this.turntable.remove(k);
    }
    this.resize();
    return shots;
  }
  garage(id, t, rect) {
    let k = this.kart(id);
    if (k !== this.current || k.parent !== this.turntable) {
      if (this.current?.parent === this.turntable) this.turntable.remove(this.current);
      k.userData.garage(true);
      k.position.set(0, 0, 0);
      k.rotation.set(0, 0, 0);
      this.current = k;
      this.turntable.add(k);
    }
    this.renderer.shadowMap.enabled = false;
    k.rotation.y = 0.025 + Math.sin(t * 0.69) * 0.14;
    k.userData.animate(t, 0, Math.sin(t) * 0.18);
    const cam = this.camera;
    cam.fov =
      (2 * Math.atan((Math.max(3.6 / rect.height, 5.45 / rect.width) * innerHeight) / (2 * 6.62)) * 180) / Math.PI;
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      innerWidth * 0.5 - rect.x - rect.width * 0.5,
      innerHeight * 0.5 - rect.y - rect.height * 0.5,
      innerWidth,
      innerHeight,
    );
    cameraTo(cam, -3.45, 2.34, -5.5, 0, 1.08, 0);
    this.renderer.render(this.showroom, cam);
  }
  clear() {
    if (!this.scene) return;
    for (const k of this.karts) k?.removeFromParent();
    const set = new Set();
    this.scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.shadow) o.shadow.dispose();
      if (o.geometry) set.add(o.geometry);
      if (o.material) {
        set.add(o.material);
        if (o.material.map) set.add(o.material.map);
      }
    });
    for (const thing of set) thing.dispose();
    this.scene.clear();
    this.scene = null;
    this.people = [];
    this.items = null;
    this.light = null;
  }
  setup(g) {
    this.clear();
    this.camera.clearViewOffset();
    const scene = (this.scene = new T.Scene());
    this.renderer.shadowMap.enabled = !this.small;
    this.light = makeTown(scene, g.road, !this.small);
    this.items = placeItems(scene, g.items, g.road);
    this.people = g.cars.map((c) => {
      const kart = this.kart(c.id),
        shade = blob(),
        shield = sphere(0x08f5fb),
        wave = circle(0x53fffd);
      kart.userData.garage(false);
      scene.add(kart, shade, shield, wave);
      return { kart, shade, shield, wave };
    });
    this.traces = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.9 }),
      145,
    );
    this.traces.frustumCulled = false;
    scene.add(this.traces);
    this.sparkPool = [];
    this.px = new T.Object3D();
    this.hue = new T.Color();
    this.fov = 62;
    this.frame = 0;
    this.slow = 0;
  }
  draw(g, t, dt, stage = 0) {
    const cam = this.camera,
      c = g.cars[0],
      road = g.road;
    const p = road.at(c.s, c.l),
      me = this.people[0].kart;
    const slim = cam.aspect < 1.05;
    const hop = (a) => Math.sin((a.jump / 0.84) * Math.PI) * 1.75;
    for (const r of g.cars) {
      const { kart: k, shade, shield, wave } = this.people[r.i],
        q = road.at(r.s, r.l);
      const dd = (p.x - q.x) ** 2 + (p.z - q.z) ** 2;
      k.visible = shade.visible = dd < 155 ** 2 && (!r.done || !r.i);
      shield.visible = wave.visible = false;
      if (!k.visible) continue;
      k.userData.far(dd > 32 ** 2);
      const height = hop(r);
      k.position.set(q.x, height + 0.024, q.z);
      const yaw = q.yaw - r.side * 0.024 - r.drift * 0.36 + (r.stun ? (6.283 * r.stun) / 0.52 : 0);
      k.rotation.set(
        r.jump ? Math.cos((r.jump / 0.84) * Math.PI) * -0.26 : 0,
        yaw,
        -r.steer * height * 0.06,
        'YXZ',
      );
      k.userData.animate(t, r.v, r.steer, !!r.drifting, r.boost > 0, r.brake);
      shade.position.set(q.x, 0.047, q.z);
      shade.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ');
      shade.scale.setScalar(1 - 0.19 * height);
      if (r.shield || r.magnet) {
        shield.visible = true;
        shield.position.copy(k.position);
        shield.position.y += 1.15;
        shield.material.color.setHex(r.shield ? 0x00caff : 0xffc028);
        shield.material.opacity = 0.18 + 0.06 * Math.sin(11 * t);
      }
      if (r.pulse) {
        wave.visible = true;
        wave.position.set(q.x, 0.18, q.z);
        wave.scale.setScalar(0.5 + 29 * (1 - r.pulse / 0.58));
        wave.material.opacity = r.pulse * 1.6;
      }
      if (dd < 42 ** 2 && (r.drifting || r.boost || r.stun) && r.v > 2) {
        for (const side of [-1, 1]) {
          const a = road.at(r.s - 1.36, r.l + side * 0.88);
          this.sparkPool.push({
            x: a.x,
            y: 0.21 + height,
            z: a.z,
            dx: -a.dx * 2 + Math.random() * 3 - 1.5,
            dz: -a.dz * 2 + Math.random() * 3 - 1.5,
            dy: 1 + Math.random() * 3,
            life: 0.16 + Math.random() * 0.23,
            color: r.stun ? 0xff2c32 : r.charge > 1 ? 0xffcb12 : r.drifting ? 0x5efcff : 0xff8322,
          });
        }
      }
    }
    this.sparkPool = this.sparkPool.filter((a) => a.life > 0).slice(-145);
    const traces = this.traces;
    traces.count = this.sparkPool.length;
    this.sparkPool.forEach((a, i) => {
      a.life -= dt;
      a.x += a.dx * dt;
      a.y += a.dy * dt;
      a.z += a.dz * dt;
      a.dy -= 12 * dt;
      const o = this.px;
      o.position.set(a.x, a.y, a.z);
      o.scale.set(0.11, 0.12, Math.max(0.02, a.life));
      o.rotation.set(a.y, a.x, 2 * a.z);
      o.updateMatrix();
      traces.setMatrixAt(i, o.matrix);
      traces.setColorAt(i, this.hue.setHex(a.color));
    });
    traces.instanceMatrix.needsUpdate = true;
    if (traces.instanceColor) traces.instanceColor.needsUpdate = true;
    this.items(me, t);
    const intro = clamp(stage / 3.38, 0, 1);
    const range = (slim ? 8.6 : 6.8) + 1.55 * intro,
      shake = c.stun ? Math.sin(t * 53) * 0.17 : 0;
    const tail = road.at(c.s - range, c.l * 0.88),
      lead = road.at(c.s + 8, c.l * 0.68);
    const y = (slim ? 4.72 : 3.68) + 1.55 * intro;
    cam.position.set(tail.x, y + hop(c) * 0.63 + shake, tail.z);
    cam.lookAt(lead.x, 0.87 + hop(c) * 0.35 + shake, lead.z);
    cam.rotateZ(0.018 * c.steer + 0.022 * c.drift + clamp(-p.k * 0.96, -0.059, 0.059));
    this.fov = lerp(this.fov, (slim ? 74 : 61) + (c.boost ? 8 : 0) + c.v * 0.081, 1 - Math.exp(-dt * 6));
    cam.fov = this.fov;
    cam.updateProjectionMatrix();
    this.light(cam, p);
    this.renderer.render(this.scene, cam);
    if (g.time > 0 && dt > 0.028) this.slow++;
    if (++this.frame % 140 === 0) {
      if (this.slow > 76 && this.quality > 0.73) {
        this.quality *= 0.83;
        this.resize();
      }
      this.slow = 0;
    }
  }
  setupTour(site) {
    this.clear();
    this.camera.clearViewOffset();
    this.renderer.shadowMap.enabled = true;
    this.scene = new T.Scene();
    this.light = makeLandmark(this.scene, site);
  }
  tour(site, t) {
    const cam = this.camera,
      angle = Math.sin(t * 0.22) * 0.36 + 0.09;
    const kind = sites[site].type,
      tower = kind === 'tower',
      rocket = kind === 'rocket',
      hall = kind === 'cityhall';
    const narrow = cam.aspect < 1;
    const range = tower
      ? narrow
        ? 81
        : 61
      : rocket
        ? Math.max(18, 13 / cam.aspect)
        : Math.max(hall ? 25 : 21, 6 + 21 / cam.aspect);
    const aim = tower ? 24 : rocket ? 5 : hall ? 6.2 : 4.6;
    cam.fov = 53;
    const dy = narrow ? 0.123 : 0.032;
    // Reserve the left edge for the slide throughout the orbit, including on tall phones.
    const dx = rocket ? 0.135 : narrow ? 0 : 0.088;
    cam.setViewOffset(innerWidth, innerHeight, -dx * innerWidth, dy * innerHeight, innerWidth, innerHeight);
    cameraTo(cam, Math.sin(angle) * range, tower ? 17 : rocket ? 5 : 8, Math.cos(angle) * range, 0, aim, 0);
    this.light(cam);
    this.renderer.render(this.scene, cam);
  }
}
