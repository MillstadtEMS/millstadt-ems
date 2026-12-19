import { bayData } from "./station-data.mjs";
import { quartersData } from "./quarters-data.mjs";

// Three's "observe" is emitted before the game names the scene. Forward
// event.detail to observe. Use the static export until a station visit puts
// the original room in memory. Neither path reparents a gameplay object.
const STATION = "Station set · ";
const noop = () => {};
const anchors = {
  // x, z and yaw of the chore origin, in the original room's coordinate system.
  apron: [1.85, 8.1, 0],
  bay: [1.33, 0.796, Math.PI],
  supply: [4.52, -0.57, -Math.PI / 2],
  quarters: [-3.8, 2.26, Math.PI],
  washroom: [1.9, -6.18, 0],
};

async function unpack({ compressed, textures }) {
  const bytes = Uint8Array.from(atob(compressed), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
  const data = await new Response(stream).json();
  const images = new Map();
  await Promise.all(
    textures.map(async ([name, webp]) => {
      if (typeof Image === "undefined") return;
      const img = new Image();
      img.src = "data:image/webp;base64," + webp;
      try {
        await img.decode();
        images.set(name, img);
      } catch {
        /* GPU can still draw the underlying part */
      }
    }),
  );
  return { ...data, images };
}

// Rebuild the public rooms from their actual matrices, primitive geometry and
// baked panel textures. Constructors come from this renderer's existing Three.
function buildRoom(set, data, shapes) {
  const group = new set.constructor();
  const paint = set.getObjectByName("Station paint");
  const floor = set.getObjectByName("Station floor");
  const Geometry = Object.getPrototypeOf(paint.geometry.constructor);
  const Attribute = paint.geometry.attributes.position.constructor;
  const Texture = Object.getPrototypeOf(floor.material.map.constructor);
  const color = paint.material.color.clone();
  const matrix = group.matrix.clone();
  const geometries = new Map(),
    mats = new Map(),
    maps = new Map();
  for (const [key, rows] of Object.entries(data.parts)) {
    const [shape, finish] = key.split(" ");
    if (!geometries.has(shape)) {
      const g = new Geometry(),
        spec = shapes[shape];
      for (const [name, [size, values]] of Object.entries(spec.attributes)) {
        g.setAttribute(name, new Attribute(new Float32Array(values), size));
      }
      if (spec.index) g.setIndex(spec.index);
      geometries.set(shape, g);
    }
    if (!mats.has(finish)) {
      const template = set.getObjectByName("Station " + (finish === "glow" ? "lit" : finish)) || paint;
      const material = template.material.clone();
      if (material.isMeshStandardMaterial) {
        material.roughness = finish === "metal" ? 0.39 : 0.65;
        material.metalness = finish === "metal" ? 0.18 : 0;
      }
      mats.set(finish, material);
    }
    const batch = new paint.constructor(geometries.get(shape), mats.get(finish), rows.length / 16);
    batch.name = "ems " + finish + " " + shape;
    for (let i = 0; i < batch.count; ++i) {
      matrix.fromArray(rows, i * 16);
      const rgb = matrix.elements[15];
      matrix.elements[15] = 1;
      batch.setMatrixAt(i, matrix);
      batch.setColorAt(i, color.setHex(rgb));
    }
    batch.receiveShadow = finish !== "glow";
    batch.computeBoundingSphere();
    group.add(batch);
  }
  for (const [x, y, z, w, h, name, yaw = 0, pitch = 0] of data.panels) {
    const img = data.images.get(name);
    if (!img) continue;
    if (!maps.has(name)) {
      const tex = new Texture(img);
      tex.colorSpace = "srgb";
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      maps.set(name, tex);
    }
    const material = paint.material.clone();
    material.map = maps.get(name);
    const panel = new floor.constructor(new floor.geometry.constructor(w, h), material);
    panel.name = name;
    panel.rotation.set(pitch, yaw, 0, "YXZ");
    panel.position.set(x, y, z);
    panel.receiveShadow = true;
    group.add(panel);
  }
  return group;
}

// Open the camera side of the small washroom and leave a clear space for
// the animated toilet, while retaining the original shower, sink and tiles.
function keep(location, x, y, z) {
  if (location === "washroom") return x < 0 || (x < 3.95 && z >= -9.06 && z < -5.75 && y < 3.15);
  if (location === "lounge") return x < 0.2 && (z > -2.25 || Math.abs(x) < 0.02) && y < 3.1;
  return true;
}

function borrow(Group, source, location) {
  const env = new Group();
  const matrix = env.matrix.clone();
  for (const obj of source.children) {
    // Skip live vehicle, portal textures, lights and scene callbacks.
    if (!obj.isMesh || obj.userData?.trainingUnit || obj.material?.map?.isRenderTargetTexture) continue;
    let copy;
    if (obj.isInstancedMesh) {
      if (!obj.name.startsWith("ems ")) continue;
      copy = new obj.constructor(obj.geometry, obj.material, obj.count);
      if (obj.instanceColor) copy.instanceColor = obj.instanceColor.clone();
      let used = 0;
      for (let i = 0; i < obj.count; i++) {
        obj.getMatrixAt(i, matrix);
        const m = matrix.elements;
        if (!keep(location, m[12], m[13], m[14])) continue;
        copy.setMatrixAt(used, matrix);
        if (copy.instanceColor && used !== i) copy.instanceColor.copyAt(used, obj.instanceColor, i);
        used++;
      }
      copy.count = used;
      if (!used) {
        copy.dispose();
        continue;
      }
      copy.computeBoundingSphere();
    } else {
      if (!obj.material?.map || !keep(location, obj.position.x, obj.position.y, obj.position.z)) continue;
      copy = new obj.constructor(obj.geometry, obj.material);
    }
    copy.name = obj.name;
    copy.position.copy(obj.position);
    copy.quaternion.copy(obj.quaternion);
    copy.scale.copy(obj.scale);
    copy.receiveShadow = !obj.material.isMeshBasicMaterial;
    env.add(copy);
  }
  return env;
}

function free(group, ownsResources) {
  const resources = new Set();
  group.removeFromParent();
  for (const mesh of group.children) {
    if (mesh.isInstancedMesh) mesh.dispose();
    if (ownsResources) {
      resources.add(mesh.geometry);
      resources.add(mesh.material);
      if (mesh.material.map) resources.add(mesh.material.map);
    }
  }
  for (const item of resources) item.dispose();
}

// The published façade is one indexed mesh, including the closed shutter
// and unbroken masonry behind it. Clip just the 3935 opening on a copy. New
// edge vertices interpolate the existing UVs, colors and normal vectors.
function openFront(source) {
  const attrs = Object.entries(source.attributes).map(([key, a]) => ({
    key,
    size: a.itemSize,
    data: Array.from(a.array),
    original: a,
  }));
  const p = attrs.find((a) => a.key === "position").data;
  const indices = [],
    input = source.index.array;
  function clip(poly, axis, edge, sign) {
    const result = [];
    let prev = poly.at(-1);
    for (const next of poly) {
      const d = p[prev * 3 + axis] - edge,
        e = p[next * 3 + axis] - edge;
      if ((d < 0 && e > 0) || (d > 0 && e < 0)) {
        const t = d / (d - e);
        result.push(p.length / 3);
        for (const { size, data } of attrs) {
          for (let k = 0; k < size; ++k) {
            const a = data[prev * size + k],
              b = data[next * size + k];
            data.push(a + t * (b - a));
          }
        }
      }
      if (sign * e >= 0) result.push(next);
      prev = next;
    }
    return result;
  }
  function emit(poly) {
    for (let i = 2; i < poly.length; ++i) indices.push(poly[0], poly[i - 1], poly[i]);
  }
  for (let i = 0; i < input.length; i += 3) {
    const tri = [input[i], input[i + 1], input[i + 2]];
    if (
      tri.every((j) => p[j * 3 + 2] > -0.2 && p[j * 3 + 2] < 0.19) &&
      tri.some((j) => p[j * 3 + 1] < 3.8) &&
      tri.some((j) => p[j * 3 + 1] > 0) &&
      tri.some((j) => p[j * 3] > -1.87) &&
      tri.some((j) => p[j * 3] < 1.87)
    ) {
      emit(clip(tri, 0, -1.87, -1));
      emit(clip(tri, 0, 1.87, 1));
      emit(clip(clip(clip(tri, 0, -1.87, 1), 0, 1.87, -1), 1, 3.8, 1));
    } else emit(tri);
  }
  const result = new source.constructor();
  for (const { key, size, data, original } of attrs)
    result.setAttribute(
      key,
      new original.constructor(new original.array.constructor(data), size, original.normalized),
    );
  result.setIndex(indices);
  result.computeBoundingSphere();
  return result;
}

// For the two-way walk, join the rooms at a shared sill. Only the copy of
// the interior loses its front wall. The ten original sections, handles and
// window trim roll up together along their tracks as the actor approaches.
function throughBay(set, bay, exterior) {
  const front = exterior?.getObjectByName("Laurel and Breese · EMS exterior");
  if (!front?.geometry?.index || !bay) return null;
  const group = new set.constructor();
  const inner = borrow(set.constructor, bay, "bay");
  const paint = inner.getObjectByName("ems paint box");
  const poses = [],
    moving = new Set();
  const m = group.matrix.clone(),
    turn = group.matrix.clone();
  let wall = -1;
  for (const batch of inner.children)
    if (batch.isInstancedMesh) {
      for (let i = 0; i < batch.count; i++) {
        batch.getMatrixAt(i, m);
        const a = m.elements,
          x = a[12],
          y = a[13],
          z = a[14];
        if (batch === paint && Math.abs(z - 11.11) < 0.01 && Math.abs(a[0] - 16) < 0.01) wall = i;
        if (Math.abs(x + 3.18) > 2.28 || z < 10.64 || z > 10.81 || y > 4.65) continue;
        poses.push([batch, i, m.clone(), 0.237 + 0.465 * Math.round((y - 0.237) / 0.465)]);
        moving.add(batch);
      }
    }
  if (wall < 0 || poses.length < 40) {
    free(inner, false);
    return null;
  }
  const color = paint.material.color.clone();
  paint.getColorAt(wall, color);
  // Replace the wall with the left jamb, right jamb and lintel. The shallow
  // threshold bridges the two floors without disturbing the moving actor.
  paint.setMatrixAt(wall, m.makeScale(2.95, 5.54, 0.22).setPosition(-6.525, 2.76, 11.11));
  const frame = new paint.constructor(paint.geometry, paint.material, 3);
  frame.setMatrixAt(0, m.makeScale(9.31, 5.54, 0.22).setPosition(3.345, 2.76, 11.11));
  frame.setMatrixAt(1, m.makeScale(3.74, 1.73, 0.22).setPosition(-3.18, 4.665, 11.11));
  frame.setMatrixAt(2, m.makeScale(3.74, 0.035, 0.46).setPosition(-3.18, -0.017, 11.198));
  frame.setColorAt(0, color);
  frame.setColorAt(1, color);
  frame.setColorAt(2, color.setHex(0x777e84));
  frame.receiveShadow = true;
  inner.add(frame);
  const shell = new front.constructor(openFront(front.geometry), front.material);
  shell.position.set(-3.18, 0, 11.24);
  shell.name = "EMS exterior · M3935 open";
  shell.receiveShadow = true;
  group.add(inner, shell);
  let previous = -1;
  function lift(t) {
    if (t === previous) return;
    previous = t;
    const rise = 3.08 * t * t * (3 - 2 * t);
    for (const [batch, i, closed, center] of poses) {
      const d = center + rise - 4.53,
        radius = 0.38;
      const angle = Math.min(Math.PI / 2, Math.max(0, d / radius));
      const y = d <= 0 ? center + rise : 4.53 + radius * Math.sin(angle);
      const z = 10.8 - radius * (1 - Math.cos(angle)) - Math.max(0, d - (radius * Math.PI) / 2);
      m.copy(closed);
      m.elements[13] -= center;
      m.elements[14] -= 10.8;
      m.premultiply(turn.makeRotationX(-angle));
      m.elements[13] += y;
      m.elements[14] += z;
      batch.setMatrixAt(i, m);
    }
    for (const batch of moving) batch.instanceMatrix.needsUpdate = true;
  }
  return {
    group,
    lift,
    dispose() {
      group.removeFromParent();
      free(inner, false);
      shell.geometry.dispose();
    },
  };
}

export function createStationBase() {
  const pending = new Set(),
    live = {},
    original = new Map(),
    framed = new Map();
  let baked,
    loading,
    exterior,
    passage,
    last = "original",
    error = null;

  function preload() {
    return (loading ??= Promise.all([unpack(bayData), unpack(quartersData)])
      .then(([bay, quarters]) => {
        baked = { bay, quarters };
        return true;
      })
      .catch((e) => {
        error = String(e?.message || e);
        return false;
      }));
  }
  function inspect() {
    for (const scene of pending) {
      if (scene.name === "Millstadt EMS exhibit") live.bay = scene;
      if (scene.name === "Millstadt EMS day room") live.quarters = scene;
    }
    pending.clear();
  }
  function observe(object) {
    const scene = object?.detail ?? object;
    if (!scene?.isScene) return;
    if (!pending.size) queueMicrotask(inspect);
    pending.add(scene);
  }
  function setExterior(group) {
    if (group !== exterior) {
      passage?.dispose();
      passage = null;
    }
    exterior = group;
  }
  function getRoom(set, location) {
    inspect();
    if (location === "apron") return exterior;
    const key = ["quarters", "washroom", "lounge"].includes(location) ? "quarters" : "bay";
    if (!original.has(key)) {
      if (live[key]) {
        const room = borrow(set.constructor, live[key], key);
        if (room.children.some((o) => o.isInstancedMesh)) original.set(key, { room, owns: false });
      }
      if (!original.has(key) && baked) {
        const room = buildRoom(set, baked[key], baked.bay.shapes);
        original.set(key, { room, owns: true });
      }
    }
    const room = original.get(key)?.room;
    if (!room || location === key || location === "supply") return room;
    if (!framed.has(location)) framed.set(location, borrow(set.constructor, room, location));
    return framed.get(location);
  }

  // Restore in a finally block. The game's xFe disposer recursively frees even
  // hidden meshes and textures, so nothing borrowed can remain in a chore scene.
  function beforeRender(scene, camera, options = {}) {
    const set = scene?.children?.find((o) => o.name.startsWith(STATION));
    if (!set?.visible) return noop;
    const room = set.name.slice(STATION.length);
    if (room === "portrait") return noop;
    const task =
      options.task ||
      scene.children.map((o) => /^(?:Cleaning|Station work) • (.+)$/.exec(o.name)?.[1]).find(Boolean);
    const blower = task === "blower" && !!exterior;
    let location = blower
      ? "bay"
      : options.location || (room === "bay" && task === "wash" && exterior ? "apron" : room);
    last = "original";
    if (!Object.hasOwn(anchors, location)) return noop;
    const hidden = [],
      background = scene.background;
    let env = null,
      transform = null,
      oldCamera = null;
    function restore() {
      if (env?.parent === scene) scene.remove(env);
      if (oldCamera) {
        camera.position.copy(oldCamera[0]);
        camera.quaternion.copy(oldCamera[1]);
      }
      if (transform) {
        env.position.copy(transform[0]);
        env.quaternion.copy(transform[1]);
      }
      for (const child of hidden) child.visible = true;
      scene.background = background;
    }
    try {
      const custom =
        Number.isFinite(options.x) || Number.isFinite(options.z) || Number.isFinite(options.yaw);
      env = getRoom(set, location === "quarters" && !custom ? "lounge" : location);
      if (!env && location === "apron") {
        location = "bay";
        env = getRoom(set, "bay");
      }
      if (!env || env.parent) return noop;
      const [x, z, yaw] = anchors[location];
      let px = options.x ?? x,
        pz = options.z ?? z;
      const apron = location === "apron";
      const crossing = blower || (task === "trash" && (apron || location === "bay") && exterior);
      if (crossing) {
        passage ??= throughBay(set, getRoom(set, "bay"), exterior);
        if (passage) {
          env = passage.group;
          if (blower) {
            px = -3.18;
            pz = 8.8;
            if (camera?.position.z > 1.95 && Math.abs(camera.position.x) > 1.35) {
              oldCamera = [camera.position.clone(), camera.quaternion.clone()];
              const aim = camera.getWorldDirection(camera.position.clone());
              aim
                .multiplyScalar(Math.max(1, (camera.position.z - 0.65) / Math.max(0.2, -aim.z)))
                .add(camera.position);
              camera.position.x = Math.sign(camera.position.x) * 1.35;
              camera.lookAt(aim);
            }
          }
          passage.lift(apron || blower ? 1 : Math.min(1, Math.max(0, (pz - 7.96) / 1.85)));
          if (apron) {
            px -= 3.18;
            pz += 11.24;
          }
        }
      }
      transform = [env.position.clone(), env.quaternion.clone()];
      env.rotation.y = blower && passage ? 0 : -(options.yaw ?? yaw);
      env.position.set(-px, 0, -pz).applyQuaternion(env.quaternion);
      for (const obj of set.children) {
        if (!obj.visible) continue;
        const decor = obj.isInstancedMesh && obj.name.startsWith("Station ");
        const floor = obj.name === "Station floor";
        const contact = obj.name === "Station contact" && obj.scale.x > 8;
        const rig =
          blower &&
          (obj.name === "Millstadt EMS • M3935" ||
            obj.name === "Station shadow hull" ||
            obj.name === "Station contact");
        if (decor || floor || contact || rig) {
          obj.visible = false;
          hidden.push(obj);
        }
      }
      if ((apron || (crossing && passage)) && background?.isColor)
        scene.background = background.clone().setHex(0xaecde1);
      scene.add(env);
      last = location;
      return restore;
    } catch (e) {
      restore();
      error = String(e?.message || e);
      return noop;
    }
  }
  function status() {
    inspect();
    return {
      apron: !!exterior,
      bay: !!(live.bay || baked),
      quarters: !!(live.quarters || baked),
      panels: baked ? baked.bay.images.size + baked.quarters.images.size : 0,
      last,
      error,
    };
  }
  function dispose() {
    pending.clear();
    passage?.dispose();
    passage = null;
    for (const group of framed.values()) free(group, false);
    for (const { room, owns } of original.values()) free(room, owns);
    framed.clear();
    original.clear();
    live.bay = live.quarters = exterior = null;
    last = "original";
    error = null;
  }
  preload();
  return { observe, preload, getRoom, setExterior, beforeRender, status, dispose };
}
