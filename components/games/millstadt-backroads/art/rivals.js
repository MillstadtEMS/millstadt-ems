// Segment layout runs clockwise from the top. The seventh bit is the crossbar.
// Number plates, goggles, jacket and front guard all use the same fabric inks.
const digits = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];

function writeNumber(rgb, pos, ink, number) {
  const segment = ink - 1;
  const digit = segment < 7 ? Math.floor(number / 10) : number % 10;
  const on = digits[digit] & (1 << (segment % 7));
  rgb[pos] = on ? 250 : 2;
  rgb[pos + 1] = on ? 248 : 2;
  rgb[pos + 2] = on ? 233 : 4;
}

// The art exporter reserves RGB (255,1..14,241) for changeable print.
export function plateInks(attr) {
  const rgb = attr.array;
  let inks;
  for (let i = 0; i < attr.count; ++i) {
    const p = 3 * i;
    if (rgb[p] !== 255 || rgb[p + 2] !== 241 || rgb[p + 1] < 1 || rgb[p + 1] > 14) continue;
    if (!inks) inks = new Uint8Array(attr.count);
    inks[i] = rgb[p + 1];
    writeNumber(rgb, p, inks[i], 39);
  }
  return inks;
}

function paintLayer(attr, mask, palette, index) {
  const dst = attr.array;
  for (let i = 0; i < mask.length; ++i) {
    if (!mask[i]) continue;
    const k = (mask[i] - 1) * 12 + index * 3;
    dst[i * 3] = palette[k];
    dst[i * 3 + 1] = palette[k + 1];
    dst[i * 3 + 2] = palette[k + 2];
  }
  attr.needsUpdate = true;
}

// All 19 local meshes use centimetre-authored pivots. Their bind transforms
// are identity: a single fully weighted bone places each section in metres.
// Shared buffers avoid a second course decode or separate part uploads per AI.
function pack(T, rig) {
  const sections = [];
  let vertices = 0,
    elements = 0;
  rig.parts.forEach((part, id) => {
    for (const node of part.children) {
      if (!node.isMesh) continue;
      sections.push({ geometry: node.geometry, id, start: vertices, offset: elements });
      vertices += node.geometry.attributes.position.count;
      elements += node.geometry.index.count;
    }
  });
  const position = new Float32Array(vertices * 3);
  const normal = new Int8Array(vertices * 3);
  const skinIndex = new Uint8Array(vertices * 4);
  const skinWeight = new Uint8Array(vertices * 4);
  const rgb = new Uint8Array(vertices * 3);
  const mask = new Uint8Array(vertices);
  const ink = new Uint8Array(vertices);
  const index = vertices > 65535 ? new Uint32Array(elements) : new Uint16Array(elements);
  for (const { geometry, id, start, offset } of sections) {
    const src = geometry.attributes;
    const layer = rig.surfaces.get(src.color);
    position.set(src.position.array, start * 3);
    normal.set(src.normal.array, start * 3);
    rgb.set(src.color.array, start * 3);
    mask.set(layer.mask, start);
    if (layer.ink) ink.set(layer.ink, start);
    for (let j = 0; j < src.position.count; ++j) {
      skinIndex[(j + start) * 4] = id;
      skinWeight[(j + start) * 4] = 255;
    }
    const indices = geometry.index.array;
    for (let j = 0; j < indices.length; ++j) index[j + offset] = indices[j] + start;
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new T.BufferAttribute(normal, 3, true));
  geometry.setAttribute('skinIndex', new T.BufferAttribute(skinIndex, 4));
  geometry.setAttribute('skinWeight', new T.BufferAttribute(skinWeight, 4, true));
  geometry.setIndex(new T.BufferAttribute(index, 1));
  geometry.computeBoundingSphere();
  geometry.boundingSphere.center.set(0, 0.96, 0);
  geometry.boundingSphere.radius = 2.45;
  return { geometry, rgb, mask, ink };
}

function copyColorLayer(T, original, number, ink) {
  const attr = new T.BufferAttribute(original.slice(), 3, true);
  if (ink) {
    for (let j = 0; j < ink.length; ++j) {
      if (ink[j]) writeNumber(attr.array, 3 * j, ink[j], number);
    }
  }
  return attr;
}

