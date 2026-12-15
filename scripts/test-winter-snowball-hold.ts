import test from "node:test";
import assert from "node:assert/strict";
import { bindSnowballHold, hitSnowTarget, registerSnowTarget } from "../lib/seasonal/snowballHold";

// Exercise the actual input handler without depending on the animation clock.
test("a hold follows aim, ignores other releases, and stops on scroll or cancellation", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  class Surface extends EventTarget {
    isConnected = true;
    closest() { return null; }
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

test("village taps fire once on release and globe holds track a finger over moving targets and lights", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let full = true;
  class Surface extends EventTarget {
    constructor(readonly kind: string) { super(); }
    isConnected = true;
    toggleAttribute() {}
    hasAttribute(name: string) { return name === "data-globe" && full; }
    contains() { return true; }
    matches(selector: string) { return selector === "button[data-snow-target]" && this.kind === "skater"; }
    closest(selector: string): Surface | null {
      if (selector === "[data-snow-scene]") return scene;
      if (selector === "[data-globe]") return full ? scene : null;
      if (selector.includes("[data-vehicle-light]") && this.kind === "light") return this;
      return this.matches(selector) ? this : null;
    }
  }
  const scene = new Surface("village"), skater = new Surface("skater"), light = new Surface("light");
  let under = scene;
  const win = Object.assign(new EventTarget(), { setTimeout, clearTimeout, getSelection: () => ({ isCollapsed: false }) });
  const doc = Object.assign(new EventTarget(), {
    documentElement: scene, querySelectorAll: () => [], elementFromPoint: () => under,
  });
  const globals = { window: win, document: doc, Element: Surface, HTMLElement: Surface };
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true });
  t.after(() => { for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key); });
  const shots: (number | string)[] = [];
  const unbind = bindSnowballHold(doc as unknown as Document, at => shots.push(at.x), {
    accepts: element => (element as unknown) === scene, immediate: () => false,
  });
  const off = bindSnowballHold(skater as unknown as HTMLElement, () => shots.push("skater"));
  function touch(type: string, x = 10, claimed = false) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      pointerType: "touch", pointerId: 4, clientX: x, clientY: 50, isPrimary: true, detail: 1, buttons: 1, button: 0,
    });
    Object.defineProperty(e, "target", { value: under });
    if (claimed) e.preventDefault();
    if (type === "pointerup" || type === "pointermove") win.dispatchEvent(e);
    if (type !== "pointermove") doc.dispatchEvent(e);
    return e.defaultPrevented;
  }
  touch("pointerdown");
  touch("pointerup");
  assert.deepEqual(shots, [10]); // No synthetic click required.
  touch("click");
  touch("pointerdown");
  touch("pointerup", 10, true); // Gift found.
  touch("click");
  assert.deepEqual(shots, [10]);
  touch("pointerdown");
  touch("pointermove", 81);
  t.mock.timers.tick(200);
  under = skater;
  t.mock.timers.tick(150);
  under = light;
  touch("pointermove", 94);
  t.mock.timers.tick(150);
  under = scene;
  touch("pointermove", 112);
  t.mock.timers.tick(150);
  full = false;
  t.mock.timers.tick(150);
  touch("pointerup", 112);
  touch("click", 112);
  assert.deepEqual(shots, [10, 81, "skater", 94, 112]);
  touch("pointerdown");
  touch("pointermove", 81); // Ordinary scrolling outside full screen.
  t.mock.timers.tick(400);
  touch("pointerup", 81);
  assert.equal(shots.length, 5);
  under = light;
  touch("pointerdown");
  t.mock.timers.tick(200);
  touch("pointerup");
  assert.equal(touch("click"), false); // A normal tap switches the lights.
  assert.equal(shots.length, 5);
  touch("pointerdown");
  t.mock.timers.tick(300);
  t.mock.timers.tick(150);
  touch("pointerup");
  assert.equal(touch("click"), true); // A hold never switches the lights.
  assert.equal(shots.length, 7);
  off();
  unbind();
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
