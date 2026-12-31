import broadcast from './ring.mp3'
import {calls} from './calls.mjs'

// Local voice and crowd clips share a Web Audio bus with the bell and gloves.
export function createAudio() {
  let ctx, bus, noise, crowd, tape, mic, pending
  let nextCall = 0, nextCheer = 0
  function crowdNoise() {
    if (!tape || !crowd || crowd.people) return
    const [at, duration] = calls.crowd
    const people = ctx.createBufferSource(), level = ctx.createGain()
    people.buffer = tape
    people.loop = true
    people.loopStart = at
    people.loopEnd = at + duration
    people.connect(level).connect(crowd.gain)
    level.gain.value = 3.8
    track(people)
    people.start(ctx.currentTime, at)
    crowd.people = people
  }
  function cheer() {
    if (!tape || ctx.currentTime < nextCheer) return
    const src = ctx.createBufferSource(), level = ctx.createGain()
    src.buffer = tape
    src.connect(level).connect(bus)
    level.gain.value = .35
    track(src)
    src.start(ctx.currentTime, ...calls.cheer)
    nextCheer = ctx.currentTime + 4.5
  }
  function silence() {
    if (mic) mic.stop()
    mic = pending = null
    nextCall = 0
  }
  // Priority calls replace the current voice. Never stack overlapping calls.
  function announce(name, priority = false) {
    if (!ctx || !active || disposed || !calls[name]) return
    if (!priority && ctx.currentTime < nextCall) return
    if (priority) silence()
    if (!tape) { pending = name; return }
    const [offset, length] = calls[name]
    const src = ctx.createBufferSource(), level = ctx.createGain()
    src.buffer = tape
    level.gain.value = .91
    src.connect(level).connect(bus)
    mic = src
    track(src)
    const rate = name.startsWith('fighter') ? 1.09 : 1
    src.playbackRate.value = rate
    src.start(ctx.currentTime, offset, length)
    nextCall = ctx.currentTime + length/rate + 1.7
  }
  let active = true, playing = false, disposed = false;
  const voices = new Set();

  function stop() {
    silence()
    for (const voice of voices) voice.stop();
    voices.clear();
    crowd = null;
    nextCheer = 0
    if (bus) bus.gain.value = 0;
  }

  function track(voice) {
    voices.add(voice);
    voice.onended = () => voices.delete(voice);
  }

  function audience() {
    if (!ctx || ctx.state !== 'running' || !active || disposed) return;
    if (playing === !!crowd) return;
    const t = ctx.currentTime;
    if (!playing) {
      crowd.gain.gain.setTargetAtTime(0, t, .045);
      crowd.roar.stop(t + .25);
      crowd.people?.stop(t + .25)
      crowd.swell.stop(t + .25);
      crowd = null;
      return;
    }
    const roar = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    const swell = ctx.createOscillator(), depth = ctx.createGain(), gain = ctx.createGain();
    roar.buffer = noise;
    roar.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = 710;
    filter.Q.value = .9;
    // Slow shifts in the background voice band keep the crowd moving.
    swell.frequency.value = .21;
    depth.gain.value = 180;
    swell.connect(depth).connect(filter.frequency);
    gain.gain.setValueAtTime(0, t);
    gain.gain.setTargetAtTime(.105, t, .12);
    roar.connect(filter).connect(gain).connect(bus);
    track(roar);
    track(swell);
    roar.start();
    swell.start();
    crowd = { roar, swell, gain };
    crowdNoise()
  }

  function unlock() {
    if (disposed) return;
    try {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ctx = new Context();
        bus = ctx.createGain();
        bus.gain.value = active ? .65 : 0;
        bus.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 2.7), ctx.sampleRate);
        const values = noise.getChannelData(0);
        for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1;
        ctx.onstatechange = audience;
        const bytes = Uint8Array.from(atob(broadcast), c => c.charCodeAt(0))
        ctx.decodeAudioData(bytes.buffer).then(buffer => {
          if (disposed) return
          tape = buffer
          crowdNoise()
          if (pending) announce(pending, true)
        }).catch(() => {})
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      audience();
    } catch { /* Browser or embedded web view may disallow audio. */ }
  }

  function sync(enabled, inRing) {
    if (disposed) return;
    playing = !!inRing;
    if (active !== !!enabled) {
      active = !!enabled;
      if (!active) stop();
      else if (bus) bus.gain.value = .65;
    }
    audience();
  }

  // Positive pitch is an oscillator. Noise uses a moving bandpass at the
  // given center frequency to distinguish glove swishes from canvas thumps.
  function voice(hz, to, level, seconds, delay = 0, attack = .003, hiss = false) {
    const t = ctx.currentTime + delay;
    const src = hiss ? ctx.createBufferSource() : ctx.createOscillator();
    const node = hiss ? ctx.createBiquadFilter() : src;
    if (hiss) {
      src.buffer = noise;
      node.type = 'bandpass';
      node.Q.value = .8;
      src.connect(node);
    }
    node.frequency.setValueAtTime(hz, t);
    node.frequency.exponentialRampToValueAtTime(to, t + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, t + seconds);
    node.connect(gain).connect(bus);
    track(src);
    src.start(t, ...(hiss ? [Math.random() * .4] : []));
    src.stop(t + seconds + .01);
  }
  const air = (hz, to, volume, length, delay, attack) =>
    voice(hz, to, volume, length, delay, attack, true);

  function play(type) {
    if (!active || disposed || !ctx || ctx.state !== 'running') return;
    if (['power', 'down', 'cheer', 'end'].includes(type)) cheer()
    switch (type) {
      case 'bell':
        // The detuned pair gives the brass ring a beating, wavering tail.
        air(4000, 1800, .4, .08);
        voice(897, 896, .11, 1.6);
        voice(902, 900, .09, 1.4);
        voice(1583, 1583, .08, .95);
        voice(2539, 2539, .045, .54);
        break;
      case 'swing': air(480, 2200, .22, .16, 0, .052); break;
      case 'evade': air(2200, 350, .28, .24, 0, .044); break;
      case 'guard':
        air(730, 340, .38, .14);
        voice(151, 89, .13, .12);
        break;
      case 'hit': case 'counter': case 'power': {
        const heavy = type === 'power';
        const pitch = .92 + Math.random() * .16;
        air(3100, 510, .48, .13);
        voice(210 * pitch, heavy ? 44 : 69, heavy ? .35 : .24, heavy ? .29 : .16);
        if (type !== 'hit') air(510, 1010, heavy ? .48 : .32, 1.03, .08, .18);
        break;
      }
      case 'down':
        voice(113, 41, .27, .34, .18);
        air(680, 270, .49, .27, .18);
        air(490, 930, .47, 2.2, .06, .28);
        break;
      case 'count': air(1630, 700, .34, .08); voice(340, 166, .12, .11); break;
      case 'rise': case 'cheer': case 'end':
        air(510, 1030, .56, 2.1, 0, .24);
        voice(1240, 1630, .028, .52, .16, .125);
        break;
      case 'ready': voice(450, 1540, .1, .4, .09, .08); break;
      case 'select': voice(540, 870, .09, .094); break;
    }
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    stop();
    if (ctx) {
      ctx.onstatechange = null;
      ctx.close().catch(() => {});
    }
    ctx = bus = noise = null;
  }
  return { unlock, sync, play, announce, silence, destroy };
}
