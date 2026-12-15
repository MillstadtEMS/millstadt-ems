import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { Sound } from "../components/games/medic-munch/sound";
import { newGame, step } from "../lib/games/medic-munch/engine";

// A suspended device that only wakes on resume. Observe the graph at its
// public Web Audio boundary, including future notes already queued on mute.
class Port {
  output?: Port;
  connect(output: Port) { this.output = output; return output; }
  disconnect() { this.output = undefined; }
}

function parameter(value = 0) {
  return { value, setValueAtTime(n: number) { this.value = n; return this; } };
}

class Clip {
  samples: Float32Array;
  constructor(length: number, readonly sampleRate: number) { this.samples = new Float32Array(length); }
  getChannelData(channel: number) { assert.equal(channel, 0); return this.samples; }
  get duration() { return this.samples.length / this.sampleRate; }
}

class Note extends Port {
  buffer?: Clip;
  playbackRate = parameter(1);
  stopped = false;
  startTime = 0;
  constructor(readonly device: Device) { super(); }
  start(time = 0) {
    this.startTime = time;
    this.device.started.push(this);
  }
  stop() { this.stopped = true; }
}

class Device {
  state = "suspended";
  currentTime = 5;
  destination = new Port();
  started: Note[] = [];
  async resume() { await Promise.resolve(); this.state = "running"; }
  async close() { this.state = "closed"; }
  createBuffer(_: number, size: number, rate: number) { return new Clip(size, rate); }
  createBufferSource() { return new Note(this); }
  createGain() { return Object.assign(new Port(), { gain: parameter(1) }); }
  createDynamicsCompressor() {
    return Object.assign(new Port(), {
      threshold: parameter(), knee: parameter(), ratio: parameter(), attack: parameter(), release: parameter(),
    });
  }
}

function checkAudio(notes: Note[], device: Device) {
  assert.ok(notes.length > 1, "expected multiple notes");
  for (const note of notes) {
    assert.ok(!note.stopped && note.buffer);
    let port = note.output;
    while (port?.output) port = port.output;
    assert.equal(port, device.destination);
    const bits = note.buffer.samples;
    assert.ok(bits.every(Number.isFinite) && bits.some(n => Math.abs(n) > 0.001));
    assert.ok(note.playbackRate.value > 0 && Number.isFinite(note.playbackRate.value));
    const start = note.startTime - device.currentTime;
    assert.ok(start >= 0 && start + note.buffer.duration / note.playbackRate.value < 4);
  }
}

test("gesture wakes audio, opening and live bean sound play, mute, pause and disposal stop notes", async t => {
  const devices: Device[] = [];
  class Audio extends Device {
    constructor() { super(); devices.push(this); }
  }
  for (const [key, value] of Object.entries({ AudioContext: Audio, window: { AudioContext: Audio } })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  const sound = new Sound();
  const game = newGame();
  for (let frame = 0; frame < 240 && !game.events.includes("bean"); frame++) step(game);
  assert.ok(game.events.includes("bean"));
  sound.opening();
  sound.tick(game);
  assert.equal(devices.length, 0);

  sound.mute(true);
  await sound.wake();
  sound.opening();
  sound.tick(game);
  assert.ok(devices.every(d => d.started.length === 0));

  sound.mute(false);
  await sound.wake();
  const device = devices[0];
  assert.equal(device.state, "running");
  sound.opening();
  checkAudio(device.started, device);
  sound.silence();
  assert.ok(device.started.every(note => note.stopped));

  device.state = "suspended";
  await sound.wake();
  assert.equal(devices.length, 1);
  assert.equal(device.state, "running");
  const before = device.started.length;
  sound.tick(game);
  checkAudio(device.started.slice(before), device);
  const count = device.started.length;
  sound.mute(true);
  assert.ok(device.started.every(note => note.stopped));
  sound.opening();
  sound.tick(game);
  assert.equal(device.started.length, count);

  sound.mute(false);
  await sound.wake();
  sound.opening();
  assert.ok(device.started.length > count);
  sound.dispose();
  assert.ok(device.started.every(note => note.stopped));
  assert.equal(device.state, "closed");
});

test("a blocked preview can retry, and an interrupted or closed audio device recovers", async t => {
  let blocked = true;
  const devices: Audio[] = [];
  class Audio extends Device {
    onstatechange?: () => void;
    constructor() { super(); devices.push(this); }
    async resume() {
      if (blocked) throw new Error("Needs a gesture");
      await super.resume();
      this.onstatechange?.();
    }
  }
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { webkitAudioContext: Audio } });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  });
  const states: boolean[] = [];
  const sound = new Sound(value => states.push(value));
  sound.preview();
  await setImmediate();
  assert.equal(states.at(-1), true);
  blocked = false;
  sound.preview();
  await setImmediate();
  assert.equal(states.at(-1), false);
  const first = devices[0];
  checkAudio(first.started.filter(note => !note.stopped), first);
  first.state = "interrupted";
  first.onstatechange?.();
  assert.equal(states.at(-1), true);
  sound.wake();
  await setImmediate();
  assert.equal(states.at(-1), false);
  await first.close();
  first.onstatechange?.();
  assert.equal(states.at(-1), true);
  sound.preview();
  await setImmediate();
  assert.equal(states.at(-1), false);
  assert.equal(devices.length, 2);
  checkAudio(devices[1].started, devices[1]);
  sound.dispose();
});
