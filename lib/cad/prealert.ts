// Only the public call counter needs this distinction. The station feed and
// the original mailbox keep their own handling of early warnings.
const tag = String.raw`\[\s*39\s+EMS\s+Pre\s*-?\s*alert\s*\]`;
const subjectTag = new RegExp(tag, "i");

// Older rows have a Gmail ID but no subject. Match an explicit leading tag
// in the stored call description, never a time window or a similar complaint.
// Shared by JavaScript and PostgreSQL's case-insensitive regex operator.
export const PREALERT_NATURE_PATTERN = String.raw`^\s*${tag}`;
const leadingTag = new RegExp(PREALERT_NATURE_PATTERN, "i");

export function isPrealertNature(value: unknown): boolean {
  return typeof value === "string" && leadingTag.test(value);
}

export function isPrealertEmail(subject: string, body: string): boolean {
  if (subjectTag.test(subject)) return true;
  // A normal dispatch or closeout may quote the initial warning.
  if (/\[\s*39\s+EMS\s+CAD\s*\]|\bclose\s*-?\s*out\b/i.test(subject)) return false;
  // Some relays put the original tag on the first line or in a forwarded header.
  if (isPrealertNature(body)) return true;
  const forwarded = body.match(/^[ \t]*subject[ \t]*:[ \t]*(.+)$/im);
  return !!forwarded && subjectTag.test(forwarded[1]);
}
