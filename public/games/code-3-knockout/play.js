"use strict";
(() => {
  // sim.mjs
  var SECOND = 60;
  var ROUND = 90 * SECOND;
  var CONTACT = 6;
  var COUNTER = 66;
  var quiet = /* @__PURE__ */ new Set();
  function boxer(team2) {
    return {
      team: team2,
      name: team2 === "police" ? "DASH MERCER" : "HANK FLINT",
      hp: 100,
      stamina: 100,
      points: 0,
      downs: 0,
      pose: "idle",
      age: 0,
      duration: 0,
      side: 0,
      target: null,
      guard: null
    };
  }
  var patterns = {
    police: [
      [-1, "head", 72, 12, 84],
      [1, "body", 67, 13, 112],
      [1, "head", 74, 15, 76],
      [-1, "head", 64, 12, 116],
      [-1, "body", 70, 13, 96],
      [1, "head", 78, 18, 116]
    ],
    fire: [
      [1, "head", 78, 15, 108],
      [-1, "body", 73, 14, 84],
      [1, "body", 68, 13, 120],
      [-1, "head", 78, 19, 120],
      [1, "body", 70, 14, 96],
      [-1, "head", 76, 16, 120]
    ]
  };
  function createBout(team2 = "police") {
    if (team2 !== "fire" && team2 !== "police") throw new TypeError("Unknown corner");
    const player = boxer(team2);
    const cpu = boxer(team2 === "fire" ? "police" : "fire");
    cpu.guard = "head";
    return {
      player,
      cpu,
      phase: "intro",
      phaseAge: 0,
      round: 1,
      clock: ROUND,
      score: 0,
      ko: 0,
      counter: 0,
      winner: null,
      method: "",
      down: null,
      count: 0,
      mash: 0,
      needed: 0,
      standAt: 0,
      hint: "",
      events: [],
      patternIndex: 0,
      rest: 96,
      damage: 0,
      cover: "head",
      downTap: -100,
      buffered: null
    };
  }
  function event(b, type, who = "player", text2 = "") {
    const { side, target } = b[who];
    b.events.push({ type, who, side, target, text: text2 });
  }
  function pose(f, name = "idle", duration = 0, side = 0, target = null) {
    f.pose = name;
    f.age = 0;
    f.duration = duration;
    f.side = side;
    f.target = target;
    f.guard = null;
  }
  function phase(b, name) {
    b.phase = name;
    b.phaseAge = 0;
    b.hint = "";
    b.counter = 0;
    b.downTap = -100;
    b.buffered = null;
  }
  function end(b, winner, method) {
    b.winner = winner;
    b.method = method;
    phase(b, "end");
    if (winner === "player") b.score += 1e3 + 5 * Math.ceil(b.clock / SECOND);
    event(b, "end", winner === "cpu" ? "cpu" : "player", method);
  }
  function refundWindup(b) {
    if (b.player.pose === "power" && b.player.age < 10) b.ko = 100;
  }
  function timeUp(b) {
    refundWindup(b);
    event(b, "bell");
    pose(b.player);
    pose(b.cpu);
    if (b.round < 3) return phase(b, "break");
    const diff = b.player.points - b.cpu.points;
    if (!diff) return end(b, "draw", "DRAW");
    end(b, diff > 0 ? "player" : "cpu", "DECISION");
  }
  function nextRound(b) {
    phase(b, "intro");
    b.round++;
    b.clock = ROUND;
    b.rest = 90;
    b.cover = b.cpu.guard = "head";
    for (const f of [b.player, b.cpu]) {
      f.downs = 0;
      f.stamina = 100;
      f.hp = Math.min(100, f.hp + 30);
    }
  }
  function knockdown(b, who, power = false) {
    const fallen = b[who];
    const other = who === "cpu" ? b.player : b.cpu;
    other.points += 20;
    if (who === "cpu") b.score += 500;
    pose(other);
    pose(fallen, "down");
    fallen.downs++;
    b.down = who;
    b.count = b.mash = 0;
    b.needed = who === "player" ? fallen.downs === 1 ? 7 : 11 : 0;
    b.standAt = power && fallen.downs === 2 ? 10 : fallen.downs === 1 ? 4 : 7;
    event(b, "down", who, "DOWN!");
    if (fallen.downs === 3) return end(b, who === "cpu" ? "player" : "cpu", "TKO");
    phase(b, "count");
  }
  function countFrame(b) {
    if (!b.down) {
      const f2 = b.player.pose === "rise" ? b.player : b.cpu;
      if (++f2.age < f2.duration) return;
      pose(f2);
      b.count = b.mash = b.needed = 0;
      b.rest = 84;
      b.cover = b.cpu.guard = "head";
      phase(b, "fight");
      if (b.clock === 0) timeUp(b);
      return;
    }
    const f = b[b.down];
    f.age++;
    if (b.phaseAge % SECOND === 0) {
      b.count++;
      event(b, "count", b.down, String(b.count));
      if (b.count === 10) return end(b, b.down === "player" ? "cpu" : "player", "KO");
    }
    if (b.down === "player" ? b.mash < b.needed || b.count < 1 : b.count < b.standAt) return;
    f.hp = f.downs === 1 ? 78 : 68;
    b.player.stamina = b.cpu.stamina = 100;
    pose(f, "rise", 50);
    event(b, "rise", b.down, "UP!");
    b.down = null;
  }
  function move(b, action2, high) {
    const p = b.player;
    if (p.pose !== "idle" && p.pose !== "block") {
      if (p.duration - p.age <= 8) b.buffered = { action: action2, high };
      return;
    }
    const dodge = action2 === "left" || action2 === "right";
    const defense = dodge || action2 === "duck";
    const power = action2 === "ko";
    if (power && b.ko < 100) return;
    const cost = power ? 0 : defense ? 8 : high ? 12 : 14;
    if (p.stamina < cost) {
      event(b, "tired", "player", "REST");
      return;
    }
    p.stamina -= cost;
    const side = action2 === "left" || action2 === "lp" ? -1 : 1;
    if (defense) {
      const c = b.cpu;
      const span = c.pose === "tell" && c.age >= 18 ? c.duration - c.age + CONTACT + 7 : 44;
      pose(p, dodge ? "dodge" : "duck", span, dodge ? side : 0);
      return;
    }
    if (power) b.ko = 0;
    pose(p, power ? "power" : "punch", power ? 32 : 20, side, high || power ? "head" : "body");
    event(b, "swing");
  }
  function press(b, action2, held = quiet) {
    const fist = action2 === "lp" || action2 === "rp";
    if (b.phase === "count" && b.down === "player" && fist) {
      b.mash = Math.min(b.needed, b.mash + 1);
      return;
    }
    if (b.phase !== "fight") return;
    if (action2 === "down") {
      if (b.phaseAge - b.downTap <= 18) {
        b.downTap = -100;
        move(b, "duck", false);
      } else {
        b.downTap = b.phaseAge;
        if (b.player.pose === "idle") pose(b.player, "block");
      }
    } else if (fist || action2 === "left" || action2 === "right" || action2 === "ko") {
      move(b, action2, held.has("up"));
    }
  }
  function defend(b) {
    const p = b.player, c = b.cpu;
    b.hint = "";
    if (p.pose === "dodge" || p.pose === "duck" && c.target === "head") {
      b.counter = COUNTER;
      b.score += 50;
      event(b, "evade", "player", "COUNTER!");
      p.duration = p.age + 6;
      return;
    }
    if (p.pose === "block" && p.stamina >= 23) {
      p.stamina -= 23;
      event(b, "guard", "cpu", "BLOCK");
      return;
    }
    const damage = Math.min(b.damage, p.hp);
    c.points += damage;
    p.hp -= damage;
    if (c.target === "body") p.stamina = Math.max(0, p.stamina - 10);
    refundWindup(b);
    pose(p, "hit", 18, c.side, c.target);
    b.buffered = null;
    event(b, "hit", "cpu");
    if (!p.hp) knockdown(b, "player");
  }
  function strike(b) {
    const p = b.player, c = b.cpu;
    const power = p.pose === "power";
    const counter = b.counter > 0;
    const high = p.target === "head";
    const committed = c.pose === "tell" || c.pose === "punch";
    if (!power && !counter && (committed || c.guard === p.target)) {
      if (!committed) c.stamina = Math.max(0, c.stamina - 4);
      event(b, "guard", "player", "GUARD");
      return;
    }
    const damage = Math.min(c.hp, power ? 42 : (high ? 9 : 7) + (counter ? 9 : 0));
    b.score += power ? 400 : counter ? 250 : 100;
    p.points += damage;
    c.hp -= damage;
    c.stamina = Math.max(0, c.stamina - (high ? 3 : 16));
    b.counter = 0;
    b.hint = "";
    b.cover = p.target;
    pose(c, "hit", power ? 24 : 12, p.side, p.target);
    if (power) b.rest = 80;
    event(b, power ? "power" : counter ? "counter" : "hit", "player", power ? "POW!" : counter ? "COUNTER!" : "");
    if (!power && b.ko < 100) {
      b.ko = Math.min(100, b.ko + (counter ? 26 : 13));
      if (b.ko === 100) event(b, "ready", "player", "KO READY");
    }
    if (!c.hp) knockdown(b, "cpu", power);
  }
  function playerFrame(b, held) {
    const p = b.player, c = b.cpu;
    p.age++;
    if (p.pose === "punch" && p.age === CONTACT || p.pose === "power" && p.age === 10) strike(b);
    if (b.phase !== "fight") return;
    if (p.pose === "block" && !held.has("down")) pose(p);
    if (p.duration && p.age >= p.duration) {
      const heldSlip = p.pose === "dodge" && held.has(p.side < 0 ? "left" : "right");
      const heldDuck = p.pose === "duck" && held.has("down");
      if ((heldSlip || heldDuck) && c.pose === "tell") {
        p.duration += c.duration - c.age + CONTACT + 6;
      } else {
        pose(p);
        if (b.buffered) {
          const { action: action2, high } = b.buffered;
          b.buffered = null;
          move(b, action2, high);
        }
      }
    }
    if (p.pose === "idle" && held.has("down")) pose(p, "block");
    if (p.pose === "idle") p.stamina = Math.min(100, p.stamina + 0.32);
  }
  function cpuFrame(b) {
    const c = b.cpu;
    if (b.counter) b.counter--;
    c.age++;
    if (c.pose === "punch" && c.age === CONTACT) defend(b);
    if (b.phase !== "fight") return;
    if (c.pose === "tell" && c.age === c.duration) {
      pose(c, "punch", 23, c.side, c.target);
      c.stamina = Math.max(0, c.stamina - 10);
      event(b, "swing", "cpu");
    } else if (c.duration && c.age >= c.duration) pose(c);
    if (c.pose === "idle" || c.pose === "hit") {
      if (b.rest > 0) b.rest--;
      if (c.pose !== "idle") return;
      c.stamina = Math.min(100, c.stamina + 0.16);
      c.guard = b.counter || c.stamina < 12 ? null : b.cover;
      if (b.rest > 0 || b.counter) return;
      const attacks = patterns[c.team];
      const [side, level, tell, damage, rest] = attacks[b.patternIndex++ % attacks.length];
      pose(c, "tell", tell - (b.round - 1) * 3, side, level);
      b.damage = damage;
      b.rest = rest - (b.round - 1) * 6;
      b.hint = level === "head" && damage >= 18 ? "DUCK" : side < 0 ? "DODGE RIGHT" : "DODGE LEFT";
    }
  }
  function tick(b, held = quiet) {
    if (b.phase === "end") return;
    b.phaseAge++;
    if (b.phase === "intro") {
      if (b.phaseAge >= 90) {
        phase(b, "fight");
        event(b, "bell");
      }
      return;
    }
    if (b.phase === "break") {
      if (b.phaseAge >= 240) nextRound(b);
      return;
    }
    if (b.phase === "count") return countFrame(b);
    b.clock--;
    playerFrame(b, held);
    if (b.phase === "fight") cpuFrame(b);
    if (b.clock === 0 && b.phase === "fight") timeUp(b);
  }

  // input.mjs
  var KEY = "mems.knockout.v1.controls";
  var initial = {
    key: {
      pause: "KeyP",
      up: "ArrowUp",
      down: "ArrowDown",
      left: "ArrowLeft",
      right: "ArrowRight",
      lp: "KeyZ",
      rp: "KeyX",
      ko: "KeyC"
    },
    pad: {
      pause: "B9",
      up: "B12",
      down: "B13",
      left: "B14",
      right: "B15",
      lp: "B2",
      rp: "B0",
      ko: "B1"
    }
  };
  var actions = Object.keys(initial.key);
  var keyNames = {
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ControlLeft: "L CTRL",
    ControlRight: "R CTRL",
    AltLeft: "L ALT",
    AltRight: "R ALT",
    ShiftLeft: "LSHIFT",
    ShiftRight: "RSHIFT",
    Backspace: "BKSP",
    Backquote: "TILDE",
    BracketLeft: "L BRKT",
    BracketRight: "R BRKT",
    Backslash: "BSLASH",
    Semicolon: "SEMI",
    PageUp: "PGUP",
    PageDown: "PGDN",
    CapsLock: "CAPS"
  };
  var padNames = [
    "A",
    "B",
    "X",
    "Y",
    "LB",
    "RB",
    "LT",
    "RT",
    "SELECT",
    "START",
    "L3",
    "R3",
    "UP",
    "DOWN",
    "LEFT",
    "RIGHT",
    "HOME"
  ];
  var stick = { "A0-": "left", "A0+": "right", "A1-": "up", "A1+": "down" };
  var validKey = (code) => Object.prototype.hasOwnProperty.call(keyNames, code) || /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Divide|Multiply|Decimal)|F([1-9]|1\d|2[0-4])|Space|Home|End|Insert|Delete|Minus|Equal|Comma|Period|Slash|Quote)$/.test(code);
  var validPad = (code) => /^(B\d{1,3}|A\d\d?[+-])$/.test(code);
  function keyCode(e) {
    if (e.code && e.code !== "Unidentified") return e.code;
    if (e.key === " ") return "Space";
    if (/^[a-z]$/i.test(e.key)) return "Key" + e.key.toUpperCase();
    if (/^\d$/.test(e.key)) return "Digit" + e.key;
    return e.key;
  }
  function bindingsFor(win) {
    let saved2;
    try {
      saved2 = JSON.parse(win.localStorage.getItem(KEY));
    } catch {
    }
    const bindings = { key: { ...initial.key }, pad: { ...initial.pad } };
    for (const device of ["key", "pad"]) {
      const values = actions.map((action2) => saved2?.[device]?.[action2]);
      if (new Set(values).size !== actions.length || !values.every((v) => typeof v === "string" && (device === "key" ? validKey(v) : validPad(v)))) continue;
      for (const action2 of actions) bindings[device][action2] = saved2[device][action2];
    }
    return bindings;
  }
  function sample(pad2, last) {
    const now = /* @__PURE__ */ new Set();
    for (let i = 0; i < pad2.axes?.length; i++) {
      const v = pad2.axes[i];
      const id = "A" + i + (v < 0 ? "-" : "+");
      if (Math.abs(v) <= 1 && Math.abs(v) >= (last?.has(id) ? 0.32 : 0.58)) now.add(id);
    }
    for (let i = 0; i < pad2.buttons?.length; i++) {
      const b = pad2.buttons[i], id = "B" + i;
      if (b?.pressed || (b?.value ?? b) >= (last?.has(id) ? 0.25 : 0.5)) now.add(id);
    }
    return now;
  }
  function createInput(onPress2, onMapped = () => {
  }, win = window) {
    const held = /* @__PURE__ */ new Set(), sources = /* @__PURE__ */ new Map();
    let bindings = bindingsFor(win), pads = /* @__PURE__ */ new Map(), capturing = null;
    let generation = 0, raw = false, tabbing = false;
    function reset() {
      generation++;
      held.clear();
      sources.clear();
      pads.clear();
      capturing = null;
    }
    function save2() {
      try {
        win.localStorage.setItem(KEY, JSON.stringify(bindings));
      } catch {
      }
    }
    function capture(action2) {
      reset();
      if (actions.includes(action2)) capturing = action2;
    }
    function cancel() {
      if (!capturing) return;
      reset();
      onMapped(null);
    }
    function assign(device, code) {
      const action2 = capturing, map = bindings[device];
      const other = actions.find((name) => map[name] === code);
      if (other) map[other] = map[action2];
      map[action2] = code;
      reset();
      save2();
      onMapped(action2, device);
    }
    function defaults() {
      reset();
      bindings = { key: { ...initial.key }, pad: { ...initial.pad } };
      save2();
    }
    function label2(action2, device = "key") {
      const code = bindings[device]?.[action2];
      if (!code) return "";
      if (device === "pad") return code.startsWith("B") && !raw ? padNames[+code.slice(1)] ?? code : code;
      return keyNames[code] || code.replace(/^(Key|Digit)/, "").replace("Numpad", "N").toUpperCase().slice(0, 6);
    }
    function release(source) {
      const action2 = sources.get(source);
      if (!sources.delete(source)) return;
      for (const other of sources.values()) if (other === action2) return;
      held.delete(action2);
    }
    function activate(source, action2) {
      if (sources.get(source) === action2) return;
      release(source);
      sources.set(source, action2);
      if (held.has(action2)) return;
      held.add(action2);
      onPress2(action2, held);
    }
    function touch2(action2, down, id = action2) {
      const source = "t" + id;
      if (!down) release(source);
      else if (!capturing && actions.includes(action2)) activate(source, action2);
    }
    function keyDown(e) {
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.target?.closest?.("input,textarea,select,[contenteditable=true]")) return;
      const code = keyCode(e);
      if (code === "Tab") {
        tabbing = true;
        return;
      }
      if (tabbing && ["Enter", "NumpadEnter", "Space"].includes(code) && e.target?.closest?.("button,a[href]")) return;
      if ((e.ctrlKey || e.altKey) && !/^(Control|Alt|Arrow|Space)/.test(code) && !Object.values(bindings.key).some((v) => /^(Control|Alt)/.test(v))) return;
      const action2 = code === "Escape" ? "back" : code === "Enter" || code === "NumpadEnter" ? "accept" : actions.find((a) => bindings.key[a] === code);
      if (!action2 && !(capturing && validKey(code))) return;
      e.preventDefault();
      if (e.repeat) return;
      if (!capturing) activate(code, action2);
      else if (action2 === "back") cancel();
      else if (validKey(code)) assign("key", code);
    }
    function poll() {
      let list = [];
      try {
        list = Array.from(win.navigator.getGamepads?.() || []);
      } catch {
      }
      const next = /* @__PURE__ */ new Map(), edges = [];
      raw = false;
      for (const [slot, pad2] of list.entries()) {
        if (!pad2 || pad2.connected === false) continue;
        const index = pad2.index ?? slot, last = pads.get(index), now = sample(pad2, last);
        next.set(index, now);
        if (next.size === 1) raw = pad2.mapping !== "standard";
        if (last) {
          for (const code of now) if (!last.has(code)) edges.push([index, code]);
        }
      }
      for (const [index, last] of pads) {
        for (const code of last) if (!next.get(index)?.has(code)) release(index + code);
      }
      pads = next;
      if (!edges.length) return;
      if (capturing) return assign("pad", edges[0][1]);
      const epoch = generation;
      for (const action2 of actions) {
        for (const [index, code] of edges) {
          const bound = bindings.pad[action2];
          if (bound !== code && !(stick[code] === action2 && bound === initial.pad[action2] && !Object.values(bindings.pad).includes(code))) continue;
          activate(index + code, action2);
          if (generation !== epoch) return;
        }
      }
    }
    const events = {
      keydown: keyDown,
      keyup: (e) => release(keyCode(e)),
      pointerdown: () => {
        tabbing = false;
      },
      blur: reset
    };
    for (const [type, fn] of Object.entries(events)) win.addEventListener(type, fn);
    function destroy() {
      reset();
      for (const [type, fn] of Object.entries(events)) win.removeEventListener(type, fn);
    }
    return {
      held,
      poll,
      reset,
      capture,
      cancel,
      defaults,
      label: label2,
      touch: touch2,
      destroy,
      get capturing() {
        return capturing;
      },
      get connected() {
        return pads.size > 0;
      }
    };
  }

  // audio.mjs
  function createAudio() {
    let ctx, bus, noise, crowd;
    let active2 = true, playing = false, disposed2 = false;
    const voices = /* @__PURE__ */ new Set();
    function stop() {
      for (const voice2 of voices) voice2.stop();
      voices.clear();
      crowd = null;
      if (bus) bus.gain.value = 0;
    }
    function track(voice2) {
      voices.add(voice2);
      voice2.onended = () => voices.delete(voice2);
    }
    function audience() {
      if (!ctx || ctx.state !== "running" || !active2 || disposed2) return;
      if (playing === !!crowd) return;
      const t = ctx.currentTime;
      if (!playing) {
        crowd.gain.gain.setTargetAtTime(0, t, 0.045);
        crowd.roar.stop(t + 0.25);
        crowd.swell.stop(t + 0.25);
        crowd = null;
        return;
      }
      const roar = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
      const swell = ctx.createOscillator(), depth = ctx.createGain(), gain = ctx.createGain();
      roar.buffer = noise;
      roar.loop = true;
      filter.type = "bandpass";
      filter.frequency.value = 710;
      filter.Q.value = 0.9;
      swell.frequency.value = 0.21;
      depth.gain.value = 180;
      swell.connect(depth).connect(filter.frequency);
      gain.gain.setValueAtTime(0, t);
      gain.gain.setTargetAtTime(0.105, t, 0.12);
      roar.connect(filter).connect(gain).connect(bus);
      track(roar);
      track(swell);
      roar.start();
      swell.start();
      crowd = { roar, swell, gain };
    }
    function unlock() {
      if (disposed2) return;
      try {
        if (!ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          ctx = new Context();
          bus = ctx.createGain();
          bus.gain.value = active2 ? 0.65 : 0;
          bus.connect(ctx.destination);
          noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 2.7), ctx.sampleRate);
          const values = noise.getChannelData(0);
          for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1;
          ctx.onstatechange = audience;
        }
        if (ctx.state !== "running") ctx.resume().catch(() => {
        });
        audience();
      } catch {
      }
    }
    function sync(enabled, inRing) {
      if (disposed2) return;
      playing = !!inRing;
      if (active2 !== !!enabled) {
        active2 = !!enabled;
        if (!active2) stop();
        else if (bus) bus.gain.value = 0.65;
      }
      audience();
    }
    function voice(hz, to, level, seconds, delay = 0, attack = 3e-3, hiss = false) {
      const t = ctx.currentTime + delay;
      const src = hiss ? ctx.createBufferSource() : ctx.createOscillator();
      const node = hiss ? ctx.createBiquadFilter() : src;
      if (hiss) {
        src.buffer = noise;
        node.type = "bandpass";
        node.Q.value = 0.8;
        src.connect(node);
      }
      node.frequency.setValueAtTime(hz, t);
      node.frequency.exponentialRampToValueAtTime(to, t + seconds);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + attack);
      gain.gain.exponentialRampToValueAtTime(1e-4, t + seconds);
      node.connect(gain).connect(bus);
      track(src);
      src.start(t, ...hiss ? [Math.random() * 0.4] : []);
      src.stop(t + seconds + 0.01);
    }
    const air = (hz, to, volume, length, delay, attack) => voice(hz, to, volume, length, delay, attack, true);
    function play(type) {
      if (!active2 || disposed2 || !ctx || ctx.state !== "running") return;
      switch (type) {
        case "bell":
          air(4e3, 1800, 0.4, 0.08);
          voice(897, 896, 0.11, 1.6);
          voice(902, 900, 0.09, 1.4);
          voice(1583, 1583, 0.08, 0.95);
          voice(2539, 2539, 0.045, 0.54);
          break;
        case "swing":
          air(480, 2200, 0.22, 0.16, 0, 0.052);
          break;
        case "evade":
          air(2200, 350, 0.28, 0.24, 0, 0.044);
          break;
        case "guard":
          air(730, 340, 0.38, 0.14);
          voice(151, 89, 0.13, 0.12);
          break;
        case "hit":
        case "counter":
        case "power": {
          const heavy = type === "power";
          const pitch = 0.92 + Math.random() * 0.16;
          air(3100, 510, 0.48, 0.13);
          voice(210 * pitch, heavy ? 44 : 69, heavy ? 0.35 : 0.24, heavy ? 0.29 : 0.16);
          if (type !== "hit") air(510, 1010, heavy ? 0.48 : 0.32, 1.03, 0.08, 0.18);
          break;
        }
        case "down":
          voice(113, 41, 0.27, 0.34, 0.18);
          air(680, 270, 0.49, 0.27, 0.18);
          air(490, 930, 0.47, 2.2, 0.06, 0.28);
          break;
        case "count":
          air(1630, 700, 0.34, 0.08);
          voice(340, 166, 0.12, 0.11);
          break;
        case "rise":
        case "cheer":
        case "end":
          air(510, 1030, 0.56, 2.1, 0, 0.24);
          voice(1240, 1630, 0.028, 0.52, 0.16, 0.125);
          break;
        case "ready":
          voice(450, 1540, 0.1, 0.4, 0.09, 0.08);
          break;
        case "select":
          voice(540, 870, 0.09, 0.094);
          break;
      }
    }
    function destroy() {
      if (disposed2) return;
      disposed2 = true;
      stop();
      if (ctx) {
        ctx.onstatechange = null;
        ctx.close().catch(() => {
        });
      }
      ctx = bus = noise = null;
    }
    return { unlock, sync, play, destroy };
  }

  // ink.mjs
  var ink = "#080f21";
  var night = "#101e38";
  var paper = "#fff7de";
  var sun = "#ffda43";
  var ice = "#89deff";
  var mint = "#5affba";
  var colors = {
    police: ["#10234b", "#124898", "#176ce2", "#36b4ff", "#aceeff"],
    fire: ["#4d1929", "#9b1d2f", "#f03934", "#ff7850", "#ffd690"]
  };
  var surface = (w, h) => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g2 = cv.getContext("2d");
    g2.imageSmoothingEnabled = false;
    return g2;
  };
  var glyph = {
    A: "ehhhvhh",
    B: "uhhuhhu",
    C: "fgggggf",
    D: "uhhhhhu",
    E: "vgguggv",
    F: "vgguggg",
    G: "fggnhhf",
    H: "hhhvhhh",
    I: "e44444e",
    J: "72222ic",
    K: "hikokih",
    L: "ggggggv",
    M: "hrllhhh",
    N: "hpljhhh",
    O: "ehhhhhe",
    P: "uhhuggg",
    Q: "ehhhlid",
    R: "uhhukhj",
    S: "fgge11u",
    T: "v444444",
    U: "hhhhhhe",
    V: "hhhhha4",
    W: "hhhhllr",
    X: "hha4ahh",
    Y: "hha4444",
    Z: "v1248gv",
    0: "ehjlphe",
    1: "4c4444e",
    2: "eh1248v",
    3: "u11e11u",
    4: "26aiv22",
    5: "vggu11u",
    6: "egguhhe",
    7: "v124888",
    8: "ehhehhe",
    9: "ehhf11e",
    ":": "0440044",
    "!": "4444404",
    "?": "eh12404",
    "-": "000v000",
    "+": "004v400",
    "/": "112448g",
    ".": "0000066",
    ",": "0000064",
    "'": "4400000",
    "<": "0248420",
    ">": "0842480",
    "[": "e88888e",
    "]": "e22222e",
    "=": "00v0v00",
    "%": "ho1243h",
    "*": "04luv40",
    "(": "2488842",
    ")": "8422248",
    "#": "aavavaa",
    "↑": "4elh444",
    "↓": "444hle4",
    "←": "048v840",
    "→": "042v240",
    "_": "000000v",
    "|": "4444444"
  };
  var letters = {};
  for (const [key, rows] of Object.entries(glyph)) {
    letters[key] = [];
    for (let y = 0; y < 7; y++) {
      const row = parseInt(rows[y], 32);
      for (let x = 0; x < 5; x++) if (row & 16 >> x) letters[key].push([x, y]);
    }
  }
  function rect(g2, x, y, w, h, c) {
    g2.fillStyle = c;
    g2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function poly(g2, c, ...p) {
    let first = 1e3, last = -1e3;
    for (let i = 1; i < p.length; i += 2) {
      first = Math.min(first, p[i]);
      last = Math.max(last, p[i]);
    }
    const xs = [];
    g2.fillStyle = c;
    for (let y = Math.round(first); y < last; y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const a = p[i + 1], b = p[j + 1];
        if (a <= y !== b <= y) xs.push(Math.round(p[i] + (p[j] - p[i]) * (y - a) / (b - a)));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2) g2.fillRect(xs[i], y, xs[i + 1] - xs[i], 1);
    }
  }
  function text(g2, s, x, y, k = 1, c = paper, align = "center", bold = 0, slant = 0) {
    s = String(s);
    const w = (s.length * 6 - 1) * k + bold;
    x = Math.round(x - (align === "left" ? 0 : align === "right" ? w : w * 0.5));
    g2.fillStyle = c;
    for (let i = 0; i < s.length; i++) {
      const glyph2 = letters[s[i]];
      if (glyph2) for (const [u, v] of glyph2) g2.fillRect(x + (i * 6 + u) * k + Math.round((3 - v) * slant), Math.round(y) + v * k, k + bold, k);
    }
  }
  function shadow(g2, s, x, y, k = 1, c = paper, align = "center", bold = 0, slant = 0) {
    text(g2, s, x, y + k, k, ink, align, bold, slant);
    text(g2, s, x, y, k, c, align, bold, slant);
  }
  function star(g2, x, y, c = paper, s = 1) {
    const rows = [8, 8, 28, 127, 62, 28, 54, 34];
    for (let v = 0; v < 8; v++) for (let u = 0; u < 7; u++) if (rows[v] & 64 >> u) rect(g2, x + (u - 3) * s, y + (v - 4) * s, s, s, c);
  }
  function strip(g2, x, y, w, h, c, b = 5) {
    poly(g2, c, x + b, y, x + w, y, x + w - b, y + h, x, y + h);
  }
  function label(g2, x, y, s, c = paper) {
    const w = s.length * 6 + 15;
    strip(g2, x - w / 2, y - 4, w, 15, ink);
    text(g2, s, x, y, 1, c);
  }

  // sprites.mjs
  var skins = {
    fire: ["#532133", "#9d3e36", "#d96943", "#ff9b60", "#ffcc87", "#ffe1a2"],
    police: ["#3d1d2c", "#6c3032", "#a84c37", "#da7546", "#ffac62", "#ffd28b"]
  };
  var memo = /* @__PURE__ */ new Map();
  function stamp(g2, id, w, h, x, y, s, flip, paint) {
    if (!memo.has(id)) {
      const tmp = surface(w, h);
      paint(tmp);
      memo.set(id, tmp.canvas);
    }
    g2.save();
    g2.translate(Math.round(x), Math.round(y));
    g2.scale(flip ? -1 : 1, 1);
    g2.drawImage(memo.get(id), 0, 0, Math.round(w * s), Math.round(h * s));
    g2.restore();
  }
  function glove(g2, team2, x, y, s, flip, front = false) {
    stamp(g2, "mit" + team2 + front, 36, 40, x, y, s, flip, (t) => {
      const [a, b, c, d, e] = colors[team2];
      const p = (...v) => poly(t, ...v);
      p(ink, 0, 11, 4, 5, 13, 0, 27, 0, 34, 6, 36, 17, 34, 24, 29, 29, 29, 36, 11, 40, 7, 37, 6, 30, 1, 24);
      p(a, 2, 12, 6, 6, 14, 2, 26, 2, 32, 7, 34, 17, 32, 23, 27, 28, 27, 35, 11, 38, 8, 29, 3, 22);
      p(b, 2, 13, 7, 6, 14, 2, 25, 2, 32, 7, 33, 16, 27, 23, 15, 27, 9, 25, 3, 21);
      p(c, 4, 12, 9, 6, 15, 3, 26, 3, 31, 7, 32, 14, 28, 18, 19, 22, 10, 22, 5, 19);
      p(d, 7, 10, 14, 4, 25, 4, 29, 7, 30, 11, 26, 9, 19, 9, 12, 14, 6, 15);
      p(e, 12, 9, 16, 5, 23, 5, 24, 7, 17, 7, 14, 10);
      rect(t, 26, 7, 2, 2, paper);
      if (!front) {
        p(a, 3, 17, 8, 13, 13, 13, 18, 19, 18, 25, 12, 29, 7, 28);
        p(c, 3, 17, 8, 14, 12, 15, 16, 20, 15, 23, 10, 25, 5, 24);
        p(d, 4, 18, 9, 14, 14, 17, 10, 17, 6, 21);
      } else p(d, 6, 17, 8, 19, 20, 20, 24, 18, 18, 22, 10, 22);
      p(ink, 7, 29, 18, 29, 28, 25, 27, 29, 10, 32);
      p("#98b4bb", 9, 31, 18, 31, 27, 28, 27, 34, 12, 37);
      p(paper, 12, 32, 20, 31, 27, 29, 27, 32, 17, 35, 13, 35);
      rect(t, 18, 31, 5, 4, a);
      rect(t, 19, 31, 3, 3, c);
    });
  }
  function portrait(g2, team2, x, y, s = 2) {
    const red = team2 === "fire";
    stamp(g2, "corner" + team2, 98, 96, x, y, s, red, (t) => {
      const [a, b, c, d, e, f] = skins[team2], m = colors[team2];
      const p = (...v) => poly(t, ...v);
      p(ink, 51, 96, 72, 61, 86, 69, 83, 96);
      p(c, 62, 96, 73, 65, 84, 70, 78, 96);
      glove(t, team2, 67, 38, 0.82, false);
      p(ink, 0, 58, 12, 50, 24, 47, 30, 37, 45, 40, 53, 52, 66, 63, 70, 96, 0, 96);
      p(a, 0, 61, 25, 49, 32, 37, 45, 41, 53, 55, 62, 63, 67, 96, 0, 96);
      p(c, 0, 61, 26, 49, 33, 38, 38, 47, 31, 52, 46, 65, 53, 65, 61, 59, 65, 78, 0, 93);
      p(d, 10, 56, 26, 50, 30, 52, 25, 55, 36, 57, 26, 61, 12, 61);
      p(b, 31, 46, 37, 42, 52, 55, 54, 63, 46, 60);
      p(d, 39, 56, 46, 62, 54, 65, 58, 62, 59, 77, 50, 74);
      p(m[0], 0, 61, 14, 53, 26, 47, 31, 47, 48, 63, 55, 67, 59, 64, 57, 57, 65, 64, 72, 96, 0, 96);
      p(m[2], 0, 63, 24, 49, 30, 49, 47, 65, 55, 69, 61, 67, 63, 63, 69, 96, 0, 96);
      p(m[4], 25, 50, 30, 48, 39, 57, 53, 67, 59, 67, 55, 70, 48, 68);
      p(m[1], 13, 58, 29, 51, 39, 63, 48, 74, 36, 88, 0, 95);
      p(m[3], 15, 55, 26, 51, 33, 55, 37, 60, 29, 57);
      p(ink, 0, 61, 10, 56, 23, 57, 33, 63, 43, 78, 49, 84, 41, 96, 0, 96);
      p(c, 0, 64, 10, 58, 21, 59, 31, 64, 42, 80, 44, 96, 0, 96);
      p(b, 0, 80, 10, 68, 21, 66, 26, 71, 32, 70, 35, 74, 27, 73, 16, 78, 13, 87, 0, 92);
      p(d, 1, 64, 11, 58, 20, 60, 27, 63, 29, 67, 21, 65, 11, 66, 3, 72);
      p(e, 4, 63, 12, 59, 21, 61, 15, 61, 7, 65);
      p(a, 0, 94, 9, 88, 15, 81, 20, 76, 31, 74, 23, 80, 20, 89, 26, 87, 35, 88, 41, 96, 0, 96);
      p(d, 17, 87, 23, 81, 32, 77, 36, 77, 41, 85, 31, 82);
      p(ink, 19, 22, 26, 7, 40, 3, 52, 5, 61, 14, 61, 24, 59, 29, 65, 36, 61, 39, 60, 44, 58, 46, 58, 51, 54, 55, 43, 54, 34, 49, 29, 41, 22, 38);
      p(a, 25, 19, 43, 9, 57, 15, 59, 24, 57, 29, 63, 36, 59, 38, 57, 44, 56, 50, 53, 53, 43, 52, 35, 47, 30, 38, 24, 37);
      p(c, 32, 19, 52, 13, 58, 20, 58, 25, 56, 30, 60, 36, 56, 37, 56, 43, 53, 50, 47, 50, 40, 46, 34, 39);
      p(d, 43, 20, 58, 19, 58, 25, 55, 30, 59, 35, 54, 36, 51, 40, 55, 48, 50, 50, 44, 46, 46, 41, 39, 36, 40, 31);
      p(e, 49, 22, 57, 21, 58, 25, 54, 28, 49, 26);
      p(e, 44, 32, 53, 33, 49, 36, 44, 37, 41, 35);
      p(c, 45, 38, 50, 36, 53, 40, 50, 41);
      p(f, 56, 30, 62, 35, 59, 36, 56, 35);
      p(a, 51, 35, 56, 37, 60, 36, 56, 39, 52, 38);
      p(ink, 47, 42, 52, 41, 59, 41, 57, 44, 54, 44, 51, 43, 49, 44);
      p(paper, 50, 42, 58, 42, 56, 43, 51, 43);
      rect(t, 53, 45, 3, 1, e);
      p(a, 37, 25, 48, 26, 56, 29, 54, 33, 48, 33, 42, 30);
      p(paper, 45, 28, 54, 29, 55, 32, 50, 32);
      rect(t, 51, 29, 3, 3, ink);
      rect(t, 53, 29, 1, 1, paper);
      p(ink, 40, 24, 46, 24, 55, 28, 59, 26, 57, 29, 51, 30);
      p(b, 36, 26, 40, 30, 38, 37, 33, 37, 30, 32);
      p(ink, 33, 30, 28, 25, 23, 28, 24, 35, 30, 40, 35, 38);
      p(d, 32, 31, 28, 27, 25, 29, 26, 34, 31, 38, 34, 37);
      p(b, 27, 30, 29, 29, 32, 33, 30, 33, 31, 36, 27, 34);
      if (red) {
        p(ink, 17, 31, 16, 22, 12, 21, 18, 16, 15, 14, 23, 10, 21, 6, 33, 6, 38, 1, 45, 4, 57, 1, 55, 6, 64, 7, 60, 15, 56, 19, 43, 19, 36, 28, 35, 33, 29, 24, 24, 28, 23, 35, 19, 39);
        p("#8e3123", 18, 23, 23, 14, 20, 14, 27, 11, 26, 8, 35, 9, 39, 4, 46, 7, 54, 4, 51, 9, 61, 9, 55, 16, 40, 17, 35, 26, 28, 21, 22, 27, 21, 34);
        p("#ee742f", 21, 19, 28, 13, 33, 13, 29, 9, 39, 10, 41, 6, 46, 10, 55, 10, 51, 13, 37, 15);
        p("#ffc361", 30, 11, 39, 11, 36, 14, 27, 15);
        p(ink, 53, 37, 59, 38, 60, 42, 53, 41, 48, 44, 42, 42, 47, 40, 49, 38);
        p("#903b28", 52, 37, 57, 38, 58, 40, 53, 39, 48, 42, 46, 42, 50, 38);
        p(a, 39, 42, 45, 47, 51, 50, 56, 48, 56, 52, 53, 54, 43, 52);
      } else {
        p(ink, 20, 33, 15, 26, 15, 17, 18, 13, 17, 10, 22, 9, 24, 5, 29, 6, 32, 2, 37, 3, 42, 0, 46, 3, 52, 2, 55, 5, 59, 5, 62, 11, 58, 19, 40, 18, 35, 28, 35, 33, 31, 28, 26, 25, 23, 31);
        p("#213559", 18, 21, 21, 13, 29, 12, 29, 9, 35, 10, 38, 6, 42, 8, 46, 5, 49, 8, 56, 7, 57, 12, 46, 14, 21, 23);
        p("#405778", 24, 13, 33, 8, 37, 10, 31, 11, 29, 14);
        rect(t, 43, 8, 5, 2, "#405778");
        p(a, 34, 39, 40, 43, 42, 48, 49, 51, 55, 50, 54, 53, 43, 52, 37, 47);
      }
      p(ink, 17, 20, 39, 13, 58, 12, 61, 15, 61, 21, 43, 21, 30, 25, 22, 29, 17, 27);
      p(m[2], 17, 21, 36, 15, 58, 13, 60, 15, 60, 19, 42, 20, 23, 27, 18, 26);
      p(m[3], 20, 21, 38, 15, 58, 13, 59, 16, 40, 17, 23, 23);
      p(m[4], 28, 19, 41, 14, 55, 14, 39, 16);
      star(t, 49, 17, sun);
      p(ink, 23, 96, 35, 83, 53, 73, 69, 89, 64, 96);
      p(d, 30, 96, 41, 83, 53, 78, 66, 89, 59, 96);
      p(e, 34, 94, 43, 84, 52, 81, 47, 86);
      glove(t, team2, 39, 53, 1.06, false);
    });
  }
  function jersey(g2, team2, back2) {
    stamp(g2, "jersey" + team2 + back2, 100, 143, -50, 0, 1, false, (t) => {
      const [a, b, c, d, e] = skins[team2], m = colors[team2];
      const p = (...v) => poly(t, ...v);
      p(ink, 6, 33, 18, 18, 36, 11, 38, 3, 62, 3, 64, 11, 83, 18, 94, 33, 82, 57, 79, 80, 87, 106, 12, 106, 21, 80, 17, 57);
      p(c, 9, 33, 19, 20, 38, 12, 39, 6, 61, 6, 62, 12, 81, 20, 91, 33, 79, 55, 76, 82, 23, 82, 21, 57);
      p(b, 21, 29, 44, 38, 50, 63, 56, 37, 82, 26, 76, 79, 24, 79);
      p(d, 14, 29, 21, 21, 39, 13, 42, 19, 30, 26, 43, 29, 47, 35, 24, 30);
      p(e, 21, 21, 34, 15, 30, 20);
      p(a, 37, 12, 63, 11, 67, 17, 57, 27, 50, 31, 40, 26);
      p(d, 59, 26, 65, 16, 77, 21, 80, 27, 70, 25);
      p(ink, 27, 16, 33, 14, 38, 27, 49, 36, 61, 27, 66, 14, 73, 16, 70, 37, 82, 51, 79, 81, 21, 81, 18, 51, 29, 36);
      p(m[2], 27, 17, 33, 15, 37, 28, 50, 35, 62, 28, 66, 15, 73, 17, 69, 37, 80, 51, 76, 81, 24, 81, 20, 51, 31, 37);
      p(m[1], 22, 52, 30, 43, 33, 58, 45, 63, 68, 60, 51, 68, 77, 63, 76, 82, 24, 82);
      p(m[3], 30, 17, 34, 27, 37, 41, 50, 45, 36, 45, 32, 51, 33, 36);
      p(m[0], 73, 48, 79, 51, 76, 81, 46, 81, 67, 74, 52, 74, 71, 67);
      p(paper, 31, 16, 33, 15, 38, 27, 50, 34, 61, 27, 66, 15, 68, 16, 63, 29, 50, 37, 36, 29);
      p(m[4], 26, 18, 28, 17, 32, 37, 21, 51, 20, 49, 29, 37);
      if (!back2) {
        star(t, 64, 46, paper);
        text(t, team2 === "fire" ? "FIRE" : "PD", 49, 53, 1, paper);
      } else {
        text(t, team2 === "fire" ? "FIRE" : "POLICE", 50, 47, 1, paper);
        star(t, 50, 61, paper);
      }
      rect(t, 23, 79, 54, 11, ink);
      rect(t, 23, 81, 54, 7, paper);
      rect(t, 23, 85, 54, 2, m[3]);
      rect(t, 43, 80, 14, 9, m[0]);
      star(t, 50, 85, sun);
      for (const i of [-1, 1]) {
        t.save();
        t.translate(50, 0);
        t.scale(i, 1);
        p(ink, 1, 102, 33, 102, 44, 143, 10, 143);
        p(b, 4, 104, 31, 104, 41, 143, 13, 143);
        p(c, 7, 114, 28, 112, 35, 137, 25, 140, 13, 137);
        p(ink, 0, 101, 32, 97, 38, 117, 4, 122);
        p(m[1], 0, 101, 31, 101, 35, 115, 5, 120);
        p(paper, 5, 116, 34, 112, 35, 115, 5, 120);
        p(m[3], 20, 101, 30, 101, 33, 112, 25, 114);
        t.restore();
      }
      p(m[1], 23, 90, 77, 90, 83, 106, 16, 106);
      p(m[3], 24, 90, 33, 90, 25, 106, 18, 106);
      p(m[0], 38, 90, 40, 98, 64, 91, 58, 101, 70, 98, 78, 106, 31, 106);
      star(t, 69, 97, paper);
    });
  }
  function head(g2, team2, x, y, back2, hit) {
    stamp(g2, "face" + team2 + back2 + hit, 48, 47, x - 24, y, 1, false, (t) => {
      const [a, b, c, d, e, f] = skins[team2], m = colors[team2], red = team2 === "fire";
      const p = (...v) => poly(t, ...v);
      p(ink, 4, 12, 12, 4, 34, 4, 44, 13, 43, 21, 48, 22, 46, 31, 42, 33, 40, 38, 31, 46, 17, 46, 8, 38, 6, 33, 2, 31, 0, 22, 5, 21);
      rect(t, 2, 23, 43, 6, c);
      p(a, 7, 12, 41, 12, 40, 31, 37, 38, 30, 44, 18, 44, 10, 37, 7, 30);
      p(c, 7, 14, 40, 14, 38, 32, 30, 40, 19, 41, 10, 33);
      p(d, 8, 18, 33, 16, 35, 28, 29, 34, 27, 39, 19, 39, 12, 32);
      const hair = red ? "#773126" : "#1c3048";
      p(ink, 4, 23, 2, 15, 5, 11, 3, 8, 11, 6, 13, 2, 20, 3, 27, 0, 30, 3, 39, 2, 38, 5, 44, 6, 42, 10, 46, 14, 43, 25, 38, 23, 37, 14, 12, 15, 9, 24);
      p(hair, 5, 18, 8, 12, 7, 9, 15, 9, 16, 5, 22, 6, 27, 3, 30, 6, 36, 4, 34, 8, 41, 8, 39, 12, 43, 15, 40, 21, 38, 16, 10, 17, 7, 21);
      p(red ? "#e96928" : "#385881", 9, 11, 18, 7, 18, 9, 26, 5, 30, 7, 24, 10);
      if (back2) {
        p(ink, 6, 18, 42, 18, 40, 32, 36, 39, 29, 40, 28, 38, 19, 40, 14, 38, 10, 38, 7, 30);
        p(hair, 7, 17, 38, 17, 36, 30, 30, 36, 28, 33, 19, 36, 13, 32);
      } else {
        for (const i of [-1, 1]) {
          t.save();
          t.translate(24, 0);
          t.scale(i, 1);
          p(b, 1, 23, 13, 20, 13, 26, 8, 30, 4, 29);
          p(ink, 1, 24, 10, 19, 15, 20, 11, 23, 2, 26);
          if (!hit) {
            p(paper, 3, 26, 12, 23, 11, 27, 5, 28);
            rect(t, 5, 24, 3, 4, ink);
            rect(t, 5, 25, 1, 1, paper);
          } else p(ink, 2, 26, 10, 24, 12, 26, 3, 28);
          p(e, 6, 29, 13, 27, 10, 31);
          t.restore();
        }
        p(a, 19, 30, 24, 26, 29, 30, 25, 32, 22, 32);
        p(f, 21, 29, 23, 24, 25, 29);
        p(ink, 15, 36, 19, 33, 30, 33, 33, 37, 29, 39, 20, 39);
        rect(t, 19, 35, 11, 2, paper);
        if (red) {
          p("#632226", 10, 34, 18, 32, 23, 31, 29, 32, 37, 34, 34, 37, 29, 34, 20, 34, 14, 37);
          rect(t, 20, 40, 9, 2, hair);
        } else rect(t, 20, 40, 8, 1, c);
      }
      p(ink, 4, 13, 22, 10, 44, 13, 43, 21, 24, 18, 5, 21);
      p(m[2], 4, 14, 24, 11, 44, 14, 43, 19, 24, 17, 4, 19);
      p(m[3], 5, 14, 24, 11, 39, 14, 23, 14, 5, 17);
      star(t, 24, 15, sun);
    });
  }
  function arm(g2, team2, side, x, y, extended) {
    const [, b, c, d, e] = skins[team2];
    g2.save();
    g2.scale(side, 1);
    x *= side;
    const elbow = Math.round(46 + (x - 45) * 0.4), elbowY = Math.max(44, Math.round(62 + (y - 26) * 0.36));
    poly(g2, ink, 30, 18, 40, 17, 50, 22, elbow + 13, elbowY - 5, elbow + 8, elbowY + 10, elbow - 9, elbowY + 12, elbow - 17, elbowY - 6, 35, 37);
    poly(g2, b, 31, 20, 40, 19, 48, 23, elbow + 11, elbowY - 5, elbow + 7, elbowY + 8, elbow - 8, elbowY + 10, elbow - 15, elbowY - 5, 34, 34);
    poly(g2, c, 31, 20, 39, 19, 47, 23, 50, 36, 46, 40, 38, 37, 33, 41, 34, 32);
    poly(g2, d, 31, 20, 39, 19, 46, 23, 48, 30, 41, 26, 35, 28, 34, 36);
    poly(g2, e, 34, 20, 40, 20, 45, 23, 39, 22, 34, 24);
    poly(g2, ink, x - 11, y + 3, x + 11, y + 2, elbow + 10, elbowY, elbow + 4, elbowY + 10, elbow - 9, elbowY + 10, elbow - 16, elbowY + 2);
    poly(g2, c, x - 9, y + 4, x + 9, y + 4, elbow + 8, elbowY, elbow + 3, elbowY + 7, elbow - 8, elbowY + 8, elbow - 14, elbowY + 1);
    poly(g2, d, x - 9, y + 4, x, y + 7, elbow - 7, elbowY + 4, elbow - 13, elbowY);
    poly(g2, b, x + 7, y + 4, x + 9, y + 4, elbow + 8, elbowY, elbow + 3, elbowY + 7, elbow - 7, elbowY + 8, elbow + 2, elbowY + 1);
    const scale = 1 + extended * 0.46;
    glove(g2, team2, x - 18 * scale, y - 20 * scale, scale, false, extended > 0.35);
    g2.restore();
  }
  var layer = surface(200, 260);
  function fighter(g2, f, cx2, cy, back2, time2, scale) {
    const { pose: pose2, age, duration, team: team2, side, target, guard } = f;
    const hit = pose2 === "hit", tell = pose2 === "tell", swing = pose2 === "punch" || pose2 === "power";
    const ease = (n, t2) => Math.min(1, n / t2);
    const ramp = swing ? pose2 === "power" ? 10 : 6 : 7;
    const motion = Math.min(ease(age, ramp), duration ? ease(duration - age, ramp + 2) : 1);
    const sway = Math.round(2 * Math.sin(time2 * 0.09));
    const offset = (hit ? -side * 10 : pose2 === "dodge" ? side * 51 : tell ? side * 7 : swing ? -side * 5 : 0) * motion;
    const drop = pose2 === "down" ? ease(age, 19) : pose2 === "rise" ? 1 - ease(age, duration) : 0;
    const bend = pose2 === "duck" ? 41 * motion : pose2 === "dodge" ? 9 * motion : 0;
    const bounce = Math.round(1.6 * Math.sin(time2 * 0.148 + (back2 ? 2 : 0)));
    const t = layer;
    t.clearRect(0, 0, 200, 260);
    t.save();
    t.translate(100, 110);
    const shoulder = Math.round(sway + offset * 0.25);
    t.translate(shoulder, 0);
    jersey(t, team2, back2);
    head(t, team2, Math.round(offset * 0.32), -27 + bounce + (hit ? 3 : 0), back2, hit);
    const drawArm = (i) => {
      let x = 40, y = back2 ? 5 : 21;
      const active2 = i === side;
      if (!back2 && guard) {
        x = guard === "head" ? 25 : 22;
        y = guard === "head" ? 9 : 50;
      }
      if (!back2 && !guard && pose2 === "idle") {
        x = 47;
        y = 43;
      }
      if (pose2 === "block") {
        x = 14;
        y = -9;
      }
      if (tell && active2) {
        x = 48 + 12 * motion;
        y = target === "head" ? -8 : 42;
      }
      if (swing && active2) {
        x -= motion * 29;
        y += (back2 ? target === "head" ? -75 : -33 : target === "head" ? 34 : 75) * motion;
      }
      if (hit || drop) {
        x = 54;
        y = 38;
      }
      arm(t, team2, i, Math.round(i * x), Math.round(y + bounce), active2 && swing ? motion : 0);
      if (tell && active2) {
        star(t, i * x, y - 30, sun, 2);
        rect(t, i * x - 1, y - 45, 3, 5, paper);
      }
    };
    drawArm(side === -1 ? 1 : -1);
    drawArm(side === -1 ? -1 : 1);
    t.restore();
    g2.save();
    if (back2) g2.globalAlpha = 0.58;
    const fall = drop * (back2 ? 113 : 125);
    g2.drawImage(t.canvas, Math.round(cx2 + offset - 100 * scale), Math.round(cy + bend + bounce + fall - 110 * scale), Math.round(200 * scale), Math.round(260 * scale));
    g2.restore();
  }

  // ring.mjs
  var layers = /* @__PURE__ */ new Map();
  function stands(w, h, menu2) {
    const t = surface(w, h), cx2 = w / 2, top = menu2 ? h - 150 : 79;
    let seed = 17;
    const rand = (n) => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return (seed >>> 8) % n;
    };
    rect(t, 0, 0, w, h, ink);
    const sides = [["#0b1b3e", "#102c54", "#154780", "#2372ae", "#5bc8fc"], ["#28182b", "#481c2e", "#772234", "#ae3432", "#ff7953"]];
    for (let j = 0; j < 2; j++) {
      const m = sides[j];
      t.save();
      if (j) {
        t.translate(w, 0);
        t.scale(-1, 1);
      }
      const yy = menu2 ? 0 : 31;
      poly(t, m[0], 0, yy, cx2 - 12, yy, cx2, top + 40, 0, top + 40);
      for (let x = 0; x < cx2 - 20; x += 10) rect(t, x, top - 25 + rand(16), 8, 42, m[1]);
      const rig = menu2 ? 12 : 49;
      for (let i = 0; i < 4; i++) {
        const x = 8 + 27 * i, y = rig + 16 - i * 4;
        poly(t, m[1], x, y, x + 16, y, x + 124, top + 56, x + 47, top + 56);
        poly(t, m[2], x, y, x + 8, y, x + 78, top + 45, x + 56, top + 45);
      }
      for (let i = 0; i < 7; i++) {
        const x = i * 18, y = rig + 16 - i * 3;
        rect(t, x, y - 3, 18, 22, night);
        rect(t, x, y - 4, 18, 2, m[3]);
        for (let k = 0; k < 2; k++) {
          rect(t, x + 1, y + k * 9, 15, 8, m[2]);
          for (let d = 0; d < 2; d++) {
            rect(t, x + 2 + d * 7, y + k * 9 + 1, 6, 6, m[4]);
            rect(t, x + 3 + d * 7, y + k * 9 + 2, 4, 4, paper);
          }
        }
      }
      for (let y = top - 22; y < top + 36; y += 3) {
        const x = rand(cx2 - 10);
        rect(t, x, y, 2, 2, m[3]);
      }
      for (let i = 0; i < 7; i++) {
        const base = top + 9 * i;
        rect(t, 0, base, cx2, 11, m[0]);
        for (let x = -5; x < cx2; x += 7 + rand(6)) {
          const y = base - rand(5), z = rand(5), skin = ["#93564b", "#e28a5c", "#774036", "#bf775d", "#ffbe83"][z];
          const shirt = [m[2], m[3], m[4], m[3], "#ded6b5", "#22445a", "#c78334"][rand(7)];
          const hair = rand(5) ? ink : "#754329";
          rect(t, x - 4, y + 5, 9, 6, ink);
          rect(t, x - 3, y + 5, 7, 5, shirt);
          rect(t, x - 2, y - 1, 5, 6, hair);
          rect(t, x - 1, y + 1, 4, 4, skin);
          rect(t, x - 2, y, 5, 2, hair);
          if (rand(4) === 0) rect(t, x - 2, y - 1, 6, 2, shirt);
          if (rand(3) === 0) for (const a of [-1, 1]) {
            rect(t, x + 4 * a, y + 2, 2, 5, shirt);
            rect(t, x + 5 * a, y, 2, 3, skin);
            rect(t, x + 6 * a, y - 2, 2, 3, skin);
          }
        }
      }
      t.restore();
    }
    if (!menu2) {
      rect(t, 0, 136, w, 37, "#13233a");
      for (let x2 = cx2 - 210; x2 < w; x2 += 90) {
        text(t, "MILLSTADT EMS", x2, 149, 1, "#829db3");
        star(t, x2 + 45, 152, sun);
      }
      const mat = "#3e91ac";
      rect(t, 0, 166, w, h, mat);
      rect(t, 0, 167, w, 6, "#24668c");
      poly(t, "#52acc4", 0, h, 75, 176, w - 75, 176, w, h);
      poly(t, "#6fc2cb", w * 0.22, h, w * 0.33, 176, w * 0.67, 176, w * 0.78, h);
      for (const i of [-1, 1]) {
        const x2 = cx2 + (cx2 - 34) * i, m = i < 0 ? colors.police : colors.fire;
        poly(t, "#25567d", x2, 164, x2 + 4, 164, x2 + i * 78 + 10, h, x2 + i * 78, h);
        rect(t, x2 - 9, 89, 18, 85, ink);
        rect(t, x2 - 7, 91, 14, 79, m[1]);
        rect(t, x2 - 7, 91, 10, 79, m[3]);
        for (let j = 0; j < 3; j++) {
          const y = 106 + j * 23, c = [colors.fire[2], paper, colors.police[2]][j];
          rect(t, x2 - 12, y - 6, 24, 15, ink);
          rect(t, x2 - 11, y - 5, 22, 11, m[2]);
          rect(t, x2 - 9, y - 4, 17, 3, m[3]);
          const endpoint = i < 0 ? 0 : w;
          poly(t, ink, x2, y - 1, x2, y + 5, endpoint, y + j * 6 + 9, endpoint, y + j * 6 + 2);
          poly(t, c, x2, y, x2, y + 3, endpoint, y + j * 6 + 7, endpoint, y + j * 6 + 3);
        }
      }
      for (let j = 0; j < 3; j++) {
        const y = 106 + j * 23;
        rect(t, 34, y - 1, w - 68, 6, ink);
        rect(t, 34, y, w - 68, 3, [colors.fire[2], paper, colors.police[2]][j]);
        rect(t, 34, y, w - 68, 1, [colors.fire[4], paper, colors.police[4]][j]);
      }
      const x = cx2 + (w > 390 ? 134 : 100);
      rect(t, x - 11, 154, 9, 33, ink);
      rect(t, x + 2, 154, 9, 33, ink);
      for (const i of [-1, 1]) {
        rect(t, x + i * 8 - 6, 184, 13, 5, ink);
        rect(t, x + i * 8 - 5, 185, 11, 2, "#38556a");
        rect(t, x + i * 12 - 3, 129, 6, 23, "#ef9658");
        rect(t, x + i * 12 - 4, 128, 8, 10, night);
        rect(t, x + i * 12 - 4, 133, 8, 2, sun);
      }
      rect(t, x - 11, 125, 22, 34, ink);
      rect(t, x - 10, 126, 20, 28, "#194873");
      rect(t, x - 10, 127, 20, 2, sun);
      rect(t, x - 8, 132, 16, 12, night);
      text(t, "EMS", x + 1, 134, 1, paper);
      rect(t, x - 7, 110, 14, 14, ink);
      rect(t, x - 6, 114, 12, 10, "#ed965b");
      rect(t, x - 5, 124, 10, 2, "#d27547");
      rect(t, x - 4, 117, 2, 2, ink);
      rect(t, x + 2, 117, 2, 2, ink);
      rect(t, x - 2, 121, 4, 1, paper);
      rect(t, x - 8, 108, 16, 6, night);
      rect(t, x - 9, 112, 18, 2, "#3977a0");
      rect(t, x - 1, 109, 2, 4, paper);
      rect(t, x - 2, 110, 4, 2, paper);
    }
    return t.canvas;
  }
  function backdrop(g2, w, h, menu2, time2) {
    const id = w + ":" + h + menu2;
    if (!layers.has(id)) layers.set(id, stands(w, h, menu2));
    g2.drawImage(layers.get(id), 0, 0);
    for (let i = 0; i < 4; i++) {
      const q = Math.floor(time2 / 34) + i * 43;
      const x = (q * 47 + 13) % w, y = (menu2 ? h - 145 : 80) + q * 17 % 45;
      if ((Math.floor(time2) + i * 4) % 34 < 6) {
        rect(g2, x - 2, y, 5, 1, paper);
        rect(g2, x, y - 2, 1, 5, paper);
      }
    }
  }
  function crest(g2, cx2, y) {
    for (const i of [-1, 1]) {
      const x = cx2 + i * 52;
      star(g2, x, y + 4, sun);
      for (let k = 0; k < 3; k++) rect(g2, x + i * (12 + k * 4), y + 3 - k, 3, 1 + k * 2, sun);
    }
    shadow(g2, "MILLSTADT EMS", cx2, y, 1, paper);
  }
  function logo(g2, cx2, y) {
    if (!layers.has("logo")) {
      let headline2 = function(s, k, top, c, shade, bold) {
        for (let j = 7; j >= 0; j--) {
          const dx = -Math.round(j / 3);
          for (const i of [-2, 0, 2]) text(t, s, 134 + i + dx, top + j, k, ink, "center", bold, 1);
        }
        text(t, s, 132, top + 5, k, "#8a301c", "center", bold, 1);
        text(t, s, 133, top + 3, k, "#da5220", "center", bold, 1);
        text(t, s, 134, top, k, shade, "center", bold, 1);
        for (const [n, color] of [[0.77, c], [0.42, s === "KNOCKOUT" ? "#ffdf52" : paper], [0.07, paper]]) {
          t.save();
          t.beginPath();
          t.rect(0, top, 268, Math.ceil(n * k * 7));
          t.clip();
          text(t, s, 134, top, k, color, "center", bold, 1);
          t.restore();
        }
      };
      var headline = headline2;
      const t = surface(268, 78);
      for (let i = 0; i < 3; i++) {
        const d = 8 * i;
        strip(t, 21 + d, 4 + i * 6, 51 - d, 4, colors.police[3]);
        strip(t, 196, 4 + i * 6, 51 - d, 4, colors.fire[2]);
      }
      headline2("CODE 3", 3, 0, paper, "#a4d4df", 2);
      headline2("KNOCKOUT", 5, 27, "#ffbb29", "#ff8927", 3);
      layers.set("logo", t.canvas);
    }
    g2.drawImage(layers.get("logo"), cx2 - 134, y);
  }
  function poster(g2, w, h, time2) {
    const cx2 = w / 2, narrow = w < 400;
    backdrop(g2, w, h, true, time2);
    const high = narrow ? 101 : 44, scale = narrow ? 1.44 : 1.95;
    const base = narrow ? 237 : 208;
    for (let i = 0; i < 3; i++) {
      const y = base - 56 + i * 25;
      rect(g2, 0, y - 2, w, 9, ink);
      rect(g2, 0, y, w, 4, ["#ee3936", paper, "#2065ce"][i]);
      rect(g2, 0, y, w, 1, [colors.fire[4], paper, ice][i]);
    }
    const bob = Math.round(1.25 * Math.sin(time2 * 0.076));
    portrait(g2, "police", 0, high + bob, scale);
    portrait(g2, "fire", w, high - bob, scale);
    if (narrow) rect(g2, cx2 - 74, 0, 148, 25, ink);
    crest(g2, cx2, narrow ? 12 : 8);
    logo(g2, cx2, narrow ? 29 : 22);
    const line = narrow ? 105 : 96;
    strip(g2, cx2 - 70, line - 4, 140, 16, ink);
    shadow(g2, "CHARITY FIGHT NIGHT", cx2, line, 1, paper);
    const mid = narrow ? 179 : 153;
    poly(g2, ink, cx2 - 17, mid - 38, cx2 + 28, mid - 38, cx2 + 10, mid - 9, cx2 + 27, mid - 9, cx2 - 19, mid + 41, cx2 - 11, mid + 12, cx2 - 34, mid + 12);
    poly(g2, "#ef5225", cx2 - 12, mid - 33, cx2 + 21, mid - 33, cx2 + 4, mid - 5, cx2 + 20, mid - 5, cx2 - 13, mid + 31, cx2 - 5, mid + 8, cx2 - 27, mid + 8);
    poly(g2, sun, cx2 - 9, mid - 33, cx2 + 14, mid - 33, cx2 - 3, mid - 2, cx2 + 11, mid - 2, cx2 - 10, mid + 24, cx2 - 2, mid + 5, cx2 - 23, mid + 5);
    for (let i = -2; i <= 2; i++) for (const j of [-2, 0, 2, 4]) text(g2, "VS", cx2 + i, mid - 14 + j, 4, ink, "center", 2, 1);
    text(g2, "VS", cx2, mid - 14, 4, paper, "center", 2, 1);
  }
  function ribbon(g2, x, y, w, team2, selected2) {
    const m = colors[team2], name = team2 === "fire" ? "HANK FLINT" : "DASH MERCER", cx2 = Math.round(x + w * 0.5);
    strip(g2, x - 2, y - 2, w + 4, 44, ink, 11);
    strip(g2, x, y, w, 39, selected2 ? sun : m[3], 11);
    strip(g2, x + 3, y + 2, w - 6, 35, m[0], 10);
    strip(g2, x + 4, y + 3, w - 8, 21, m[2], 6);
    strip(g2, x + 3, y + 17, w - 10, 7, m[1], 2);
    shadow(g2, team2.toUpperCase(), cx2 + 2, y + 5, 2, paper, "center", 1, 0.5);
    text(g2, name, cx2 - 3, y + 27, 1, paper);
    if (selected2) {
      strip(g2, cx2 - 23, y - 12, 48, 13, sun);
      text(g2, "1P", cx2, y - 9, 1, ink);
      for (const i of [-1, 1]) star(g2, cx2 + i * (team2 === "fire" ? 36 : 47) + 3, y + 13, sun);
    }
  }
  function meter(g2, x, y, w, h, amount, color, reverse = false) {
    rect(g2, x - 1, y - 1, w + 2, h + 2, ink);
    rect(g2, x, y, w, h, "#374059");
    const amt = Math.round(w * amount / 100), left = reverse ? x + w - amt : x;
    rect(g2, left, y, amt, h, color);
    if (h >= 5) {
      rect(g2, left, y, amt, 1, paper);
      for (let n = 1; n < 10; n++) rect(g2, x + n * w * 0.1, y, 1, h, night);
    }
  }
  function hud(g2, b, w) {
    const cx2 = w / 2;
    rect(g2, 0, 0, w, 42, ink);
    for (const f of [b.player, b.cpu]) {
      const rev = f === b.cpu, m = colors[f.team], x = rev ? cx2 + 40 : 8, width = cx2 - 48;
      const start2 = rev ? w - 8 : 8, dir = rev ? "right" : "left";
      rect(g2, x, 1, width, 2, m[2]);
      shadow(g2, f.name, start2, 6, w > 380 ? 2 : 1, paper, dir, w > 380 ? 1 : 0);
      const top = w > 380 ? 23 : 16;
      meter(g2, x, top, width, 7, f.hp, f.hp < 25 ? "#ff6545" : m[3], rev);
      meter(g2, x, top + 10, width, 4, f.stamina, mint, rev);
      for (let i = 0; i < 2; i++) rect(g2, rev ? x + i * 7 : x + width - 5 - i * 7, 7, 5, 5, i < f.downs ? sun : "#354a61");
    }
    rect(g2, 0, w > 380 ? 39 : 32, w, 11, ink);
    const line = w > 380 ? 40 : 33;
    text(g2, "STA", 8, line, 1, mint, "left");
    text(g2, "KO", 40, line, 1, sun, "left");
    meter(g2, 55, line, cx2 - 95, 7, b.ko, sun);
    text(g2, "STA", w - 8, line, 1, mint, "right");
    text(g2, "SCORE " + String(b.score).padStart(6, "0"), cx2 + 40, line, 1, sun, "left");
    const s = Math.ceil(b.clock / 60);
    text(g2, "RD " + b.round + "/3", cx2, 5, 1, sun);
    text(g2, Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"), cx2, 17, 2, s < 11 ? "#ff7543" : paper);
    text(g2, "1P   CPU", cx2, 34, 1, ice);
  }
  function action(g2, b, w, h, time2, fx2, touch2, input2) {
    const cx2 = w / 2;
    backdrop(g2, w, h, false, time2);
    const shake = fx2?.type === "power" ? Math.round(Math.sin(fx2.life * 1.4) * fx2.life * 0.23) : 0;
    fighter(g2, b.cpu, cx2 + shake, 109, false, time2, 1.33);
    fighter(g2, b.player, cx2 - 8, 199, true, time2, 1.44);
    if (fx2 && ["hit", "power", "counter", "guard"].includes(fx2.type)) {
      const x = cx2 + fx2.side * 16, y = (fx2.target === "head" ? 94 : 159) + (fx2.who === "cpu" ? 84 : 0);
      for (let i = 0; i < 9; i++) {
        const a = i * 6.28 / 9, r = (18 - fx2.life) * 2 + 10;
        const dx = x + Math.cos(a) * r, dy = y + Math.sin(a) * r;
        if (i % 3 === 0) star(g2, dx, dy, fx2.type === "guard" ? ice : sun);
        else rect(g2, dx, dy, 3, 3, paper);
      }
      if (fx2.text) label(g2, x, y - 20 + fx2.life, fx2.text, sun);
    }
    hud(g2, b, w);
    const cue = (s, c, y = 57, k = 2) => {
      const wid = (s.length * 6 - 1) * k + 24;
      strip(g2, cx2 - wid / 2, y - 4, wid, 7 * k + 9, ink);
      shadow(g2, s, cx2, y, k, c, "center", k > 1 ? 1 : 0);
    };
    if (b.phase === "fight" && b.ko === 100 && b.hint) label(g2, cx2, 222, "KO READY!", sun);
    if (b.phase === "intro") {
      cue("ROUND " + b.round, sun, 122, 3);
      cue("3 X 90 SECONDS", paper, 153, 1);
    } else if (b.phase === "break") {
      cue("TIME!", sun, 98, 3);
      cue("POINTS  " + b.player.points + " - " + b.cpu.points, paper, 131, 2);
      cue("ROUND " + (b.round + 1) + " IN " + Math.ceil((240 - b.phaseAge) / 60), mint, 159, 1);
    } else if (b.phase === "count") {
      cue(!b.down ? "UP!" : b.count || "DOWN!", sun, 91, 5);
      if (b.down === "player") {
        cue("MASH PUNCH!", paper, 146);
        meter(g2, cx2 - 72, 169, 144, 10, 100 * b.mash / b.needed, mint);
      } else if (b.down) cue("MEDIC COUNT", paper, 146, 1);
    } else if (b.hint) {
      cue(b.hint === "DUCK" ? "↓↓ DUCK" : b.hint === "DODGE LEFT" ? "← DODGE LEFT" : "DODGE RIGHT →", sun);
      const ratio = b.cpu.pose === "tell" ? 1 - b.cpu.age / b.cpu.duration : 0;
      rect(g2, cx2 - 58, 77, 116, 3, ink);
      rect(g2, cx2 - 57, 78, 114 * ratio, 1, sun);
    } else if (b.counter) {
      cue("COUNTER!", mint);
      rect(g2, cx2 - 48, 76, 96 * b.counter / 66, 3, mint);
    } else if (fx2?.type === "tired") cue("REST", sun);
    else if (b.ko === 100) cue("KO READY!", sun);
    else if (b.cpu.guard) cue(b.cpu.guard === "head" ? "AIM BODY" : "AIM HEAD", paper, 58, 1);
    if (b.phase === "fight") {
      if (b.player.pose === "block" || b.player.pose === "duck") label(g2, cx2, 221, b.player.pose.toUpperCase(), ice);
      if (!touch2 && w > 380) {
        const key = (a) => input2.label(a, input2.connected ? "pad" : "key");
        rect(g2, 0, 269, w, 19, ink);
        text(g2, key("lp") + " / " + key("rp") + "  PUNCH", 10, 275, 1, paper, "left");
        text(g2, key("up") + " + PUNCH  HEAD", cx2 - 49, 275, 1, ice);
        text(g2, key("down") + "  BLOCK", w - 147, 275, 1, paper);
        text(g2, key("ko") + "  KO", w - 12, 275, 1, sun, "right");
      }
    }
  }

  // main.mjs
  var KEY2 = "mems.knockout.v1";
  var $ = (id) => document.getElementById(id);
  var canvas = $("ring");
  var g = canvas.getContext("2d", { alpha: false });
  var pad = $("pad");
  var audio = createAudio();
  var input = createInput(onPress, () => {
    audio.play("select");
    layout();
  });
  var moves = { lp: "LEFT PUNCH", rp: "RIGHT PUNCH", ko: "KO PUNCH", up: "AIM HEAD", left: "DODGE LEFT", right: "DODGE RIGHT", down: "BLOCK / DUCK", pause: "PAUSE" };
  var letters2 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var team = "police";
  var mode = "menu";
  var returnMode = "menu";
  var selected = 0;
  var bout = null;
  var fx = null;
  var W;
  var H;
  var cx;
  var compact;
  var touch;
  var muted = false;
  var scores = [];
  var saved = true;
  var active = true;
  var disposed = false;
  var time = 0;
  var lastTime = 0;
  var bank = 0;
  var initials = ["A", "A", "A"];
  var cursor = 0;
  var typed = 0;
  var buttons = [];
  var lastScore = null;
  var touchMode = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
  var touchKeys = [...pad.querySelectorAll("button")];
  try {
    const data = JSON.parse(localStorage.getItem(KEY2));
    muted = data?.muted === true;
    if (Array.isArray(data?.scores)) scores = data.scores.filter((s) => /^[A-Z]{3}$/.test(s?.name) && Number.isSafeInteger(s.score) && s.score >= 0).slice(0, 5);
  } catch {
    saved = false;
  }
  function save() {
    try {
      localStorage.setItem(KEY2, JSON.stringify({ muted, scores }));
      saved = true;
    } catch {
      saved = false;
    }
  }
  function sound() {
    audio.sync(active && !document.hidden && !muted && !disposed, mode === "play");
  }
  function exit() {
    audio.sync(false, false);
    if (window.parent !== window) window.parent.postMessage("district39:exit", "*");
    else location.assign("/games");
  }
  function change(next) {
    input.reset();
    mode = next;
    selected = 0;
    bank = 0;
    lastTime = 0;
    layout();
    sound();
  }
  function back() {
    if (input.capturing) {
      input.cancel();
      return;
    }
    switch (mode) {
      case "menu":
        exit();
        break;
      case "controls":
        change(returnMode);
        break;
      case "play":
        change("paused");
        break;
      case "paused":
        change("play");
        break;
      case "entry":
        change("result");
        break;
      default:
        change("menu");
    }
  }
  function start() {
    bout = createBout(team);
    fx = null;
    lastScore = null;
    audio.unlock();
    change("play");
  }
  function controls() {
    returnMode = mode;
    change("controls");
  }
  function toggle() {
    muted = !muted;
    save();
    sound();
    layout();
  }
  function record() {
    lastScore = { name: initials.join(""), score: bout.score };
    scores.push(lastScore);
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 5);
    save();
    change("scores");
  }
  function choose(side) {
    team = side;
    selected = 0;
    layout();
  }
  function cycle(i, d) {
    cursor = i;
    typed = 0;
    initials[i] = letters2[(letters2.indexOf(initials[i]) + d + 26) % 26];
  }
  function add(id, name, x, y, w, h, run, draw, nav = true) {
    const el = document.createElement("button");
    const index = buttons.filter((b) => b.nav).length;
    el.id = id;
    el.setAttribute("aria-label", name);
    if (id === "police" || id === "fire") el.setAttribute("aria-pressed", String(team === id));
    el.style.cssText = "left:" + 100 * x / W + "%;top:" + 100 * y / H + "%;width:" + 100 * w / W + "%;height:" + 100 * h / H + "%";
    function focus() {
      if (nav && !input.capturing) selected = index;
    }
    el.onfocus = focus;
    el.onpointermove = (e) => {
      if (e.pointerType === "mouse" && (e.movementX || e.movementY)) focus();
    };
    el.onclick = () => {
      if (input.capturing && id !== "cancel") return;
      focus();
      run();
      audio.play("select");
    };
    $("buttons").appendChild(el);
    buttons.push({ id, nav, el, run, paint: () => draw(nav && selected === index) });
  }
  function button(id, s, x, y, w, h, k, run, primary = false) {
    add(id, s, x, y, w, h, run, (focus) => {
      const on = focus || primary && selected === 0;
      const c = on ? sun : paper;
      strip(g, x - 2, y, w + 4, h + 3, ink, 8);
      strip(g, x, y, w, h, focus ? paper : on ? "#d36723" : "#4d7791", 8);
      strip(g, x + 2, y + 2, w - 4, h - 4, on ? sun : night, 7);
      if (on) strip(g, x + 2, y + h - 6, w - 5, 4, "#f79c2b", 2);
      const baseline = y + (h - 7 * k) / 2 - 1;
      text(g, s, x + w / 2, baseline, k, on ? ink : c, "center", k === 2 ? 1 : 0, k === 2 ? 0.35 : 0);
      if (focus) {
        const left = x + (w - s.length * 6 * k) / 2 - 9, mid = y + h / 2;
        poly(g, ink, left, mid - 4, left + 5, mid, left, mid + 4);
      }
    });
  }
  function tools() {
    add("exit", mode === "menu" ? "Back to arcade" : "Back", 2, 1, compact ? 42 : 58, 23, back, () => {
      strip(g, 4, 4, compact ? 32 : 53, 15, ink);
      shadow(g, compact ? "←" : "← ARCADE", compact ? 20 : 30, 8, 1, ice);
    }, false);
    add("sound", muted ? "Turn on sound" : "Mute sound", W - 38, 0, 36, 24, toggle, () => {
      const x = W - 23;
      strip(g, x - 12, 3, 30, 17, ink);
      rect(g, x - 4, 9, 5, 6, paper);
      poly(g, paper, x, 9, x + 5, 5, x + 5, 18, x, 14);
      if (!muted) {
        rect(g, x + 7, 9, 1, 5, ice);
        rect(g, x + 10, 7, 1, 9, ice);
      } else {
        text(g, "X", x + 10, 8, 1, "#ff7850");
      }
    }, false);
  }
  function gameButtons() {
    add("pause", "Pause fight", 0, compact ? 43 : 51, 44, 30, back, () => {
      strip(g, 5, compact ? 45 : 53, 29, 17, ink);
      for (const n of [15, 21]) rect(g, n, compact ? 49 : 57, 3, 9, paper);
    }, false);
    add("sound", muted ? "Turn on sound" : "Mute sound", W - 44, compact ? 43 : 51, 44, 30, toggle, () => {
      strip(g, W - 37, compact ? 45 : 53, 32, 17, ink);
      text(g, muted ? "OFF" : "SND", W - 21, compact ? 50 : 58, 1, muted ? "#ff7850" : paper);
    }, false);
  }
  function menu() {
    const y = compact ? 234 : 193, w = compact ? 145 : 161;
    for (const id of ["police", "fire"]) {
      const x = id === "police" ? compact ? 9 : 18 : W - w - (compact ? 9 : 18);
      add(
        id,
        id === "police" ? "Choose Millstadt PD, Dash Mercer" : "Choose Millstadt Fire, Hank Flint",
        x,
        compact ? 110 : 48,
        w,
        y - (compact ? 110 : 48) + 41,
        () => choose(id),
        () => ribbon(g, x, y, w, id, id === team),
        false
      );
    }
    button("start", "FIGHT", cx - 69, compact ? 296 : 216, 138, compact ? 37 : 32, 2, start, true);
    if (compact) {
      button("controls", "CONTROLS", 16, 347, 137, 31, 1, controls);
      button("scores", "HIGH SCORES", 166, 347, 138, 31, 1, () => change("scores"));
    } else {
      button("controls", "CONTROLS", 49, 249, 112, 26, 1, controls);
      button("scores", "HIGH SCORES", W - 161, 249, 112, 26, 1, () => change("scores"));
    }
    tools();
  }
  function layout() {
    const vw = document.body.clientWidth, vh = document.body.clientHeight;
    compact = vw / vh < 1.21;
    W = compact ? 320 : 512;
    cx = W / 2;
    H = compact && mode === "menu" ? 394 : 288;
    touch = touchMode && mode === "play";
    pad.hidden = !touch;
    pad.className = (compact ? "below " : "") + team;
    const bottom = touch && compact ? pad.offsetHeight : 0;
    const scale = Math.min(vw / W, (vh - bottom) / H);
    document.querySelector("main").style.width = vw + "px";
    $("stage").style.cssText = "width:" + Math.round(W * scale) + "px;height:" + Math.round(H * scale) + "px";
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    g.imageSmoothingEnabled = false;
    canvas.setAttribute("aria-label", mode === "menu" ? "Choose a corner. Left for Police, right for Fire. Enter or punch to fight." : mode === "play" ? bout.player.name + " versus " + bout.cpu.name : "Code 3 Knockout " + mode);
    $("status").textContent = "";
    $("buttons").replaceChildren();
    buttons = [];
    const top = (id, title, y, fn) => button(id, title, cx - 99, y, 198, 29, 1, fn);
    if (mode === "menu") menu();
    else if (mode === "play") gameButtons();
    else if (mode === "paused") {
      top("resume", "RESUME", 82, back);
      top("controls", "CONTROLS", 123, controls);
      top("mute", muted ? "SOUND OFF" : "SOUND ON", 164, toggle);
      top("leave", "END FIGHT", 205, () => change("menu"));
    } else if (mode === "scores") top("menu", "BACK TO RING", 231, () => change("menu"));
    else if (mode === "controls") {
      Object.entries(moves).forEach(([a, name], i) => {
        const y = 54 + i * 18;
        add("map-" + a, "Map " + name, cx - 131, y - 5, 262, 18, () => {
          input.capture(a);
          layout();
        }, (focus) => {
          rect(g, cx - 131, y - 5, 262, 17, focus ? sun : i % 2 ? night : ink);
          text(g, name, cx - 122, y, 1, focus ? ink : paper, "left");
          text(g, input.label(a, "key"), cx + 15, y, 1, focus ? ink : ice);
          text(g, input.label(a, "pad"), cx + 96, y, 1, focus ? ink : mint);
        });
      });
      button("defaults", "RESET", cx - 126, 247, 112, 26, 1, () => {
        input.defaults();
        layout();
      });
      button("done", "DONE", cx + 12, 247, 112, 26, 1, back);
      if (input.capturing) {
        for (const b of buttons) b.el.disabled = true;
        add("cancel", "Cancel binding", cx - 75, 154, 150, 33, () => input.cancel(), () => {
          rect(g, cx - 143, 92, 286, 101, ink);
          rect(g, cx - 143, 92, 286, 2, sun);
          rect(g, cx - 143, 191, 286, 2, sun);
          text(g, moves[input.capturing], cx, 105, 2, sun);
          text(g, "PRESS A KEY OR MOVE A CONTROL", cx, 135);
          strip(g, cx - 75, 155, 150, 26, night);
          text(g, "CANCEL", cx, 164, 1, paper);
        }, false);
      }
    } else if (mode === "result") {
      if (bout.score > 0 && (scores.length < 5 || bout.score > scores[4].score)) {
        top("enter", "ENTER INITIALS", 147, () => {
          initials = ["A", "A", "A"];
          cursor = typed = 0;
          change("entry");
        });
      }
      top("rematch", "REMATCH", 184, start);
      top("menu", "CHANGE CORNERS", 221, () => change("menu"));
    } else if (mode === "entry") {
      for (let i = 0; i < 3; i++) for (const d of [1, -1]) {
        const x = cx + 64 * (i - 1), y = d === 1 ? 77 : 159;
        add(
          "letter-" + i + (d > 0 ? "-up" : "-down"),
          (d === 1 ? "Next" : "Previous") + " letter " + (i + 1),
          x - 29,
          y,
          58,
          32,
          () => cycle(i, d),
          () => text(g, d === 1 ? "↑" : "↓", x, y + 7, 2, cursor === i ? sun : paper),
          false
        );
      }
      top("save", "SAVE SCORE", 227, record);
    }
  }
  function onPress(a, held) {
    if (!active || document.hidden || disposed) return;
    if (a === "back") return back();
    if (mode === "play") {
      if (a === "pause" || a === "accept") return back();
      press(bout, a, held);
      return;
    }
    audio.unlock();
    if (mode === "entry") {
      if (a === "up" || a === "down") cycle(cursor, a === "up" ? 1 : -1);
      if (a === "left" || a === "right") {
        cursor = (cursor + (a === "left" ? 2 : 1)) % 3;
        typed = 0;
      }
      if (a === "accept" || a === "ko") record();
      if (a === "lp" || a === "rp") {
        if (cursor < 2) cursor++;
        else record();
      }
      return;
    }
    if (mode === "menu" && (a === "left" || a === "right")) {
      choose(a === "left" ? "police" : "fire");
      audio.play("select");
      return;
    }
    if (a === "pause" && mode === "paused") return back();
    if (a === "ko" && mode !== "menu" && mode !== "result") return back();
    const list = buttons.filter((b) => b.nav);
    if (["accept", "lp", "rp", "ko", "pause"].includes(a)) {
      list[selected]?.run();
    } else {
      const delta = a === "down" || a === "right" ? 1 : -1;
      selected = (selected + delta + list.length) % list.length;
    }
    audio.play("select");
  }
  function drawMenu() {
    poster(g, W, H, time);
    if (!compact) {
      rect(g, 0, 211, W, 77, ink);
      rect(g, 0, 237, 166, 2, "#205689");
      rect(g, W - 166, 237, 166, 2, "#9d2a2a");
      strip(g, cx - 72, 187, 144, 20, ink);
      shadow(g, "← PICK A SIDE →", cx, 194, 1, paper);
      text(g, touchMode ? "TAP A CORNER" : "ENTER OR PUNCH", cx, 261, 1, ice);
    } else {
      rect(g, 0, 243, W, H - 243, ink);
      text(g, "← PICK A SIDE →", cx, 282, 1, paper);
    }
  }
  function panel() {
    const heading = { paused: "TIME OUT", controls: "CONTROLS", scores: "HIGH SCORES", result: bout?.winner === "draw" ? "DRAW" : bout?.winner === "player" ? "YOU WIN!" : "GOOD BOUT!", entry: "YOUR INITIALS" };
    backdrop(g, W, H, false, time);
    rect(g, cx - 151, 6, 302, 276, ink);
    for (const y of [8, 277]) {
      rect(g, cx - 147, y, 147, 2, "#228dde");
      rect(g, cx, y, 147, 2, "#ef4537");
    }
    shadow(g, heading[mode], cx, mode === "controls" ? 17 : 30, mode === "controls" ? 2 : 3, sun, "center", 1, 0.5);
    if (mode === "controls") {
      text(g, "CHOOSE TO REMAP", cx - 122, 38, 1, paper, "left");
      text(g, "KEY", cx + 15, 38, 1, ice);
      text(g, "GAMEPAD", cx + 96, 38, 1, mint);
      text(g, "PUNCH TO BODY  /  HOLD UP FOR HEAD", cx, 199);
      text(g, "HOLD DOWN TO BLOCK  /  TAP TWICE TO DUCK", cx, 211);
      text(g, "DODGE THE TELL, THEN PUNCH TO COUNTER", cx, 223, 1, sun);
      text(g, "CHARGE KO WITH CLEAN HITS", cx, 235, 1, mint);
    } else if (mode === "scores") {
      text(g, saved ? "ON THIS DEVICE" : "THIS SESSION ONLY", cx, 66, 1, ice);
      if (!scores.length) text(g, "FINISH A BOUT TO POST A SCORE", cx, 130, 1, paper);
      scores.forEach((s, i) => {
        const y = 87 + i * 26, col = s === lastScore ? mint : i === 0 ? sun : paper;
        if (i === 0) star(g, cx - 113, y + 7, sun);
        text(g, i + 1 + "  " + s.name + "  " + String(s.score).padStart(6, "0"), cx, y, 2, col);
      });
    } else if (mode === "entry") {
      for (let i = 0; i < 3; i++) {
        const x = cx + (i - 1) * 64;
        text(g, initials[i], x, 114, 5, i === cursor ? sun : paper);
        rect(g, x - 18, 153, 36, 2, i === cursor ? sun : paper);
      }
      text(g, window.parent === window && !input.connected ? "TYPE INITIALS  /  ENTER TO SAVE" : "↑ ↓ LETTER   ← → MOVE   KO SAVE", cx, 203, 1, ice);
    } else if (mode === "result") {
      text(g, bout.winner === "draw" ? "EVEN ON POINTS" : (bout.winner === "cpu" ? bout.cpu : bout.player).name + " BY " + bout.method, cx, 72);
      text(g, "POINTS  " + bout.player.points + " - " + bout.cpu.points, cx, 92, 1, ice);
      text(g, "SCORE " + String(bout.score).padStart(6, "0"), cx, 114, 2, mint);
    }
    if (mode === "paused") text(g, "ROUND " + bout.round, cx, 61);
  }
  function frame(now) {
    if (disposed) return;
    requestAnimationFrame(frame);
    if (!active || document.hidden) return;
    input.poll();
    const step = 1e3 / 60;
    bank += lastTime ? Math.min(150, now - lastTime) : step;
    lastTime = now;
    const threshold = step - 1;
    if (bank < threshold) return;
    while (bank >= threshold) {
      bank -= step;
      if (mode !== "paused") time++;
      if (mode !== "play") continue;
      if (fx && !--fx.life) fx = null;
      tick(bout, input.held);
      for (const event2 of bout.events) {
        audio.play(event2.type);
        if (["tired", "hit", "guard", "power", "counter"].includes(event2.type)) fx = { ...event2, life: 17 };
      }
      bout.events.length = 0;
      if (bout.phase === "end") change("result");
    }
    if (mode === "menu") drawMenu();
    else if (mode === "play") {
      action(g, bout, W, H, time, fx, touch, input);
      if (touch) {
        $("punches").classList.toggle("ready", bout.ko === 100);
        for (const b of touchKeys) b.classList.toggle("on", input.held.has(b.dataset.move));
      }
      const msg = bout.hint || (bout.counter ? "Counter!" : bout.phase === "count" ? "Count " + bout.count : "Round " + bout.round);
      if ($("status").textContent !== msg) $("status").textContent = msg;
    } else panel();
    for (const b of buttons) b.paint();
  }
  function pause() {
    input.reset();
    if (mode === "play") change("paused");
    if (mode === "controls") layout();
    audio.sync(false, false);
  }
  window.district39Back = back;
  window.addEventListener("district39lifecycle", (e) => {
    active = e.detail?.active !== false;
    if (active) sound();
    else pause();
  });
  window.addEventListener("district39arcadeexit", () => {
    disposed = true;
    input.destroy();
    audio.destroy();
  });
  for (const e of ["blur", "pagehide"]) window.addEventListener(e, pause);
  for (const e of ["focus", "pageshow"]) window.addEventListener(e, sound);
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : sound());
  window.addEventListener("resize", layout);
  window.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("keydown", (e) => {
    audio.unlock();
    if (mode !== "entry" || window.parent !== window || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) {
        initials[cursor] = e.key.toUpperCase();
        typed = Math.min(3, typed + 1);
        cursor = Math.min(cursor + 1, 2);
      }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (typed < 3) cursor = Math.max(0, cursor - 1);
      typed = Math.max(0, typed - 1);
      initials[cursor] = "A";
    }
  }, true);
  window.addEventListener("pointerdown", (e) => {
    audio.unlock();
    if (e.pointerType === "touch" && !touchMode) {
      touchMode = true;
      if (mode === "play") layout();
    }
  }, true);
  for (const b of touchKeys) {
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      input.touch(b.dataset.move, true, e.pointerId);
    };
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = (e) => input.touch(b.dataset.move, false, e.pointerId);
  }
  layout();
  sound();
  requestAnimationFrame(frame);
})();
