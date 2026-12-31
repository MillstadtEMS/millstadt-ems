/**
 * Public visitors can see only released monthly totals. Detailed feeds require
 * ticker access and still remove staff notes and internal identifiers.
 * No network or database is used.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

import { DEFAULT_HOVER_SETTINGS, HOVER_FIELDS, normalizeHoverSettings } from "../lib/cad/hoverSettings";
import {
  PUBLIC_ASSIST_TARGETS,
  PUBLIC_MUTUAL_AID_AGENCIES,
  STRICTEST_PUBLIC_SETTINGS,
  publicNatureText,
  toPublicCall,
} from "../lib/cad/public-feed";
import { getPublicFeedSettings, resetPublicFeedSettingsCache } from "../lib/cad/public-feed-settings";
import { ASSIST_TARGETS, MUTUAL_AID_AGENCIES, formatDispatchNature, type CallStructured } from "../lib/cad/structured";

const NOTES = [
  "Lethargic",
  "Septic Shock",
  "Suicide Attempt",
  "John Smith, 412 W Washington St",
  "Mrs. Jane Doe (daughter on scene)",
  "84 yo female; fell (again); on blood thinners",
  "Arch Requested",
  "Pulse 190",
];

const base: CallStructured = {
  units: ["M3935"],
  category: "Sick Case",
  notes: null,
  mutualAidReceived: false,
  mutualAidReceivedAgency: null,
  mutualAidGiven: false,
  mutualAidGivenAgency: null,
  hemsRequested: false,
  hemsOutcome: null,
  classification: "medical",
  cardiacAge: null,
};

test("real ticker lines lose the note and keep the complaint", () => {
  const cases: Array<[string, string]> = [
    ["[M3935] Fall (With injury)", "[M3935] Fall"],
    ["[M3935] Sick Case (Septic Shock)", "[M3935] Sick Case"],
    ["[M3935] Chest Pain (STEMI)", "[M3935] Chest Pain"],
    ["[M3926] [M3935] Accident w/ Injuries (Rollover with entrapment)", "[M3926] [M3935] Accident w/ Injuries"],
    ["[Mutual Aid] Monroe County EMS: Sick Case (Lethargic)", "[Mutual Aid] Monroe County EMS: Sick Case"],
    ["[M3935] Fire - Still (CO Alarm with symptoms)", "[M3935] Fire - Still"],
    ["[M3935] Seizure", "[M3935] Seizure"],
    ["Medical First Responder: Chest Pain", "Medical First Responder: Chest Pain"],
  ];
  for (const [stored, expected] of cases) assert.equal(publicNatureText(stored), expected, stored);
});

test("whatever is typed in the notes box, the display line equals the line with no note", () => {
  const shapes: CallStructured[] = [
    base,
    { ...base, units: ["M3925", "M3935"], category: "Accident w/ Injuries", classification: "trauma" },
    { ...base, units: [], mutualAidReceived: true, mutualAidReceivedAgency: "Columbia EMS" },
    { ...base, mutualAidGiven: true, mutualAidGivenAgency: "Medstar EMS" },
    { ...base, mutualAidGiven: true, mutualAidGivenAgency: null },
  ];
  for (const shape of shapes) {
    const withoutNote = formatDispatchNature({ ...shape, notes: null });
    for (const note of NOTES) {
      const stored = formatDispatchNature({ ...shape, notes: note });
      const shown = publicNatureText(stored, shape.category);
      assert.equal(shown, withoutNote, `${stored}`);
      for (const word of note.split(/[^A-Za-z0-9]+/).filter((w) => w.length > 3)) {
        if (withoutNote.includes(word)) continue;
        assert.ok(!shown.includes(word), `"${word}" from the note reached the public line: ${shown}`);
      }
    }
  }
});

test("the system's own mutual-aid tag is kept, and only for a known agency", () => {
  assert.equal(
    publicNatureText("[M3935] Battery (Combative; Mutual Aid Given to Columbia EMS)"),
    "[M3935] Battery (Mutual Aid Given to Columbia EMS)",
  );
  assert.equal(publicNatureText("[M3935] Fall (Mutual Aid Given)"), "[M3935] Fall (Mutual Aid Given)");
  assert.equal(publicNatureText("[M3935] Fall (Mutual Aid Given to John Smith)"), "[M3935] Fall (Mutual Aid Given)");
});

test("broken or nested brackets cannot smuggle a note through", () => {
  assert.equal(publicNatureText("[M3935] Fall (John Smith (son) called)"), "[M3935] Fall");
  assert.equal(publicNatureText("[M3935] Fall (John Smith, 412 W Washington"), "[M3935] Fall");
  // A stray ")" is dropped. Text outside brackets is the complaint itself and is left alone.
  assert.equal(publicNatureText("[M3935] Fall)"), "[M3935] Fall");
  assert.equal(publicNatureText("[M3935] Fall (a) (b) (c)"), "[M3935] Fall");
  assert.equal(publicNatureText(""), "");
  assert.equal(publicNatureText(null), "");
});

test("nested tags and malformed delimiters cannot publish free text", () => {
  const line = "[TEST] Exercise";
  for (const suffix of [
    "(PRIVATE (Mutual Aid Given) INTERNAL)",
    "(PRIVATE) INTERNAL)",
    "(PRIVATE (INTERNAL)",
    "(PRIVATE ".repeat(128) + ")".repeat(128),
    "(PRIVATE) INTERNAL (MORE)",
  ]) assert.equal(publicNatureText(line + " " + suffix), line);
  assert.equal(publicNatureText(line + " (PRIVATE (INTERNAL); Mutual Aid Given to Dupo EMS)"),
    line + " (Mutual Aid Given to Dupo EMS)");
});

test("standby keeps its event name; assist keeps only one of the three fixed targets", () => {
  assert.equal(publicNatureText("[M3935] Standby at Millstadt Homecoming", "Standby"), "[M3935] Standby at Millstadt Homecoming");
  assert.equal(
    publicNatureText("[M3935] Standby at St. Clair County Fair (Millstadt 911 Coverage Not Affected)"),
    "[M3935] Standby at St. Clair County Fair (Millstadt 911 Coverage Not Affected)",
  );
  assert.equal(publicNatureText("[M3935] Standby", "Standby"), "[M3935] Standby");
  assert.equal(publicNatureText("[M3935] Assist Police Department", "Assist"), "[M3935] Assist Police Department");
  assert.equal(publicNatureText("[M3935] Citizen Assist", "Assist"), "[M3935] Citizen Assist");
  assert.equal(publicNatureText("[M3935] Assist John Smith at 412 W Washington", "Assist"), "[M3935] Assist");
  assert.equal(publicNatureText("[M3935] Assist", "Assist"), "[M3935] Assist");
});

const stored = {
  id: "abc",
  gmailMessageId: "18f0c0ffee",
  eventNumber: "2026-00012345",
  dispatchDatetime: "2026-11-28T18:40:00.000Z",
  dispatchDate: "11/28/2026",
  dispatchTime: "12:40",
  dispatchNature: "[M3935] Seizure (John Smith, status epilepticus)",
  sourceYear: 2026,
  parseStatus: "ok",
  completedAt: null,
  createdAt: "2026-11-28T18:41:00.000Z",
  units: ["M3935"],
  category: "Seizure",
  notes: "John Smith, status epilepticus",
  classification: "medical",
  mutualAidGiven: false,
  emsMutualAid: true,
  emsMutualAidAgencies: ["Columbia EMS"],
  unitDispositions: { M3935: "Transport" },
  editedBy: "kjames",
  editedAt: "2026-11-28T19:00:00.000Z",
};

test("a redacted staff call never carries notes or internal ids, under any settings", () => {
  const everyOn = { ...DEFAULT_HOVER_SETTINGS, notes: true };
  for (const settings of [DEFAULT_HOVER_SETTINGS, STRICTEST_PUBLIC_SETTINGS, everyOn]) {
    const shown = toPublicCall(stored, settings);
    for (const field of ["notes", "gmailMessageId", "eventNumber", "editedBy", "editedAt"]) {
      assert.ok(!(field in shown), `${field} must not be public`);
    }
    assert.equal(shown.dispatchNature, "[M3935] Seizure");
    assert.doesNotMatch(JSON.stringify(shown), /John|Smith|epilepticus|18f0c0ffee|00012345|kjames/);
    // The ticker still gets what it needs to work.
    for (const field of ["id", "dispatchDatetime", "dispatchDate", "dispatchTime", "completedAt", "units", "category"]) {
      assert.ok(field in shown, `${field} must stay`);
    }
  }
});

test("a detail switched off in the hover box is not sent at all", () => {
  const on = toPublicCall(stored, DEFAULT_HOVER_SETTINGS);
  assert.deepEqual(on.unitDispositions, { M3935: "Transport" });
  assert.deepEqual(on.emsMutualAidAgencies, ["Columbia EMS"]);
  assert.equal(on.classification, "medical");

  const off = toPublicCall(stored, { ...DEFAULT_HOVER_SETTINGS, disposition: false, emsMutualAid: false, category: false });
  assert.ok(!("unitDispositions" in off));
  assert.ok(!("emsMutualAidAgencies" in off));
  assert.ok(!("classification" in off));
  assert.doesNotMatch(JSON.stringify(off), /Transport/);
});

test("the notes switch cannot be turned on", () => {
  assert.equal(DEFAULT_HOVER_SETTINGS.notes, false);
  assert.equal(normalizeHoverSettings({ notes: true }).notes, false);
  assert.equal(normalizeHoverSettings({ ...DEFAULT_HOVER_SETTINGS, notes: true, closed: false }).notes, false);
  assert.equal(normalizeHoverSettings({ closed: false }).closed, false, "other switches still save");
  assert.ok(!HOVER_FIELDS.some((field) => (field.key as string) === "notes"), "no Notes toggle is offered to admins");
});

test("if settings cannot be read the feed still answers, showing the least", async () => {
  resetPublicFeedSettingsCache();
  const failed = await getPublicFeedSettings(async () => { throw new Error("database unavailable"); });
  assert.deepEqual(failed, STRICTEST_PUBLIC_SETTINGS);

  let reads = 0;
  const read = async () => { reads++; return { ...DEFAULT_HOVER_SETTINGS, disposition: false }; };
  let clock = 1_000_000;
  const first = await getPublicFeedSettings(read, () => clock);
  const second = await getPublicFeedSettings(read, () => clock + 5_000);
  assert.equal(first.disposition, false);
  assert.equal(second.disposition, false);
  assert.equal(reads, 1, "a recent read is reused");
  clock += 31_000;
  await getPublicFeedSettings(read, () => clock);
  assert.equal(reads, 2, "and refreshed after 30 seconds");
  resetPublicFeedSettingsCache();
});

test("the display lists match the editor's lists", () => {
  assert.deepEqual([...PUBLIC_MUTUAL_AID_AGENCIES], [...MUTUAL_AID_AGENCIES]);
  assert.deepEqual([...PUBLIC_ASSIST_TARGETS], [...ASSIST_TARGETS]);
});

const read = (path: string) => readFileSync(resolve(__dirname, "..", path), "utf8");

test("every detailed CAD reader checks ticker access before reading data and forbids caching", () => {
  for (const endpoint of ["latest", "log", "stats", "top-categories", "hover-settings"]) {
    const source = read("app/api/cad/" + endpoint + "/route.ts");
    assert.match(source, /export async function GET\([^)]*\)\s*\{\s*const denied = await requireTickerEditor\(\);\s*if \(denied\) return denied;/, endpoint);
    assert.match(source, /"Cache-Control": "private, no-store"/, endpoint);
    assert.doesNotMatch(source, /readPublicDevelopmentFeed/, endpoint);
  }
});

test("monthly totals come exclusively from released snapshots and expose only the month and count", () => {
  const route = read("app/api/cad/monthly/route.ts");
  assert.match(route, /SELECT period,\s*total FROM cad_monthly_releases\s+WHERE withdrawn_at IS NULL/i);
  assert.match(route, /totals\.map\(r => \(\{ period: r\.period, total: r\.total \}\)\)/);
  assert.doesNotMatch(route, /cad_calls|dispatch_|chiefComplaint|released_by|raw_snippet|SELECT\s+\*/i);
  assert.match(route, /"Cache-Control": "no-store"/);
  assert.match(route, /NextResponse\.json\(\[\], \{ status: 503/);
  const controls = read("app/api/admin/calls/monthly/route.ts");
  for (const method of ["GET", "POST"]) {
    const handler = controls.split("export async function " + method + "(")[1];
    assert.match(handler, /^[^)]*\)\s*\{\s*const admin = await currentAdmin\(\);\s*if \(!admin \|\| !await tickerAccessFor\(admin\)\) return error\([^;]+,\s*403\);/, method);
  }
});

