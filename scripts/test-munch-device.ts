import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { callsigns } from "../lib/games/medic-munch/copy";
import { newGame, step } from "../lib/games/medic-munch/engine";
import { remoteAction, steer } from "../components/games/medic-munch/controls";
import { Locker, type Run } from "../components/games/medic-munch/device";

function cabinet(check: (box: Locker, store: Map<string, string>) => void, unavailable = false) {
  const store = new Map<string, string>();
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() {
    if (unavailable) throw new Error("unavailable");
    return {
      setItem(k: string, v: string) { store.set(k, v); },
      getItem(k: string) { return store.get(k) ?? null; },
      removeItem(k: string) { store.delete(k); },
    };
  } });
  try { check(new Locker(), store); }
  finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
}

const [first, second] = callsigns;
function finished(name: string, score: number): Run {
  const game = newGame();
  Object.assign(game, { phase: "over", score, heldBy: "nurse", ticks: 600 });
  return { id: randomUUID(), name, game };
}

test("one public checkpoint survives a reload with its original callsign and dialogue", () => cabinet((box, store) => {
  const run = { game: newGame(), id: randomUUID(), name: first, quip: 3 };
  for (let i = 0; i < 90; i++) step(run.game);
  box.checkpoint(run);
  const stale = box.snapshot()!;
  box.set("mute", "1");
  box.set("name", second);
  for (let i = 0; i < 120; i++) step(run.game);
  box.checkpoint(run);
  box.checkpoint(stale);
  const reloaded = new Locker();
  assert.equal(reloaded.get("mute"), "1");
  assert.equal(reloaded.get("name"), second);
  const saved = reloaded.snapshot()!;
  assert.equal(saved.game.ticks, 210);
  assert.equal(saved.name, first);
  assert.equal(saved.quip, 3);
  for (let i = 0; i < 5000 && run.game.phase !== "over"; i++) step(run.game);
  assert.equal(run.game.phase, "over");
  box.finish(run);
  box.checkpoint(saved);
  assert.equal(reloaded.snapshot(), null);
  assert.equal(reloaded.boards(first).week.scores[0].name, first);
  assert.equal(reloaded.boards(first).all.myBest, run.game.score);
  assert.ok([...store.keys()].every(k => k.startsWith("public:medic-munch:")));
}));

test("callsign bests sort and roll over separately from all time, without storing every run", () => cabinet((box, store) => {
  assert.ok(callsigns.length > 1);
  assert.equal(new Set(callsigns).size, callsigns.length);
  box.finish(finished(first, 500));
  box.finish(finished(second, 600));
  for (let i = 0; i < 100; i++) box.finish(finished(first, 10));
  assert.ok(store.size < 6);
  const boards = new Locker().boards(first);
  assert.equal(boards.week.myBest, 500);
  assert.deepEqual(boards.all.scores.map(s => [s.name, s.me, s.score]), [[second, false, 600], [first, true, 500]]);
  const key = "records:" + first;
  const data = JSON.parse(box.get(key)!);
  data.monday -= 7 * 86400000;
  box.set(key, JSON.stringify(data));
  assert.equal(box.boards(first).week.myBest, 0);
  box.finish(finished(first, 250));
  assert.equal(box.boards(first).week.myBest, 250);
  assert.equal(box.boards(first).all.myBest, 500);
}));

test("custom text, malformed snapshots and impossible records are ignored", () => cabinet(box => {
  box.set("name", "Some Person");
  assert.equal(box.get("name"), null);
  box.finish(finished("Some Person", 550));
  box.finish(finished(first, 400000));
  box.set("records:" + first, "{");
  box.set("records:" + second, JSON.stringify({ all: finished(second, 410) }));
  assert.deepEqual(box.boards(first).all, { scores: [], myBest: 0 });
  const run = { id: randomUUID(), name: first, game: newGame(), quip: -1 };
  box.set("shift", JSON.stringify({ ...run, name: "Someone else" }));
  assert.equal(box.snapshot(), null);
  box.set("shift", JSON.stringify(run));
  assert.equal(box.snapshot()?.quip, undefined);
  box.set("shift", "}");
  assert.equal(box.snapshot(), null);
}));

test("a blocked storage API keeps the game and boards usable in this tab", () => cabinet(box => {
  box.finish(finished(first, 120));
  assert.equal(box.failed, true);
  assert.equal(box.boards(first).week.myBest, 120);
}, true));

