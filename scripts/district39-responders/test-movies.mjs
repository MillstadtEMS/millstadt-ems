import test from "node:test";
import assert from "node:assert/strict";
import { MOVIES, phase, sceneClock } from "../../public/games/district39-responders/timeline.mjs";
import { score } from "../../public/games/district39-responders/sound.mjs";
import { bayData } from "../../public/games/district39-responders/station-data.mjs";
import { quartersData } from "../../public/games/district39-responders/quarters-data.mjs";
import { inflateSync } from "node:zlib";

test("Each station duty has a longer timeline, synchronized audio and distinct action cues", () => {
  const source = Float32Array.from({ length: 168000 }, (_, i) => 0.25 * Math.sin(i * 0.027));
  assert.equal(Object.keys(MOVIES).length, 12);
  for (const [task, [duration, ...stages]] of Object.entries(MOVIES)) {
    assert(duration >= 13);
    assert.equal(stages[0][0], 0);
    assert(stages.length >= 4);
    stages.forEach(([at, text], i) => {
      assert(at < 1 && (!i || at > stages[i - 1][0]));
      assert.equal(phase(task, at), text);
    });
    const audio = score(source, task);
    assert.equal(audio.length, duration * 24000);
    assert(audio.every(Number.isFinite));
    assert.deepEqual(audio.slice(-19200), source.slice(-19200));
  }
  assert.equal(MOVIES.trash[0], 22);
  assert.match(phase("trash", 0.45), /lid/);
  assert.match(phase("trash", 0.94), /liner/);
});
test("Only the rendering callback uses the cinematic timeline, including a normal-length result", () => {
  const queue = [];
  const schedule = (cb) => queue.push(cb);
  const view = { requestAnimationFrame: schedule };
  const root = { isConnected: true, dataset: { mode: "movie" } };
  const clock = sceneClock(view, root, 22);
  let filmTime, otherTime;
  const game = (now) => {
    clock.rendering();
    filmTime = now;
  };
  function tick(t) {
    view.requestAnimationFrame(game);
    view.requestAnimationFrame((now) => {
      otherTime = now;
    });
    while (queue.length) queue.shift()(t);
    assert.equal(otherTime, t);
  }
  tick(6000);
  tick(28000);
  assert.equal(filmTime, 13000);
  root.dataset.mode = "result";
  tick(29550);
  assert.equal(filmTime, 14550);
  root.dataset.mode = "board";
  tick(31000);
  assert.equal(view.requestAnimationFrame, schedule);
  assert.equal(filmTime, 31000);
  root.dataset.mode = "movie";
  sceneClock(view, root, 16).release();
  assert.equal(view.requestAnimationFrame, schedule);
});
test("First visit includes the full exported Millstadt bay and crew quarters", () => {
  for (const [data, count, panels] of [
    [bayData, 2772, 10],
    [quartersData, 1784, 12],
  ]) {
    const room = JSON.parse(inflateSync(Buffer.from(data.compressed, "base64")));
    assert.equal(
      Object.values(room.parts).reduce((n, p) => n + p.length / 16, 0),
      count,
    );
    assert.equal(room.panels.length, panels);
  }
});
