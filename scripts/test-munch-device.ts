import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { callsigns } from "../lib/games/medic-munch/copy";
import { newGame, step } from "../lib/games/medic-munch/engine";
import { steer } from "../components/games/medic-munch/controls";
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
