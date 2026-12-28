import { PREALERT_NATURE_PATTERN } from "./prealert";

type CloseoutQuery = (strings: TemplateStringsArray, ...params: (string | null)[]) => PromiseLike<readonly unknown[]>;

/** Return true only when a single open ticker call was closed. */
export async function applyCloseout(
  db: CloseoutQuery,
  closedAt: string,
  eventNumber?: string | null,
  dispatchDate?: string,
  dispatchTime?: string,
): Promise<boolean> {
  const event = eventNumber?.trim() || null;
  const date = dispatchDate || null;
  const minute = dispatchTime?.slice(0, 5) || null;
  if (!event && !(date && minute)) return false;

  // Include completed rows when deciding uniqueness. A replay must never
  // fall through to another call. Prealerts are excluded from the ticker.
  const result = await db`
    WITH candidates AS (
      SELECT id, event_number,
        CASE WHEN event_number = ${event} THEN 1 ELSE 2 END AS priority
      FROM cad_calls
      WHERE dispatch_nature !~* ${PREALERT_NATURE_PATTERN}
        AND (event_number = ${event}
          OR (dispatch_date = ${date} AND dispatch_time = ${minute}))
    ), best AS (
      SELECT id, event_number FROM candidates
      WHERE priority = (SELECT min(priority) FROM candidates)
    ), target AS (
      SELECT min(id) AS id FROM best
      HAVING count(*) = 1
        AND (${event}::text IS NULL OR min(event_number) IS NULL OR min(event_number) = ${event})
    )
    UPDATE cad_calls AS c SET completed_at = ${closedAt}
    FROM target WHERE c.id = target.id AND c.completed_at IS NULL
    RETURNING c.id
  `;
  if (result.length === 0) {
    console.warn("[cad] No unique open match for closeout. Check initial email delivery, duplicates and call matching.");
  }
  return result.length === 1;
}
