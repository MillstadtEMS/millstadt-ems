// Public, fixed regional snapshots. Never pass a visitor's request, credentials,
// position, or a dispatch identifier to the aircraft data service.
const region = "https://api.adsb.lol/v2/point/38.46/-90.09/87";
const interval = 180_000; // At most 480 lookups in 24 hours per warm instance.
const byteLimit = 2_000_000;
export const aircraftSource = {
  name: "ADSB.lol",
  url: "https://www.adsb.lol/docs/open-data/api",
  license: "ODbL 1.0",
  licenseUrl: "https://opendatacommons.org/licenses/odbl/1-0/",
} as const;

export type PublicHelicopter = {
  id: string;
  label: string;
  type: string;
  lat: number;
  lon: number;
  positionAt: string;
  provider?: string;
  altitudeFt: number | null;
  speedKt: number | null;
  trackDeg: number | null;
};
export type HelicopterSnapshot = {
  state: "ok" | "limited" | "unavailable";
  now: number;
  checkedAt: string;
  aircraft: PublicHelicopter[];
};

// FAA registration, Dec 2026. The owner does not establish the flight's operator or mission.
// https://registry.faa.gov/AircraftInquiry/Search/NNumberInquiry
const ownerMatches = new Map([
  ["N225AE/A1F399/B06", "Air Evac EMS Inc."],
  ["N281AE/A2D1B7/B06", "Air Evac EMS Inc."],
  ["N404AM/A4BB89/B407", "Air Methods LLC"],
  ["N246AM/A24655/B407", "Air Methods LLC"],
  ["N813AM/AB148D/EC30", "Air Methods LLC"],
  ["N132LN/A083A6/EC30", "Air Methods LLC"],
  ["N328CH/A38C42/EC30", "Air Methods LLC"],
]);
const ownerExpiry = Date.UTC(2027, 5, 1);
const rotorTypes = new Set("A109 A119 A139 AS50 AS55 B06 B06T B407 B427 B429 BK17 EC20 EC30 EC35 EC45 EC55 R22 R44 R66 S76".split(" "));

function bounded(value: unknown, min: number, max: number) {
  return typeof value === "number" && value >= min && value <= max ? value : null;
}
function code(value: unknown) {
  return typeof value === "string" && /^[a-z0-9-]{1,10}$/i.test(value.trim()) ? value.trim().toUpperCase() : "";
}
function within100Miles(lat: number, lon: number) {
  const rad = Math.PI / 180;
  const a = Math.sin((lat - 38.46) * rad / 2) ** 2
    + Math.cos(38.46 * rad) * Math.cos(lat * rad) * Math.sin((lon + 90.09) * rad / 2) ** 2;
  return a <= Math.sin(160934.4 / (2 * 6371000)) ** 2;
}

export function publicPositions(payload: unknown, now: number): PublicHelicopter[] {
  if (!payload || typeof payload !== "object" || !("now" in payload) || !("ac" in payload) ||
      !Array.isArray(payload.ac)) throw new Error("Invalid aircraft snapshot");
  const captured = bounded(payload.now, now - 30_000, now + 2_000);
  if (captured == null) throw new Error("Aircraft snapshot out of date");

  const rows = new Map<string, PublicHelicopter>();
  const withheld = new Set<string>();
  for (const record of payload.ac) {
    if (!record || typeof record !== "object") continue;
    const id = code(record.hex);
    if (!/^[A-F0-9]{6}$/.test(id) || withheld.has(id)) continue;
    // readsb dbFlags bit 1 military, bit 4 PIA, bit 8 LADD. Allow only
    // unflagged or "interesting" alone, including across duplicate observations.
    if ((record.dbFlags !== undefined && record.dbFlags !== 0 && record.dbFlags !== 2) ||
        record.military || record.pia || record.ladd || record.privacy) {
      rows.delete(id);
      withheld.add(id);
      continue;
    }
    const type = code(record.t);
    if (record.category !== "A7" && !rotorTypes.has(type)) continue;
    const lat = bounded(record.lat, -90, 90);
    const lon = bounded(record.lon, -180, 180);
    const age = bounded(record.seen_pos, 0, 60);
    if (lat == null || lon == null || age == null || !within100Miles(lat, lon)) continue;
    const positionMs = Math.min(now, Math.floor(captured - age * 1000));
    if (now - positionMs >= 60_000) continue;
    const positionAt = new Date(positionMs).toISOString();
    const previous = rows.get(id);
    if (previous && previous.positionAt >= positionAt) continue;
    const registration = code(record.r);
    const owner = now < ownerExpiry ? ownerMatches.get([registration, id, type].join("/")) : undefined;
    const track = bounded(record.track, 0, 360);
    rows.set(id, {
      id, label: registration || id, type: type || "Helicopter", lat, lon, positionAt,
      altitudeFt: bounded(record.alt_baro, -2000, 60000),
      speedKt: bounded(record.gs, 0, 500),
      trackDeg: track === 360 ? 0 : track,
      ...(owner && { provider: "FAA registration · " + owner }),
    });
  }
  return [...rows.values()];
}

async function readJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty snapshot");
  const bytes: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > byteLimit) {
      await reader.cancel();
      throw new Error("Oversized snapshot");
    }
    bytes.push(value);
  }
  return JSON.parse(Buffer.concat(bytes).toString("utf8"));
}

type Entry = { data: HelicopterSnapshot; expires: number };
function result(state: HelicopterSnapshot["state"], now: number, aircraft: PublicHelicopter[] = [], wait = interval): Entry {
  return {
    data: { state, now, checkedAt: new Date(now).toISOString(), aircraft },
    expires: now + wait,
  };
}

async function load(): Promise<Entry> {
  try {
    // Optional dedicated quota on shared hosting. Never forward request headers
    // or expose a project credential in client code, errors or the snapshot.
    const key = process.env.ADSB_LOL_API_KEY?.trim();
    const response = await fetch(region, {
      method: "GET", credentials: "omit", cache: "no-store", redirect: "error",
      headers: { Accept: "application/json", "User-Agent": "MillstadtEMS.org public weather map", ...(key && { "x-api-key": key }) },
      signal: AbortSignal.timeout(6500),
    });
    if (response.status !== 200) {
      await response.body?.cancel();
      const now = Date.now();
      const retry = response.headers.get("retry-after")?.trim() || "";
      const delay = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - now;
      const wait = Number.isFinite(delay) ? Math.max(interval, Math.min(86_400_000, delay)) : interval;
      return result(response.status === 429 ? "limited" : "unavailable", now, [], wait);
    }
    const payload = await readJson(response);
    const now = Date.now();
    return result("ok", now, publicPositions(payload, now));
  } catch {
    return result("unavailable", Date.now());
  }
}

// Coalesce concurrent CDN misses. Preserve the original timestamp and the
// remaining cache lifetime so another edge cannot renew an old position.
let latest: Entry | undefined;
let loading: Promise<Entry> | undefined;
export async function regionalHelicopters() {
  const now = Date.now();
  if (latest && now >= latest.data.now && now < latest.expires) return latest;
  loading ??= load().then(entry => (latest = entry)).finally(() => { loading = undefined; });
  return loading;
}
