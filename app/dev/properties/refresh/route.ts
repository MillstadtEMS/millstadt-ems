import { noStoreJson } from "@/lib/analytics/http";
import { getOutlines } from "./outlines";
import { sql } from "@/lib/neon";

export const runtime = "nodejs";
export const maxDuration = 120;

const parcels = "https://stclairpublicmap.co.st-clair.il.us/arcgis/rest/services/Parcel_web_map/MapServer/34/query";
const where = "FD_NAME IN ('MILLSTADT FIRE PROTE','WATERLOO RURAL FIRE') OR (FD_NAME='HECKER FIRE' AND TWPNAME='MILLSTADT')";
const county = "https://www.stclaircountyil.gov/departments/";
const importedTaxYear = 2025;
const omitted = /^(ALT_|SHAPE|GEOMETRY$|LENDCD$|TRUST_NUMBER$|LEGALTMP$|edge$)/i;
type Parcel = Record<string, string | number | null>;

async function queryGIS(params: Record<string, string>, signal: AbortSignal) {
  const url = new URL(parcels);
  url.search = new URLSearchParams({ f: "json", where, returnGeometry: "false", ...params }).toString();
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
      });
      if (!response.ok) throw new Error("County GIS unavailable");
      const result = await response.json();
      if (result.error) throw new Error("County GIS query failed");
      return result;
    } catch (error) {
      if (attempt || signal.aborted) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

async function getDistrictRoll() {
  const signal = AbortSignal.timeout(90000);
  const { count } = await queryGIS({ returnCountOnly: "true" }, signal);
  // The initial district roll has 5,442 parcels. Reject large changes pending review.
  if (!Number.isInteger(count) || count < 5000 || count > 6500) throw new Error("Unexpected roll size");
  const rows: Parcel[] = [];
  const pins = new Set<string>();
  const districts = new Set<string>();
  let lastId = -1;
  while (rows.length < count) {
    const page = await queryGIS({
      outFields: "*", orderByFields: "OBJECTID", resultOffset: String(rows.length), resultRecordCount: "2000",
    }, signal);
    if (!Array.isArray(page.features) || !page.features.length) throw new Error("Missing GIS page");
    for (const feature of page.features) {
      const data: Parcel = Object.create(null);
      for (const [name, value] of Object.entries(feature.attributes as Parcel)) {
        const key = name.trim();
        if (!key || omitted.test(key)) continue;
        if (value !== null && typeof value !== "string" && typeof value !== "number") throw new Error("Unexpected GIS field");
        data[key] = typeof value === "string" ? value.trim() || null : value;
      }
      const { PARCEL_NUMBER: pin, OBJECTID: id, FD_NAME: fire } = data;
      if (typeof pin !== "string" || !/^\d{11}$/.test(pin) || pins.has(pin) ||
          typeof id !== "number" || id <= lastId || typeof data.TOTAMT !== "number" ||
          !("OWNER" in data && "SITEADR1" in data && "PARYEAR" in data)) {
        throw new Error("Invalid GIS record");
      }
      if (fire !== "MILLSTADT FIRE PROTE" && fire !== "WATERLOO RURAL FIRE" &&
          !(fire === "HECKER FIRE" && data.TWPNAME === "MILLSTADT")) throw new Error("Outside district");
      lastId = id;
      pins.add(pin);
      districts.add(fire);
      rows.push(data);
    }
    if (!page.exceededTransferLimit) break;
    if (rows.length >= count) throw new Error("GIS roll changed during paging");
  }
  if (rows.length !== count || districts.size !== 3) throw new Error("Incomplete GIS roll");
  return rows;
}

// Only use explicit tax-year headings. Payable years and modification dates are later.
async function publication(source: string, path: string, heading: RegExp) {
  try {
    const response = await fetch(county + path, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Unavailable");
    const text = (await response.text()).replace(/<[^>]+>|&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ");
    const years = Array.from(text.matchAll(heading), match => Number(match[1]));
    if (years.length) return { source, year: Math.max(...years) };
  } catch {
    // A failed publication check should not prevent a complete parcel refresh.
  }
  return { source, year: null };
}

async function checkPublications() {
  const releases = await Promise.all([
    publication("Treasurer collection dates", "treasurer/collection-dates", /\b(20\d\d) Real Estate Tax Collection Dates\b/gi),
    publication("Clerk tax reports", "county-clerk/tax-extensions", /\b(20\d\d) (?:Tax Computation Reports?|District EAV Reports?)\b/gi),
  ]);
  const messages = releases.flatMap(({ source, year }) => {
    if (!year || year < importedTaxYear) return [`Could not verify the latest ${source}.`];
    return year > importedTaxYear ? [`${source} now cover tax year ${year}.`] : [];
  });
  if (releases.some(({ year }) => year && year > importedTaxYear)) {
    messages.push("Review county bills before updating tax records.");
  }
  return { releases, ...(messages.length ? { notice: messages.join(" ") } : {}) };
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret?.trim() || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized" }, { status: 401 });
  }

  let stage = "county data";
  try {
    const [rows, publications, shapes] = await Promise.all([
      getDistrictRoll(), checkPublications(), getOutlines(where).catch(() => null),
    ]);
    const matched = shapes && rows.length === shapes.size && rows.every(row=>shapes.has(String(row.PARCEL_NUMBER)));
    const updatedMap = matched ? JSON.stringify(rows.map(row=>({
      pin:row.PARCEL_NUMBER, geo:shapes.get(String(row.PARCEL_NUMBER)),
    }))) : "";
    const refreshMap = updatedMap && Buffer.byteLength(updatedMap) < 3000000;
    if (!refreshMap) publications.notice = [publications.notice,"Parcel map retained from the previous refresh. Check county boundaries."].filter(Boolean).join(" ");
    const status = { date: new Date().toISOString().slice(0, 10), count: rows.length, ...publications };
    stage = "parcel transaction";
    const db = sql();
    const queries = [
      db`SELECT pg_advisory_xact_lock(hashtext('d39_private.roll'))`,
      db`UPDATE d39_private.roll SET current_record = false
         WHERE current_record AND data->>'edge' IS DISTINCT FROM 'Yes'`,
    ];

    // Neon sends the whole transaction in one HTTP request. Transmit field names
    // once per batch and restore the original JSON types before insertion.
    const keys = ["PARCEL_NUMBER", ...Object.keys(rows[0]).filter(key => key !== "PARCEL_NUMBER")];
    for (let offset = 0; offset < rows.length; offset += 500) {
      const batch = rows.slice(offset, offset + 500).map(row => keys.map(key => {
        if (!(key in row)) throw new Error("GIS fields changed during paging");
        return row[key];
      }));
      queries.push(db`
        INSERT INTO d39_private.roll AS prior (pin, data, current_record, refreshed)
        SELECT item->>0, (
          SELECT jsonb_strip_nulls(jsonb_object_agg(field, item->(idx::int - 1)))
          FROM jsonb_array_elements_text(${JSON.stringify(keys)}::jsonb) WITH ORDINALITY AS fields(field, idx)
        ), true, now()
        FROM jsonb_array_elements(${JSON.stringify(batch)}::jsonb) AS incoming(item)
        ON CONFLICT (pin) DO UPDATE SET data = excluded.data, current_record = true, refreshed = now()
        WHERE prior.data->>'edge' IS DISTINCT FROM 'Yes'
      `);
    }
    if (refreshMap) {
      // Keep separately reviewed edge polygons, apartment addresses and
      // the game crosswalk. Never move a game house from a tax-roll change.
      queries.push(db`
        UPDATE d39_private.settings AS snapshot SET updated=now(),
        value = jsonb_set(snapshot.value, '{parcels}', ${updatedMap}::jsonb || COALESCE((
          SELECT jsonb_agg(edge.item) FROM jsonb_array_elements(snapshot.value->'parcels') AS edge(item)
          JOIN d39_private.roll r ON r.pin=edge.item->>'pin'
          WHERE r.data->>'edge'='Yes' AND r.current_record
        ), '[]'::jsonb))
        WHERE snapshot.name='geometry-v1'
      `);
    }
    queries.push(db`
      INSERT INTO d39_private.settings (name, value, updated) VALUES ('gis', ${JSON.stringify(status)}::jsonb, now())
      ON CONFLICT (name) DO UPDATE SET value = excluded.value, updated = now()
    `);
    await db.transaction(queries);
    return noStoreJson({ ok: true, ...status });
  } catch {
    return noStoreJson({ error: `Property refresh failed during ${stage}.` }, { status: 502 });
  }
}
