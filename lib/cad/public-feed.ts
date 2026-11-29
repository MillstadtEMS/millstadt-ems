/**
 * The public boundary for call data.
 *
 * The public may see when a call happened and its chief complaint. It may
 * never see call notes. Notes are stored for staff, both in the `notes`
 * column and (for calls saved through the editor) as a parenthetical inside
 * the stored `dispatch_nature` text. Every public response must pass through
 * this module so neither copy leaves the server.
 *
 * Dependency-free on purpose: the admin form imports `publicNatureText` to
 * preview exactly what the public will see.
 */

import type { HoverFieldSettings } from "./hoverSettings";

/** Must match MUTUAL_AID_AGENCIES in lib/cad/structured.ts (a test enforces it). */
export const PUBLIC_MUTUAL_AID_AGENCIES = [
  "Columbia EMS",
  "Monroe County EMS",
  "Dupo EMS",
  "Medstar EMS",
  "Abbott EMS",
  "Mascoutah EMS",
  "New Baden EMS",
  "O'Fallon EMS",
] as const;

/** Must match ASSIST_TARGETS in lib/cad/structured.ts (a test enforces it). */
export const PUBLIC_ASSIST_TARGETS = ["Police Department", "Fire Department", "Citizen Assist"] as const;

const LEADING_BRACKETS = /^(?:\s*\[[^\]]+\]\s*)+/;
const MUTUAL_AID_GIVEN = /^mutual aid given(?:\s+to\s+(.+))?$/i;

/**
 * The only parenthetical the system writes itself is the "Mutual Aid Given"
 * tag. Anything else inside parentheses was typed into the notes box.
 */
function keepSystemTags(inner: string): string | null {
  const kept: string[] = [];
  for (const part of inner.split(";")) {
    const match = part.trim().match(MUTUAL_AID_GIVEN);
    if (!match) continue;
    const named = (match[1] ?? "").trim().toLowerCase();
    const agency = PUBLIC_MUTUAL_AID_AGENCIES.find((a) => a.toLowerCase() === named);
    kept.push(agency ? `Mutual Aid Given to ${agency}` : "Mutual Aid Given");
  }
  return kept.length ? `(${Array.from(new Set(kept)).join("; ")})` : null;
}

function stripNotes(text: string): string {
  let out = text;
  // Innermost groups first, repeated so nested parentheses are removed too.
  for (let pass = 0; pass < 6; pass++) {
    const next = out.replace(/\s*\(([^()]*)\)/g, (_match, inner: string) => {
      const kept = keepSystemTags(inner);
      return kept ? ` ${kept}` : "";
    });
    if (next === out) break;
    out = next;
  }
  // What remains is balanced system tags plus, at most, broken brackets:
  // a stray ")" is dropped, and an unclosed "(" cuts off the rest of the
  // line, because that remainder is a note that lost its closing bracket.
  let cleaned = "";
  const openAt: number[] = [];
  for (const ch of out) {
    if (ch === "(") {
      openAt.push(cleaned.length);
      cleaned += ch;
    } else if (ch === ")") {
      if (openAt.length) {
        openAt.pop();
        cleaned += ch;
      }
    } else {
      cleaned += ch;
    }
  }
  if (openAt.length) cleaned = cleaned.slice(0, openAt[0]);
  return cleaned.replace(/\s{2,}/g, " ").trim();
}

/**
 * The text the public may read for one call: units, chief complaint and
 * system tags. Notes typed by staff are removed.
 *
 * Two call types keep the text after the complaint because it is not a note
 * about a patient: a Standby names the event ("Standby at Homecoming"), and
 * an Assist names one of three fixed targets.
 */
export function publicNatureText(dispatchNature: string | null | undefined, category?: string | null): string {
  const text = (dispatchNature ?? "").trim();
  if (!text) return "";

  const prefix = text.match(LEADING_BRACKETS)?.[0] ?? "";
  const body = text.slice(prefix.length).trim();
  const kind = (category ?? "").trim().toLowerCase();

  if (kind === "standby" || /^standby(?:\s+at\b|$)/i.test(body)) return text;

  const assist = body.match(/^assist(?:\s+(.*))?$/i);
  if (kind === "assist" || assist || /^citizen assist$/i.test(body)) {
    const who = /^citizen assist$/i.test(body) ? "Citizen Assist" : (assist?.[1] ?? "").trim();
    const target = PUBLIC_ASSIST_TARGETS.find((t) => t.toLowerCase() === who.toLowerCase());
    const label = !target ? "Assist" : target === "Citizen Assist" ? "Citizen Assist" : `Assist ${target}`;
    return `${prefix}${label}`.trim();
  }

  return stripNotes(text);
}

/** The settings used when the saved ones cannot be read: show the least. */
export const STRICTEST_PUBLIC_SETTINGS: HoverFieldSettings = {
  closed: false,
  totalTime: false,
  units: false,
  disposition: false,
  emsMutualAid: false,
  complaint: false,
  category: false,
  notes: false,
};

/** Fields that never leave the server, whatever the settings say. */
const NEVER_PUBLIC = ["notes", "gmailMessageId", "eventNumber", "editedBy", "editedAt"] as const;

export type PublicCallSource = { dispatchNature: string; category?: string | null };

/**
 * Convert a stored call into what a public response may contain.
 *
 * Besides removing notes, a detail that is switched off in the hover box is
 * not sent at all, when the hover box is its only use. (Closed time and units
 * are still sent when hidden: the ticker needs them to work.)
 */
export function toPublicCall(call: PublicCallSource, settings: HoverFieldSettings): Record<string, unknown> {
  const out: Record<string, unknown> = { ...call };
  for (const field of NEVER_PUBLIC) delete out[field];
  out.dispatchNature = publicNatureText(call.dispatchNature, call.category);

  if (!settings.disposition) delete out.unitDispositions;
  if (!settings.emsMutualAid) delete out.emsMutualAidAgencies;
  if (!settings.category) delete out.classification;
  return out;
}
