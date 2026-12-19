// District 39 simulation coordinates only. Never use them for real response.
// The place catalog already classifies each building. In particular, a raw
// "building" footprint alone does not identify a residence.
export const TIN_MAN = Object.freeze({ id: "tin-man", label: "Tin Man water tower", x: 85.15, z: 121.34 });
export const WEST_LZ = Object.freeze({ id: "west-lz", label: "West LZ", x: -1000, z: -240 });
const finite = (v) => Number.isFinite(v);
const point = (p) => (Array.isArray(p) ? { x: p[0], z: p[1] } : p);
const valid = (p) => p && finite(p.x) && finite(p.z);
const round = (x) => Math.round(x * 1000) / 1000;
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
function projection(p, a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const r = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return { x: a.x + dx * r, z: a.z + dz * r };
}
function nearestFacade(street, ring) {
  if (!ring.length || !street) return null;
  let best = null,
    dist = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const q = projection(street, ring[i], ring[(i + 1) % ring.length]);
    const d = d2(q, street);
    if (d < dist) {
      best = q;
      dist = d;
    }
  }
  if (!best || !dist) return null;
  const offset = Math.min(1, 1 / Math.sqrt(dist));
  return {
    x: round(best.x + (street.x - best.x) * offset),
    z: round(best.z + (street.z - best.z) * offset),
  };
}
// Grid search for a nearby named game street. Long drives keep their home
// in the pool even if no street is available. This is a display label only.
function roadGrid(roads) {
  const cells = new Map(),
    cell = (p) => Math.floor(p / 96);
  for (const road of roads ?? []) {
    if (!road?.name || /^(?:road|unnamed road|\d+\s+.*)$/i.test(road.name) || !Array.isArray(road.points))
      continue;
    for (let i = 1; i < road.points.length; i++) {
      const a = point(road.points[i - 1]),
        b = point(road.points[i]);
      if (!valid(a) || !valid(b)) continue;
      const edge = { a, b, name: road.name },
        steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 48) || 1;
      let last;
      for (let t = 0; t <= steps; t++) {
        const k = cell(a.x + ((b.x - a.x) * t) / steps) + "," + cell(a.z + ((b.z - a.z) * t) / steps);
        if (k === last) continue;
        last = k;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(edge);
      }
    }
  }
  return (p) => {
    let best = null,
      dist = 600 * 600;
    for (const reach of [2, 7]) {
      for (let u = cell(p.x) - reach; u <= cell(p.x) + reach; u++)
        for (let v = cell(p.z) - reach; v <= cell(p.z) + reach; v++) {
          for (const { a, b, name } of cells.get(u + "," + v) ?? []) {
            const q = projection(p, a, b),
              d = d2(q, p);
            if (d < dist) {
              best = { ...q, name };
              dist = d;
            }
          }
        }
      if (best && dist <= 140 * 140) break;
    }
    return best;
  };
}
export function getRescueAnchors(district = {}) {
  const { places, landmarks = [], roads = [], landingZones = [] } = district;
  if (!Array.isArray(places)) throw Error("Pass the full classified game places list");
  const tower =
    landmarks.find((p) => valid(p) && p.kind === "tower" && /tin man/i.test(p.name ?? p.label ?? "")) ??
    TIN_MAN;
  const homes = [],
    ids = new Set(),
    nearby = roadGrid(roads);
  for (const place of places) {
    if (place?.kind !== "home") continue;
    const index = place.index ?? place.id;
    if (index == null || !valid(place)) throw Error("Residence lacks a stable ID or valid coordinates");
    const id = "home-" + index;
    if (ids.has(id)) throw Error("Repeated home ID " + id);
    ids.add(id);
    const ring = (place.ring ?? []).map(point).filter(valid);
    const near = nearby(place);
    const street = near?.name;
    const entry =
      point(place.entry ?? place.door) ?? nearestFacade(near ?? { x: place.x, z: place.z + 100 }, ring);
    homes.push({
      id,
      label: street ? "Residence near " + street : "District residence",
      x: round(place.x),
      z: round(place.z),
      ...(valid(entry) ? { entry: { x: entry.x, z: entry.z } } : {}),
      ...(ring.length >= 3 ? { ring: ring.map((q) => [q.x, q.z]) } : {}),
      ...(finite(place.width) ? { width: place.width } : {}),
      ...(finite(place.depth) ? { depth: place.depth } : {}),
    });
  }
  const zones = landingZones
    .filter(valid)
    .map((p, i) => ({
      id: String(p.id ?? "lz-" + i),
      label: p.label ?? p.name ?? "Game landing zone",
      x: p.x,
      z: p.z,
    }));
  return {
    homes,
    tower: {
      id: String(tower.id ?? TIN_MAN.id),
      label: tower.label ?? tower.name ?? TIN_MAN.label,
      x: tower.x,
      z: tower.z,
    },
    landingZones: zones.length ? zones : [{ ...WEST_LZ }],
  };
}
