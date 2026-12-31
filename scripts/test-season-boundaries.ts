import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { test } from "node:test";
import { appearanceAt, nextSeasonCheck } from "../lib/seasonal/season-clock";
import { shareImage, syncShareImage, withWinterShareCard } from "../lib/seasonal/share-metadata";
import { getSeasonalThemePublicConfig, type SeasonalThemePublicConfig } from "../lib/seasonal/themes";

const empty = new URLSearchParams();
const automatic: SeasonalThemePublicConfig = {
  disabled: false, windows: [], override: null, initialTheme: "normal",
};

test("Chicago midnight changes the visible season on the very next tick, independent of deployment year", () => {
  for (const year of [2026, 2027, 2028, 2029]) {
    for (const [date, before, after] of [
      [`${year}-11-18`, "normal", "winter"],
      [year === 2026 ? "2026-12-29" : `${year + 1}-01-02`, "winter", "normal"],
    ] as const) {
      const boundary = new Date(date + "T06:00:00Z");
      const previous = new Date(boundary.getTime() - 1);
      const previousMinute = new Date(+boundary - 60_000);
      assert.equal(appearanceAt(automatic, empty, previousMinute), before);
      assert.equal(nextSeasonCheck(previousMinute), 60_000);
      assert.equal(nextSeasonCheck(previous), 1);
      assert.equal(nextSeasonCheck(boundary), 60_000);
      assert.equal(appearanceAt(automatic, empty, previous), before);
      assert.equal(appearanceAt(automatic, empty, boundary), after);
      assert.equal(appearanceAt(automatic, empty, new Date(+boundary + 91_003)), after);
    }
  }
});

test("one early Chicago close also covers overrides, custom windows, preview and both share cards", () => {
  const window = { id: "winter", enabled: true, startsAt: "2026-12-01T00:00", endsAt: "2027-01-01T23:59" } as const;
  for (const instant of ["2026-12-29T06:00:00Z", "2026-12-31T12:00:00Z", "2027-01-01T18:00:00Z", "2027-01-02T05:59:59.999Z"]) {
    const now = new Date(instant);
    for (const config of [automatic, { ...automatic, override: "winter" as const }, { ...automatic, windows: [window] }]) {
      for (const query of [empty, new URLSearchParams("preview=ve&season-preview=winter")]) {
        assert.equal(appearanceAt(config, query, now), "normal", instant);
      }
    }
    assert.equal(appearanceAt({ ...automatic, override: "halloween" }, empty, now), "halloween");
    for (const page of ["site", "financial"] as const) {
      assert.doesNotMatch(JSON.stringify(withWinterShareCard({}, page, now)), /images\/winter/);
    }
  }
});

test("editor preview is scoped to its query and does not overwrite the underlying season", () => {
  const at = new Date("2027-01-02T06:00:00Z");
  assert.equal(appearanceAt(automatic, new URLSearchParams("season-preview=winter"), at), "normal");
  assert.equal(appearanceAt(automatic, new URLSearchParams("preview=ve&season-preview=winter"), at), "winter");
  assert.equal(appearanceAt(automatic, new URLSearchParams("preview=ve&season-preview=invalid"), at), "normal");
  assert.equal(appearanceAt(automatic, empty, at), "normal");
  assert.equal(appearanceAt({ ...automatic, override: "winter" }, empty, at), "winter");
  assert.equal(appearanceAt({ ...automatic, override: "winter", disabled: true }, empty, at), "normal");
  assert.equal(appearanceAt({ ...automatic, override: "normal" }, empty, new Date(+at - 60_000)), "normal");
  const windows: SeasonalThemePublicConfig["windows"] = [
    { id: "thanksgiving", startsAt: "2027-01-02T00:00", endsAt: "2027-01-02T00:00", enabled: true },
  ];
  assert.equal(appearanceAt({ ...automatic, windows }, empty, at), "thanksgiving");
  assert.equal(appearanceAt({ ...automatic, windows }, empty, new Date(+at + 60_000)), "normal");
});

test("server cards and open tabs switch to the same images without a full navigation", () => {
  const before = new Date("2026-12-29T05:59:59Z");
  const after = new Date("2026-12-29T06:00:00Z");
  for (const page of ["site", "financial"] as const) {
    const festive = shareImage(page, "winter", before);
    const ordinary = shareImage(page, "normal", after);
    assert.match(festive.url, /\/winter\/share-.+\?season=2026&/);
    assert.doesNotMatch(ordinary.url, /winter/);
    if (page === "financial") assert.match(ordinary.url, /financial-transparency\.png$/);
    const tags = new Map<string, {content: string}>();
    for (const [key, value] of Object.entries(festive)) {
      const suffix = key === "url" ? "" : ":" + key;
      tags.set(`meta[property="og:image${suffix}"]`, { content: String(value) });
      tags.set(`meta[name="twitter:image${suffix}"]`, { content: String(value) });
    }
    const doc = {
      querySelector: (selector: string) => tags.get(selector),
      querySelectorAll: (selector: string) => selector.split(",").map(part => tags.get(part)),
    } as unknown as Document;
    syncShareImage(doc, "normal", after);
    for (const [key, value] of Object.entries(ordinary)) {
      const suffix = key === "url" ? "" : ":" + key;
      assert.equal(tags.get(`meta[property="og:image${suffix}"]`)?.content, String(value));
      assert.equal(tags.get(`meta[name="twitter:image${suffix}"]`)?.content, String(value));
    }
    syncShareImage(doc, "winter", before);
    assert.equal(tags.get('meta[property="og:image"]')?.content, festive.url);
    // Includes any active environment disable, override or custom window.
    const server = withWinterShareCard({ title: "Season test" }, page, after);
    const image = shareImage(page, getSeasonalThemePublicConfig(after).initialTheme, after);
    assert.deepEqual(server.openGraph?.images, [image]);
    assert.deepEqual(server.twitter?.images, [image]);
  }
});

