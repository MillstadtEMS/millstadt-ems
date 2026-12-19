// Additional station choreography. All geometry and materials are built from
// the chore scene's Three classes, belong to this clip, and are retired with it.
// The existing pose callback stays responsible for the hands, tools and camera.
const none = () => {};
const clamp = (n) => Math.max(0, Math.min(1, n));
function step(t, a, b) {
  const v = clamp((t - a) / (b - a));
  return v * v * (3 - 2 * v);
}
function pulse(t, a, b, c, d) {
  return step(t, a, b) * (1 - step(t, c, d));
}
function random(i) {
  const a = Math.sin(i * 381.1 + 9.357) * 48712.13;
  return a - Math.floor(a);
}
const near = (a, b) => Math.abs(a - b) < 0.0002;
const tau = 2 * Math.PI;

// Reuse a handful of local buffers across all the new meshes. The scene's
// disposal pass can then release them exactly once, including an early skip.
function kit(scene, root) {
  const floor = scene.getObjectByName("Station floor");
  const unit = scene.getObjectByName("Station paint")?.geometry;
  const soft = scene.getObjectByName("Station soft")?.geometry ?? unit;
  let tube = scene.getObjectByName("Station tube")?.geometry;
  if (!tube)
    root.traverse((m) => {
      if (!tube && m.geometry?.type === "CylinderGeometry") tube = m.geometry;
    });
  if (!floor || !unit) return null;
  const Mesh = floor.constructor,
    Group = root.constructor;
  const Material = floor.material.constructor;
  const Vector = root.position.constructor;
  const materials = new Map();
  const geometries = {};
  const axis = new Vector(0, 1, 0),
    delta = new Vector();
  function geometry(key) {
    if (geometries[key]) return geometries[key];
    if (key === "bead" && tube) {
      // Rounded droplet, unit diameter. Use the same low-detail topology in
      // every view so there is no distant geometry switch during a close-up.
      const g = new tube.constructor(0.5, 0.5, 1, 12, 8, true);
      const a = g.getAttribute("position"),
        n = g.getAttribute("normal");
      for (let i = 0; i < a.count; i++) {
        const angle = Math.PI * a.getY(i);
        const x = a.getX(i) * Math.cos(angle),
          z = a.getZ(i) * Math.cos(angle);
        const y = 0.5 * Math.sin(angle);
        a.setXYZ(i, x, y, z);
        n.setXYZ(i, 2 * x, 2 * y, 2 * z);
      }
      geometries[key] = g;
    } else if (key === "rod" && tube) geometries[key] = new tube.constructor(0.5, 0.5, 1, 16);
    else geometries[key] = (key === "soft" ? soft : unit).clone();
    return geometries[key];
  }
  function material(color, opacity = 1, light = 0, sheen = 0.58) {
    const key = [color, opacity, light, sheen].join("-");
    if (!materials.has(key)) {
      materials.set(
        key,
        new Material({
          color,
          roughness: sheen,
          metalness: 0.05,
          transparent: opacity < 1,
          opacity,
          depthWrite: opacity >= 1,
          emissive: light ? color : 0,
          emissiveIntensity: light,
        }),
      );
    }
    return materials.get(key);
  }
  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function part(parent, key, color, x, y, z, w, h, d) {
    const m = new Mesh(geometry(key), color?.isMaterial ? color : material(color));
    m.name = "Station detail · " + parent.name;
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.receiveShadow = !m.material.transparent;
    parent.add(m);
    return m;
  }
  function join(mesh, from, to, width) {
    delta.subVectors(to, from);
    const length = Math.max(delta.length(), 0.00001);
    mesh.position.copy(from).lerp(to, 0.5);
    mesh.scale.set(width, length + 0.001, width);
    mesh.quaternion.setFromUnitVectors(axis, delta.normalize());
  }
  return { scene, root, Vector, material, group, part, join };
}

