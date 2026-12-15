import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { blank, controller } from "../components/ems-arcade/controller";

// Run the real controller with a manual clock. A zero-size canvas skips
// drawing so these input, replay and navigation checks need no browser.
function mount(t: TestContext) {
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const win = new EventTarget();
  const frames = new Map<number, FrameRequestCallback>();
  const saved = new Map([["mems.arcade.stand-clear", "42"]]);
  let id = 0, now = 100, ui = blank;
  const globals = {
    document: doc,
    window: win,
    devicePixelRatio: 1,
    performance: { now: () => now },
    localStorage: {
      getItem: (key: string) => saved.get(key),
      setItem: (key: string, value: string) => saved.set(key, value),
    },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (paint: FrameRequestCallback) => {
      frames.set(++id, paint);
      return id;
    },
    cancelAnimationFrame: (handle: number) => frames.delete(handle),
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  const canvas = Object.assign(new EventTarget(), {
    getContext: () => ({}), dataset: { zero: "0" }, clientWidth: 0, clientHeight: 0,
  });
  for (const [key, value] of Object.entries(globals))
    Object.defineProperty(globalThis, key, { value, configurable: true });
  const driver = controller("stand-clear", canvas as unknown as HTMLCanvasElement, () => null, () => null,
    (next) => { ui = next; }, { crew: 0, winter: true, muted: true });
  t.after(() => {
    driver.dispose();
    for (const key of Object.keys(globals)) {
      if (originals[key]) Object.defineProperty(globalThis, key, originals[key]);
      else Reflect.deleteProperty(globalThis, key);
    }
    assert.equal(frames.size, 0);
  });
  function frame(ms: number) {
    assert.equal(frames.size, 1);
    const [handle, paint] = [...frames][0];
    frames.delete(handle);
    now = ms;
    paint(now);
    return ui;
  }
  return { doc, win, frames, driver, frame, canvas, saved };
}

test("Stand Clear counts in only the first run and keeps early taps out of the score replay", t => {
  const { driver, frame, canvas } = mount(t);
  driver.tap(100, 1, "touch");
  for (const [time, count] of [[110, 3], [1110, 2], [2110, 1]]) {
    const ui = frame(time);
    assert.deepEqual([ui.active, ui.paused, ui.misses], [true, count, 0]);
    driver.tap(time + 30, -1, "touch");
  }
  assert.equal(frame(3100).paused, 0);
  assert.equal(Number(canvas.dataset.zero), 3100);
  assert.equal(frame(5090).misses, 0);
  assert.equal(frame(5400).misses, 1);
  const result = frame(9100).result;
  assert.ok(result);
  assert.deepEqual(result.run.taps, []);
  frame(9600);
  driver.again();
  assert.equal(frame(9650).active, false);
  driver.tap(9700, 1, "key");
  const next = frame(9710);
  assert.deepEqual([next.active, next.paused, next.misses], [true, 0, 0]);
});

test("tab changes and back navigation discard the countdown and active practice without erasing the best", t => {
  const { doc, win, frames, driver, frame, saved } = mount(t);
  driver.tap(100, 1, "key");
  assert.equal(frame(1120).paused, 2);
  doc.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(frames.size, 0);
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  const start = frame(6000);
  assert.deepEqual([start.active, start.paused, start.best], [false, 0, 42]);
  driver.expert(6100);
  assert.equal(frame(6200).practice, true);
  win.dispatchEvent(new Event("pagehide"));
  assert.equal(frames.size, 0);
  win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
  const fresh = frame(9500);
  assert.deepEqual([fresh.active, fresh.practice, fresh.paused, fresh.best], [false, false, 0, 42]);
  assert.deepEqual([...saved], [["mems.arcade.stand-clear", "42"]]);
});
