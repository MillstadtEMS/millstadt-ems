// node --import tsx scripts/test-public-form-matrix.ts
// Exercise the production parsers only. Nothing is stored or transmitted.
import assert from "node:assert/strict";
import { parsePublicFormSubmission, PUBLIC_FORM_TYPES } from "../lib/security/public-form-schemas";
import { parseEmploymentApplication } from "../lib/security/employment-application-schema";

type Entry = {
  type: string;
  fields: Record<string, string>;
  date: string;
  text: string;
  limit: number;
  required: string;
};

const forms: Entry[] = [
  { type: "Education Request", fields: { program: "Safety", audience: "Adults", acknowledgment: "on" },
    date: "preferred_date", text: "details", limit: 4000, required: "program" },
  { type: "Equipment Request", fields: { item: "Mannequin", purpose: "Training", acknowledgment: "on" },
    date: "date_needed", text: "details", limit: 4000, required: "purpose" },
  { type: "Event Appearance Request", fields: { event_type: "Demo", organization: "Test", location: "Test", acknowledgment: "on" },
    date: "event_date", text: "details", limit: 4000, required: "location" },
  { type: "Ride Along Request", fields: { purpose: "Observation" }, date: "dob", text: "notes", limit: 4000, required: "purpose" },
  { type: "Birthday Party Appearance Request", fields: { child_name: "Synthetic", address: "Test" },
    date: "party_date", text: "notes", limit: 2000, required: "address" },
  { type: "Birthday Party at Station Request", fields: { child_name: "Synthetic" },
    date: "party_date", text: "notes", limit: 2000, required: "child_name" },
  { type: "Employment Application", fields: { position: "EMT" },
    date: "il_license_expiry", text: "notes", limit: 4000, required: "position" },
  { type: "Signed application", fields: {
      position: "EMT", employment_type: "Part-Time", authorized_us: "Yes", felony: "No",
      excluded_medicare: "No", license_suspended: "No", valid_dl: "Yes", certified: "on",
      signature_data_url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6SAAAAABJRU5ErkJggg==",
    }, date: "dob", text: "why_millstadt", limit: 4000, required: "certified" },
];
assert.deepEqual(new Set(forms.slice(0, -1).map(f => f.type)), new Set(PUBLIC_FORM_TYPES));
let total = 0;
const failures = new Map<string, number>();
for (const { type, fields, date, text, limit, required } of forms) {
  const signed = type === "Signed application";
  const seen = new Set<string>();
  let accepted = 0;
  for (let i = 0; i < 250; i++) {
    // Vary dates, valid phone lengths, name lengths, and note lengths independently.
    const day = new Date(Date.UTC(1998, 0, 1 + i * 31)).toISOString().slice(0, 10);
    const base: Record<string, string> = {
      ...fields, [date]: day, [text]: "N".repeat(i),
      first_name: "A".repeat(1 + i % 80), last_name: "B".repeat(1 + (i * 13) % 80),
      email: "SYNTHETIC+" + i + "@example.invalid", phone: "5".repeat(7 + i % 18),
    };
    if (!signed) base.formType = type;
    const cases: [string, boolean, Record<string, string>][] = [
      ["valid combination", true, {}],
      ["minimum first name", true, { first_name: "X" }],
      ["longest first name", true, { first_name: "X".repeat(80) }],
      ["longest last name", true, { last_name: "Y".repeat(80) }],
      ["trimmed names", true, { first_name: "  Test  ", last_name: "  Form  " }],
      ["email normalization", true, { email: "  TEST+" + i + "@EXAMPLE.INVALID  " }],
      ["local phone", true, { phone: "5550100" }],
      ["formatted phone", true, { phone: "+1 (555) 555-0100" }],
      ["valid leap date", true, { [date]: "2000-02-29" }],
      ["trimmed date", true, { [date]: " " + day + " " }],
      ["longest note", true, { [text]: "N".repeat(limit) }],
      ["trimmed note at boundary", true, { [text]: " " + "T".repeat(limit) + " " }],
      ["missing required answer", false, { [required]: "   " }],
      ["first name too long", false, { first_name: "A".repeat(81 + i) }],
      ["last name too long", false, { last_name: "B".repeat(81 + i) }],
      ["blank last name", false, { last_name: "\t " }],
      ["bad email", false, { email: "invalid-" + i }],
      ["email too long", false, { email: "a".repeat(255 + i) + "@example.invalid" }],
      ["phone too short", false, { phone: "5".repeat(1 + i % 6) }],
      ["phone without digits", false, { phone: "(".repeat(7 + i % 18) }],
      ["phone letters", false, { phone: "5550100x" }],
      ["malformed date", false, { [date]: day.replaceAll("-", "/") }],
      ["nonexistent date", false, { [date]: (1900 + i) + "-02-30" }],
      ["note too long", false, { [text]: "N".repeat(limit + 1 + i) }],
      ["unknown field", false, { unlisted_field: "test" }],
    ];
    for (const [scenario, expected, overrides] of cases) {
      const input = { ...base, ...overrides };
      const key = JSON.stringify(input);
      assert.ok(!seen.has(key), "Duplicate generated input: " + type + " / " + scenario);
      seen.add(key);
      total++;
      const parsed = signed ? parseEmploymentApplication(input) : parsePublicFormSubmission(input);
      if (parsed.ok) {
        accepted++;
        assert.equal(parsed.fields.email, input.email.trim().toLowerCase());
        assert.equal(parsed.fields.first_name, input.first_name.trim());
        assert.equal(parsed.fields[date as keyof typeof parsed.fields], input[date].trim());
      } else assert.ok(parsed.error.length > 0);
      if (parsed.ok !== expected) failures.set(scenario, (failures.get(scenario) ?? 0) + 1);
    }
  }
  console.log(JSON.stringify({ type, uniqueInputs: seen.size, accepted, rejected: seen.size - accepted }));
}
console.log(JSON.stringify({ total, unexpected: Object.fromEntries(failures) }));
assert.equal(total, 50_000);
assert.equal(failures.size, 0);