function oxygen({ root, group, part }) {
  const dial = root.getObjectByName("Inspection dial");
  if (!dial) return none;
  const needle = dial.children.find(
    (m) =>
      m.isMesh && near(m.position.z, 0.051) && near(m.position.x, 0.0137) && near(m.position.y, 0.0191),
  );
  if (!needle) return none;
  const home = needle.rotation.z;
  const arm = group(dial, "Moving dial pointer");
  // Rotate about the axle, not the centre of the rectangular needle.
  const radius = Math.hypot(needle.position.x, needle.position.y);
  arm.add(needle);
  needle.position.set(radius, 0, 0.051);
  needle.rotation.z = 0;
  part(arm, "box", 0x1c333e, 0.045, 0, 0.052, 0.041, 0.0025, 0.001);
  part(dial, "rod", 0xf1bd59, 0, 0, 0.057, 0.01, 0.003, 0.01).rotation.x = Math.PI / 2;
  // Small pressed calibration marks below the pivot. No simulated readings.
  for (const x of [-0.012, 0, 0.012]) part(dial, "box", 0x345365, x, -0.038, 0.0475, 0.007, 0.0019, 0.0008);
  return (t) => {
    const lift = step(t, 0.321, 0.522);
    const oscillation = Math.max(0, t - 0.504);
    const settle = Math.sin(oscillation * 106) * Math.exp(-oscillation * 24);
    arm.rotation.z = 3.51 + (home - 3.51) * lift - 0.16 * settle;
  };
}

function inspect({ scene, root, part, material }) {
  const ambulance = scene.getObjectByName("Millstadt EMS • M3935");
  const light = root.getObjectByName("Ribbed inspection light");
  if (!ambulance || !light) return none;
  const lens = part(light, "rod", material(0xffedbf, 1, 2.3), 0, 0, 0.141, 0.069, 0.002, 0.069);
  lens.rotation.x = Math.PI / 2;
  // Use the actual rig's rear lamps and response lenses. No draw-time
  // material changes to the parked units in the rest of the district.
  return (t) => {
    const power = pulse(t, 0.033, 0.108, 0.718, 0.823);
    lens.visible = power > 0.04;
    lens.material.emissiveIntensity = power * 2.3;
    const test = (t > 0.093 && t < 0.275) || (t > 0.805 && t < 0.914);
    ambulance.userData.response?.(test, 11 * t, false);
    ambulance.userData.brake?.((t > 0.217 && t < 0.335) || (t > 0.645 && t < 0.761));
  };
}

function stretcher({ root, part, material, group }) {
  if (!root.getObjectByName("Rolling cot • X frame")) return none;
  const deck = group(root, "Cot cleaning pass");
  const soil = material(0x715e4d, 0.89);
  const wet = material(0xa6e6ec, 0.45, 0, 0.09);
  const patches = [];
  for (let i = 0; i < 13; i++) {
    const u = 0.044 + i * 0.076,
      x = 0.002 + 0.834 * u,
      z = 0.516 + 0.126 * Math.sin(u * Math.PI * 6);
    const grime = part(deck, "bead", soil, x, 0.927, z, 0.09, 0.003, 0.048);
    grime.rotation.y = 0.42 * Math.sin(i * 7);
    const drop = part(deck, "bead", soil, x + 0.026, 0.9276, z + 0.035, 0.018, 0.004, 0.014);
    const stripe = part(deck, "bead", wet, x, 0.927, z, 0.094, 0.003, 0.081);
    stripe.rotation.y = 0.62 * Math.sin(i * 8);
    patches.push({ u, grime, drop, stripe });
  }
  return (t) => {
    const sweep = step(t, 0.098, 0.841);
    for (const { u, grime, drop, stripe } of patches) {
      const clean = step(sweep, u - 0.052, u + 0.037);
      const wetness = clean * (1 - step(sweep, u + 0.04, u + 0.25)) * (1 - step(t, 0.838, 0.944));
      grime.visible = drop.visible = clean < 0.99;
      grime.scale.x = 0.09 * (1 - clean);
      grime.scale.z = 0.048 * (1 - clean);
      stripe.visible = wetness > 0.01;
      stripe.scale.x = 0.107 * wetness;
      stripe.scale.z = 0.09 * wetness;
    }
  };
}

