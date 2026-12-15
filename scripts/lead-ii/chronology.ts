import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { Screen } from "@/components/lounge/games/lead-ii/Sweep";
import { DX, HZ, SIZE, scale } from "@/components/lounge/games/lead-ii/monitorSignal";
import { acquireStrip } from "@/components/lounge/games/lead-ii/paperData";
import { act, advance, createPatient, SETTINGS } from "@/lib/lounge/games/lead-ii/patient";

const live = { lead: "II", gain: 10, frozen: false } as const;
const height = 200;
const baseline = 16 + (height - 16) / 2;

function pixelDensity(t: TestContext) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { devicePixelRatio: 2 } });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  });
}

// Keep the actual canvas path and model erasure at sample centers. This
// detects old ink in the writing gap as well as reversed or joined sweeps.
function recording(width: number) {
  const plotted = new Map<number, number>();
  const chevrons: number[] = [];
  let path: [number, number][] = [];
  let edge: number | null = null;
  const ctx = {
    canvas: {
      // Reassigning the canvas width resets the complete backing store,
      // including any samples that no longer fit after a rotation.
      pixels: 0, height: 0, getContext: () => ctx,
      get width() { return this.pixels; },
      set width(value: number) { this.pixels = value; plotted.clear(); chevrons.length = 0; },
    },
    lineWidth: 0,
    setTransform() {},
    beginPath() { path = []; },
    moveTo(x: number, y: number) { path.push([x, y]); },
    lineTo(x: number, y: number) { path.push([x, y]); },
    fill() { chevrons.push(path[1][0]); },
    clearRect(x: number, _y: number, w: number) {
      const first = Math.ceil((x - 1e-7) / DX);
      const last = Math.ceil((x + w - 1e-7) / DX);
      for (let i = first; i < last; i++) plotted.delete(i);
      if (w >= width) chevrons.length = 0;
    },
    stroke() {
      if (this.lineWidth > 2) return; // Ignore the same stroke's glow.
      let previous: number | undefined;
      for (const [x, y] of path) {
        const index = Math.round(x / DX);
        assert.ok(Math.abs(x - index * DX) < 1e-7);
        if (previous !== undefined) assert.equal(index, previous + 1);
        plotted.set(index, y);
        previous = index;
      }
    },
  };
  const scope = new Screen(ctx.canvas as unknown as HTMLCanvasElement, true, undefined, x => { edge = x; });
  scope.resize(width, height);
  return { scope, plotted, chevrons, edge: () => edge };
}

test("Call 12 • delayed frames, fractional canvas widths and ring wrap preserve every visible sample in forward time", t => {
  pixelDensity(t);
  const patient = act(createPatient(27, "12"), "connect");
  for (const width of [230.3, 390, 1106.375]) {
    const { scope, plotted, edge } = recording(width);
    const count = Math.floor(width / DX);
    const gap = Math.round(36 / DX);
    const advances = [1, 3, 4, 5, 87, 75, 15, 113, 90, 43];
    for (let i = 0, n = 0; i < SIZE + 6 * HZ; i += advances[n++ % advances.length]) {
      scope.frame({ ...patient, time: i / HZ }, live);
      const { head, mv } = scope.ring;
      const first = Math.max(0, head - count + gap + 1);
      assert.equal(plotted.size, head - first + 1);
      assert.ok(Math.abs(edge()! - ((head + gap / 2) % count) * DX) < 1e-6);
      for (let j = first; j <= head; j++) {
        const y = baseline - mv[j % SIZE] * scale();
        assert.equal(plotted.get(j % count), y);
      }
    }
    scope.reset();
    assert.equal(edge(), null);
  }
});

test("Held Lab and frozen Monitor captures reflow oldest to newest and match printed samples across rotation", t => {
  pixelDensity(t);
  const patient = advance(createPatient(1, undefined, "electrolyte.hyperk-progression"), 13.8);
  for (const study of [true, false]) {
    const { scope, plotted, edge } = recording(390);
    scope.frame({ ...patient, time: 12 }, live);
    scope.frame(patient, live);
    assert.ok(edge()! > 100 && edge()! < 280);
    if (study) scope.hold();
    else scope.frame(patient, { ...live, frozen: true });
    const paper = acquireStrip(scope.strip(12)).traces[0].points;
    for (const width of [390, 844, 230.3, 390]) {
      scope.resize(width, height);
      const count = Math.floor(width / DX) - Math.ceil(25 / DX);
      const visible = paper.slice(-count);
      assert.equal(edge(), null);
      assert.equal(plotted.size, count);
      assert.deepEqual([...plotted.keys()], visible.map((_, n) => n));
      visible.forEach(({ t, mv }, i) => {
        if (i) assert.ok(Math.abs(t - visible[i-1].t - 1 / HZ) < 1e-7);
        assert.equal(plotted.get(i), baseline - mv * scale());
      });
    }
    scope.frame(advance(patient, .08), live);
    assert.ok(edge() != null);
  }
});

test("A synchronized delivery retains only its own marker after automatic sync reset, freeze and resize", t => {
  pixelDensity(t);
  for (const seed of [1, 2]) {
    const { scope, chevrons } = recording(844);
    const patient = createPatient(seed, undefined, "electrolyte.hyperk-peaked-t");
    const ready = advance(act(act(patient, "sync"), "charge"), SETTINGS.chargeSec);
    scope.frame(ready, live);
    assert.ok(chevrons.length > 1);
    const waiting = act(ready, "shock");
    const trigger = waiting.effect!.trigger;
    scope.frame(waiting, live);
    const fired = advance(waiting, trigger - waiting.time + .08);
    assert.equal(fired.sync, false);
    const expected = Math.ceil(trigger * HZ - 1e-7) * DX;
    scope.frame(fired, live);
    assert.deepEqual(chevrons, [expected]);
    scope.hold();
    scope.resize(1024, height);
    assert.deepEqual(chevrons, [expected]);
  }
});
