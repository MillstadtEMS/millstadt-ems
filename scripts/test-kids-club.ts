import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { KIDS_ACTIVITIES, MONTHLY_FEATURED_SLUGS, COLORING_PAGES } from "../lib/kids/activities";
import { games, readStars, collections, collectionFor, scoreFor, badgeSlug } from "../lib/kids/games";
import { deal } from "../lib/kids/play";
import "./test-kids-roads";

for (const size of [4, 5]) {
  for (let i = 0; i < 500; i++) {
    const rounds = deal(Array.from({length: size}, () => ({answer: "correct", others: ["first", "second"] as [string, string]})));
    assert.equal(new Set(rounds.map(r => r.options.indexOf(r.answer))).size, 3);
    for (const r of rounds) assert.deepEqual([...r.options].sort(), ["correct", "first", "second"]);
  }
}
assert.equal(games.length, 68);
assert.equal(new Set(games.map(g => g.id)).size, games.length);
assert.deepEqual(readStars(null), []);
assert.deepEqual(readStars("bad,pack,pack,roads"), ["roads", "pack"]);
assert.equal(readStars(games.map(g => g.id).join(",")).length, games.length);
assert.equal(collections.length, 9);
assert.equal(new Set(collections.map(group => badgeSlug(group.award))).size, 9);
const oldStars = readStars("roads,pack,paint,pairs,call,choices");
assert.equal(badgeSlug(collections[2].award), "rescue-crew-all-star");
for (const group of collections) {
  assert.equal(group.games.length, group.id === "clinic" ? 10 : ["first", "quest", "crew"].includes(group.id) ? 6 : 8);
  assert.equal(scoreFor(group, oldStars), group.id === "crew" ? 6 : 0);
  const stars = group.games.map(game => game.id);
  for (const game of group.games) {
    assert.equal(collectionFor(game), group);
    assert.ok(!collections.some(g => g.id === (game.id as string)));
  }
  assert.equal(scoreFor(group, [...stars, ...stars]), group.games.length);
  assert.ok(!KIDS_ACTIVITIES.some(a => badgeSlug(a.badge) === badgeSlug(group.award)));
  for (const other of collections) if (other !== group) assert.equal(scoreFor(other, stars), 0);
}
assert.equal(new Set(KIDS_ACTIVITIES.map(a => a.badge)).size, 24);
assert.equal(new Set(KIDS_ACTIVITIES.map(a => a.slug)).size, 24);
assert.equal(MONTHLY_FEATURED_SLUGS.length, 12);
for (const slug of MONTHLY_FEATURED_SLUGS) assert.ok(KIDS_ACTIVITIES.some(a => a.slug === slug));
for (const a of KIDS_ACTIVITIES) {
  assert.equal(a.steps.length, 4);
  if (a.printable) assert.ok(readFileSync("public" + a.printable.href).length > 0);
}
assert.equal(COLORING_PAGES.length, 16);
for (const {slug} of COLORING_PAGES) {
  const file = "public/kids-club/coloring/" + slug;
  assert.equal(readFileSync(file + ".pdf").subarray(0, 5).toString(), "%PDF-");
  assert.equal(readFileSync(file + ".png").subarray(1, 4).toString(), "PNG");
}
for (const base of ["components/kids", "app/kids-club"]) {
  for (const file of readdirSync(base, {recursive: true, encoding:"utf8"}).filter(name => name.endsWith(".tsx"))) {
    const source = readFileSync(base + "/" + file, "utf8");
    assert.doesNotMatch(source, /tel:|<input|<textarea|<form|\bfetch\(|sendBeacon|localStorage|geolocation|getUserMedia/, file);
  }
}
console.log("Kids Club answer positions, awards, missions, print files and privacy checks passed.");