function stock({ root, part, material, group }) {
  // Locate both moving units by the native pack's wrap and edge band. Their
  // transform follows the hand through the two transfers into the bag.
  const packs = root.children.filter(
    (g) =>
      g.isGroup &&
      g.children.some((m) => m.isMesh && near(m.position.y, 0.095) && near(m.position.z, 0.072)),
  );
  if (packs.length !== 2) return none;
  const blue = material(0x369dca),
    checked = material(0x47cfa7, 1, 0.23);
  const cases = packs.map((pack) => {
    const contents = pack.children.slice();
    const pivot = group(pack, "Supply pack in hand");
    pivot.add(...contents);
    const g = group(pivot, "Inventory pack seal");
    part(g, "box", 0xf3f2dd, 0, -0.049, 0.0725, 0.106, 0.044, 0.002);
    for (let j = 0; j < 9; j++)
      part(
        g,
        "box",
        0x1b3046,
        -0.04 + 0.0098 * j,
        -0.049,
        0.074,
        0.002 + 0.003 * (j % 3 === 0),
        0.03,
        0.001,
      );
    const tab = part(g, "soft", blue, 0.039, 0.103, 0.038, 0.035, 0.012, 0.052);
    return { pivot, tab };
  });
  return (t) => {
    for (const [i, { pivot, tab }] of cases.entries()) {
      const inspection = i ? pulse(t, 0.617, 0.69, 0.73, 0.795) : pulse(t, 0.165, 0.226, 0.272, 0.345);
      const finish = i ? 0.835 : 0.405;
      // Pivot the wrapper under the grip, then seat the two packs separately.
      pivot.rotation.y = (i ? -0.42 : 0.42) * inspection;
      pivot.rotation.x = -0.17 * inspection;
      pivot.position.z = 0.019 * inspection;
      pivot.position.y = -0.005 * pulse(t, finish - 0.003, finish + 0.015, finish + 0.028, finish + 0.061);
      tab.material = t >= finish ? checked : blue;
    }
  };
}

function count({ root, part, group, material }) {
  const cases = root.children.filter(
    (g) => g.isGroup && near(g.position.y, 0.887) && near(g.position.z, 0.477),
  );
  if (cases.length !== 2) return none;
  const dim = material(0x707984),
    teal = material(0x40dfbf, 1, 0.38),
    gold = material(0xeab456, 1, 0.17);
  const locks = cases.map((box) => {
    const tag = group(box, "Case verification latch");
    const ring = part(tag, "rod", 0x1c354e, 0, 0.17, 0, 0.042, 0.006, 0.042);
    const status = part(tag, "rod", dim, 0, 0.174, 0, 0.027, 0.004, 0.027);
    const seal = part(tag, "soft", dim, 0, 0.129, 0.122, 0.026, 0.032, 0.006);
    for (const d of [-1, 1]) part(tag, "box", 0xd7e6e6, d * 0.055, 0.161, 0, 0.023, 0.004, 0.105);
    return { ring, status, seal };
  });
  return (t) => {
    for (let i = 0; i < locks.length; i++) {
      const { ring, status, seal } = locks[i];
      const start = i ? 0.408 : 0.186,
        end = i ? 0.673 : 0.415;
      const push = pulse(t, start, start + 0.016, start + 0.052, start + 0.077);
      ring.position.y = 0.17 - 0.004 * push;
      status.position.y = 0.174 - 0.004 * push;
      status.material = seal.material = t >= end ? teal : t >= start ? gold : dim;
    }
  };
}

