import { randomUUID } from "node:crypto";
import { sql } from "@/lib/neon";
import { PREALERT_NATURE_PATTERN } from "./prealert";
import { chicagoDateTimeKey } from "../seasonal/themes";

export function validPeriod(value: unknown): value is string {
  return typeof value === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(value)
    && value <= chicagoDateTimeKey().slice(0, 7);
}

// A month is assigned by the displayed dispatch date, including for older
// records whose UTC timestamps differed from the original Central time.
export async function reviewMonth(period: string, db = sql()) {
  const [year, month] = period.split("-");
  const [r] = await db`
    WITH calls AS (
      SELECT c.* FROM cad_calls c WHERE source_year=${Number(year)}
        AND left(dispatch_date,2)=${month} AND right(dispatch_date,4)=${year}
        AND dispatch_nature !~* ${PREALERT_NATURE_PATTERN}
    ), current_month AS (
      SELECT count(*)::int AS total, md5(coalesce(string_agg(to_jsonb(c)::text,'|' order by id),'')) AS revision,
        coalesce(jsonb_agg(jsonb_build_object('day',dispatch_date,'time',dispatch_time,
          'category',category,'units',units,'agency',mutual_aid_received_agency)
          ORDER BY dispatch_date,dispatch_time,id),'[]'::jsonb) AS entries FROM calls c
    )
    SELECT m.total, m.revision, m.entries, p.version,
      CASE WHEN p.withdrawn_at IS NULL THEN p.total END AS released,
      (p.withdrawn_at IS NULL AND p.revision=m.revision) IS TRUE AS unchanged
    FROM current_month m LEFT JOIN cad_monthly_releases p ON p.period=${period}`;
  return { period, total: r.total, revision: r.revision, version: r.version,
    released: r.released, unchanged: r.unchanged, entries: r.entries };
}

export type Action = { action: "release" | "withdraw"; period: string; total: number; revision: string; version: string | null };
export function validAction(input: unknown): input is Action {
  if (!input || typeof input !== "object") return false;
  const x = input as Partial<Action>;
  return validPeriod(x.period) && (x.action === "release" || x.action === "withdraw") &&
    typeof x.total === "number" && Number.isSafeInteger(x.total) && x.total >= 0 &&
    typeof x.revision === "string" && /^[a-f0-9]{32}$/.test(x.revision) &&
    (x.version === null || (typeof x.version === "string" && /^[a-f0-9-]{36}$/.test(x.version)));
}

// Recount and check both the reviewed ledger and prior publication in the
// same statement. The client cannot choose a number or publish a stale review.
export async function applyMonth(action: Action, admin: string, db = sql()) {
  const { period, revision, total, version } = action;
  if (!admin || !validAction(action)) return false;
  if (action.action === "withdraw") {
    const rows = await db`UPDATE cad_monthly_releases
      SET withdrawn_at=now(),withdrawn_by=${admin},version=${randomUUID()}
      WHERE period=${period} AND version=${version} AND withdrawn_at IS NULL AND total=${total}
      RETURNING period`;
    return rows.length === 1;
  }
  const [year, month] = period.split("-");
  const rows = await db`
    WITH checked AS (
      SELECT count(*)::int AS total, md5(coalesce(string_agg(to_jsonb(c)::text,'|' order by id),'')) AS revision
      FROM cad_calls c WHERE source_year=${Number(year)} AND left(dispatch_date,2)=${month}
        AND right(dispatch_date,4)=${year} AND dispatch_nature !~* ${PREALERT_NATURE_PATTERN}
    )
    INSERT INTO cad_monthly_releases(period,total,revision,version,released_by)
    SELECT ${period},total,revision,${randomUUID()},${admin} FROM checked
    WHERE total=${total} AND revision=${revision}
      AND (${version}::text IS NULL OR EXISTS (
        SELECT 1 FROM cad_monthly_releases WHERE period=${period} AND version=${version}))
    ON CONFLICT(period) DO UPDATE SET total=excluded.total,revision=excluded.revision,
      version=excluded.version,released_by=excluded.released_by,released_at=now(),withdrawn_at=NULL,withdrawn_by=NULL
    WHERE cad_monthly_releases.version=${version}
    RETURNING period`;
  return rows.length === 1;
}
