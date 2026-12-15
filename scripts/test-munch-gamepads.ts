import { test } from "node:test";
import assert from "node:assert/strict";
import { Gamepads, type Pad, type PadUI } from "../components/games/medic-munch/gamepads";

function pad(pressed: number[] = [], axes = [0, 0, 0, 0], index = 0): Pad {
  return {
    id: "Standard", mapping: "standard", connected: true, index, axes,
    buttons: Array.from({ length: 16 }, (_, n) => ({
      pressed: pressed.includes(n), touched: pressed.includes(n), value: Number(pressed.includes(n)),
    })),
  };
}

function reader(store = new Map<string, string>()) {
  let ui: PadUI = { status: "waiting" };
  const pads = new Gamepads({
    get: key => store.get(key) ?? null,
    set(key, value) {
      if (value === null) store.delete(key);
      else store.set(key, value);
    },
  }, value => { ui = value; });
  return { pads, ui: () => ui, store };
}

test("both sticks and the D-pad steer in all four directions", () => {
  const { pads } = reader();
  for (const [dir, button, x, y] of [
    ["up", 12, 0, -1], ["right", 15, 1, 0], ["down", 13, 0, 1], ["left", 14, -1, 0],
  ] as const) {
    for (const input of [pad([button]), pad([], [x, y, 0, 0]), pad([], [0, 0, x, y])]) {
      assert.equal(pads.read([input], true).turn, dir);
      assert.equal(pads.read([input], true).turn, undefined);
      pads.read([pad()], true);
    }
  }
});

test("stick drift and small changes near a diagonal do not trigger extra turns", () => {
  const { pads } = reader();
  const turn = (x: number, y: number) => pads.read([pad([], [x, y])], true).turn;
  assert.equal(turn(0.2, -0.2), undefined);
  assert.equal(turn(0.8, 0.3), "right");
  assert.equal(turn(0.7, 0.74), undefined);
  assert.equal(turn(0.35, 0.35), undefined);
  assert.equal(turn(0.65, 0.66), undefined);
  assert.equal(turn(0.2, 0.9), "down");
  assert.equal(turn(0.02, 0.01), undefined);
  assert.equal(turn(0, 0.9), "down");
});

test("a new D-pad turn wins once and a held diagonal never alternates", () => {
  for (const [first, next, direction] of [[12, 15, "right"], [15, 12, "up"]] as const) {
    const { pads } = reader();
    pads.read([pad([first])], true);
    const diagonal = pad([first, next]);
    assert.equal(pads.read([diagonal], true).turn, direction);
    for (let n = 0; n < 8; n++) assert.equal(pads.read([diagonal], true).turn, undefined);
    assert.equal(pads.read([pad([next])], true).turn, undefined);
  }
});

test("confirm, start, back and mute fire only on a new press across screen changes", () => {
  const { pads } = reader();
  for (const [button, action] of [[0, "confirm"], [9, "start"], [1, "back"], [2, "mute"]] as const) {
    const held = pad([button]);
    assert.equal(pads.read([held], false).action, action);
    for (const playing of [false, true, true, false]) assert.equal(pads.read([held], playing).action, undefined);
    pads.read([pad()], true);
    assert.equal(pads.read([held], true).action, action);
    pads.read([pad()], false);
  }
  const held = pad([9, 14]);
  assert.equal(pads.read([held], false).action, "start");
  const entered = pads.read([held], true);
  assert.equal(entered.turn, "left");
  assert.equal(entered.action, undefined);
});

test("refocusing with Start held never resumes a paused shift until the next press", () => {
  const { pads } = reader();
  pads.read([pad([12])], true);
  pads.blur();
  const held = pad([9]);
  assert.equal(pads.read([held], false).action, undefined);
  assert.equal(pads.read([held], false).action, undefined);
  pads.read([pad()], false);
  assert.equal(pads.read([held], false).action, "start");
});

test("only losing the last controller used pauses play, once, including sparse slots", () => {
  const { pads, ui } = reader();
  const second = pad([], undefined, 1);
  pads.read([null, second], true);
  assert.equal(ui().status, "ready");
  assert.equal(pads.read([], true).action, undefined);
  assert.equal(pads.read([pad([12]), second], true).turn, "up");
  assert.equal(pads.read([pad(), pad([13], undefined, 1)], true).turn, "down");
  assert.equal(pads.read([null, second], true).action, undefined);
  assert.equal(pads.read([null, { ...second, connected: false }], true).action, "lost");
  assert.equal(ui().status, "lost");
  assert.equal(pads.read([], true).action, undefined);
  assert.equal(pads.read([pad([9])], false).action, "start");
  assert.equal(ui().status, "ready");
  assert.equal(pads.read([], false).action, undefined);
});