function wash({ root, part, material, group }) {
  const mitt = root.getObjectByName("Chenille wash mitt");
  // Native suds were sampled on the actual curved body with a raycaster.
  // Start the runoff there rather than placing it on a flat screen plane.
  const surface = root.children.filter(
    (m) =>
      m.isMesh &&
      m.geometry?.type === "SphereGeometry" &&
      m.position.x < -0.86 &&
      m.position.y > 0.77 &&
      m.position.y < 1.15,
  );
  if (!mitt || surface.length < 7) return none;
  const foam = material(0xeefeff, 0.89, 0, 0.23);
  const water = material(0x9ee4ff, 0.72, 0, 0.1);
  const rootDrops = group(root, "Rinse and runoff");
  const streaks = surface
    .filter((m, i) => i % 3 === 0)
    .map((m, i) => {
      const site = m.position;
      const d = part(rootDrops, "bead", water, site.x, site.y, site.z + 0.02, 0.01, 0.036, 0.012);
      const film = part(
        rootDrops,
        "bead",
        foam,
        site.x - 0.007,
        site.y - 0.021,
        site.z + 0.01,
        0.049,
        0.036,
        0.018,
      );
      film.rotation.z = 0.41 * i;
      return { site, d, film, offset: random(i) };
    });
  const edge = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10;
    edge.push(
      part(mitt, "bead", foam, 0.099 * Math.cos(angle), 0.11 * Math.sin(angle), -0.074, 0.033, 0.036, 0.03),
    );
  }
  return (t) => {
    const scrub = pulse(t, 0.069, 0.143, 0.67, 0.771);
    for (const [i, m] of edge.entries()) {
      const r = 0.022 * scrub * (1.52 + 0.44 * Math.sin(148 * t + i));
      m.visible = r > 0.001;
      m.scale.set(r, r * 1.14, r);
    }
    for (const { site, d, film, offset } of streaks) {
      const p = (t * 6.3 + offset) % 1;
      const fall = Math.max(0, site.y - 0.446);
      d.position.y = site.y - fall * p * p;
      d.position.z = site.z + 0.022 + 0.092 * p * p;
      d.scale.y = 0.009 + 0.053 * p;
      d.visible = scrub > 0.06 && p < 0.98;
      film.visible = t < 0.786;
      film.scale.x = 0.062 * (1 - step(t, 0.28 + offset * 0.18, 0.55 + offset * 0.21));
      film.scale.y = 0.042 * clamp(film.scale.x / 0.04);
      if (film.scale.x < 0.001) film.visible = false;
    }
  };
}

function sweep({ root, part, group }) {
  const broom = root.getObjectByName("Shop broom");
  const pan = root.getObjectByName("Upright dustpan");
  if (!broom || !pan) return none;
  const floor = group(root, "Dustpan sweep");
  // Three strips of grit mixed with used wrapper corners. Each strip moves
  // only as the head reaches it. Scraps slide up the lip and settle in the pan.
  const scraps = Array.from({ length: 21 }, (_, i) => {
    const lane = i % 3;
    const x = -0.48 + 0.855 * random(i * 5);
    const z = 0.582 + 0.2 * lane + 0.138 * (random(i * 11 + 2) - 0.5);
    const square = i % 4 === 0;
    const size = 0.018 + 0.024 * random(i + 9);
    const mesh = part(
      floor,
      square ? "soft" : "bead",
      square ? 0xe2e5ce : i % 2 ? 0x69574a : 0x413e38,
      x,
      0.008,
      z,
      size,
      0.008,
      size * (square ? 1.45 : 0.8),
    );
    mesh.rotation.y = i;
    return {
      mesh,
      lane,
      x,
      z,
      depth: 0.052 + 0.014 * random(i + 4),
      end: pan.position.x - 0.067 + 0.119 * random(i + 57),
      twist: random(i + 33) * 5,
    };
  });
  return (t) => {
    const pass = clamp((t - 0.107) / 0.679) * 3;
    for (const { mesh, lane, x, z, end, depth, twist } of scraps) {
      const u = pass - lane;
      const head = -0.62 + 1.129 * step(u, 0, 0.657);
      const front = Math.max(x, head + 0.064);
      const push = step(u, 0.566, 0.78);
      const moving = clamp((front - x) / (1 + 0.51 - x));
      mesh.position.x = front + (end - front) * push;
      mesh.position.y =
        0.008 + (depth - 0.008) * step(front, 0.435, 0.562) + 0.04 * Math.sin(Math.PI * push);
      mesh.position.z = z + 0.017 * Math.sin(Math.PI * moving) * Math.sin(twist);
      mesh.rotation.z =
        0.159 * step(front, 0.42, 0.54) * (1 - push) + Math.sin(push * Math.PI) * twist * 0.11;
      mesh.rotation.y = twist * (1 + moving + push * 0.51);
    }
  };
}

