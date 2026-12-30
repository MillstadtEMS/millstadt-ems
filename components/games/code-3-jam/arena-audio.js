// Audio is embedded once at build time, including in offline cabinet copies.
// Speech is a group of independently encoded MP3s. Decode only the lines we
// need, so only the current sport and recent calls need to be in memory.
import crowdData from './stands.mp3';
import musicData from './music.mp3';
import voiceData from './crew.mp3';
import { calls } from './crew.js';

export const arenaCredit =
  "Power · AI-generated voice. Edited Freesound recordings · Football Crowd - Near miss Ooh 3 - Southampton Vs Hull at Saint Mary's Stadium.wav by Quistard (freesound.org/s/237682), CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ · Foot Stomp A.wav by patchen (freesound.org/s/20183), CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · Other crowd recordings CC0.";
const audience = {
  arena: [0.13, 19.6],
  busch: [19.86, 24.4],
  pressure: [44.39, 24.7],
  stands: [69.22, 37.4],
  boos: [106.75, 3.15],
  gasp: [110.03, 1.19],
  'gasp-short': [111.35, 1.1],
  'air-horn': [112.58, 2.055],
  chant: [114.765, 1.924],
  'chant-roar': [116.819, 4.79],
  whistle: [121.739, 1.44],
  'near-miss': [123.309, 2.85],
  groan: [126.289, 2.75],
  cheer: [129.169, 5.82],
  applause: [135.119, 10.06],
  claps: [145.309, 5.6],
  stamping: [151.039, 6.61],
  roar0: [157.779, 5.2],
  roar1: [163.109, 4.35],
  roar2: [167.589, 5.95],
  roar3: [173.669, 5.0],
  roar4: [178.799, 5.0],
  roar5: [183.929, 6.0],
  roar6: [190.059, 3.55],
  stomp: [193.739, 0.8369],
  rink: [194.706, 12.75],
  terraces: [207.586, 9.7],
  gridiron: [217.416, 11.0],
  ballpark: [228.546, 12.05],
  roar7: [240.726, 4.42],
  roar8: [245.276, 4.85],
  roar9: [250.256, 4.6],
  defense: [254.986, 3.1],
  rhythm: [258.216, 3.98],
  ovation: [262.326, 8.1],
  'boo-away': [270.556, 3.5],
  'rink-oh': [274.186, 2.86],
  'court-oh': [277.176, 1.94],
  'crowd-gasp': [279.246, 2.51],
  'goal-horn': [281.886, 3.28],
  buzzer: [285.296, 1.9],
  'whistle-two': [287.326, 1.073],
  boards: [288.529, 2.08],
  rally: [290.739, 3.21],
};
const tunes = {
  jam: [0.13, 16.0],
  ice: [16.26, 13.7],
  blitz: [30.09, 14.7],
  slugfest: [44.92, 14.3],
  organ0: [59.35, 2.38],
  organ1: [61.86, 1.95],
  organ2: [63.94, 3.93],
};
const profiles = {
  jam: {
    floor: 'arena',
    rush: 'pressure',
    roars: [3, 4, 5, 1],
    horn: 1.22,
    chants: ['defense', 'rhythm', 'chant-roar'],
  },
  ice: {
    floor: 'rink',
    rush: 'terraces',
    roars: [7, 1, 4, 2],
    horn: 0.84,
    chants: ['chant-roar', 'rhythm', 'rally'],
  },
  blitz: {
    floor: 'stands',
    rush: 'gridiron',
    roars: [8, 2, 1, 6],
    horn: 1,
    chants: ['defense', 'rally', 'rhythm'],
  },
  slugfest: {
    floor: 'ballpark',
    rush: 'busch',
    roars: [9, 2, 0, 3],
    horn: 1.12,
    chants: ['rhythm', 'chant-roar', 'rally'],
  },
};
const unit = (n) => Math.min(1, Math.max(0, Number(n) || 0));
const random = (a, b) => a + (b - a) * Math.random();
const banks = new Map(),
  clubs = new Map();
