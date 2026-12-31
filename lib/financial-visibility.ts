import { randomUUID } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { sql } from "@/lib/neon";

// Outside the visual editor's draft key format. No row means unpublished.
const key = "visibility:financials-hub:v1";
export const visibilityTag = "financial-links-v1";

export async function readFinancialVisibility() {
  const [row] = await sql()`SELECT live_value FROM site_content WHERE key = ${key}`;
  return row?.live_value === "visible";
}

// Share a single lookup between the homepage, navigation and footer.
// The library itself always checks the current setting, without this cache.
const navigationSetting = process.env.VERCEL_ENV === "production"
  ? unstable_cache(readFinancialVisibility, [visibilityTag], { tags: [visibilityTag], revalidate: 3600 })
  : readFinancialVisibility;
export const showFinancialLinks = cache(async () => {
  try { return await navigationSetting(); } catch { return false; }
});

export async function saveFinancialVisibility(visible: boolean, adminId: string) {
  const value = visible ? "visible" : "hidden";
  const result = await sql()`
    WITH changed AS (
      INSERT INTO site_content (key, live_value, updated_at)
      VALUES (${key}, ${value}, now())
      ON CONFLICT (key) DO UPDATE
      SET live_value = EXCLUDED.live_value, draft_value = NULL, updated_at = now()
      WHERE site_content.live_value IS DISTINCT FROM EXCLUDED.live_value
      RETURNING key
    )
    INSERT INTO change_log (id, action, section, detail)
    SELECT ${randomUUID()}, ${visible ? "Show" : "Hide"}, 'Financial Transparency',
           ${"Website visibility updated by administrator " + adminId}
    FROM changed RETURNING id`;
  return result.length === 1;
}
