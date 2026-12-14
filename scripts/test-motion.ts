import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test, type TestContext } from "node:test";
import { createMotionLoop, isPrimaryPointer, isTap, observeInView, type MotionFrame } from "../lib/motion";
import { passArt } from "../components/drive-by/art";
import { choosePass, type VariantId } from "../components/drive-by/passes";

function mockGlobal(t: TestContext, name: string, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original);
    else Reflect.deleteProperty(globalThis, name);
  });
}

function browser(t: TestContext) {
  const page = Object.assign(new EventTarget(), { hidden: false });
  const media = Object.assign(new EventTarget(), { matches: false });
  const pending = new Map<number, FrameRequestCallback>();
  let id = 0;
  mockGlobal(t, "document", page);
  mockGlobal(t, "window", {
    matchMedia: () => media,
    requestAnimationFrame(callback: FrameRequestCallback) { pending.set(id, callback); return id++; },
    cancelAnimationFrame(token: number) { pending.delete(token); },
  });
  return {
    pending,
    hidden(value: boolean) { page.hidden = value; page.dispatchEvent(new Event("visibilitychange")); },
    reduced(value: boolean) { media.matches = value; media.dispatchEvent(new Event("change")); },
    step(now: number) {
      const callbacks = Array.from(pending.values());
      pending.clear();
      for (const callback of callbacks) callback(now);
    },
  };
}

test("visibility, user pause and reduced motion stop frames independently and preserve elapsed time", t => {
  const scene = browser(t);
  const samples: MotionFrame[] = [];
  const loop = createMotionLoop(frame => samples.push(frame));
  scene.hidden(true);
  assert.equal(scene.pending.size, 0); // The first browser token can be zero.
  scene.hidden(false);
  loop.resume();
  assert.equal(scene.pending.size, 1);
  scene.step(100);
  scene.step(125);
  scene.hidden(true);
  loop.pause();
  scene.hidden(false);
  assert.equal(scene.pending.size, 0);
  scene.reduced(true);
  loop.resume();
  assert.equal(scene.pending.size, 0);
  scene.reduced(false);
  scene.step(10000);
  scene.step(10020);
  assert.deepEqual(samples.map(({ elapsed, delta }) => [elapsed, delta]), [[0, 0], [25, 25], [25, 0], [45, 20]]);
  loop.dispose();
  scene.reduced(true);
  scene.reduced(false);
  loop.resume();
  assert.equal(scene.pending.size, 0);
});

test("an opt-in game clock can run with still art and dispose from inside its last frame", t => {
  const scene = browser(t);
  scene.reduced(true);
  const loop = createMotionLoop(() => loop.dispose(), { respectReducedMotion: false, paused: true });
  assert.equal(scene.pending.size, 0);
  loop.resume();
  assert.equal(scene.pending.size, 1);
  scene.step(100);
  assert.equal(scene.pending.size, 0);
});

test("in-view observation respects the footer threshold and ignores late callbacks", t => {
  let emit: (ratio: number) => void = () => {};
  let disconnected = false;
  mockGlobal(t, "IntersectionObserver", class {
    constructor(notify: (entries: Partial<IntersectionObserverEntry>[]) => void) {
      emit = ratio => notify([{ isIntersecting: true, intersectionRatio: ratio }]);
    }
    observe() {}
    disconnect() { disconnected = true; }
  });
  const seen: boolean[] = [];
  const stop = observeInView({} as Element, value => seen.push(value), "0px", .5);
  emit(.42); emit(.5);
  stop();
  emit(.2);
  assert.deepEqual(seen, [false, true]);
  assert.equal(disconnected, true);
});

test("tap slop follows the device input and rejects a different finger or secondary button", () => {
  const start = { clientX: 0, clientY: 0, pointerId: 2 };
  const end = { ...start, clientY: 12 };
  assert.equal(isTap({ ...start, pointerType: "mouse" }, end), false);
  assert.equal(isTap({ ...start, pointerType: "touch" }, end), true);
  assert.equal(isTap(start, { ...start, pointerId: 3 }), false);
  assert.equal(isPrimaryPointer({ button: 2 }), false);
  assert.equal(isPrimaryPointer({ button: 0, isPrimary: false }), false);
});

test("all winter convoy, follower and rider artwork is present, including both roof variants", t => {
  const location = { search: "" };
  mockGlobal(t, "window", { location });
  for (const variant of ["classic", "chaos", "roof", "roof2", "reindeer"] as const) {
    for (const seat of ["drive", "sleigh"]) {
      for (const follower of ["ladder", "engine"]) {
        location.search = "?preview=ve&driveby-variant=" + variant + "&driveby-follower=" + follower + "&driveby-mylie=" + seat;
        const pass = choosePass(1, null, new Set());
        assert.ok(pass);
        assert.equal(pass.variant, variant === "roof2" ? "roof" : variant);
        if (variant === "roof2") assert.equal(pass.version, 2);
        if (variant === "classic") assert.equal(pass.follower, follower);
        if (variant === "classic" || variant === "chaos") assert.equal(pass.mylie, seat);
        for (const file of passArt(pass)) assert.ok(existsSync("public" + file), file);
      }
    }
  }
  location.search = "";
  const broken = new Set<VariantId>(["roof", "reindeer"]);
  assert.equal(choosePass(2, "classic", broken)?.variant, "chaos");
});
