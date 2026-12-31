import type { LoungeEmployee } from "./auth";
import { sql } from "./db";

/**
 * Call only with a verified Lounge session. Account IDs are assigned by the
 * district, never inferred from a name. A role or an allowlist entry alone
 * cannot grant access. No session or permissions are cached across requests.
 */
export async function tickerAccessFor(
  employee: Pick<LoungeEmployee, "id" | "isActive" | "mustChangePassword"> | null,
): Promise<boolean> {
  if (!employee?.isActive || employee.mustChangePassword) return false;
  const db = sql();
  const rows = await db`
    SELECT 1 FROM lounge_employees e
    JOIN cad_settings s ON s.key = 'ticker_editor_ids'
    WHERE e.id = ${employee.id}
      AND e.is_active AND NOT e.must_change_password
      AND (e.is_admin OR e.can_edit_ticker)
      AND jsonb_typeof(s.value) = 'array' AND s.value ? e.id::text
    LIMIT 1
  `;
  return rows.length === 1;
}
