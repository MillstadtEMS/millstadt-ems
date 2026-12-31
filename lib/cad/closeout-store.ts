import { randomUUID } from "node:crypto";
import { sql } from "@/lib/neon";
import type { CountyCall } from "./county-closeout";

// A resend can have a new Gmail id. Serialize the decision for one CAD number,
// then take a fresh READ COMMITTED snapshot so overlapping polls cannot both add it.
export async function storeCloseout(call: CountyCall, messageId: string, db = sql()) {
  const { eventNumber, openedAt, closedAt, units, category, agency, classification } = call;
  const nature = agency ? `[Mutual Aid] ${agency}: ${category}`
    : [...units.map(u => `[${u}]`), category].join(" ");
  const at = new Date(openedAt).toISOString();
  const first = new Date(call.firstActivity).toISOString();
  const closed = new Date(closedAt).toISOString();
  const truckList = JSON.stringify(units);
  const [, result] = await db.transaction([
    db`SELECT pg_advisory_xact_lock(hashtext('cad-closeout'),hashtext(${eventNumber}))`,
    db`WITH known AS (
        SELECT id, completed_at FROM cad_calls
        WHERE event_number = ${eventNumber} OR gmail_message_id = ${messageId}
      ), possible AS (
        -- Numberless staff or legacy entries may be a few minutes later than Open.
        -- Compare displayed Central time because older manual UTC values can drift.
        SELECT 1 FROM cad_calls
        WHERE nullif(trim(event_number),'') IS NULL
          AND (units ?| ARRAY(SELECT jsonb_array_elements_text(${truckList}::jsonb))
            OR (mutual_aid_received AND mutual_aid_received_agency = ${agency})
            OR (category = ${category} AND (dispatch_time = ${call.time} OR coalesce(units, '[]'::jsonb) = '[]'::jsonb)))
          AND right(dispatch_date,4)||'-'||left(dispatch_date,2)||'-'||substr(dispatch_date,4,2)||' '||left(dispatch_time,5)
            BETWEEN to_char(least(${at}::timestamptz AT TIME ZONE 'America/Chicago', ${first}::timestamptz AT TIME ZONE 'America/Chicago') - interval '5 minutes','YYYY-MM-DD HH24:MI')
              AND to_char(greatest(${at}::timestamptz AT TIME ZONE 'America/Chicago', ${first}::timestamptz AT TIME ZONE 'America/Chicago') + interval '5 minutes','YYYY-MM-DD HH24:MI')
        LIMIT 1
      ), finished AS (
        UPDATE cad_calls SET completed_at = ${closed}::timestamptz
        WHERE source_year = ${call.year} AND event_number = ${eventNumber} AND (SELECT count(*) FROM known) = 1
          AND dispatch_datetime <= ${closed}::timestamptz
          AND (completed_at IS NULL OR (id LIKE 'county-%' AND edited_at IS NULL AND completed_at < ${closed}::timestamptz))
        RETURNING id
      ), inserted AS (
        INSERT INTO cad_calls (id,gmail_message_id,event_number,dispatch_datetime,dispatch_date,
          dispatch_time,dispatch_nature,source_year,parse_status,completed_at,units,category,
          classification,mutual_aid_received,mutual_aid_received_agency)
        SELECT ${"county-" + randomUUID()},${messageId},${eventNumber},${at}::timestamptz,${call.date},
          ${call.time},${nature},${call.year},'ok',${closed}::timestamptz,${truckList}::jsonb,
          ${category},${classification},${Boolean(agency)},${agency}
        WHERE NOT EXISTS (SELECT 1 FROM known) AND NOT EXISTS (SELECT 1 FROM possible)
        ON CONFLICT (gmail_message_id) DO NOTHING RETURNING id
      )
      SELECT CASE WHEN EXISTS(SELECT 1 FROM inserted) THEN 'inserted'
        WHEN EXISTS(SELECT 1 FROM finished) THEN 'completed'
        WHEN EXISTS(SELECT 1 FROM known) THEN 'duplicate'
        WHEN EXISTS(SELECT 1 FROM possible) THEN 'review'
        ELSE 'duplicate' END AS outcome`,
  ], { isolationLevel: "ReadCommitted" });
  return result[0].outcome as "inserted" | "completed" | "duplicate" | "review";
}