function mop({ root, part, group, material }) {
  const head = root.getObjectByName("Cotton mop");
  const wringer = root.getObjectByName("Mop wringer");
  if (!head || !wringer) return none;
  const floor = group(root, "Bay floor boot prints");
  const clay = material(0x64462c, 0.85),
    wet = material(0x94dbef, 0.38, 0, 0.03);
  const prints = Array.from({ length: 5 }, (_, i) => {
    const x = -0.46 + 0.23 * i,
      z = 0.843 + 0.087 * (i % 2);
    const footprint = group(floor, "Tread", x, 0.012, z);
    footprint.rotation.y = 1.44 + 0.31 * (i % 2);
    part(footprint, "soft", clay, 0, 0, -0.07, 0.073, 0.003, 0.054);
    for (let row = 0; row < 3; row++)
      part(footprint, "soft", clay, 0, 0, -0.007 + 0.037 * row, 0.084, 0.003, 0.026).rotation.y = 0.1 * row;
    const sheen = part(floor, "bead", wet, x, 0.011, z, 0.27, 0.005, 0.153);
    const contact = Math.acos(1 - 2 * clamp((x + 0.62) / 1.21)) / Math.PI;
    // The first pass loosens the prints, the second lifts them and the third
    // leaves a shrinking wet film. The mop reverses on alternate passes.
    return { footprint, sheen, contact };
  });
  const suds = [];
  for (let i = 0; i < 8; i++) {
    const dot = part(
      wringer,
      "bead",
      0xf4f7ed,
      (random(i) * 2 - 1) * 0.13,
      0.325,
      0.035 + 0.06 * random(i + 4),
      0.059,
      0.024,
      0.044,
    );
    suds.push(dot);
  }
  return (t) => {
    const pass = clamp((t - 0.107) / 0.679) * 3;
    for (const { footprint, sheen, contact } of prints) {
      const first = step(pass, contact - 0.09, contact + 0.084);
      const second = step(pass, 1.93 - contact, 2.061 - contact);
      const third = step(pass, 1.93 + contact, 2.08 + contact);
      footprint.scale.set((1 - 0.43 * first) * (1 - second), 1, (1 - 0.18 * first) * (1 - second));
      footprint.visible = second < 1;
      const spread = 0.65 * first + 0.35 * second;
      sheen.visible = spread > 0.01;
      sheen.scale.x = 0.267 * spread * (1 - 0.33 * third);
      sheen.scale.z = 0.183 * spread * (1 - 0.19 * third);
    }
    for (const [i, dot] of suds.entries()) dot.position.y = 0.324 + 0.004 * Math.sin(i * 7 + t * 31);
  };
}

