/**
 * Which fields are allowed to show in the PUBLIC call hover info box.
 * Dependency-free so it can be imported by client (ticker, admin form)
 * and server (APIs) alike. Admin toggles these; the ticker respects them.
 * Date/Units header and disclaimers always show — these gate the body rows.
 *
 * Call notes are never public. `notes` stays in the shape because the ticker
 * reads it, but it is always false: it has no toggle, a saved `true` is
 * ignored, and the public feed does not send notes in any case
 * (see lib/cad/public-feed.ts).
 */

export interface HoverFieldSettings {
  closed: boolean;        // "Closed" time row
  totalTime: boolean;     // "Total time" row
  units: boolean;         // Units (EMS / PD / Fire)
  disposition: boolean;   // per-unit disposition appended to each EMS unit
  emsMutualAid: boolean;  // EMS Mutual Aid row
  complaint: boolean;     // Dispatch complaint (category)
  category: boolean;      // Classification (Medical/Trauma)
  notes: boolean;         // Always false. Notes are staff-only.
}

export const DEFAULT_HOVER_SETTINGS: HoverFieldSettings = {
  closed: true,
  totalTime: true,
  units: true,
  disposition: true,
  emsMutualAid: true,
  complaint: true,
  category: true,
  notes: false,
};

/** Display order + labels for the admin toggle panel. Notes has no toggle. */
export const HOVER_FIELDS: { key: Exclude<keyof HoverFieldSettings, "notes">; label: string }[] = [
  { key: "units",        label: "Units (EMS / PD / Fire)" },
  { key: "disposition",  label: "Unit disposition" },
  { key: "complaint",    label: "Dispatch complaint" },
  { key: "category",     label: "Category (Medical / Trauma)" },
  { key: "emsMutualAid", label: "EMS mutual aid" },
  { key: "closed",       label: "Closed time" },
  { key: "totalTime",    label: "Total call time" },
];

/** Coerce arbitrary input into a valid settings object (defaults for any
 * missing/invalid keys). Notes can never be switched on. */
export function normalizeHoverSettings(raw: unknown): HoverFieldSettings {
  const r = (raw && typeof raw === "object") ? (raw as Record<string, unknown>) : {};
  const out: HoverFieldSettings = { ...DEFAULT_HOVER_SETTINGS };
  (Object.keys(DEFAULT_HOVER_SETTINGS) as (keyof HoverFieldSettings)[]).forEach((k) => {
    if (typeof r[k] === "boolean") out[k] = r[k] as boolean;
  });
  out.notes = false;
  return out;
}
