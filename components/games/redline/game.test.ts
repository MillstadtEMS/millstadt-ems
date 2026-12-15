import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { controller, costs, initial, saved } from "./game";
import { fleet, garage, opponents, quarter, races, venues } from "./roster";

// Exercise actual game commands and timing without a DOM or physical controller.
// The zero-size canvas skips painting, as it would in a hidden frame.
function mount(t: TestContext, denied = false) {
  const page = Object.assign(new EventTarget(), { hidden: false });
  const browser = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: true }) });
  const callbacks = new Map<number, FrameRequestCallback>();
  const pad = { axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
  const data = new Map<string, string>();
  let time = 0,
    next = 0;
  const globals = {
    window: browser,
    document: page,
    navigator: { getGamepads: () => [null, pad] },
    localStorage: denied
      ? null
      : { getItem: (k: string) => data.get(k), setItem: (k: string, value: string) => data.set(k, value) },
    requestAnimationFrame: (cb: FrameRequestCallback) => {
      callbacks.set(++next, cb);
      return next;
    },
    cancelAnimationFrame: (n: number) => callbacks.delete(n),
    HTMLSelectElement: class {},
    Image: class {},
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
  };
  const restore: (() => void)[] = [];
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    restore.push(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  t.mock.method(Math, "random", () => 0.37);
  const root = { querySelector: () => null, focus: () => {} } as unknown as HTMLElement;
  const canvas = {
    clientWidth: 0,
    clientHeight: 0,
    getContext: () => ({ setTransform() {} }),
  } as unknown as HTMLCanvasElement;
  let view = initial();
  const connect = () =>
    controller(root, canvas, (state) => {
      view = state;
    });
  let driver = connect();
  t.after(() => {
    try {
      driver.dispose();
    } finally {
      for (const reset of restore) reset();
    }
  });
  function tick(n = 1) {
    for (let i = 0; i < n; i++) {
      time += 50;
      const pending = [...callbacks.values()];
      callbacks.clear();
      for (const fn of pending) fn(time);
    }
  }
  function key(code: string, repeat = false) {
    browser.dispatchEvent(Object.assign(new Event("keydown"), { code, repeat }));
  }
  function until(fn: () => boolean) {
    for (let i = 0; i < 650 && !fn(); i++) tick();
    assert(fn(), "event not reached: " + String(fn));
  }
  return {
    act: (cmd: Parameters<typeof driver.act>[0], index?: number) => driver.act(cmd, index),
    get view() {
      return view;
    },
    tick,
    key,
    until,
    pad,
    page,
    browser,
    reload() {
      driver.dispose();
      assert.equal(callbacks.size, 0);
      driver = connect();
    },
  };
}

test("only Millstadt vehicles are playable, and every other rig is available in Quick Race", () => {
  const own = Object.keys(fleet).filter((key) => fleet[key as keyof typeof fleet][0] === "Millstadt EMS");
  assert.deepEqual(new Set(own), new Set(garage));
  assert.deepEqual(new Set(Object.keys(fleet).filter((k) => !own.includes(k))), new Set(opponents.map((o) => o.id)));
  assert.equal(new Set(opponents.map((o) => o.id)).size, opponents.length);
  assert.deepEqual(new Set(races.map((r) => r.venue)), new Set(venues.map((_, i) => i)));
  assert.equal(venues[races[races.length - 1].venue][1], "IL 158");
});

test("invalid device data cannot select a rival, grant invalid levels or skip the cup", () => {
  assert.deepEqual(saved("{"), saved());
  assert.deepEqual(
    saved(
      JSON.stringify({
        cash: -7,
        truck: 999,
        round: 1.5,
        gear: 9,
        levels: [-1, 4, "3"],
        auto: "yes",
        best: [-100, 99999],
      }),
    ),
    saved(),
  );
});

test("a fresh driver can earn upgrades and finish the entire cup, with saved progress on reload", (t) => {
  const g = mount(t);
  g.act("cup");
  g.act("round", 1);
  assert.equal(g.view.mode, "cup");
  g.act("home");
  g.act("garage");
  g.act("auto");
  g.act("buy", 0);
  assert.deepEqual(g.view.p.levels, [0, 0, 0]);
  for (const [round, rival] of races.entries()) {
    g.act("truck", round % garage.length);
    g.act("gear", quarter(rival.venue) ? 2 : 0);
    for (const part of [0, 1, 2]) {
      const { cash, levels } = g.view.p;
      const cost = costs[levels[part]];
      if (cost && cash >= cost) {
        g.act("buy", part);
        assert.equal(g.view.p.cash, cash - cost);
      }
    }
    g.act("back");
    g.act("start");
    assert.equal(g.view.selected, round);
    assert.equal(g.view.venue, rival.venue);
    const bank = g.view.p.cash;
    g.until(() => g.view.hud.time >= 0.1);
    g.key("Space");
    g.until(() => g.view.hud.gear >= 2);
    g.key("KeyB");
    assert(g.view.hud.boosted);
    g.until(() => g.view.mode === "result");
    assert(g.view.hud.win, rival.id);
    assert.equal(g.view.p.cash, bank + g.view.earned);
    assert.equal(g.view.p.round, round + 1);
    assert(g.view.p.best[rival.venue] > 0);
    const profile = g.view.p;
    g.reload();
    assert.deepEqual(g.view.p, profile);
    assert.equal(g.view.mode, "home");
    g.act("garage");
  }
  assert.deepEqual(g.view.p.levels, [3, 3, 3]);
});

test("pause freezes the clock, retry resets the launch and leaving cancels the run", (t) => {
  const g = mount(t, true);
  assert(!g.view.storage);
  g.act("garage");
  g.act("truck", 1);
  g.act("back");
  g.act("start");
  g.tick(20);
  g.key("Escape");
  assert.equal(g.view.mode, "pause");
  const time = g.view.hud.time;
  g.tick(40);
  assert.equal(g.view.hud.time, time);
  g.key("Escape");
  g.tick(3);
  assert(g.view.hud.time > time);
  g.key("Space", true);
  assert(!g.view.hud.early);
  g.key("Space");
  assert(g.view.hud.early);
  g.act("pause");
  g.act("restart");
  assert(!g.view.hud.early);
  assert.equal(g.view.hud.time, -3);
  g.page.hidden = true;
  g.page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(g.view.mode, "home");
  assert.equal(g.view.p.truck, 1);
  g.act("start");
  g.tick(10);
  g.browser.dispatchEvent(new Event("pagehide"));
  assert.equal(g.view.mode, "home");
});

test("a controller can launch, shift, boost and pause in Quick Race without advancing the cup", (t) => {
  const g = mount(t);
  g.act("quick");
  g.act("opponent", -1);
  g.act("venue", 4);
  assert.equal(g.view.selected, opponents.length - 1);
  g.act("quickstart");
  const button = (index: number) => {
    g.pad.buttons[index].pressed = true;
    g.tick();
    g.pad.buttons[index].pressed = false;
    g.tick();
  };
  g.until(() => g.view.hud.time >= 0);
  button(7);
  assert.equal(g.view.hud.gear, 1);
  g.until(() => g.view.hud.ready);
  button(0);
  assert.equal(g.view.hud.perfect, 1);
  button(2);
  assert(g.view.hud.boosting);
  button(9);
  assert.equal(g.view.mode, "pause");
  button(9);
  g.until(() => g.view.mode === "result");
  assert.equal(g.view.p.round, 0);
  assert(g.view.earned > 0);
});

test("fleet viewer cycles through the whole field and keeps player and rival choices separate", (t) => {
  const g = mount(t);
  g.act("garage");
  g.act("inspect");
  for (let i = 0; i < garage.length; i++) {
    assert.equal(g.view.p.truck, i);
    g.key("ArrowRight");
  }
  g.key("ArrowRight");
  g.act("back");
  assert.equal(g.view.mode, "garage");
  const rig = g.view.p.truck;
  g.act("back");
  g.act("quick");
  g.act("inspect");
  for (let i = 0; i < opponents.length; i++) {
    assert.equal(g.view.selected, i);
    assert.equal(g.view.p.truck, rig);
    g.key("ArrowRight");
  }
  g.key("ArrowLeft");
  assert.equal(g.view.selected, opponents.length - 1);
  g.act("back");
  assert.equal(g.view.mode, "quick");
  g.act("quickstart");
  assert.equal(g.view.raceTruck, rig);
  assert.equal(g.view.mode, "race");
});
