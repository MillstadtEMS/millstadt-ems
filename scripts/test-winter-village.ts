import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { snowMarkPosition } from "../lib/seasonal/villageImpact";

test("snow sticks at the same spot in a scrolled postcard and a turned snow globe", () => {
  const regular = { left: 40, top: -135, width: 1200, height: 840, right: 1240 };
  const turned = { left: 10, top: 64, width: 350, height: 500, right: 360 };
  for (const [x, y] of [[0, 0], [.2, .4], [.5, .5], [.8, .9], [1, 1]]) {
    const spot = { left: x * 100, top: y * 100 };
    assert.deepEqual(snowMarkPosition(regular, { x: 40 + x * 1200, y: -135 + y * 840 }), spot);
    assert.deepEqual(snowMarkPosition(turned, { x: 360 - y * 350, y: 64 + x * 500 }), spot);
  }
});

test("only the four village roof lights get a named, keyboard-operable toggle", () => {
  const load = createRequire(import.meta.url);
  const previous = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    const { VehicleLightButton, default: EmergencyLights } = load("../components/EmergencyLights.tsx") as typeof import("../components/EmergencyLights");
    const bar = renderToStaticMarkup(createElement(EmergencyLights, { unit: "3925", on: true }));
    assert.deepEqual(Array.from(bar.matchAll(/data-lens="(red|blue)"/g), m => m[1]),
      ["blue", "red", "blue", "red", "blue"]);
    for (const unit of ["3925", "3935", "3926", "fire-engine"] as const) {
      for (const on of [false, true]) {
        const html = renderToStaticMarkup(createElement(VehicleLightButton, { unit, on, label: "Emergency lights", onClick() {} }));
        assert.match(html, /^<button type="button"/);
        assert.ok(html.includes(`data-vehicle-light="${unit}"`));
        assert.ok(html.includes(`aria-pressed="${on}"`));
        assert.match(html, /aria-label="Emergency lights"/);
        assert.doesNotMatch(html, /<img/);
      }
    }
  } finally {
    if (previous) load.extensions[".css"] = previous;
    else delete load.extensions[".css"];
  }
  const village = readFileSync("components/WinterVillage.tsx", "utf8");
  const street = readFileSync("components/WinterStreet.tsx", "utf8");
  assert.match(village, /<div className=\{styles.rig\}/);
  assert.match(street, /<div className=\{styles.fireEngine\}/);
  assert.match(village, /data-snow-scene=""[\s\S]*data-hunt-scene=""[\s\S]*<WinterStreetForeground[\s\S]*data-snow-marks=""/);
});

test("the site-wide 44px button minimum cannot swallow a small vehicle body", () => {
  const css = readFileSync("components/EmergencyLights.module.css", "utf8");
  const button = css.match(/\.switchButton \{([^}]+)\}/)?.[1] ?? "";
  assert.match(button, /min-block-size: 0;/);
  assert.match(button, /min-inline-size: 24px;/);
  assert.match(button, /height: var\(--hit-height\)/);
});
