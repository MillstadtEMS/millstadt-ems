// node --import tsx scripts/test-public-scale.ts          (5,000,000 cases)
// node --import tsx scripts/test-public-scale.ts --sample (50,000-case subset)
// Exercise the production field validators shared by the request forms and signed
// application. Each distinct raw input counts once, including trim/output checks.
// These are validation cases, not form submissions, browser clicks or real contacts.
import assert from "node:assert/strict";
import { optionalDate, phone, requiredDate } from "../lib/security/public-form-schemas";

const sample = process.argv.includes("--sample");
assert.ok(process.argv.slice(2).every(arg => arg === "--sample"), "Only --sample is supported");
const started = performance.now();
const pad = (value: number) => String(value).padStart(2, "0");
const dayText = Array.from({ length: 33 }, (_, i) => pad(i));
const cases = {
  date: { accepted: 0, rejected: 0, trimmed: 0 },
  phone: { accepted: 0, rejected: 0, trimmed: 0 },
};
let failures = 0;
function check(
  group: keyof typeof cases, expected: boolean, canonical: string, raw: string,
  result: { success: true; data: string } | { success: false },
) {
  if (expected !== result.success || (result.success && result.data !== canonical)) {
    if (++failures <= 5) console.error("Mismatch", { group, raw, expected, actual: result.success });
  }
  cases[group][result.success ? "accepted" : "rejected"]++;
  if (result.success && raw !== canonical) cases[group].trimmed++;
}

// Independent Gregorian month-length arithmetic rather than regex or Date parsing.
// Every four-digit ISO year gets 12 * 33 day slots (00..32), two invalid months
// and two missing-leading-zero forms. Each suffix is unique within its year.
const yearCount = sample ? 100 : 10_000;
for (let i = 0; i < yearCount; i++) {
  const year = sample ? i * 101 : i;
  const prefix = String(year).padStart(4, "0") + "-";
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let month = 1; month <= 12; month++) {
    const base = prefix + pad(month) + "-";
    const limit = lengths[month - 1];
    for (let day = 0; day <= 32; day++) {
      const canonical = base + dayText[day];
      const raw = (year + day) % 7 === 0 ? " " + canonical + "\t" : canonical;
      const validator = (month + day + year) % 4 === 0 ? optionalDate : requiredDate;
      check("date", day > 0 && day <= limit, canonical, raw, validator.safeParse(raw));
    }
  }
  for (const suffix of ["00-01", "13-01", "1-01", "01-1"]) {
    const raw = prefix + suffix;
    check("date", false, raw, raw, requiredDate.safeParse(raw));
  }
}
assert.equal(cases.date.accepted + cases.date.rejected, yearCount * 400);
if (!sample) assert.equal(cases.date.accepted, 25 * 146_097, "25 complete Gregorian cycles");
console.log(JSON.stringify({ date: cases.date, sample }));

// Ten distinct digit counts, each split into six nonempty runs of zeros. Each
// gap has ten independently selectable punctuation/spacing choices. The ordered
// separators and digit count can be recovered from each phone, so no duplicates
// or giant input sets are needed. The first gap also tests a disallowed letter.
// This tests the site's syntax policy, not whether a number can receive calls.
const normal = ["", " ", "-", ".", "(", ")", "+", " - ", "  ", "\u00a0"];
const first = [...normal.slice(0, 9), "x"];
assert.equal(new Set(normal).size, 10);
assert.equal(new Set(first).size, 10);
const formatCount = sample ? 1_000 : 100_000;
const lengths = [6, 7, 8, 9, 10, 11, 12, 16, 18, 20];
for (const digits of lengths) {
  const chunks = Array.from({ length: 6 }, (_, j) => "0".repeat(
    Math.floor(digits * (j + 1) / 6) - Math.floor(digits * j / 6)));
  for (let i = 0; i < formatCount; i++) {
    const code = sample ? (i * 101) % 100_000 : i;
    const a = first[code % 10], b = normal[Math.floor(code / 10) % 10];
    const c = normal[Math.floor(code / 100) % 10], d = normal[Math.floor(code / 1_000) % 10];
    const e = normal[Math.floor(code / 10_000)];
    const expected = digits >= 7 && a !== "x" && digits + a.length + b.length + c.length + d.length + e.length <= 24;
    const canonical = chunks[0] + a + chunks[1] + b + chunks[2] + c + chunks[3] + d + chunks[4] + e + chunks[5];
    const raw = code % 3 === 0 ? "\t" + canonical + " " : canonical;
    check("phone", expected, canonical, raw, phone.safeParse(raw));
  }
}
assert.equal(cases.phone.accepted + cases.phone.rejected, lengths.length * formatCount);
// Independent length check. Accepted first-gap lengths have frequencies
// [1,6,1,1] for 0..3 characters. Subsequent gaps have [1,7,1,1]. Convolving
// those five histograms and summing at each remaining width yields this total.
if (!sample) assert.equal(cases.phone.accepted, 695_263);
const total = cases.date.accepted + cases.date.rejected + cases.phone.accepted + cases.phone.rejected;
console.log(JSON.stringify({ sample, total, ...cases, failures, elapsedMs: Math.round(performance.now() - started) }));
assert.equal(total, sample ? 50_000 : 5_000_000);
assert.equal(failures, 0);