test("public entry points have no eager imports of the winter scenes, game, artwork or styles", () => {
  const files = [
    "app/layout.tsx", "app/page.tsx", "app/statistics/page.tsx",
    "app/about/MissionVisionValues.tsx", "app/about/SeasonalMonument.tsx",
    "app/about/page.tsx", "app/kids-club/page.tsx", "app/election-information/ElectionNightIllustration.tsx",
    ...["Nav", "Footer", "SiteShell", "SeasonalThemeController", "SeasonalVillage", "AmboScroll",
      "cad/ReleasedMonthlyCalls", "PeakActivity", "HolidayOverlay", "LeadershipBoard"].map(file => `components/${file}.tsx`),
  ];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const [, path] of source.matchAll(/^import\s+(?!type\s+)(?:[^;"']*?\s+from\s+)?["']([^"']+)["']/gm)) {
      assert.doesNotMatch(path, /\/(?:Winter[A-Z]|winter[-/]|snowball|TurkeyFlyby|Gingerbread|HolidayGreeting)/, file);
    }
  }
});

// A wrapper or a barrel export can silently undo a dynamic boundary. Follow static
// dependencies from all public route entries without executing their loaders.
test("public route dependency graphs cannot import winter packages indirectly", () => {
  const visited = new Set<string>();
  function walk(file: string) {
    if (visited.has(file)) return;
    visited.add(file);
    const source = readFileSync(file, "utf8");
    const follow = (specifier: string) => {
      if (!specifier.startsWith(".") && !specifier.startsWith("@/")) return;
      const base = specifier.startsWith("@/") ? specifier.slice(2) : join(dirname(file), specifier);
      assert.doesNotMatch(base.replaceAll("\\", "/"),
        /\/(?:Winter[A-Z]|winter[-/]|winterMotion|snowball|TurkeyFlyby|Gingerbread|HolidayGreeting|chimney[A-Z])/,
        `${file} eagerly loads ${specifier}`);
      const target = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
        .map(extension => base + extension)
        .find(name => /\.(tsx?|css)$/.test(name) && existsSync(name));
      if (target) walk(target);
    };
    if (file.endsWith(".css")) {
      for (const [, path] of source.matchAll(/@import\s+["']([^"']+)["']/g)) follow(path);
      return;
    }
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
    for (const node of tree.statements) {
      if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) continue;
      if (ts.isImportDeclaration(node) ? node.importClause?.isTypeOnly : node.isTypeOnly) continue;
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) follow(node.moduleSpecifier.text);
    }
  }

  const entries = readdirSync("app", { recursive: true, encoding: "utf8" })
    .map(name => name.replaceAll("\\", "/"))
    .filter(name => /(?:^|\/)(?:page|layout)\.tsx$/.test(name))
    .filter(name => !/^(?:board|inventory|truckcheck|admin|lounge|station)\//.test(name));
  for (const file of entries) walk("app/" + file);
  walk("components/station/StationTV.tsx");
  walk("components/station/StationDebug.tsx");
  assert.ok(visited.has("components/SiteShell.tsx"));
  assert.ok(visited.has("components/LeadershipBoard.tsx"));
  assert.ok(visited.has("components/nav/useNavigation.ts"));
  assert.ok(visited.has("components/station/StationKeeper.tsx"));
});

test("normal server markup keeps the board and station operational with no winter mounts", () => {
  // Load real components with the project's tsx loader. Node has no CSS loader.
  // Only ignore stylesheet imports for this markup test, never application data.
  const load = createRequire(import.meta.url);
  const original = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const village = load("../components/SeasonalVillage.tsx");
    const shell = renderToStaticMarkup(createElement(load("../components/SiteShell.tsx").default, null,
      createElement(village.default), createElement(village.SeasonalShorts),
    ));
    const board = renderToStaticMarkup(createElement(load("../components/LeadershipBoard.tsx").default, {
      initialWinter: false,
    }));
    const tv = renderToStaticMarkup(createElement(load("../components/station/StationTV.tsx").default, {
      initialWinter: false, driveBy: true,
    }));
    assert.match(shell, /id="main-content"/);
    assert.match(board, /id="board-of-directors"/);
    assert.match(board.replaceAll(/%2f/gi, "/"), /\/images\/leadership\/board\//);
    assert.match(tv, /Central time/);
    assert.match(tv, /weather/i);
    assert.doesNotMatch((shell + board + tv).replaceAll(/%2f/gi, "/"),
      /\/images\/winter\/|winter-soundtrack|data-board-holly|data-board-lights|data-station-hud|data-snow-fighter|christmas-in-millstadt/);
    assert.deepEqual(Object.keys(load.cache).filter(file =>
      /\/components\/(?:station\/)?Winter[A-Z]|\/lib\/seasonal\/snowball/.test(file.replaceAll("\\", "/"))), []);
  } finally {
    if (original) load.extensions[".css"] = original;
    else delete load.extensions[".css"];
  }
});