test("all four arrows and WASD turn without page scrolling, then release on exit", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  const keyboard = new EventTarget();
  const turns: string[] = [];
  const press = (key: string, ctrlKey = false) => {
    const event = Object.assign(new Event("keydown", { cancelable: true }), { key, ctrlKey });
    keyboard.dispatchEvent(event);
    return event.defaultPrevented;
  };
  Object.defineProperty(globalThis, "window", { value: keyboard, configurable: true });
  try {
    const release = steer(new EventTarget() as HTMLElement, d => turns.push(d), () => {}, () => {}, () => {});
    for (const key of ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"]) {
      assert.equal(press(key), true, key);
    }
    assert.equal(press("w", true), false);
    release();
    assert.equal(press("ArrowDown"), false);
    assert.deepEqual(turns, Array(3).fill(["up", "left", "down", "right"]).flat());
  } finally {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("remote menu actions respect focused controls, repeats, modifiers and system keys", () => {
  const action = (key: string, rest: Partial<KeyboardEvent> = {}) =>
    remoteAction({ key, ...rest } as KeyboardEvent);
  for (const key of ["OK", "Enter", "NumpadEnter", "Select", "Accept", "DPAD_CENTER"]) {
    assert.equal(action(key), "confirm");
    assert.equal(action(key, { repeat: true }), undefined);
  }
  for (const key of ["Pause", "MediaPlayPause", "MediaPause", "p"]) assert.equal(action(key), "pause");
  for (const key of ["Escape", "Back", "BrowserBack"]) assert.equal(action(key), "back");
  for (const keyCode of [461, 10009]) assert.equal(action("Unidentified", { keyCode }), "back");
  assert.equal(action("", { code: "Enter" }), "confirm");
  assert.equal(action("", { keyCode: 10252 }), "pause");
  assert.equal(action("MediaPlayPause", { repeat: true }), undefined);
  assert.equal(action("Enter", { altKey: true }), undefined);
  assert.equal(action("Enter", { isComposing: true }), undefined);
  assert.equal(action("Escape", { defaultPrevented: true }), undefined);
  for (const key of ["AudioVolumeMute", "MediaTrackNext", "Home", "Tab", "Backspace"]) {
    assert.equal(action(key, { keyCode: 13 }), undefined);
  }
  for (const tag of ["button", "a[href]", "input", "select", "textarea"]) {
    const target = Object.assign(new EventTarget(), {
      closest: (selector: string) => selector.split(",").includes(tag) ? target : null,
    });
    assert.equal(action("Enter", { target }), undefined);
    assert.equal(action("Select", { target }), undefined);
  }
});

test("TV D-pad, OK, pause and back work during play without commandeering unrelated keys", t => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  const remote = new EventTarget();
  Object.defineProperty(globalThis, "window", { value: remote, configurable: true });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  });
  const seen: string[] = [];
  const release = steer(new EventTarget() as HTMLElement, d => seen.push(d),
    () => seen.push("skip"), () => seen.push("pause"), () => seen.push("mute"),
    () => seen.push("wake"), () => seen.push("confirm"));
  const send = (key: string, rest: Partial<KeyboardEvent> = {}) => {
    const event = Object.assign(new Event("keydown", { cancelable: true }), { key, ...rest });
    remote.dispatchEvent(event);
    return event.defaultPrevented;
  };
  for (const key of ["DPadUp", "DPAD_LEFT", "Down", "DPad-Right"]) assert.ok(send(key));
  for (const keyCode of [38, 37, 40, 39]) assert.ok(send("Unidentified", { keyCode }));
  assert.deepEqual(seen.splice(0), Array(2).fill(["wake","up","wake","left","wake","down","wake","right"]).flat());
  for (const key of ["OK", "Select", "Enter", " ", "MediaPlayPause", "Back", "M"]) {
    assert.ok(send(key));
    assert.ok(send(key, { repeat: true }));
  }
  assert.deepEqual(seen.splice(0), ["confirm","confirm","confirm","skip","pause","pause","mute"]);
  assert.ok(send("Unidentified", { keyCode: 13 }));
  assert.ok(send("Unidentified", { keyCode: 179 }));
  assert.ok(send("Unidentified", { keyCode: 10009 }));
  assert.deepEqual(seen.splice(0), ["confirm","pause","pause"]);
  for (const key of ["AudioVolumeUp","AudioVolumeDown","AudioVolumeMute","MediaStop","MediaTrackPrevious","Home","Tab"]) {
    assert.equal(send(key), false);
  }
  assert.equal(send("ArrowLeft", { altKey: true }), false);
  assert.equal(send("Enter", { metaKey: true }), false);
  release();
  assert.equal(send("OK"), false);
  assert.equal(send("MediaPlayPause"), false);
  assert.deepEqual(seen, []);
});
