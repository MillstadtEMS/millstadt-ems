import { sql } from "@/lib/neon";
import { checklistAvailable, digest, files, loadRelease, parseSheet, viewerFiles, viewerPNG } from "./m3935-files";

export type Query = (s: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;
export type Release = Omit<ReturnType<typeof loadRelease>, "asset"> & {
  asset: (name:string) => Buffer | null | Promise<Buffer | null>;
};
const local = () => !!process.env.M3935_CHECKLIST_DIR || checklistAvailable();

// Never read any asset or its digest before verifying the employee session.
export async function siteAvailability(database?: Query) {
  const unavailable = { m3935: false, viewer: false };
  const sheet = [...files.keys()];
  const viewer = [...viewerFiles.keys()].map(name => "viewer/" + name);
  try {
    if (local()) {
      const release = loadRelease();
      if (!sheet.every(name => release.asset(name))) return unavailable;
      try {
        return { m3935: true, viewer: release.inspectionGuide && viewer.every(name => release.asset(name)) };
      } catch { return { m3935: true, viewer: false }; }
    }
    // A release pointer alone cannot establish that the viewer is usable.
    // Verify just the entry files in PostgreSQL. No photo or script is downloaded.
    const db = database ?? sql();
    const rows = await db`
      SELECT a.resource FROM lounge_m3935_live l
      JOIN lounge_m3935_assets a ON a.bundle=l.bundle
      WHERE l.unit='M3935'
        AND a.resource = ANY(${[...sheet, ...viewer]}::text[])
        AND (a.sheet OR a.resource LIKE 'viewer/%')
        AND encode(sha256(a.body),'hex') = a.digest`;
    const verified = new Set(rows.map(row => row.resource));
    if (!sheet.every(file => verified.has(file))) return unavailable;
    return { m3935: true, viewer: viewer.every(file => verified.has(file)) };
  } catch { return unavailable; }
}
export async function hostedAsset(db:Query, name:string) {
  const viewer = name.startsWith("viewer/");
  const file = viewer ? name.slice(7) : name;
  const photo = viewerPNG.test(file);
  if (!photo && !(viewer ? viewerFiles : files).has(file)) return null;
  // Shared images are stored once. Only linked rows are available via the sheet.
  const resource = photo ? file : name;
  const [asset] = await db`
    SELECT a.digest, encode(a.body,'base64') AS payload
    FROM lounge_m3935_live l JOIN lounge_m3935_assets a ON l.bundle=a.bundle
    WHERE l.unit='M3935' AND a.resource=${resource} AND (${viewer}::boolean OR a.sheet)`;
  if (!asset) return null;
  if (typeof asset.payload !== "string" || asset.payload.length > 4400000) throw Error("Invalid release file.");
  const bytes = Buffer.from(asset.payload, "base64");
  if (!bytes.length || digest(bytes) !== asset.digest) throw Error("Damaged release file.");
  return bytes;
}

export async function siteRelease(db:Query, resource:string): Promise<Release> {
  if (local()) return loadRelease();
  // Asset and locator calls use just one indexed query. Only session, save
  // and review operations need to parse the whole 547-row inventory.
  const needsSheet = ["session","start","draft","submit","reviews"].includes(resource);
  const template = needsSheet ? await hostedAsset(db,"checklist.json") : null;
  if (needsSheet && !template) throw Error("No active checklist.");
  const available = resource !== "locator" || (await db`
    SELECT 1 FROM lounge_m3935_live WHERE unit='M3935'`).length === 1;
  const sheet = template ? parseSheet(template) : {
    version:"",hash:"",catalog:new Map(),photos:new Set<string>()
  };
  return {
    ...sheet, template:template ?? Buffer.alloc(0),
    viewerAvailable:available, inspectionGuide:available,
    asset: (name:string) => hostedAsset(db,name)
  };
}