for (const clip of calls) {
  if (clip[0] === 'teams') clubs.set(clip[2], clip);
  else {
    if (!banks.has(clip[0])) banks.set(clip[0], []);
    banks.get(clip[0]).push(clip);
  }
}
const club = (name) => clubs.get(name?.replace(/–/g, '-'));
function decode(ctx, base64) {
  const bin = atob(base64),
    bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return ctx.decodeAudioData(bytes.buffer);
}
export function createArena(sport) {
  const p = profiles[sport],
    decks = new Map(),
    cache = new Map(),
    sources = new Set(),
    talking = new Set(),
    beds = [];
  const levels = { crowd: 0.8, music: 0.4, announcer: 1 };
  let ctx,
    output,
    buses,
    duck,
    stands,
    music,
    running = false,
    closed = false,
    ended = false,
    epoch = 0;
  let ticket = 0,
    priority = 0,
    until = 0,
    lastLine = '',
    nextSmall = 0,
    nextChant = 0,
    nextTune = 0,
    lastMix = -1;
  let held = null,
    heat = 0,
    base = 0.33,
    peak = 0.02,
    roarIndex = -1,
    organIndex = -1,
    organEnd = 0,
    activeMusic,
    previousCue = '',
    chantIndex = -1,
    missIndex = 0,
    whistleIndex = 0,
    gaspIndex = -1,
    lastImpact = -1,
    lastCallTime = -1;
  function gain(to, value = 1) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  }
  function ramp(param, value, at, duration) {
    param.cancelScheduledValues(at);
    param.setTargetAtTime(value, at, duration);
  }
  function drop(src) {
    src.onended = null;
    try {
      src.stop();
    } catch {
      /* already stopped */
    }
    src.disconnect();
    sources.delete(src);
    talking.delete(src);
  }
  function play(buffer, bus, cut, amp, when, rate = 1, loop = false, offset = 0, fade = 0.07) {
    const [from, duration] = cut,
      src = ctx.createBufferSource(),
      g = gain(bus, 0);
    src.buffer = buffer;
    src.playbackRate.value = rate;
    src.connect(g);
    sources.add(src);
    src.onended = () => {
      sources.delete(src);
      talking.delete(src);
      src.disconnect();
      g.disconnect();
    };
    const until = when + (duration - offset) / rate;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(amp, when + (loop ? 0.38 : 0.008));
    if (loop) {
      src.loop = true;
      src.loopStart = from;
      src.loopEnd = from + duration;
      src.start(when, from + offset);
    } else {
      g.gain.setValueAtTime(amp, Math.max(when + 0.01, until - fade));
      g.gain.linearRampToValueAtTime(0, until);
      src.start(when, from + offset, duration - offset);
      src.stop(until);
    }
    return { src, g, end: until };
  }
  function clip(k, amp, delay = 0, rate = random(0.965, 1.04), limit = Infinity, skip = 0) {
    if (!stands || !running || !levels.crowd) return;
    const [a, d] = audience[k];
    return play(
      stands,
      duck.crowd,
      [a + skip, Math.min(d - skip, limit)],
      amp,
      ctx.currentTime + delay,
      rate,
      false,
      0,
      Math.min(0.46, d * 0.18),
    );
  }
  function tune(name, level, delay = 0, limit = Infinity) {
    if (!music || !levels.music || !running) return;
    const now = ctx.currentTime;
    if (activeMusic && sources.has(activeMusic.src)) {
      const { src, g } = activeMusic;
      ramp(g.gain, 0, now, 0.034);
      src.stop(now + 0.16);
      delay = Math.max(delay, 0.16);
    }
    const [a, d] = tunes[name];
    activeMusic = play(
      music,
      duck.music,
      [a, Math.min(limit, d)],
      level,
      now + delay,
      1,
      false,
      0,
      1.05,
    );
    organEnd = activeMusic.end;
  }
  function organ() {
    organIndex = (organIndex + 1 + Math.floor(Math.random() * 2)) % 3;
    tune('organ' + organIndex, 0.72, 0.1);
  }
  function rhythm() {
    // Individually recorded stomps under a section of the clapping crowd.
    const beat = random(0.38, 0.52);
    for (let i = 0; i < 6; i++) clip('stomp', 4.6, i * beat + random(0, 0.035), random(0.81, 1.06));
    clip('claps', 0.44, 0.12, random(0.93, 1.07), 3.7);
    clip('stamping', 0.29, 0.65, 0.99, 4.7);
  }
  function chant() {
    chantIndex = (chantIndex + 1 + Math.floor(Math.random() * (p.chants.length - 1))) % p.chants.length;
    const k = p.chants[chantIndex];
    clip(k, 0.49 + heat * 0.16);
    if (k === 'rhythm') clip('claps', 0.29, 0.33);
    else if (heat > 0.48) clip('stamping', 0.31, 0.48, 1, 3.8);
  }
  function startBeds() {
    if (!running || !ctx || ended || !stands || beds.length) return;
    const layers = [
      [p.floor, base],
      [p.rush, peak],
    ];
    if (p.floor !== 'stands') layers.push(['stands', 0.13]);
    for (const [name, level] of layers) {
      const cut = audience[name];
      beds.push(
        play(
          stands,
          duck.crowd,
          cut,
          level,
          ctx.currentTime,
          random(0.961, 1.035),
          true,
          random(0, cut[1] - 0.5),
        ),
      );
    }
  }
  function mix({ closeness, late, action }) {
    if (!running || !ctx || ended) return;
    const now = ctx.currentTime;
    if (now - lastMix < 0.09) return;
    lastMix = now;
    const tight = unit(closeness),
      clock = unit(late),
      rush = unit(action);
    heat = unit(0.12 * tight + 0.46 * rush + 0.19 * clock + 0.32 * tight * clock);
    base = 0.33 + 0.21 * heat;
    peak = 0.055 + 0.72 * heat;
    if (beds.length) {
      for (const [i, vol] of [base, peak].entries()) {
        const param = beds[i].g.gain;
        ramp(param, vol, now, vol > param.value ? 0.16 : 0.94);
      }
    }
    if (now >= nextChant && rush < 0.82) {
      chant();
      nextChant = now + random(13, 25) - heat * 6;
    }
    if (now >= nextTune && now >= organEnd && rush < 0.62) {
      organ();
      nextTune = now + random(31, 62);
    }
  }
  function playCrowd(key, { away, detail, tie, play: situation }) {
    const now = ctx.currentTime;
    // Limit a burst of collisions without ever gating a score or horn.
    if (['hit', 'block', 'steal', 'save', 'miss'].includes(key)) {
      if (now - lastImpact < 0.28 && key !== 'save') return;
      lastImpact = now;
    }
    const whistle = () => clip(++whistleIndex % 2 ? 'whistle-two' : 'whistle', 0.38);
    const boo = (level, delay = 0) => clip(Math.random() < 0.5 ? 'boos' : 'boo-away', level, delay);
    const gasp = () => {
      gaspIndex = (gaspIndex + 1 + Math.floor(random(0, 2))) % 3;
      clip(['gasp', 'gasp-short', 'crowd-gasp'][gaspIndex], 0.73);
    };
    const roar = (amount, delay = 0) => {
      roarIndex = (roarIndex + 1 + Math.floor(Math.random() * (p.roars.length - 1))) % p.roars.length;
      clip('roar' + p.roars[roarIndex], amount, delay, random(0.943, 1.045), Infinity, random(0, 0.21));
    };
    switch (key) {
      case 'intro':
      case 'matchup':
        clip('cheer', 0.43);
        break;
      case 'drive':
        if (detail === 'firstDown' || detail === 'completion') clip('claps', 0.41, 0, 1, 2.1);
        else if (detail !== 'pitch' && Math.random() < 0.24) clip('cheer', 0.26, 0, 1, 2.2);
        break;
      case 'miss':
        if (sport === 'slugfest' && (situation === 'looking' || situation === 'strike')) {
          clip('groan', 0.41);
          break;
        }
        if (++missIndex % 2 && (sport === 'ice' || sport === 'jam'))
          clip(sport === 'ice' ? 'rink-oh' : 'court-oh', 0.8);
        else clip('near-miss', 0.74, 0, random(0.93, 1.045), Infinity, 0.42);
        clip('groan', 0.35, 0.19);
        if (away === false && Math.random() < 0.27) boo(0.27, 0.76);
        break;
      case 'hit':
        if (sport === 'slugfest') {
          roar(0.48);
          clip('claps', 0.37, 0.22);
          break;
        }
        gasp();
        if (sport === 'ice' && (detail === 'glass' || Math.random() < 0.38)) clip('boards', 0.52);
        if (detail === 'sack' || detail === 'glass') roar(0.62, 0.19);
        else if (Math.random() < 0.42) boo(0.45, 0.42);
        break;
      case 'save':
      case 'block':
      case 'steal':
        gasp();
        if (away) boo(0.45, 0.44);
        else roar(0.52, 0.19);
        break;
      case 'score':
      case 'fire':
      case 'comeback':
        roar(0.82 + 0.24 * heat);
        clip(away ? 'stamping' : 'cheer', 0.53, 0.15);
        if (away && Math.random() < 0.34) boo(0.29, 0.8);
        if (sport === 'ice') clip('goal-horn', 0.56);
        else if (sport === 'blitz' || key !== 'score' || detail === 'shatter' || detail === 'homer')
          clip('air-horn', 0.32, 0.13, p.horn);
        if (sport === 'slugfest' || key === 'fire') organ();
        break;
      case 'boo':
        boo(0.67);
        break;
      case 'whistle':
        whistle();
        break;
      case 'chant':
        chant();
        break;
      case 'last':
        rhythm();
        break;
      case 'horn':
        // On the court this is tied to the clock, even during a ball's flight.
        clip('buzzer', 0.47, 0, p.horn);
        break;
      case 'break':
      case 'buzzer':
      case 'overtime':
        if (sport === 'ice') clip('buzzer', 0.47, 0, p.horn);
        if (sport === 'blitz') whistle();
        if (key === 'overtime') roar(0.77);
        else clip('claps', 0.49);
        tune(sport, 0.76, 0.19, sport === 'slugfest' ? 5.5 : 9);
        break;
      case 'win':
        ended = true;
        if (!tie) {
          roar(1);
          clip('air-horn', 0.39, 0.08, p.horn);
          roar(0.61, 3.2);
        }
        clip('ovation', 0.91, 0.08);
        clip('applause', 0.61, 1.82);
        if (sport === 'ice') clip('buzzer', 0.4, 0, p.horn);
        else if (sport === 'blitz') whistle();
        clip('stamping', 0.49, 1.17);
        clip('claps', 0.51, 4.1);
        tune(sport, 0.86, 0.38, 10.3);
        for (const bed of beds) {
          ramp(bed.g.gain, 0, now + 5.2, 1);
          bed.src.stop(now + 10.8);
        }
        beds.length = 0;
        break;
    }
  }
  // Each game includes its own Power takes. Deal every variation once,
  // including across rematches. Compare the actual words across cue aliases.
  function pick(id) {
    let deck = decks.get(id);
    if (!deck?.length) {
      deck = [...(banks.get(id) || [])];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      decks.set(id, deck);
    }
    if (deck[deck.length - 1]?.[2] === lastLine && deck.length > 1) deck.unshift(deck.pop());
    return deck.pop();
  }
  function sequence(key, { teams, detail, winner, tie, hitter, solo, play, looking }) {
    if (hitter) return [pick(key === 'intro' ? 'derbyIntro' : 'derbyTurn'), club(hitter)];
    if (solo) return [pick('cheer')];
    if (key === 'win') {
      if (tie) return [pick('tie')];
      const name = club(winner);
      const parts = [pick('win'), name];
      if (play === 'walkoff' && !banks.get('walkoff')?.some((r) => r[2] === lastLine))
        parts.unshift(pick('walkoff'));
      return parts;
    }
    if (key === 'matchup' || key === 'intro') {
      const [home, away] = (teams || []).map(club);
      const intro = pick(sport + 'Intro');
      return home && away ? [intro, home, pick('vs'), away] : [intro];
    }
    if (key === 'last') return [pick(['twoOut', 'derbyLast'].includes(play) ? play : 'last')];
    if (key === 'break' || key === 'buzzer') return [pick('break')];
    if (key === 'overtime') return [pick(sport === 'slugfest' ? 'extras' : 'overtime')];
    if (sport === 'ice') {
      if (key === 'comeback') return [pick('equalizer')];
      if (key === 'whistle') return [pick('drop')];
    }
    if (sport === 'slugfest') {
      if (looking) return [pick('looking')];
      const match = {
        deep: 'drive',
        tied: 'slugfestScore',
        run: 'slugfestScore',
        single: 'basehit',
        hotBat: 'batFire',
        hotArm: 'armFire',
        slam: 'grandSlam',
        fly: 'out',
        robbed: 'robbery',
      };
      if (play && (match[play] || banks.has(play))) return [pick(match[play] || play)];
      if (key === 'score' && detail === 'basehit') return [pick('slugfestScore')];
    }
    if (sport === 'blitz') {
      if (play === 'fireCatch' || play === 'fireSack')
        return [pick(play === 'fireCatch' ? 'receiverFire' : 'sackFire')];
      if (key === 'whistle' && play !== 'out') return [];
      if (play === 'conversion' || play === 'turnover') return [pick(play)];
      if (detail === 'sack' || detail === 'incomplete') return [pick(detail)];
    }
    if (key === 'comeback' || key === 'fire') return [pick(key)];
    if (play && banks.has(play)) return [pick(play)];
    if (detail && banks.has(detail)) return [pick(detail)];
    if (key === 'score') return [pick(sport + 'Score')];
    if (sport === 'jam' && key === 'hit') return [pick('shove')];
    return [pick(key)];
  }
  function read(clip) {
    const [, , , start, length] = clip;
    if (!cache.has(start)) {
      if (cache.size >= 28) cache.delete(cache.keys().next().value);
      const task = decode(ctx, voiceData.slice(start, start + length));
      cache.set(start, task);
      task.catch(() => {
        if (cache.get(start) === task) cache.delete(start);
      });
    }
    return cache.get(start);
  }
  function duckForSpeech(start, end) {
    for (const [k, level] of [
      ['crowd', 0.69],
      ['music', 0.32],
    ]) {
      const a = duck[k].gain;
      ramp(a, level, start, 0.027);
      a.setTargetAtTime(1, end, 0.135);
    }
  }
  function silence() {
    ++ticket;
    for (const src of talking) drop(src);
    priority = until = 0;
    if (duck) for (const node of Object.values(duck)) ramp(node.gain, 1, ctx.currentTime, 0.05);
  }
  async function speak(key, options) {
    if (!levels.announcer) return;
    const time = ctx.currentTime;
    let rank =
      ({
        win: 9,
        overtime: 8,
        score: 7,
        fire: 7,
        comeback: 7,
        break: 5,
        last: 4,
        matchup: 3,
        intro: 3,
        whistle: options.play === 'out' ? 2 : sport === 'ice' ? 1 : 0,
        boo: options.play === 'derbyTake' ? 2 : 0,
        hit: 2,
        block: 2,
        save: 2,
        steal: 2,
        miss: 2,
        drive: 1,
      }[key] || 0) +
      (['firstDown', 'puck', 'one', 'completion', 'breakaway', 'deep'].includes(options.detail) ||
      ['fourthDown', 'goalLine', 'gap', 'loaded'].includes(options.play)
        ? 0.5
        : 0);
    if (sport === 'ice' && key === 'save') rank = 2.75;
    if (sport === 'slugfest' && key !== 'drive' && key !== 'break' && key !== 'last' && rank === 2)
      rank = 4.25;
    if (sport === 'blitz' && key === 'fire' && options.play === 'fireCatch') rank = 2.5;
    if (
      !rank ||
      (time < until && (rank < priority || (rank === priority && rank < 7))) ||
      (rank === 1 && time < nextSmall && options.detail !== 'pitch')
    )
      return;
    const seq = sequence(key, options).filter(Boolean);
    if (!seq.length || seq[0][2] === lastLine) return;
    silence();
    const n = ticket;
    priority = rank;
    until = time + 1;
    try {
      const buffers = await Promise.all(seq.map(read));
      if (n !== ticket || !running || !levels.announcer) return;
      if (rank < 5 && ctx.currentTime - time > 0.48) {
        silence();
        return;
      }
      let at = ctx.currentTime + 0.012;
      const start = at;
      for (let i = 0; i < buffers.length; i++) {
        const buffer = buffers[i];
        const sound = play(buffer, buses.announcer, [0, buffer.duration], 0.94, at, 1, false, 0, 0.032);
        talking.add(sound.src);
        at = sound.end + (seq[i][0] === 'teams' ? 0.025 : 0.056);
      }
      lastLine = seq[0][2];
      nextSmall = start + random(1.8, 3.3);
      until = at;
      duckForSpeech(start, until - 0.06);
    } catch (error) {
      if (n === ticket) silence();
      console.warn('Code 3 commentary could not decode', error);
    }
  }
  function cue(key, options = {}) {
    if (!running || !ctx || ended) return;
    const event = [key, options];
    if (!stands) {
      if (!held || !['win', 'fire', 'comeback', 'score'].includes(held[0]) || key === 'win')
        held = [...event, ctx.currentTime];
    } else playCrowd(...event);
    if (options.crowdOnly) return;
    if (
      previousCue === key &&
      ctx.currentTime - lastCallTime < 0.18 &&
      ['break', 'last', 'matchup'].includes(key)
    )
      return;
    lastCallTime = ctx.currentTime;
    void speak(...event);
    previousCue = key;
  }
  function volume(channel, value) {
    if (!Object.hasOwnProperty.call(levels, channel)) return;
    levels[channel] = unit(value);
    if (buses) {
      ramp(buses[channel].gain, levels[channel], ctx.currentTime, 0.012);
      if (channel === 'announcer' && !value) silence();
    }
  }
  function attach(context, master) {
    if (closed || ctx === context) return;
    if (ctx) stop();
    ctx = context;
    const id = ++epoch;
    cache.clear();
    stands = music = null;
    output = ctx.createDynamicsCompressor();
    output.threshold.value = -9;
    output.ratio.value = 5;
    output.knee.value = 8;
    // Leave headroom for simultaneous puck, bat or contact effects.
    output.connect(gain(master, 0.83));
    buses = Object.fromEntries(
      Object.entries(levels).map(([name, level]) => [name, gain(output, level)]),
    );
    duck = { crowd: gain(buses.crowd), music: gain(buses.music) };
    // Decode the long beds at their native rate. Avoid a full-rate stereo copy
    // on mobile devices with a 48 kHz hardware output.
    const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    const decoder = Offline ? new Offline(1, 1, 32000) : ctx;
    decode(decoder, crowdData)
      .then((b) => {
        if (epoch !== id) return;
        stands = b;
        startBeds();
        if (held && running && (held[0] === 'win' || ctx.currentTime - held[2] < 1.35))
          playCrowd(held[0], held[1]);
        held = null;
      })
      .catch((e) => console.warn('Code 3 crowd could not decode', e));
    decode(decoder, musicData)
      .then((b) => {
        if (epoch !== id) return;
        music = b;
        if (running && !ended) tune(sport, 0.79);
      })
      .catch((e) => console.warn('Code 3 music could not decode', e));
    if (running) begin();
  }
  function begin() {
    heat = 0;
    base = 0.33;
    peak = 0.055;
    lastImpact = lastCallTime = -1;
    lastMix = -1;
    nextSmall = 0;
    nextChant = ctx.currentTime + random(6, 14);
    nextTune = ctx.currentTime + random(17, 32);
    startBeds();
    if (music) tune(sport, 0.79);
  }
  function start() {
    if (running && ended) stop();
    if (running || closed) return;
    running = true;
    ended = false;
    previousCue = '';
    if (ctx) begin();
  }
  function stop() {
    running = false;
    held = null;
    ended = false;
    silence();
    for (const src of sources) drop(src);
    beds.length = 0;
    activeMusic = null;
    organEnd = 0;
  }
  function dispose() {
    stop();
    closed = true;
    epoch++;
    cache.clear();
    output?.disconnect();
    buses = duck = output = ctx = music = stands = null;
  }
  return { start, stop, mix, cue, attach, volume, dispose };
}
