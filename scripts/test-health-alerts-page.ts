import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { officialLink, parseBoard, productMatches } from "../app/health-alerts/reports";
import type { HealthBoard, HealthFeed, HealthItem } from "../lib/health-alerts";

const checked = "2026-05-02T03:00:00Z";
const sample = (title: string, date: string): HealthItem => ({
  title, date, firm: "Fictional Supply", codes: "ABC-42", reference: "R-135",
  classification: "", status: "", detail: "", url: "",
});
const feed = (id: string, item: HealthItem): HealthFeed => ({
  id, title: id, checked, items: [item], agency: "Example", note: "", updated: item.date, source: "", state: "available",
});

test("recall search stays separate from shortages and public announcements", () => {
  const { feeds } = parseBoard({ checked, feeds: [
    feed("device", sample("Training mask", "2026-04-01")),
    feed("drug", sample("Training vial", "2026-04-02")),
    feed("food", sample("Training food", "2026-04-03")),
    feed("shortages", sample("Training vial", "2026-04-04")),
    feed("notices", sample("Training announcement", "2026-04-05")),
    feed("who", sample("Training report", "2026-04-06")),
  ] });
  assert.deepEqual(productMatches(feeds, "all", "").map(r => r.category.id), ["food", "drug", "device"]);
  assert.deepEqual(productMatches(feeds, "all", " vial ABC42   r-135 ").map(r => r.category.id), ["drug"]);
  assert.equal(productMatches(feeds, "device", "fictional abc-42").length, 1);
  assert.equal(productMatches(feeds, "food", "mask").length, 0);
  assert.equal(productMatches(feeds, "shortages", "vial").length, 1);
});

test("unavailable sources never supply results and bad records cannot hide other sources", () => {
  const item = sample("Training vial", "2026-04-05");
  const good = feed("drug", item);
  const { feeds } = parseBoard({ checked, feeds: [
    { ...good, items: [item, { ...item, title: "" }] },
    { ...feed("device", item), state: "unavailable" },
    { ...feed("food", item), state: "stale" },
  ] });
  assert.equal(feeds[0].state, "partial");
  assert.equal(feeds[1].items.length, 0);
  assert.equal(feeds[2].state, "stale");
  assert.equal(productMatches(feeds, "all", "").length, 2);
  assert.throws(() => parseBoard({} as HealthBoard));
  assert.throws(() => parseBoard({ checked, feeds: [] }));
});

test("links only open secure agency sites", () => {
  for (const site of ["www.fda.gov", "www.accessdata.fda.gov", "data.cdc.gov", "empowerprogram.hhs.gov", "www.who.int"]) {
    assert.equal(officialLink("https://" + site + "/"), "https://" + site + "/");
  }
  for (const href of ["", "/internal", "javascript:alert(1)", "http://www.fda.gov", "https://www.fda.gov.example.org",
    "https://fda.gov@unofficial.example.org", "https://example.org@www.fda.gov", "https://notcdc.gov"]) {
    assert.equal(officialLink(href), undefined);
  }
});

test("the public page only reads its fixed public route and keeps user searches local", () => {
  const ui = readFileSync("app/health-alerts/HealthReports.tsx", "utf8");
  assert.equal(ui.match(/\bfetch\(/g)?.length, 1);
  assert.match(ui, /fetch\("\/api\/public\/health-alerts", \{.*credentials: "omit"/);
  assert.doesNotMatch(ui, /localStorage|sessionStorage|dangerouslySetInnerHTML|\/api\/v1|\/lounge|\/inventory/);
  assert.match(ui, /shortage && item\.status/);
  assert.match(ui, /No matches in this sample/);
  assert.match(readFileSync("components/Nav.tsx","utf8"), /href: "\/health-alerts"/);
  assert.match(readFileSync("components/Footer.tsx","utf8"), /href: "\/health-alerts"/);
});
