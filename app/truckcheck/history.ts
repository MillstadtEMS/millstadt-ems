import { sql } from "@/lib/neon";
import type { CheckFrequency } from "@/lib/truckcheck/schedule";

export type LastCheck = { unit: string; frequency: CheckFrequency; day: string; result: string };
export async function lastChecks(): Promise<LastCheck[] | null> {
  // No crew names, signatures, photos, or operational notes in this summary.
  try {
    const db = sql();
    return await db`
      SELECT DISTINCT ON (unit, payload->'form'->>'frequency')
        unit, payload->'form'->>'frequency' AS frequency,
        to_char(submitted_at AT TIME ZONE 'America/Chicago', 'YYYY-MM-DD') AS day,
        overall_status AS result
      FROM lounge_truck_checks
      WHERE kind='truck_check' AND payload->'form'->>'frequency' IN ('daily', 'monthly', 'quarterly')
      ORDER BY unit, payload->'form'->>'frequency', submitted_at DESC
    ` as LastCheck[];
  } catch {
    return null;
  }
}