test("public pages and offline navigation do not serve the previous statistics dashboard", () => {
  const home = read("app/page.tsx");
  assert.match(home, /<ReleasedMonthlyCalls\b/);
  assert.doesNotMatch(home, /CallVolumeCounter|TopCallCategories|PublicStatsSummary|CallStatsExtras|CallTicker/);
  const redirect = read("app/statistics/page.tsx");
  assert.match(redirect, /redirect\("\/#monthly-runs"\)/);
  assert.match(redirect, /index: false/);
  assert.doesNotMatch(redirect, /StaffStats|\/api\/cad/);
  assert.doesNotMatch(read("public/sw.js"), /\/statistics/);
});

test("the private ticker feeds still apply the display redaction boundary", () => {

  for (const path of ["app/api/cad/latest/route.ts", "app/api/cad/log/route.ts"]) {
    const source = read(path);
    assert.match(source, /toPublicCall\(call, settings\)/, path);
    assert.doesNotMatch(source, /NextResponse\.json\(calls[,)]/, `${path} must not return stored calls directly`);
  }
  const stats = read("app/api/cad/stats/route.ts");
  assert.match(stats, /nature: publicNatureText\(r\.dispatch_nature, r\.category\)/);
  assert.doesNotMatch(stats, /nature: r\.dispatch_nature/);
  assert.doesNotMatch(stats, /SELECT[^`]*\bnotes\b/, "the stats feed must not select notes");

  // Preserve the existing staff display window.
  const ticker = read("components/cad/CallTicker.tsx");
  assert.match(ticker, /const ACTIVE_MINUTES = 120;/);
});
