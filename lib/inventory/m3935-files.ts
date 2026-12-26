import { createHash } from "node:crypto";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, join, normalize, relative, sep } from "node:path";

export const files = new Map([
  ["index.html", "text/html; charset=utf-8"], ["app.js", "text/javascript; charset=utf-8"],
  ["style.css", "text/css; charset=utf-8"], ["checklist.json", "application/json"],
]);
export const photoPattern = /^(?:details|photos|frames)\/[a-zA-Z0-9_-]{1,180}\.png$/;
// The viewer has no access to checklist history, source JSON or other project files.
export const viewerFiles = new Map([...files].filter(([name]) => name !== "checklist.json"));
export const viewerPNG = /^(?:details|photos|frames|index)\/[a-zA-Z0-9_-]{1,180}\.png$/;
export function assetType(resource: string, bytes?: Buffer) {
  const type = resource.startsWith("viewer/") ? viewerFiles.get(resource.slice(7)) : files.get(resource);
  if (type) return type;
  return bytes?.subarray(8,12).toString("ascii") === "WEBP" ? "image/webp" : "image/png";
}
export const digest = (b: Buffer) => createHash("sha256").update(b).digest("hex");
export const count = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x >= 0 && x <= 1_000_000;
export type Item = { id: string; type: "stock" | "check"; par: number | null; hold?: boolean; name: string; image?: { file: string } };

export function privateRoot() {
  const base = process.env.M3935_CHECKLIST_DIR || join(process.cwd(), "private-checklists", "m3935");
  const path = normalize(base).replace(/[\\/]+$/, "");
  const prefix = relative(process.cwd(), path).split(sep)[0].toLowerCase();
  if (!path || !isAbsolute(base) || prefix === "public") throw Error("Expected a private absolute directory.");
  return path;
}

export function readPrivate(root: string, name: string) {
  const file = join(root, name);
  const stat = lstatSync(file);
  if (!stat.isFile() || !stat.size || stat.size > (name.endsWith(".png") ? 64 : name === "viewer/app.js" || name === "app.js" || name === "file-textures.json" ? 24 : 8) * 1024 ** 2 ||
      !file.startsWith(root + sep) || realpathSync(file) !== file)
    throw Error("Invalid private file.");
  // Keep the literal path visible to Next's file tracer without changing protected
  // site configuration. An independently mounted pack need not exist at build time.
  if (root === join(process.cwd(), "private-checklists", "m3935")) {
    return readFileSync(join(process.cwd(), "private-checklists", "m3935", name));
  }
  return readFileSync(file);
}

export function parseSheet(bytes: Buffer) {
  const {rows, version} = JSON.parse(bytes.toString("utf8")) as {rows: Item[]; version: string};
  if (typeof version !== "string" || !version.trim() || version.length > 128 ||
      !Array.isArray(rows) || !rows.length || rows.length > 1500) throw Error("Invalid checklist.");
  const catalog = new Map<string, Item>();
  const photos = new Set<string>();
  for (const row of rows) {
    if (typeof row?.id !== "string" || !row.id.trim() || row.id.length > 128 || row.id in Object.prototype ||
        catalog.has(row.id) || typeof row.name !== "string" || !row.name.trim() ||
        !["stock", "check"].includes(row.type) ||
        !(row.par === null || (row.type === "stock" && count(row.par)))) throw Error("Invalid checklist row.");
    if (row.image != null) {
      if (typeof row.image.file !== "string" || !photoPattern.test(row.image.file)) throw Error("Invalid photo reference.");
      photos.add(row.image.file);
    }
    catalog.set(row.id, row);
  }
  return {catalog, photos, version, hash: digest(bytes)};
}

function manifest(root: string) {
  const m = JSON.parse(readPrivate(root,"manifest.json").toString("utf8"));
  if (m.unit !== "M3935" || m.schema !== 1 || !m.files?.["checklist.json"]) throw Error("No M3935 release.");
  return {hashes:m.files as Record<string,string>, inspectionGuide:m.inspectionGuide === true};
}
export function checklistAvailable() {
  try { return !!manifest(privateRoot()); } catch { return false; }
}

export function loadRelease(root = privateRoot()) {
  const {hashes,inspectionGuide} = manifest(root);
  function verified(name: string) {
    const bytes = readPrivate(root, name);
    if (digest(bytes) !== hashes[name]) throw Error("Private checklist hash mismatch.");
    return bytes;
  }
  const template = verified("checklist.json");
  const sheet = parseSheet(template);
  const viewerAvailable = [...viewerFiles.keys()].every(file => /^[a-f0-9]{64}$/.test(hashes["viewer/" + file] ?? ""));
  return {
    ...sheet, template, viewerAvailable, inspectionGuide,
    asset(name: string) {
      if (name.startsWith("viewer/") && viewerAvailable) {
        const file = name.slice(7);
        // Both routes reuse each approved PNG on disk. The checklist itself
        // continues to expose only photographs referenced by its own rows.
        if (viewerFiles.has(file)) return verified(name);
        return viewerPNG.test(file) && Object.hasOwn(hashes, file) ? verified(file) : null;
      }
      if (!files.has(name) && !sheet.photos.has(name)) return null;
      return name === "checklist.json" ? template : verified(name);
    },
  };
}