function blower({ scene, root, part, material, group, join, Vector }) {
  const shirt = scene.getObjectByName("EMS duty shirt");
  const tool = root.getObjectByName("Cordless blower");
  if (!shirt || !tool) return none;
  // The motor follows torso pitch and yaw. The two existing handles and
  // nozzle keep their native hand targets. A flexible hose joins both poses.
  const harness = group(shirt, "Blower shoulder harness");
  const pack = group(harness, "Backpack turbine", 0, 0.243, -0.231);
  const dark = 0x182839,
    shell = 0xee6a24,
    trim = 0xfad24a;
  part(pack, "soft", dark, 0, 0, 0.082, 0.375, 0.477, 0.083);
  part(pack, "soft", shell, 0, -0.004, -0.025, 0.381, 0.42, 0.199);
  part(pack, "soft", dark, 0, 0.176, -0.038, 0.287, 0.083, 0.181);
  part(pack, "soft", 0xabbcc2, 0, 0.19, -0.133, 0.167, 0.037, 0.009);
  part(pack, "rod", dark, 0, -0.015, -0.135, 0.278, 0.047, 0.278).rotation.x = Math.PI / 2;
  part(pack, "rod", 0x415366, 0, -0.015, -0.162, 0.234, 0.014, 0.234).rotation.x = Math.PI / 2;
  for (let i = -3; i <= 3; i++)
    part(pack, "soft", dark, 0, -0.014 + i * 0.026, -0.174, 0.199 - 0.008 * i * i, 0.011, 0.012);
  const power = part(pack, "soft", material(0x8cdf95, 1, 0.14), 0, 0.19, -0.14, 0.109, 0.019, 0.006);
  for (const side of [-1, 1]) {
    const x = side * 0.14;
    part(harness, "soft", dark, x, 0.474, -0.009, 0.052, 0.048, 0.274).rotation.x = 0.045;
    part(harness, "soft", dark, x, 0.306, 0.126, 0.05, 0.361, 0.033).rotation.z = -0.07 * side;
    part(harness, "box", trim, x, 0.325, 0.144, 0.029, 0.063, 0.005);
    part(harness, "soft", 0x798891, x, 0.223, 0.143, 0.059, 0.037, 0.021);
    part(harness, "soft", dark, x, 0.117, 0.03, 0.047, 0.037, 0.211).rotation.x = -0.26;
    part(pack, "soft", dark, 0.196 * side, -0.033, 0, 0.017, 0.31, 0.123);
    part(pack, "soft", trim, 0.207 * side, 0.047, 0, 0.008, 0.04, 0.105);
  }
  // Connect the backpack to the intake at the back of the handheld assembly.
  const hose = group(root, "Flexible blower hose");
  const sections = Array.from({ length: 16 }, (_, i) =>
    part(hose, "rod", i % 2 ? 0x384953 : dark, 0, 0, 0, 1, 1, 1),
  );
  const from = new Vector(),
    far = new Vector(),
    nearHip = new Vector(),
    end = new Vector();
  const points = Array.from({ length: sections.length + 1 }, () => new Vector());
  return (t) => {
    const throttle = pulse(t, 0.053, 0.137, 0.742, 0.841);
    pack.position.y = 0.243 + 0.0019 * throttle * Math.sin(t * 353);
    power.material.emissiveIntensity = 0.14 + 1.16 * throttle;
    pack.updateWorldMatrix(true, false);
    tool.updateWorldMatrix(true, false);
    root.worldToLocal(from.set(-0.165, -0.154, -0.042).applyMatrix4(pack.matrixWorld));
    root.worldToLocal(far.set(-0.573, -0.255, -0.041).applyMatrix4(pack.matrixWorld));
    root.worldToLocal(nearHip.set(-0.436, -0.311, 0.222).applyMatrix4(pack.matrixWorld));
    root.worldToLocal(end.set(0, -0.018, -0.25).applyMatrix4(tool.matrixWorld));
    for (let i = 0; i < points.length; i++) {
      const u = i / sections.length,
        v = 1 - u;
      const p = points[i];
      p.copy(from)
        .multiplyScalar(v * v * v)
        .addScaledVector(far, 3 * v * v * u)
        .addScaledVector(nearHip, 3 * v * u * u)
        .addScaledVector(end, u * u * u);
      p.y += 0.005 * throttle * Math.sin(t * 141 + i) * u * v * 4;
      if (i > 0) join(sections[i - 1], points[i - 1], p, i % 2 ? 0.065 : 0.072);
    }
  };
}

