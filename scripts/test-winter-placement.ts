import assert from "node:assert/strict";
import test from "node:test";
import { costume } from "../components/winter/ambush/art";
import { createPlacement } from "../components/winter/ambush/placement";
import { reserveLane } from "../lib/seasonal/driveLane";

test("a corner thrower uses the free side and avoids controls and passing trucks", t => {
  const width = 390, height = 844;
  let blocked = "left";
  const page = {
    documentElement: { clientWidth: width },
    querySelector: () => null,
    querySelectorAll: () => [],
    elementFromPoint: (x: number) => ({
      closest: () => blocked === "both" || (x < width / 2 ? blocked === "left" : blocked === "right"),
    }),
  };
  const globals = { document: page, window: { innerHeight: height }, getComputedStyle: () => ({ position: "static" }) };
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true });
  t.after(() => { for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key); });
  const { rig, edges } = costume({ kind: "peek", people: ["mylie"], release() {} });
  const left = createPlacement(new Map(), "corner-left");
  const right = createPlacement(new Map(), "corner-right");
  assert.equal(left("peek", rig, edges, null)?.edge, "corner-right");
  blocked = "right";
  assert.equal(right("peek", rig, edges, null)?.edge, "corner-left");
  blocked = "both";
  assert.equal(left("peek", rig, edges, null), null);
  blocked = "neither";
  const lane = reserveLane("convoy", { top: height - 100, bottom: height, movers: [], pending: true });
  t.after(lane.release);
  assert.equal(left("peek", rig, edges, null), null);
});
