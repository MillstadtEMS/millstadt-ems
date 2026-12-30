// All sound effects are generated locally. The three powertrains have
// separate firing rates, exhaust overtones, shift points and air horns.
const rigs = {
  ems: {
    idle: 690,
    max: 3250,
    cylinders: 8,
    shifts: [7, 14, 21, 29, 37],
    horn: [305, 385],
    exhaust: [0, 0.83, 0.78, 0.44, 0.15, 0.26, 0.16, 0.07, 0.14, 0.045, 0.08],
  },
  fire: {
    idle: 610,
    max: 2390,
    cylinders: 6,
    shifts: [5, 10, 17, 24, 33],
    horn: [222, 279],
    exhaust: [0, 0.94, 0.76, 0.87, 0.29, 0.39, 0.21, 0.13, 0.17, 0.11, 0.09, 0.07, 0.07],
  },
  police: {
    idle: 760,
    max: 5880,
    cylinders: 6,
    shifts: [9, 17, 26, 34, 42],
    horn: [405, 490],
    exhaust: [0, 0.78, 0.63, 0.27, 0.21, 0.07, 0.11, 0.04, 0.04],
  },
};
const clamp = (n) => Math.min(1, Math.max(0, n));

export function makeSound() {
  let ctx, master, noise, hornWave, motor;
  let muted = false,
    disposed = false;
  const voices = new Set();
  const wave = (values) => ctx.createPeriodicWave(new Float32Array(values.length), Float32Array.from(values));
  function volume(to, level) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(to);
    return node;
  }
  function unlock() {
    if (disposed || muted) return;
    try {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ctx = new Context();
        master = volume(ctx.destination, 0.55);
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.3), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
        hornWave = wave([0, 0.66, 0.96, 0.52, 0.37, 0.25, 0.16, 0.15, 0.08, 0.08]);
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch {
      // A browser without an audio output can still run the game.
      dispose();
    }
  }
  function mute(value) {
    muted = !!value;
    if (muted) stop();
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.01);
  }

  function pitched(output, shape, hz) {
    const source = ctx.createOscillator();
    if (typeof shape === 'string') source.type = shape;
    else source.setPeriodicWave(shape);
    source.frequency.value = hz;
    source.connect(output);
    return source;
  }
  function air(output, hz, q) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    source.connect(filter);
    filter.connect(output);
    return source;
  }
  // Short effects have a separate envelope so the finish or impact can
  // ring out when the driving loop stops at the end of a run.
  function effect(shape, hz, end, duration, level, delay = 0, hold = 0.006) {
    const start = ctx.currentTime + delay;
    const amp = volume(master, 0);
    const source = shape === 'air' ? air(amp, hz, end) : pitched(amp, shape, hz);
    if (source.frequency) {
      source.frequency.setValueAtTime(hz, start);
      source.frequency.exponentialRampToValueAtTime(end, start + duration);
    }
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(level, start + 0.005);
    amp.gain.setValueAtTime(level * 0.88, start + hold);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    voices.add(source);
    source.onended = () => {
      voices.delete(source);
      amp.disconnect();
    };
    source.start(start, shape === 'air' ? Math.random() : 0);
    source.stop(start + duration + 0.01);
  }
  function event(name) {
    if (!ctx || muted || disposed || voices.size > 16) return;
    switch (name) {
      case 'hit':
        effect('air', 930, 0.55, 0.32, 0.32);
        effect('triangle', 163, 42, 0.36, 0.31);
        effect('air', 3210, 2, 0.17, 0.12, 0.052);
        effect('sine', 410, 76, 0.16, 0.13, 0.079);
        break;
      case 'siren':
        for (const hz of (motor?.rig || rigs.ems).horn)
          effect(hornWave, hz * 1.018, hz * 0.976, 0.52, 0.126, 0, 0.34);
        effect('air', 1800, 0.84, 0.15, 0.075, 0.32);
        break;
      case 'select':
        effect('triangle', 650, 338, 0.065, 0.125);
        break;
      case 'count':
        effect('sine', 740, 738, 0.144, 0.16, 0, 0.068);
        break;
      case 'go':
        effect('triangle', 1230, 1230, 0.32, 0.165, 0, 0.18);
        break;
      case 'clear':
        effect('sine', 560, 1060, 0.16, 0.105);
        break;
      case 'kit':
        effect('triangle', 375, 1650, 0.27, 0.14, 0, 0.13);
        effect('air', 3750, 1.9, 0.21, 0.094);
        break;
      case 'streak':
        effect('sine', 970, 1750, 0.24, 0.114, 0, 0.086);
        break;
      case 'finish':
        effect('air', 1240, 0.85, 0.58, 0.12, 0, 0.1);
        effect('triangle', 440, 1520, 0.49, 0.12, 0, 0.23);
        effect('sine', 1330, 1270, 0.39, 0.095, 0.19);
        break;
    }
  }

  function start(rig) {
    const output = volume(master, 0);
    const nodes = [];
    function loop(make) {
      const gain = volume(output, 0);
      const source = make(gain);
      nodes.push(source);
      source.start();
      return { level: gain.gain, pitch: source.frequency };
    }
    const exhaust = wave(rig.exhaust);
    const engine = loop((to) => pitched(to, exhaust, 60));
    const low = loop((to) => pitched(to, exhaust, 30));
    const hiss = loop((to) => air(to, 710, 0.67));
    const wind = loop((to) => air(to, 250, 0.51));
    const tires = loop((to) => air(to, 2140, 1.36));
    const siren = loop((to) => pitched(to, wave([0, 1, 0.21, 0.105, 0.039]), 620));
    output.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    return {
      rig,
      output,
      nodes,
      engine,
      low,
      hiss,
      wind,
      tires,
      siren,
      gear: 0,
      speed: 0,
      load: 0,
      last: -1,
      began: ctx.currentTime,
    };
  }

  function drive(id, speedMps, braking, siren) {
    if (!ctx || muted || disposed || !Number.isFinite(speedMps)) return;
    const rig = rigs[id];
    if (!rig) return;
    const now = ctx.currentTime;
    if (motor?.rig !== rig) {
      stop();
      motor = start(rig);
    }
    const m = motor;
    const dt = now - m.last;
    if (dt < 0.022) return;
    const v = Math.max(0, speedMps);
    const ratio = clamp(v / 34);
    const load = braking ? 0 : clamp((v - m.speed) / (dt * 4.3));
    m.load += (load - m.load) * (1 - Math.exp(-dt * 7));
    m.speed = v;
    m.last = now;

    // Automatic downshift hysteresis keeps a steady cruise from hunting.
    const shifts = rig.shifts;
    while (m.gear < shifts.length - 1 && v > shifts[m.gear]) m.gear++;
    while (m.gear && v < shifts[m.gear - 1] - 1.6) m.gear--;
    const from = shifts[m.gear - 1] || 0;
    const fraction = clamp((v - from) / (shifts[m.gear] - from));
    const revs = (m.gear ? 0.5 + fraction * 0.5 : fraction) * (0.77 + 0.23 * m.load);
    const rpm = rig.idle + (rig.max - rig.idle) * revs;
    const fireHz = (rpm * rig.cylinders) / 120;
    const t = now - m.began;
    const rumble = 1 + 0.009 * Math.sin(27 * t) + 0.004 * Math.sin(41 * t);
    const torque = braking ? 0.44 : 0.74 + 0.44 * m.load;
    m.engine.pitch.setTargetAtTime(fireHz * rumble, now, 0.072);
    m.low.pitch.setTargetAtTime(fireHz * 0.503, now, 0.085);
    m.engine.level.setTargetAtTime(torque * (0.116 + 0.058 * revs), now, 0.07);
    m.low.level.setTargetAtTime(torque * (id === 'police' ? 0.036 : 0.068), now, 0.07);
    m.hiss.level.setTargetAtTime(0.009 + revs * (id === 'police' ? 0.026 : 0.05), now, 0.08);
    m.wind.level.setTargetAtTime(0.13 * ratio ** 2, now, 0.11);
    m.tires.level.setTargetAtTime((braking ? 0.13 : 0.017) * ratio, now, 0.05);

    // A slow wail switches to five quick yelps. Both meet at the same
    // low pitch, avoiding abrupt changes in the signal at the transition.
    const cycle = t % 10;
    const phase = cycle < 8 ? cycle / 4 : (cycle - 8) * 2.5;
    const pitch = 1010 - 395 * Math.cos(phase * 2 * Math.PI);
    m.siren.pitch.setTargetAtTime(pitch * (id === 'fire' ? 0.92 : 1), now, 0.02);
    m.siren.level.setTargetAtTime(siren ? 0.046 : 0, now, 0.073);
  }

  function stop() {
    if (!motor) return;
    const now = ctx.currentTime;
    motor.output.gain.setTargetAtTime(0, now, 0.016);
    for (const node of motor.nodes) node.stop(now + 0.1);
    motor = null;
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    for (const source of voices) source.stop();
    voices.clear();
    if (ctx) ctx.close().catch(() => {});
    ctx = master = noise = hornWave = null;
  }
  return { unlock, mute, event, drive, stop, dispose };
}
