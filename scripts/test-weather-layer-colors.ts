import assert from "node:assert/strict";
import { test } from "node:test";
import { alertColor, gaugeColor, layerColor, markerColors } from "../app/weather/layerColors";
import type { Gauge } from "../lib/weather/hazards-model";

const now = Date.parse("2026-12-26T14:00:00Z");

test("the alert switch follows a warning even when a watch is listed first", () => {
  const watch = { event: "Flood Watch" };
  const warning = { event: "Flash Flood Warning" };
  assert.equal(layerColor("alerts", [], [], now), markerColors.alerts);
  assert.equal(layerColor("alerts", [watch], [], now), alertColor(watch));
  assert.equal(layerColor("alerts", [watch, warning], [], now), alertColor(warning));
  assert.notEqual(alertColor(watch), alertColor(warning));
});

test("a stale station stays gray without turning current gauges gray", () => {
  const stale: Gauge = {
    id: "test", name: "Test gauge", lat: 38, lon: -90, forecast: null,
    observed: { validTime: new Date(now - 3 * 3600_000).toISOString(), unit: "ft", value: 3, category: "" },
  };
  const live: Gauge = { ...stale, usgs: { site: "test", feet: 3, time: new Date(now).toISOString(), status: "Provisional" } };
  assert.equal(gaugeColor(stale, now), markerColors.stale);
  assert.equal(layerColor("gauges", [], [stale], now), markerColors.stale);
  assert.equal(layerColor("gauges", [], [stale, live], now), gaugeColor(live, now));
  assert.equal(gaugeColor(live, now), markerColors.gauges);
  assert.equal(layerColor("gauges", [], [], now), markerColors.gauges);
});

test("each layer keeps a distinct map key when the list is empty", () => {
  const keys = ["alerts", "fires", "gauges", "quakes"] as const;
  const colors = keys.map(key => layerColor(key, [], [], now));
  assert.equal(new Set([...colors, markerColors.helicopters]).size, 5);
  for (const key of keys) assert.equal(layerColor(key, [], [], now), markerColors[key]);
});