test("an arcade stick learns custom axes and buttons on release, persists by model and resets", () => {
  const stick = (y = 0, buttons: number[] = []): Pad => ({
    ...pad(buttons, [0, 0, y]), id: "Arcade", mapping: "",
  });
  const { pads, store, ui } = reader();
  const rest = stick();
  const inputs = [stick(1), stick(0, [6]), stick(-1), stick(0, [7]), stick(0, [8])];
  pads.read([rest], false);
  pads.configure();
  inputs.forEach((input, step) => {
    assert.equal(ui().step, step);
    assert.deepEqual(pads.read([input], false), {});
    assert.equal(ui().release, true);
    pads.read([input], false);
    assert.equal(ui().step, step);
    pads.read([rest], false);
  });
  assert.equal(ui().status, "custom");
  assert.equal(ui().step, undefined);
  assert.equal(store.size, 1);
  const reloaded = reader(store);
  reloaded.pads.read([{ ...rest, id: "Different model" }], false);
  assert.equal(reloaded.ui().status, "ready");
  reloaded.pads.read([rest], false);
  assert.equal(reloaded.ui().status, "custom");
  inputs.forEach((input, i) => {
    const event = reloaded.pads.read([input], true);
    assert.equal(event.turn ?? event.action, ["up", "right", "down", "left", "confirm"][i]);
    reloaded.pads.read([rest], true);
  });
  reloaded.pads.cancel(true);
  assert.equal(reloaded.ui().status, "ready");
  assert.equal(store.size, 0);
  assert.equal(reloaded.pads.read([inputs[4]], false).action, undefined);
  assert.equal(reloaded.pads.read([stick(0, [0])], false).action, "confirm");
});

test("a saved two-axis stick keeps the same dead zone and trigger after reconnecting", () => {
  const { pads, store } = reader();
  const stick = (x = 0, y = 0, buttons: number[] = []) => pad(buttons, [x, y]);
  pads.read([stick()], false);
  pads.configure();
  for (const input of [stick(0, -1), stick(1), stick(0, 1), stick(-1), stick(0, 0, [6])]) {
    pads.read([input], false);
    pads.read([stick()], false);
  }
  const next = reader(store);
  assert.equal(next.pads.read([stick(0, 0, [6])], false).action, "confirm");
  assert.equal(next.ui().status, "custom");
  assert.equal(next.pads.read([stick(.26)], true).turn, undefined);
  assert.equal(next.pads.read([stick(.55)], true).turn, "right");
  assert.equal(next.pads.read([stick(0, -.35)], true).turn, undefined);
  assert.equal(next.pads.read([stick(0, -.72)], true).turn, "up");
});

test("a POV hat can map four directions to distinct values on one axis", () => {
  const { pads } = reader();
  const hat = (value = 3.28, buttons: number[] = []): Pad => ({
    ...pad(buttons, [0, 0, 0, value]), id: "POV hat", mapping: "",
  });
  const positions = [-1, -0.43, 0.14, 0.71];
  pads.read([hat()], false);
  pads.configure();
  for (const input of [...positions.map(value => hat(value)), hat(undefined, [4])]) {
    pads.read([input], false);
    pads.read([hat()], false);
  }
  assert.deepEqual(positions.map(value => pads.read([hat(value)], true).turn),
    ["up", "right", "down", "left"]);
});

test("missing or denied browser access disables polling and pauses an active controller once", t => {
  const api: { getGamepads?: () => Pad[] } = {};
  for (const [key, value] of Object.entries({ navigator: api, document: { hidden: false, hasFocus: () => true } })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  const missing = reader();
  assert.equal(missing.pads.poll(false).action, undefined);
  assert.equal(missing.ui().status, "unavailable");
  const { pads, ui } = reader();
  pads.read([pad([15])], true);
  let calls = 0;
  api.getGamepads = () => { calls++; throw new Error("denied"); };
  assert.equal(pads.poll(true).action, "lost");
  assert.equal(ui().status, "unavailable");
  assert.equal(pads.poll(true).action, undefined);
  assert.equal(calls, 1);
});
