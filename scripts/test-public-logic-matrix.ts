// Run with node --import tsx --test scripts/test-public-logic-matrix.ts.
// A case is one distinct input tuple, regardless of how many assertions it runs.
// No HTTP, database, mail, account, location, parcel or patient data are used.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { routeMatches } from "../components/nav/useNavigation";
import { normalizeHoverSettings } from "../lib/cad/hoverSettings";
import { toPublicCall } from "../lib/cad/public-feed";
import { calculateEmsTax, type TaxInput } from "../lib/esd-tax";
import { collections, readStars, scoreFor } from "../lib/kids/games";

function distinct() {
  const seen = new Set<string>();
  return {
    record(input: unknown) {
      const key = JSON.stringify(input);
      assert.ok(!seen.has(key), "Repeated input: " + key);
      seen.add(key);
    },
    get count() { return seen.size; },
  };
}

test("32,768 staff display redaction cases: all hover preferences, unit prefixes and staff-note formats", () => {
  const inputs = distinct();
  const controls = ["closed","totalTime","units","disposition","emsMutualAid","complaint","category","notes"];
  const variants = [
    ["", ""],
    [" (PRIVATE)", ""],
    [" (PRIVATE (INTERNAL) PRIVATE)", ""],
    [" (PRIVATE) (INTERNAL)", ""],
    [" (PRIVATE", ""],
    [" (PRIVATE; Mutual Aid Given)", " (Mutual Aid Given)"],
    [" (Mutual Aid Given to PRIVATE)", " (Mutual Aid Given)"],
    [" (PRIVATE; Mutual Aid Given to Columbia EMS)", " (Mutual Aid Given to Columbia EMS)"],
  ];
  for (let mask = 0; mask < 256; mask++) {
    const raw = Object.fromEntries(controls.map((name, bit) => [name, Boolean(mask & (1 << bit))]));
    const settings = normalizeHoverSettings(raw);
    assert.deepEqual(settings, { ...raw, notes: false });
    for (const units of [[], ["TEST-A"], ["TEST-B"], ["TEST-A","TEST-B"]]) {
      for (const category of ["Training", "Equipment drill", "Test exercise", "Fire - Still"]) {
        const line = [...units.map(unit => "[" + unit + "]"), category].join(" ");
        for (const [suffix, expected] of variants) {
          const item = {
            id:"sample", category, units, completedAt:null, dispatchNature:line + suffix,
            classification:"training", emsMutualAidAgencies:["TRAINING"], unitDispositions:{"TEST-A":"Practice"},
            notes:"PRIVATE", gmailMessageId:"PRIVATE", eventNumber:"PRIVATE", editedBy:"PRIVATE", editedAt:"PRIVATE",
          };
          inputs.record([raw, item]);
          const result = toPublicCall(item, settings);
          // Construct what may be released from scratch instead of deleting sensitive keys.
          assert.deepEqual(result, {
            id:"sample", category, units, completedAt:null, dispatchNature:line + expected,
            ...(raw.disposition ? {unitDispositions:{"TEST-A":"Practice"}} : {}),
            ...(raw.emsMutualAid ? {emsMutualAidAgencies:["TRAINING"]} : {}),
            ...(raw.category ? {classification:"training"} : {}),
          });
        }
      }
    }
  }
  assert.equal(inputs.count, 32768);
});

test("32,768 Kids Club states: every subset of 15 games, duplicate stars and unknown entries", () => {
  const inputs = distinct();
  // Fixed expected order and badge boundaries independent of the implementation catalog.
  const ids = [
    "shadow","odd","count","patterns","size","snacks",
    "maze","picture","missing","twist","copy","route",
    "roads","pack","paint",
  ];
  const first = collections.find(group => group.id === "first")!;
  const quest = collections.find(group => group.id === "quest")!;
  const crew = collections.find(group => group.id === "crew")!;
  for (let mask = 0; mask < 32768; mask++) {
    const expected = ids.filter((_, index) => mask & (1 << index));
    const saved = ["unknown", ...expected.slice().reverse(), ...expected, ""].join(",");
    inputs.record(saved);
    const stars = readStars(saved);
    assert.deepEqual(stars, expected);
    const bits = mask.toString(2).padStart(15, "0");
    const earned = (from:number, to:number) => bits.slice(from, to).replaceAll("0", "").length;
    assert.equal(scoreFor(first, stars), earned(9,15));
    assert.equal(scoreFor(quest, stars), earned(3,9));
    assert.equal(scoreFor(crew, stars), earned(0,3));
  }
  assert.equal(inputs.count, 32768);
});

