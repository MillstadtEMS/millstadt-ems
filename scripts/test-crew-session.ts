import { test } from "node:test";
import assert from "node:assert/strict";
import { watchCrewSession } from "../components/lounge/crew-session";

for (const scenario of ["idle", "wake", "401", "offline", "active", "cleanup"]) {
  test("crew session " + scenario, async t => {
    let now = 1000, beats = 0, exits = 0;
    const step = (minutes:number) => { now += minutes * 60_000; };
    t.mock.method(Date, "now", () => now);
    const doc = new EventTarget();
    const win = Object.assign(new EventTarget(), { setInterval: () => 1, clearInterval: () => {} });
    const before = { window: globalThis.window, document: globalThis.document, fetch: globalThis.fetch };
    t.after(() => { Object.assign(globalThis, before); });
    Object.assign(globalThis, { window: win, document: doc, fetch: async () => {
      beats++;
      if (scenario === "offline") throw new Error("offline");
      return new Response(null, { status: scenario === "401" ? 401 : 200 });
    } });
    const clean = watchCrewSession(() => { exits++; });
    const show = async () => { win.dispatchEvent(new Event("pageshow")); await Promise.resolve(); };
    const use = () => doc.dispatchEvent(new Event("keydown"));
    if (scenario === "cleanup") clean();
    step(5);
    if (!["idle","wake"].includes(scenario)) use();
    await show();
    assert.equal(exits, scenario === "401" ? 1 : 0);
    assert.equal(beats, ["idle","wake","cleanup"].includes(scenario) ? 0 : 1);
    step(10);
    if (scenario === "wake") use();
    await show();
    await show();
    assert.equal(exits, ["cleanup","active"].includes(scenario) ? 0 : 1);
    step(5);await show();
    assert.equal(exits, scenario === "cleanup" ? 0 : 1);
    clean();
  });
}