function toilet({ root, part, material, group }) {
  const bowl = root.getObjectByName("Porcelain bowl");
  const brush = root.getObjectByName("Scrub brush");
  if (!bowl || !brush) return none;
  const residue = group(bowl, "Porcelain cleaning pass");
  const lime = material(0xb1a487, 0.94);
  const suds = material(0xe6fbfa, 0.83, 0, 0.15);
  const ring = Array.from({ length: 14 }, (_, i) => {
    const a = (tau * i) / 14;
    const x = 0.148 * Math.sin(a),
      z = 0.175 * Math.cos(a);
    const mark = part(residue, "bead", lime, x, 0.329, z, 0.038, 0.02, 0.021);
    mark.rotation.y = a;
    const foam = part(residue, "bead", suds, x * 0.94, 0.33, z * 0.94, 0.037, 0.019, 0.024);
    return { a, mark, foam, pass: i / 14 + 1 + (i % 3) };
  });
  const droplets = Array.from({ length: 8 }, (_, i) => {
    const a = (tau * i) / 8;
    return part(brush, "bead", suds, 0.057 * Math.cos(a), -0.021, 0.057 * Math.sin(a), 0.024, 0.029, 0.02);
  });
  return (t) => {
    const turns = step(t, 0.12, 0.61) * 6;
    for (const { a, mark, foam, pass } of ring) {
      const clear = step(turns, pass - 0.118, pass + 0.09);
      mark.visible = clear < 1;
      mark.scale.x = 0.038 * (1 - clear);
      mark.scale.y = 0.02 * (1 - clear);
      const foaminess = clear * (1 - step(t, 0.525, 0.67));
      foam.visible = foaminess > 0.01;
      foam.scale.x = 0.057 * foaminess;
      foam.position.y = 0.321 + 0.015 * Math.cos(a + turns * tau);
    }
    const froth = pulse(t, 0.139, 0.226, 0.598, 0.712);
    for (const [i, d] of droplets.entries()) {
      const q = froth * (0.023 + 0.006 * Math.sin(i * 7 + turns * 6));
      d.visible = q > 0.001;
      d.scale.set(q, q * 1.24, q);
    }
  };
}

function laundry({ root, part, group }) {
  const linen = root.children.find(
    (g) => g.isGroup && g.children.length === 2 && g.children.every((c) => c.isGroup),
  );
  const pile = root.children.find(
    (g) => g.isGroup && near(g.position.x, 0.536) && near(g.position.z, 0.424),
  );
  if (!linen || !pile) return none;
  // Face-to-face hems travel with both of the existing hinges. The stack
  // compresses under the new towel, then rebounds slightly as hands release.
  const panels = linen.children.slice();
  const creases = group(linen, "Folded towel seams");
  creases.add(...panels);
  for (const [i, half] of panels.entries()) {
    const corner = half.children.find((m) => m.isGroup);
    if (!corner) continue;
    for (const [side, parent] of [
      [-1, half],
      [1, corner],
    ]) {
      const z = i ? 0.1095 : -0.1095;
      part(parent, "box", 0x367489, side * 0.33, 0.003, z, 0.018, 0.016, 0.215);
      part(parent, "box", 0x8cb4b6, side * 0.313, 0.003, z, 0.006, 0.016, 0.215);
      part(parent, "soft", 0xdee7df, side * 0.356, 0.003, z, 0.007, 0.019, 0.213);
    }
  }
  return (t) => {
    const fold = step(t, 0.371, 0.605);
    const release = step(t, 0.666, 0.848);
    const press = pulse(t, 0.817, 0.852, 0.861, 0.916);
    // A folded edge thickens at the crease and sags slightly in transit.
    const arch = Math.sin(Math.PI * release);
    pile.scale.y = 1 - 0.066 * press;
    creases.position.y = -0.0124 * press;
    creases.rotation.z = 0.052 * Math.sin(tau * release);
    creases.scale.y = 1 + 0.066 * fold + 0.097 * arch - 0.091 * press;
  };
}

const details = {
  truck: inspect,
  wash,
  stretcher,
  oxygen,
  stock,
  narc: count,
  sweep,
  mop,
  blower,
  laundry,
  toilet,
};
export function makeDetails(scene, task) {
  if (!Object.hasOwn(details, task)) return none;
  const root =
    scene.getObjectByName("Station work • " + task) ?? scene.getObjectByName("Cleaning • " + task);
  if (!root) return none;
  const tools = kit(scene, root);
  return tools ? details[task](tools) : none;
}