function paintController(layers, palette, initial) {
  let current = -1;
  function setLivery(index) {
    if (index === current || !Number.isInteger(index) || index < 0 || index > 3) return;
    for (const layer of layers) paintLayer(layer.attr, layer.mask, palette, index);
    current = index;
  }
  setLivery(initial);
  return setLivery;
}

// Compatibility path for embedders that pass just the original renderer types.
function copyParts(T, rig, createPose, initial, number) {
  const quad = new T.Group();
  const parts = rig.parts.map(() => new T.Group());
  const layers = [];
  rig.parts.forEach((source, i) => {
    const part = parts[i];
    part.position.copy(source.position);
    part.quaternion.copy(source.quaternion);
    part.scale.copy(source.scale);
    (parts[rig.parts.indexOf(source.parent)] || quad).add(part);
    for (const child of source.children) {
      if (!child.isMesh) continue;
      const g = new T.BufferGeometry();
      const src = child.geometry.attributes;
      const { ink, mask } = rig.surfaces.get(src.color);
      const attr = copyColorLayer(T, src.color.array, number, ink);
      g.setAttribute('position', src.position);
      g.setAttribute('normal', src.normal);
      g.setAttribute('color', attr);
      g.setIndex(child.geometry.index);
      const mesh = new T.Mesh(g, child.material);
      mesh.castShadow = mesh.receiveShadow = true;
      part.add(mesh);
      layers.push({ attr, mask });
    }
  });
  const pose = createPose(T, parts);
  pose();
  return { quad, pose, setLivery: paintController(layers, rig.palette, initial) };
}

export function racerFactory(T, rig, createPose, enamel) {
  let shared;
  return function cloneRacer(index = 1) {
    const number = [39, 35, 26, 77][index] || 35;
    if (!T.Bone || !T.SkinnedMesh || !T.Skeleton) return copyParts(T, rig, createPose, index, number);
    if (!shared) shared = pack(T, rig);
    // Only paint and plate bytes vary. All larger GPU resources are shared.
    const geometry = new T.BufferGeometry();
    for (const [name, attr] of Object.entries(shared.geometry.attributes)) {
      geometry.setAttribute(name, attr);
    }
    geometry.setIndex(shared.geometry.index);
    const color = copyColorLayer(T, shared.rgb, number, shared.ink);
    geometry.setAttribute('color', color);
    const material = enamel.clone();
    material.roughness = 0.47;
    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.boundingSphere = shared.geometry.boundingSphere.clone();
    mesh.name = 'Racer ' + number;
    mesh.castShadow = mesh.receiveShadow = true;
    const bones = rig.parts.map(() => new T.Bone());
    rig.parts.forEach((part, i) => {
      (bones[rig.parts.indexOf(part.parent)] || mesh).add(bones[i]);
    });
    mesh.bind(new T.Skeleton(bones));
    for (let i = 0; i < bones.length; i++) {
      bones[i].name = rig.parts[i].name;
      bones[i].position.copy(rig.parts[i].position);
    }
    const quad = new T.Group();
    quad.add(mesh);
    const pose = createPose(T, bones);
    pose();
    const setLivery = paintController([{ attr: color, mask: shared.mask }], rig.palette, index);
    return { quad, pose, setLivery };
  };
}

// The two extra vehicles store only vehicle geometry. The player keeps
// their original articulated race kit. Position, normal and index buffers
// stay shared, and independent color buffers make garage previews reversible.
export function fitRider(T, original, vehicle) {
  const layers = [];
  for (const i of [7, 8, 10, 11, 12, 13, 15, 16, 17, 18]) {
    for (const child of original.parts[i].children) {
      if (!child.isMesh) continue;
      const geometry = new T.BufferGeometry();
      const src = child.geometry.attributes;
      const { mask } = original.surfaces.get(src.color);
      const attr = new T.BufferAttribute(src.color.array.slice(), 3, true);
      geometry.setAttribute('position', src.position);
      geometry.setAttribute('normal', src.normal);
      geometry.setAttribute('color', attr);
      geometry.setIndex(child.geometry.index);
      const mesh = new T.Mesh(geometry, child.material);
      mesh.castShadow = mesh.receiveShadow = true;
      vehicle.parts[i].add(mesh);
      layers.push({ attr, mask });
    }
  }
  const applyKit = paintController(layers, original.palette, 0);
  return function setLivery(index) {
    vehicle.setLivery(index);
    applyKit(index);
  };
}
