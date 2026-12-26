import "server-only";
import { unstable_cache } from "next/cache";

const types = ["drug", "device"] as const;
type Kind = typeof types[number];
const maxBytes = 2 * 1024 * 1024;
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const clean = (v: unknown) => typeof v === "string" ? v.replace(/[\p{Cc}\p{Cf}\s]+/gu, " ").trim() : "";

function date(v: unknown) {
  if (typeof v !== "string" || !/^(?:\d{8}|\d{4}-\d\d-\d\d)$/.test(v)) return "";
  const iso = v.replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3");
  const ms = Date.parse(iso);
  return ms <= Date.now() && new Date(ms).toISOString().startsWith(iso) ? iso : "";
}

function report(type: Kind, row: unknown) {
  if (!record(row) || row.product_type !== (type === "drug" ? "Drugs" : "Devices")) return null;
  const reported = date(row.report_date), number = clean(row.recall_number), product = clean(row.product_description);
  if (!reported || !number || number.length > 64 || !product) return null;
  const names = record(row.openfda) && row.openfda.manufacturer_name;
  return {
    type, reported, number, product, initiated: date(row.recall_initiation_date),
    firm: clean(row.recalling_firm), classification: clean(row.classification),
    manufacturer: Array.isArray(names) ? names.map(clean).filter(Boolean).join(", ") : "",
    codes: [row.code_info, row.more_code_info].map(clean).filter(Boolean).join(" "),
    reason: clean(row.reason_for_recall),
  };
}

export type Recall = NonNullable<ReturnType<typeof report>>;
export type RecallFeed = {
  type: Kind; updated: string; checked: string; items: Recall[];
  state: "available" | "partial" | "unavailable";
};

// Only these national reports are requested. No inventory, staff or search terms go to FDA.
async function getReports(type: Kind): Promise<RecallFeed> {
  const checked = new Date().toISOString();
  const key = process.env.OPENFDA_API_KEY?.trim();
  try {
    if (!key) throw Error("Missing configuration");
    const response = await fetch("https://api.fda.gov/" + type + "/enforcement.json?sort=report_date:desc&limit=25", {
      cache: "no-store", redirect: "error", credentials: "omit", signal: AbortSignal.timeout(8500),
      headers: { Accept: "application/json", Authorization: "Basic " + Buffer.from(key + ":").toString("base64") },
    });
    if (response.status !== 200 || response.redirected || !response.body ||
        !/^application\/json\b/i.test(response.headers.get("content-type") || "") ||
        Number(response.headers.get("content-length")) > maxBytes) {
      await response.body?.cancel();
      throw Error("Unavailable");
    }
    const reader = response.body.getReader();
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if ((size += value.byteLength) > maxBytes) {
        await reader.cancel();
        throw Error("Response too large");
      }
      chunks.push(value);
    }
    const raw: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!record(raw) || !Array.isArray(raw.results)) throw Error("Invalid response");
    const updated = record(raw.meta) ? date(raw.meta.last_updated) : "";
    const items = raw.results.slice(0, 25).map(row => report(type, row)).filter((item): item is Recall => item !== null);
    if (!items.length || Buffer.byteLength(JSON.stringify(items)) > 1_400_000) throw Error("Invalid records");
    return {type, checked, updated, items, state: updated && items.length === raw.results.length ? "available" : "partial"};
  } catch {
    return {type, checked, updated: "", items: [], state: "unavailable"};
  }
}

// Cache only normalized fields, never authentication or upstream errors.
const loaders = types.map(type => unstable_cache(() => getReports(type), ["mas-recalls-v1", type], {revalidate: 3600}));
export async function recallFeeds() {
  return Promise.all(loaders.map(load => load()));
}
