import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getHoliday } from "../lib/seasonal/holiday";

test("greetings switch at Chicago midnight in summer and winter", () => {
  const name = (iso: string) => getHoliday(new Date(iso))?.name;
  assert.equal(name("2026-07-04T04:59:59Z"), undefined);
  assert.equal(name("2026-07-04T05:00:00Z"), "Independence Day");
  assert.equal(name("2027-01-01T05:59:59Z"), "New Year's Eve");
  assert.equal(name("2027-01-01T06:00:00Z"), "New Year's Day");
});

test("remembrance days are static, including the last Monday of May", () => {
  for (const day of ["2026-01-19", "2026-05-25", "2027-05-31", "2026-11-11"]) {
    const holiday = getHoliday(new Date(day + "T18:00:00Z"));
    assert.equal(holiday?.style, "tribute");
    assert.doesNotMatch(holiday.greeting, /happy|!/i);
  }
});

test("visitor greetings carry the same year across midnight and keep tributes still", () => {
  const load = createRequire(import.meta.url);
  const original = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const Greeting = load("../components/holiday/VisitorGreeting.tsx").default;
    const render = (day: string) => {
      const holiday = getHoliday(new Date(day + "T18:00:00Z"));
      assert.ok(holiday);
      return renderToStaticMarkup(createElement(Greeting, { holiday, year: Number(day.slice(0, 4)) }));
    };
    for (const year of [2027, 2028, 2029]) {
      for (const day of [`${year - 1}-12-31`, `${year}-01-01`]) {
        const html = render(day);
        assert.ok(html.includes(`>${year}<`));
        assert.match(html, /data-effect="fireworks"/);
      }
    }
    assert.match(render("2027-07-04"), /Happy 4th of July!/);
    assert.match(render("2027-02-14"), /data-effect="confetti"/);
    for (const day of ["2026-12-31", "2027-01-01", "2027-07-04"]) {
      const scene = render(day);
      assert.match(scene, /VILLAGE OF/);
      assert.match(scene, /Washington St/);
      // A missing local paint server or symbol would silently blank parts
      // of the street, tower or ambulance without affecting the greeting.
      const ids = Array.from(scene.matchAll(/ id="([^"]+)"/g), m => m[1]);
      assert.equal(new Set(ids).size, ids.length);
      for (const [, id] of scene.matchAll(/(?:href="#|url\(#)([^")]+)/g)) {
        assert.ok(ids.includes(id), `Missing scene reference ${id}`);
      }
      assert.doesNotMatch(scene, /<image\b|href="(?!#)/);
    }
    assert.doesNotMatch(render("2027-02-14"), /VILLAGE OF|Washington St/);
    for (const day of ["2027-01-18", "2027-05-31", "2027-11-11"]) {
      assert.doesNotMatch(render(day), /<canvas|confetti|fireworks/);
    }
    assert.equal(getHoliday(new Date("2027-12-25T18:00:00Z"))?.style, "snow");
  } finally {
    if (original) load.extensions[".css"] = original;
    else delete load.extensions[".css"];
  }
});