test("32,400 synthetic calculator cases: 3 districts, 3 entry modes, 3,600 values per pair", () => {
  const inputs = distinct();
  // A Number-based reference in cents uses small rational factors and Math.round.
  // Keep all integer products below Number.MAX_SAFE_INTEGER, including the upper limit.
  const dollars = (cents:number) => (cents / 100).toFixed(2);
  const boundaries = [0,1,2,99,100,499,500,501,1499,1500,1501,4999,5000,5001,9999,10000,99999999999,100000000000];
  const amounts = [...boundaries, ...Array.from({length:3600 - boundaries.length}, (_, i) => 10001 + i * 19783)];
  for (const area of ["millstadt", "hecker", "waterloo"] as const) {
    for (const [i, value] of amounts.entries()) {
      const deduction = [0,1,600000,1300000,Math.floor(value/3),value,Math.min(100000000000,value + 1)][i % 7];
      const quarterUnits = [1,2,3,4,5,6,7,8,9,40][i % 10];
      const inputModes: TaxInput[] = [
        {area,mode:"home",homeValue:dollars(value),multiplier:String(quarterUnits/4),exemptions:dollars(deduction)},
        {area,mode:"eav",eav:dollars(value),exemptions:dollars(deduction)},
        {area,mode:"bill",taxableValue:dollars(value)},
      ];
      for (const input of inputModes) {
        inputs.record(input);
        const applied = input.mode === "bill" ? 0 : deduction;
        // Twelfths of one cent preserve all thirds and quarter multipliers until rounding.
        const assessed = input.mode === "home" ? value * quarterUnits : value * 12;
        const taxable = Math.max(0, assessed - applied * 12);
        assert.ok(Number.isSafeInteger(taxable * 40));
        const previous = area === "millstadt" ? Math.round(taxable * 9 / 120000) : 0;
        const planned = Math.round(taxable / 4000);
        const ceiling = Math.round(taxable / 3000);
        assert.deepEqual(calculateEmsTax(input), {
          homeValue:input.mode === "home" ? value/100 : null,
          eav:input.mode === "bill" ? null : Math.round(assessed/12)/100,
          exemptions:input.mode === "bill" ? null : applied/100,
          exemptionsExceedEav:assessed < applied * 12,
          taxableValue:Math.round(taxable/12)/100, before:previous/100, after:planned/100,
          increase:(planned-previous)/100, monthlyIncrease:Math.round((planned-previous)/12)/100,
          ceiling:ceiling/100, ceilingIncrease:(ceiling-previous)/100,
        }, JSON.stringify(input));
      }
    }
  }
  assert.equal(inputs.count, 32400);
});

test("2,064 navigation pairs: 43 destinations against 48 current pages", () => {
  const inputs = distinct();
  const destinations = [
    "/", "/about", "/ems-tax-calculator", "/leadership", "/fleet", "/medical-control", "/community-education",
    "/ecg-challenge", "/testimonials", "/careers", "/gallery", "/events", "/games", "/epi-route",
    "/kids-club", "/kids-club/games", "/senior-center", "/commercial-club", "/bulletin", "/news",
    "/weather", "/traffic", "/health-alerts", "/donate", "/billing", "/financials-information-hub",
    "/forms/ride-along", "/forms", "/links", "/movies", "/contact", "/privacy", "/board-minutes",
    "/whats-happening", "/kids-club/printables", "/kids-club/activities", "/games/lead-ii",
    "/games/scene-safe", "/games/stand-clear", "/careers/apply", "/forms/employment", "/billing/run-number",
    "/community-education/vitals",
  ];
  const pages = [...destinations, "/weather-test", "/kids-club/printables/911-call-guide",
    "/forms/birthday-station", "/games/siren-run", "/community-education/stroke-tool"];
  for (const page of pages) {
    assert.ok(existsSync("app" + (page === "/" ? "" : page) + "/page.tsx"), page);
    // Enumerate the exact ancestors of each route. Similar strings such as
    // /weather-test must not highlight /weather. Home is current only at root.
    const ancestors = new Set([page]);
    for (let p = page; p.lastIndexOf("/") > 0; ) {
      p = p.slice(0, p.lastIndexOf("/"));
      ancestors.add(p);
    }
    for (const href of destinations) {
      inputs.record([page,href]);
      assert.equal(routeMatches(page,href), ancestors.has(href), page + " → " + href);
    }
  }
  assert.equal(inputs.count, 2064);
});
