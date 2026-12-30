/**
 * Truck Wash Log — per the Ambulance Washing Schedule, both crew members
 * are required to participate (except Chief/Asst. Chief). Each wash log
 * records the truck, date/time, every crew member who participated, the
 * verification checkboxes, and the submitter's signature. Admin-only view.
 */
import { randomUUID } from "crypto";
import { sql } from "./db";

export interface TruckWashLog {
  id: string;
  unit: string;
  washedAt: string;
  exempt: boolean;
  exemptReason: string | null;
  truckExteriorWashed: boolean;
  interiorFloorsMopped: boolean;
  signatureDataUrl: string;
  crew: {
    id: string | null; // null when crew member is typed in (not on roster)
    firstName: string;
    lastName: string;
  }[];
  submittedBy: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
  };
  notes: string | null;
  createdAt: string;
}

// A previous schema stored two roster IDs and a local date/time without a
// signature. Keep those rows intact. Only legacy installations need a separate
// table for new, signed entries. Both names are fixed constants, never inputs.
let signedTable: "lounge_truck_washes" | "lounge_signed_truck_washes" | null = null;
async function ensureSchema() {
  if (signedTable) return signedTable;
  const db = sql();
  const legacy = await db`
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'lounge_truck_washes'
      AND column_name = 'date_iso'
  `;
  const table = legacy.length ? "lounge_signed_truck_washes" : "lounge_truck_washes";
  await db`
    CREATE TABLE IF NOT EXISTS ${db.unsafe(table)} (
      id                      TEXT PRIMARY KEY,
      submitted_by            TEXT NOT NULL REFERENCES lounge_employees(id) ON DELETE CASCADE,
      unit                    TEXT NOT NULL,
      washed_at               TIMESTAMPTZ NOT NULL,
      exempt                  BOOLEAN NOT NULL DEFAULT FALSE,
      exempt_reason           TEXT,
      truck_exterior_washed   BOOLEAN NOT NULL DEFAULT FALSE,
      interior_floors_mopped  BOOLEAN NOT NULL DEFAULT FALSE,
      signature_data_url      TEXT NOT NULL,
      crew                    JSONB NOT NULL DEFAULT '[]'::jsonb,
      notes                   TEXT,
      created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await db`CREATE INDEX IF NOT EXISTS ${db.unsafe(table + "_at_idx")} ON ${db.unsafe(table)} (washed_at DESC)`;
  await db`CREATE INDEX IF NOT EXISTS ${db.unsafe(table + "_unit_idx")} ON ${db.unsafe(table)} (unit)`;
  signedTable = table;
  return table;
}

interface DbRow {
  id: string;
  unit: string;
  washed_at: string;
  exempt: boolean;
  exempt_reason: string | null;
  truck_exterior_washed: boolean;
  interior_floors_mopped: boolean;
  signature_data_url: string;
  crew: { id: string | null; firstName: string; lastName: string }[];
  notes: string | null;
  created_at: string;
  submitted_by: string;
  submitter_first_name: string;
  submitter_last_name: string;
  submitter_photo_url: string | null;
}

function toLog(r: DbRow): TruckWashLog {
  return {
    id: r.id,
    unit: r.unit,
    washedAt: r.washed_at,
    exempt: r.exempt,
    exemptReason: r.exempt_reason,
    truckExteriorWashed: r.truck_exterior_washed,
    interiorFloorsMopped: r.interior_floors_mopped,
    signatureDataUrl: r.signature_data_url,
    crew: Array.isArray(r.crew) ? r.crew : [],
    submittedBy: {
      id: r.submitted_by,
      firstName: r.submitter_first_name,
      lastName: r.submitter_last_name,
      photoUrl: r.submitter_photo_url,
    },
    notes: r.notes,
    createdAt: r.created_at,
  };
}

export interface CreateTruckWashInput {
  submittedBy: string;
  unit: string;
  washedAt: string; // ISO
  exempt: boolean;
  exemptReason?: string | null;
  truckExteriorWashed: boolean;
  interiorFloorsMopped: boolean;
  signatureDataUrl: string;
  crew: { id: string | null; firstName: string; lastName: string }[];
  notes?: string | null;
}

export async function createTruckWashLog(input: CreateTruckWashInput): Promise<TruckWashLog> {
  const table = await ensureSchema();
  const db = sql();
  const id = randomUUID();
  await db`
    INSERT INTO ${db.unsafe(table)}
      (id, submitted_by, unit, washed_at, exempt, exempt_reason,
       truck_exterior_washed, interior_floors_mopped,
       signature_data_url, crew, notes)
    VALUES
      (${id}, ${input.submittedBy}, ${input.unit}, ${input.washedAt},
       ${input.exempt}, ${input.exemptReason ?? null},
       ${input.truckExteriorWashed}, ${input.interiorFloorsMopped},
       ${input.signatureDataUrl}, ${JSON.stringify(input.crew)},
       ${input.notes ?? null})
  `;
  const rows = (await db`
    SELECT t.*,
           e.first_name AS submitter_first_name,
           e.last_name  AS submitter_last_name,
           e.photo_url  AS submitter_photo_url
    FROM ${db.unsafe(table)} t
    JOIN lounge_employees e ON e.id = t.submitted_by
    WHERE t.id = ${id}
  `) as unknown as DbRow[];
  return toLog(rows[0]);
}

export async function listTruckWashLogs(opts?: { limit?: number; unit?: string }): Promise<TruckWashLog[]> {
  const table = await ensureSchema();
  const db = sql();
  const limit = Math.min(500, Math.max(1, opts?.limit ?? 200));
  let rows;
  if (opts?.unit) {
    rows = await db`
      SELECT t.*,
             e.first_name AS submitter_first_name,
             e.last_name  AS submitter_last_name,
             e.photo_url  AS submitter_photo_url
      FROM ${db.unsafe(table)} t
      JOIN lounge_employees e ON e.id = t.submitted_by
      WHERE t.unit = ${opts.unit}
      ORDER BY t.washed_at DESC
      LIMIT ${limit}
    `;
  } else {
    rows = await db`
      SELECT t.*,
             e.first_name AS submitter_first_name,
             e.last_name  AS submitter_last_name,
             e.photo_url  AS submitter_photo_url
      FROM ${db.unsafe(table)} t
      JOIN lounge_employees e ON e.id = t.submitted_by
      ORDER BY t.washed_at DESC
      LIMIT ${limit}
    `;
  }
  const logs = (rows as unknown as DbRow[]).map(toLog);
  if (table === "lounge_truck_washes") return logs;
  const historical = await db`
    SELECT t.id, t.unit,
           (t.date_iso::date + t.time_hhmm::time) AT TIME ZONE 'America/Chicago' AS washed_at,
           t.exempted AS exempt, t.exemption_reason AS exempt_reason,
           t.washed_confirmed AS truck_exterior_washed, t.floors_mopped AS interior_floors_mopped,
           '' AS signature_data_url, t.exemption_notes AS notes, t.submitted_at AS created_at,
           t.submitted_by_id AS submitted_by, e.first_name AS submitter_first_name,
           e.last_name AS submitter_last_name, e.photo_url AS submitter_photo_url,
           jsonb_build_array(
             jsonb_build_object('id', a.id, 'firstName', a.first_name, 'lastName', a.last_name),
             jsonb_build_object('id', b.id, 'firstName', b.first_name, 'lastName', b.last_name)
           ) AS crew
    FROM lounge_truck_washes t
    JOIN lounge_employees e ON e.id = t.submitted_by_id
    JOIN lounge_employees a ON a.id = t.crew1_id
    JOIN lounge_employees b ON b.id = t.crew2_id
    WHERE (${opts?.unit ?? null}::text IS NULL OR t.unit = ${opts?.unit ?? null})
    ORDER BY washed_at DESC LIMIT ${limit}
  `;
  return logs.concat((historical as unknown as DbRow[]).map(toLog))
    .sort((a, b) => new Date(b.washedAt).getTime() - new Date(a.washedAt).getTime())
    .slice(0, limit);
}

export async function deleteTruckWashLog(id: string): Promise<void> {
  const table = await ensureSchema();
  const db = sql();
  const deleted = await db`DELETE FROM ${db.unsafe(table)} WHERE id = ${id} RETURNING id`;
  if (!deleted.length && table !== "lounge_truck_washes") {
    await db`DELETE FROM lounge_truck_washes WHERE id = ${id}`;
  }
}

export const TRUCK_WASH_UNITS = ["M3935", "M3926", "M3925"];
export const TRUCK_WASH_EXEMPT_REASONS = [
  "Inclement weather",
  "Truck out of service / repair",
  "Crew on continuous calls — no time",
  "Other",
];
