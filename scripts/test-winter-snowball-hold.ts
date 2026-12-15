import test from "node:test";
import assert from "node:assert/strict";
import { bindSnowballHold, hitSnowTarget, registerSnowTarget } from "../lib/seasonal/snowballHold";

// Exercise the actual input handler without depending on the animation clock.
test("a hold follows aim, ignores other releases, and stops on scroll or cancellation", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  class Surface extends EventTarget {
    isConnected = true;
    hasAttribute() { return false; }
    toggleAttribute() {}
  }
  const art = new Surface();
  const win = Object.assign(new EventTarget(), { setTimeout, clearTimeout, getSelection: () => ({ isCollapsed: true }) });
  const doc = Object.assign(new EventTarget(), {
    documentElement: art, querySelectorAll: () => [], elementFromPoint: () => art,
  });
  const globals = { window: win, document: doc, Element: Surface, HTMLElement: Surface };
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true });
  t.after(() => { for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key); });
  const shots: number[] = [];
  // Use the page as a non-HTMLElement event target, as it is in the browser.
  const page = doc as unknown as Document;
  const dispose = bindSnowballHold(page, at => shots.push(at.x), { accepts: () => true, immediate: () => true });
  function input(type: string, pointerType = "mouse", x = 10, id = 4) {
    const e = Object.assign(new Event(type), { pointerType, pointerId: id, clientX: x, clientY: 50, isPrimary: true, detail: 1, buttons: 1, button: 0 });
    if (type === "pointerdown" || type === "click") {
      Object.defineProperty(e, "target", { value: art });
      doc.dispatchEvent(e);
    } else win.dispatchEvent(e);
  }
  input("pointerdown");
  input("pointermove", "mouse", 41);
  input("pointerup", "mouse", 41, 2);
  t.mock.timers.tick(150);
  input("pointerup");
  input("click");
  t.mock.timers.tick(600);
  assert.deepEqual(shots, [10, 41]);
  input("pointerdown", "touch");
  input("pointermove", "touch", 65);
  t.mock.timers.tick(600);
  assert.equal(shots.length, 2);
  input("pointerdown", "touch");
  t.mock.timers.tick(200);
  t.mock.timers.tick(150);
  input("pointercancel", "touch");
  t.mock.timers.tick(500);
  assert.equal(shots.length, 4);
  input("pointerdown", "pen");
  input("scroll");
  t.mock.timers.tick(500);
  assert.equal(shots.length, 4);
  input("pointerdown", "touch");
  input("pointerup", "touch");
  input("click", "touch");
  assert.equal(shots.length, 5);
  input("pointerdown");
  dispose();
  t.mock.timers.tick(500);
  assert.equal(shots.length, 6);
});

test("one painted character can claim a throw, and unmounted targets cannot claim it again", () => {
  let hits = 0;
  const off = registerSnowTarget(() => { hits++; return true; });
  const behind = registerSnowTarget(() => { hits++; return true; });
  const aim = () => hitSnowTarget({ x: 10, y: 12 }, "touch", {} as Element);
  assert.ok(aim());
  assert.equal(hits, 1);
  off();
  assert.ok(aim());
  behind();
  assert.equal(aim(), false);
  assert.equal(hits, 2);
});
