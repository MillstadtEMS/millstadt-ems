import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { connect, initial } from "../components/games/siren-run/controller";

// Exercise the real timing, controls and suspension without a browser. The
// dummy canvas accepts sprite setup, but its zero width skips frame drawing.
function mount(t: TestContext) {
  const context = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  const canvas = { getContext: () => context, clientWidth: 0, parentElement: {} };
  const doc = Object.assign(new EventTarget(), {
    documentElement: { dataset: {} },
    hidden: false,
    hasFocus: () => true,
    createElement: () => canvas,
  });
  const win = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: false }) });
  const pad = {
    connected: false,
    axes: [0, 0],
    buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })),
  };
  const saved = new Map<string, string>();
  let view = initial(),
    now = 0,
    id = 0;
  const frames = new Map<number, FrameRequestCallback>();
  const globals = {
    window: win,
    document: doc,
    navigator: { getGamepads: () => [null, pad] },
    Image: class {},
    Path2D: class {},
    HTMLElement: class {},
    HTMLButtonElement: class {},
    HTMLAnchorElement: class {},
    localStorage: { getItem: saved.get.bind(saved), setItem: saved.set.bind(saved) },
    requestAnimationFrame: (cb: FrameRequestCallback) => {
      frames.set(++id, cb);
      return id;
    },
    cancelAnimationFrame: (n: number) => frames.delete(n),
  };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  const driver = connect(canvas as unknown as HTMLCanvasElement, (next) => {
    view = next;
  });
  function frame(count = 1) {
    for (let i = 0; i < count; i++) {
      assert.equal(frames.size, 1);
      const [handle, paint] = [...frames][0];
      frames.delete(handle);
      paint((now += 60));
    }
    return view;
  }
  function key(code: string, pressed = true) {
    win.dispatchEvent(Object.assign(new Event(pressed ? "keydown" : "keyup"), { code }));
  }
  return { driver, win, doc, pad, frame, key, saved, frames };
}

test("keyboard and simultaneous touch pedals release independently, blur pauses and retry resets", (t) => {
  const { key, frame, driver, win, frames } = mount(t);
  key("Enter");
  key("ArrowRight");
  const moving = frame(27);
  assert.ok(moving.distance > 3 && moving.gas && !moving.brake);
  driver.pointer(7, "gas");
  driver.pointer(3, "brake");
  key("ArrowRight", false);
  assert.ok(frame().brake && frame().gas);
  driver.pointer(7);
  assert.ok(!frame().gas && frame().brake);
  driver.pointer(3);
  assert.ok(!frame().brake);
  key("KeyD");
  frame(5);
  win.dispatchEvent(new Event("blur"));
  const paused = frame();
  assert.equal(paused.mode, "paused");
  assert.equal(frame(20).distance, paused.distance);
  key("KeyP");
  assert.equal(frame().gas, false);
  key("Escape");
  key("KeyR");
  assert.equal(frame().distance, 0);
  assert.equal(frame().started, false);
  driver.dispose();
  assert.equal(frames.size, 0);
});

test("controller menu edges, analog pedals, stick, pause and disconnect", (t) => {
  const { pad, frame, driver } = mount(t);
  pad.connected = true;
  pad.buttons[15].pressed = true;
  assert.equal(frame(8).p.route, 1);
  pad.buttons[15].pressed = false;
  pad.buttons[0].pressed = true;
  assert.equal(frame().mode, "drive");
  pad.buttons[0].pressed = false;
  pad.buttons[7].value = 0.65;
  assert.ok(frame(30).distance > 2);
  pad.buttons[7].value = 0;
  pad.buttons[6].value = 0.8;
  assert.ok(frame().brake && !frame().gas);
  pad.buttons[6].value = 0;
  pad.axes[0] = 0.8;
  assert.ok(frame().gas && !frame().brake);
  pad.axes[0] = 0;
  pad.buttons[9].pressed = true;
  assert.equal(frame(6).mode, "paused");
  pad.buttons[9].pressed = false;
  frame();
  pad.buttons[9].pressed = true;
  assert.equal(frame().mode, "drive");
  pad.connected = false;
  assert.equal(frame().mode, "paused");
  assert.equal(frame().gamepad, false);
  driver.dispose();
});

test("leaving saves stars and best but discards the run, ignoring a held controller button until released", (t) => {
  const { driver, pad, frame, doc, win, saved } = mount(t);
  pad.connected = true;
  pad.buttons[0].pressed = true;
  const current = frame(34);
  assert.ok(current.earned > 0);
  doc.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  win.dispatchEvent(new Event("pagehide"));
  doc.hidden = false;
  const home = frame(6);
  assert.equal(home.mode, "home");
  assert.equal(home.distance, 0);
  assert.equal(home.p.stars, current.earned);
  assert.equal(home.p.best[0], current.distance);
  assert.deepEqual(JSON.parse(saved.get("mems.siren-run.v1")!), home.p);
  pad.buttons[0].pressed = false;
  frame();
  pad.buttons[0].pressed = true;
  assert.equal(frame().mode, "drive");
  assert.equal(frame().earned, 0);
  driver.dispose();
});
