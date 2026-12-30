"use strict";
(() => {
  // input.mjs
  var keyboard = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    Space: "fire",
    KeyZ: "fire",
    ControlLeft: "fire",
    KeyX: "next",
    AltLeft: "next",
    Digit1: "tool0",
    Digit2: "tool1",
    Digit3: "tool2",
    KeyA: "left",
    KeyD: "right",
    KeyF: "fire",
    KeyG: "next",
    Enter: "start",
    NumpadEnter: "start",
    KeyP: "pause",
    Escape: "back",
    KeyM: "mute"
  };
  var playerTwo = /* @__PURE__ */ new Set(["KeyA", "KeyD", "KeyF", "KeyG"]);
  function keyCode(e) {
    if (e.code && e.code !== "Unidentified") return e.code;
    if (e.key === " ") return "Space";
    if (/^[A-Za-z]$/.test(e.key)) return "Key" + e.key.toUpperCase();
    if (/^[1-3]$/.test(e.key)) return "Digit" + e.key;
    return e.key;
  }
  function readPad(pad, previous) {
    const pressed = (i) => {
      const b = pad.buttons?.[i];
      return !!b?.pressed || (b?.value ?? b) > 0.5;
    };
    const standard = pad.mapping === "standard";
    const x = pad.axes?.[0] || 0, y = pad.axes?.[1] || 0;
    const tilt = (dir, axis) => axis > (previous?.[dir] ? 0.32 : 0.58);
    const dpad = Number(pressed(15)) - Number(pressed(14));
    const move = dpad || Math.sign(x) * Math.min(1, Math.max(0, Math.abs(x) - 0.2) / 0.8);
    return {
      move,
      left: dpad < 0 || tilt("left", -x),
      right: dpad > 0 || tilt("right", x),
      up: pressed(12) || tilt("up", -y),
      down: pressed(13) || tilt("down", y),
      fire: pressed(0) || standard && pressed(7),
      next: standard ? pressed(2) || pressed(5) : pressed(1),
      prev: standard ? pressed(4) : pressed(2),
      start: pressed(9),
      back: pressed(8) || standard && pressed(1)
    };
  }
  function createInput(win, action2) {
    const held = /* @__PURE__ */ new Set(), taps = /* @__PURE__ */ new Set(), seats = /* @__PURE__ */ new Map();
    let tabbing = false, generation = 0;
    function down(e) {
      const key = keyCode(e);
      if (key === "Tab") {
        tabbing = true;
        return;
      }
      if (e.isComposing || e.defaultPrevented || e.metaKey || e.target?.closest?.("input,textarea,select,[contenteditable=true]")) return;
      if ((e.altKey || e.ctrlKey) && !/^(ControlLeft|AltLeft|Arrow\w+|Space)$/.test(key)) return;
      if (tabbing && ["Space", "Enter", "NumpadEnter"].includes(key) && e.target?.closest?.("button,a[href]")) {
        if (e.repeat) e.preventDefault();
        return;
      }
      const name = keyboard[key];
      if (name) e.preventDefault();
      if (e.repeat || held.has(key)) return;
      if (/^Key[A-Z]$/.test(key) && action2("letter" + key[3], 0) === true) return;
      if (!name) return;
      held.add(key);
      taps.add(key);
      action2(name, playerTwo.has(key) ? 1 : 0);
    }
    function up(e) {
      held.delete(keyCode(e));
    }
    function point() {
      tabbing = false;
    }
    function reset() {
      held.clear();
      taps.clear();
      generation++;
      for (const seat of seats.values()) seat.wait = true;
    }
    function poll(count = 1) {
      const idle = () => [{ move: 0, fire: false }, { move: 0, fire: false }];
      const state = idle();
      const epoch2 = generation;
      let pads = [];
      try {
        pads = Array.from(win.navigator.getGamepads?.() ?? []).filter((p) => p && p.connected !== false);
      } catch {
      }
      for (const index of seats.keys()) {
        if (!pads.some((p) => p.index === index)) seats.delete(index);
      }
      for (const pad of pads) {
        if (!seats.has(pad.index)) {
          const player = [0, 1].find((i) => ![...seats.values()].some((s) => s.player === i));
          if (player === void 0) break;
          seats.set(pad.index, { player });
        }
      }
      for (const pad of pads) {
        const seat = seats.get(pad.index);
        if (!seat) continue;
        const previous = seat.last;
        const now2 = seat.last = readPad(pad, previous);
        if (seat.wait) {
          seat.wait = Object.values(now2).some((v) => v === true);
          if (seat.wait) continue;
        }
        const player = count === 1 ? 0 : seat.player;
        if (Math.abs(now2.move) > Math.abs(state[player].move)) state[player].move = now2.move;
        state[player].fire ||= now2.fire;
        for (const key in now2) {
          if (now2[key] !== true || previous?.[key]) continue;
          action2(key, player);
          if (epoch2 !== generation) return idle();
        }
      }
      const on = (key) => held.has(key) || taps.has(key);
      state[0].move = Number(on("ArrowRight")) - Number(on("ArrowLeft")) || state[0].move;
      state[0].fire ||= on("Space") || on("ControlLeft") || on("KeyZ");
      if (count === 2) {
        state[1].move = Number(on("KeyD")) - Number(on("KeyA")) || state[1].move;
        state[1].fire ||= on("KeyF");
      }
      taps.clear();
      return state;
    }
    const listeners = { keydown: down, keyup: up, pointerdown: point, blur: reset };
    for (const [type, fn] of Object.entries(listeners)) win.addEventListener(type, fn);
    function destroy() {
      reset();
      for (const [type, fn] of Object.entries(listeners)) win.removeEventListener(type, fn);
    }
    return { poll, reset, destroy };
  }

  // audio.mjs
  function soundEngine() {
    const track = new Audio("music.mp3");
    track.loop = true;
    track.volume = 0.4;
    let context, bus, enabled = false;
    function sync(on, playing) {
      enabled = on;
      if (bus) bus.gain.value = on ? 1 : 0;
      if (!on || !playing) track.pause();
      else if (track.paused) track.play()?.catch(() => {
      });
    }
    function unlock() {
      try {
        if (!context) {
          context = new (window.AudioContext || window.webkitAudioContext)();
          bus = context.createGain();
          bus.gain.value = enabled ? 1 : 0;
          bus.connect(context.destination);
        }
        if (context.state === "suspended") context.resume().catch(() => {
        });
      } catch {
      }
    }
    function tone(hz, to, duration, delay = 0, volume = 0.07) {
      if (!context || !enabled) return;
      const now2 = context.currentTime + delay, source = context.createOscillator(), v = context.createGain();
      source.type = "triangle";
      source.frequency.setValueAtTime(hz, now2);
      source.frequency.exponentialRampToValueAtTime(to, now2 + duration);
      v.gain.setValueAtTime(1e-3, now2);
      v.gain.linearRampToValueAtTime(volume, now2 + 8e-3);
      v.gain.exponentialRampToValueAtTime(1e-4, now2 + duration);
      source.connect(v);
      v.connect(bus);
      source.start(now2);
      source.stop(now2 + duration + 0.01);
    }
    function cue(name, tool = 0) {
      if (name === "shoot") tone(255 + tool * 120, 710 + tool * 140, 0.115, 0, 0.04);
      else if (name === "ouch") tone(330, 110, 0.26);
      else if (name === "bump") tone(230, 165, 0.12);
      else if (name === "pop") {
        tone(560 + tool * 82, 1350, 0.112);
        tone(960, 1630, 0.09, 0.045, 0.035);
      } else if (name === "clear" || name === "bonus") {
        tone(550, 660, 0.24);
        tone(825, 990, 0.32, 0.1);
        tone(990, 1320, 0.38, 0.2);
      } else tone(440 + tool * 100, 600 + tool * 150, 0.105);
    }
    return { sync, unlock, cue };
  }

  // pixels.mjs
  var ink = "#0b1130";
  var white = "#fffdf2";
  var yellow = "#ffe748";
  function tile(w, h, draw) {
    const canvas2 = document.createElement("canvas");
    canvas2.width = w;
    canvas2.height = h;
    const ctx2 = canvas2.getContext("2d");
    ctx2.imageSmoothingEnabled = false;
    const r = (x, y, w2, h2, c) => {
      ctx2.fillStyle = c;
      ctx2.fillRect(Math.round(x), Math.round(y), w2, h2);
    };
    function line(x, y, X, Y, w2, c) {
      const steps = Math.max(Math.abs(x - X), Math.abs(y - Y), 1);
      for (let i = 0; i <= steps; i++) r(x + (X - x) * i / steps, y + (Y - y) * i / steps, w2, w2, c);
    }
    function oval(x, y, a, b, c) {
      for (let j = -b; j <= b; j++) {
        const dx = Math.round(a * Math.sqrt(1 - j * j / (b + 0.25) ** 2));
        r(x - dx, y + j, dx * 2 + 1, 1, c);
      }
    }
    function poly(points, c) {
      const ys = points.filter((_, i) => i % 2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const xs = [];
        for (let i = 0; i < points.length; i += 2) {
          const j = (i + 2) % points.length, v = points[i + 1], V = points[j + 1];
          if (v > y !== V > y) xs.push(Math.round(points[i] + (y - v) / (V - v) * (points[j] - points[i])));
        }
        xs.sort((a, b) => a - b);
        for (let i = 0; i < xs.length; i += 2) r(xs[i], y, xs[i + 1] - xs[i], 1, c);
      }
    }
    draw({ ctx: ctx2, r, line, oval, poly });
    return canvas2;
  }
  function stamp(ctx2, sprite, x, y, s = 1, angle = 0) {
    const w = sprite.width * s, h = sprite.height * s;
    if (angle) {
      ctx2.save();
      ctx2.translate(x, y);
      ctx2.rotate(angle);
      ctx2.drawImage(sprite, -w / 2, -h / 2, w, h);
      ctx2.restore();
    } else ctx2.drawImage(sprite, x - w / 2, y - h / 2, w, h);
  }
  function random(seed) {
    return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  }
  var glyphs = {
    G: "0111110/1111111/1100011/1100000/1101111/1100011/1100011/1111111/0111110",
    E: "111111/111111/110000/110000/111110/110000/110000/111111/111111",
    R: "1111110/1111111/1100011/1100011/1111110/1111100/1101110/1100111/1100011",
    M: "110000011/111000111/111101111/111111111/110111011/110010011/110000011/110000011/110000011",
    I: "1111/1111/0110/0110/0110/0110/0110/1111/1111",
    N: "1100011/1110011/1111011/1111011/1111111/1101111/1100111/1100111/1100011",
    V: "1100011/1100011/1100011/1100011/1100011/0110110/0110110/0011100/0011100",
    A: "0011100/0111110/1110111/1100011/1100011/1111111/1111111/1100011/1100011",
    D: "1111100/1111110/1100111/1100011/1100011/1100011/1100111/1111110/1111100",
    S: "0111110/1111111/1100011/1100000/0111110/0000011/1100011/1111111/0111110"
  };
  function titleWord(text, green) {
    const mx = green ? 5 : 4, my = green ? 5 : 4, pad = 6;
    const letters = [...text].map((ch) => glyphs[ch].split("/"));
    const width2 = letters.reduce((sum, rows) => sum + rows[0].length * mx + mx + 1, -mx - 1), height = my * 9;
    const mask = Array.from({ length: height }, () => new Uint8Array(width2 + 2 * pad));
    let cursor = pad;
    for (const rows of letters) {
      for (let y = 0; y < height; y++) [...rows[Math.floor(y / my)]].forEach((c, x) => {
        if (c === "1") mask[y].fill(1, cursor + x * mx, cursor + (x + 1) * mx);
      });
      cursor += rows[0].length * mx + mx + 1;
    }
    return tile(width2 + 2 * pad, height + 16, ({ r }) => {
      const palette = green ? ["#fbff97", "#d8ff4a", "#a7fa25", "#81e521", "#50d23b", "#15b16c", "#08765a"] : ["#fff", "#fffef0", "#fffef0", "#dcfcff", "#a9eafa", "#76c0e6", "#3976ac"];
      for (const [z, dy, color] of [[5, 5, ink], [5, 1, ink], [3, 5, ink], [3, 0, ink], [1, 5, green ? "#075557" : "#23427e"], [1, 2, palette[6]], [1, 0, green ? "#eeff8f" : "#ffffff"]]) {
        mask.forEach((row, y) => row.forEach((v, x) => {
          if (v) r(x - z, y + pad + dy - z, 1 + 2 * z, 1 + 2 * z, color);
        }));
      }
      mask.forEach((row, y) => row.forEach((v, x) => {
        if (!v) return;
        let k = y < height * 0.22 ? 1 : y < height * 0.49 ? 2 : y < height * 0.78 ? 3 : 4;
        if (!row[x + 1] || !mask[y + 1]?.[x]) k = 5;
        if (!mask[y + 2]?.[x]) k = 5;
        if (!mask[y - 2]?.[x] || !row[x - 1]) k = 0;
        r(x, pad + y, 1, 1, palette[k]);
      }));
      if (green) for (const x of [pad + mx, pad + 8 * mx + 1, pad + 15 * mx + 2, pad + 23 * mx + 3]) {
        r(x + 1, pad + 1, 6, 2, white);
        r(x + 1, pad + 3, 2, 2, white);
      }
    });
  }
  function ribbon() {
    return tile(232, 32, ({ r, poly }) => {
      for (const side of [1, -1]) {
        const points = [1, 7, 33, 7, 33, 31, 1, 31, 8, 19];
        for (let i = 0; i < points.length; i += 2) points[i] = 116 + side * (points[i] - 116);
        poly(points, ink);
        poly([5, 10, 29, 10, 29, 28, 5, 28, 11, 19].map((v, i) => i % 2 ? v : 116 + side * (v - 116)), "#c22246");
      }
      r(18, 0, 196, 27, ink);
      r(21, 3, 190, 21, "#a21643");
      r(21, 3, 190, 18, "#ef3345");
      r(21, 3, 190, 2, "#ff8664");
      for (const x of [32, 199]) {
        r(x - 4, 12, 9, 3, white);
        r(x - 1, 9, 3, 9, white);
      }
    });
  }

  // sprites.mjs
  var colors = ["#99f641", "#da90ff", "#ff923a"];
  var bugs = colors.map((base, k) => [0, 1, 2].map((frame3) => tile(52, 54, ({ r, oval, line, poly }) => {
    const bounce = frame3 === 1 ? 1 : 0;
    if (k === 0) {
      for (let i = 0; i < 9; i++) {
        const a = i * 2 * Math.PI / 9 + 0.09, x = Math.round(26 + Math.sin(a) * (21 + bounce)), y2 = Math.round(27 - Math.cos(a) * (21 + bounce));
        line(x - 3, y2 - 3, 23, 24, 7, ink);
        oval(x, y2, 4, 4, ink);
        line(x - 1, y2 - 1, 25, 26, 3, "#30bd67");
        oval(x, y2, 2, 2, base);
        r(x - 1, y2 - 1, 2, 1, white);
      }
      oval(26, 27, 18, 18, ink);
      oval(26, 27, 16, 16, "#13935c");
      oval(26, 25, 16, 14, "#54d839");
      oval(25, 23, 14, 12, base);
      oval(20, 15, 5, 2, "#dfff78");
      r(19, 14, 4, 2, white);
      for (const [x, y2] of [[13, 28], [17, 35], [32, 16], [39, 31], [34, 36], [25, 40]]) oval(x, y2, 1, 1, "#29ac54");
    } else if (k === 1) {
      for (const s of [-1, 1]) {
        const x = 26 + 16 * s;
        oval(x + 2 * s, 23 - bounce * 4, 7, 5, ink);
        oval(x + 2 * s, 23 - bounce * 4, 5, 3, "#b4eaff");
        oval(x + 4 * s, 31 - bounce * 4, 4, 4, ink);
        oval(x + 4 * s, 31 - bounce * 4, 2, 2, "#91cfff");
        line(24, 22, x - 2, 7 + bounce, 4, ink);
        oval(x, 8 + bounce, 4, 4, ink);
        oval(x, 8 + bounce, 2, 2, "#ff6b9d");
        oval(26 + 10 * s, 43 - bounce, 5, 4, ink);
        oval(26 + 10 * s, 43 - bounce, 3, 2, "#9f5dec");
      }
      oval(26, 28, 18, 17, ink);
      oval(26, 28, 16, 15, "#9049d3");
      oval(26, 25, 15, 12, base);
      r(15, 12, 23, 7, ink);
      r(18, 8, 17, 6, ink);
      r(20, 10, 13, 4, "#e7fcff");
      r(17, 14, 19, 3, "#82dbfd");
      r(18, 14, 13, 2, white);
      r(21, 11, 3, 2, "#bcedff");
      r(31, 15, 2, 1, white);
    } else {
      poly([6, 33, 10, 16, 15, 21, 18, 14, 17, 2, 28, 8 + bounce, 34, 16, 36, 24, 41, 14 + bounce, 46, 29, 44, 38, 38, 44, 14, 44], ink);
      oval(26, 33, 19, 15, ink);
      poly([9, 32, 11, 21, 16, 25, 21, 13, 20, 6, 27, 11 + bounce, 32, 18, 35, 29, 41, 20, 44, 32, 39, 40, 17, 43], "#ff5139");
      oval(26, 33, 16, 12, "#ff5139");
      oval(26, 31, 14, 12, base);
      poly([17, 26, 25, 19, 24, 12 + bounce, 29, 17, 34, 31, 20, 35], base);
      oval(26, 35, 11, 9, "#ffd034");
      r(24, 20, 3, 3, yellow);
      r(9, 8 + bounce * 2, 2, 4, base);
      r(41, 5 + bounce, 3, 4, "#ff8639");
    }
    const y = k === 0 ? 24 : k === 1 ? 26 : 29;
    for (const s of [-1, 1]) {
      const x = 26 + s * 7;
      if (frame3 === 2 || k === 2 && s === 1) {
        line(x - 4, y + 1, x, y - 2, 2, ink);
        line(x, y - 2, x + 3, y + 1, 2, ink);
      } else {
        oval(x, y, 5, 6, ink);
        oval(x, y, 4, 5, white);
        oval(x - s, y + 1, 2, 3, ink);
        r(x - s - 1, y - 1, 2, 2, white);
      }
      r(24 + s * 12, y + 6, 4, 2, k === 2 ? "#ff5556" : "#ff7e90");
    }
    if (k === 1) {
      r(22, y + 7, 9, 3, ink);
      r(23, y + 8, 7, 1, white);
      r(26, y + 8, 1, 1, ink);
      r(37, 17, 2, 4, "#abefff");
      r(36, 19, 4, 2, "#abefff");
    } else {
      oval(26, y + 8, 5, 4, ink);
      r(20, y + 5, 13, 2, ink);
      r(23, y + 6, 3, 2, white);
      r(25, y + 10, 5, 3, "#ff5678");
      r(26, y + 10, 3, 1, "#ffb3ac");
    }
  })));
  var ambulance = [0, 1].map((f) => tile(100, 48, ({ ctx: ctx2, r, oval, poly, line }) => {
    const body = "#222f46", steel = "#8998ab", light = "#d1e4ec", lemon = "#f6f420", gold = "#d8bd0d";
    r(2, 4, 58, 36, ink);
    r(4, 6, 54, 23, body);
    r(4, 6, 54, 1, steel);
    poly([58, 12, 75, 12, 84, 24, 95, 26, 98, 29, 98, 40, 54, 40], ink);
    poly([60, 14, 74, 14, 82, 25, 94, 27, 96, 29, 96, 37, 60, 37], body);
    r(4, 22, 54, 16, lemon);
    r(4, 22, 54, 2, ink);
    r(4, 36, 54, 2, gold);
    poly([60, 25, 82, 25, 94, 27, 96, 29, 96, 37, 60, 37], lemon);
    poly([62, 15, 73, 15, 80, 24, 62, 24], ink);
    poly([63, 16, 73, 16, 78, 23, 63, 23], "#33779c");
    poly([63, 16, 72, 16, 65, 23, 63, 23], "#7dd5ed");
    line(68, 22, 73, 17, 1, "#c2f4ff");
    r(60, 26, 1, 12, gold);
    r(77, 26, 1, 10, gold);
    r(62, 26, 4, 1, ink);
    r(76, 21, 4, 5, ink);
    r(77, 21, 2, 3, steel);
    r(81, 25, 11, 2, ink);
    r(92, 29, 5, 6, ink);
    r(90, 30, 4, 3, white);
    r(95, 30, 2, 3, steel);
    r(93, 33, 3, 1, "#e96c16");
    r(1, 36, 7, 4, ink);
    r(2, 37, 5, 2, steel);
    r(91, 36, 8, 4, ink);
    r(92, 37, 6, 2, light);
    r(61, 37, 16, 2, steel);
    r(60, 10, 13, 3, ink);
    r(62, 10, 5, 2, f ? "#fff" : "#ff224a");
    r(67, 10, 5, 2, f ? "#028bff" : white);
    for (const x of [5, 27, 51]) {
      r(x, 7, 6, 4, ink);
      r(x + 1, 8, 4, 2, f === (x === 5 ? 1 : 0) ? "#ff2548" : white);
    }
    r(4, 26, 2, 6, "#f64437");
    for (const x of [7, 22, 38, 49, 56]) r(x, 24, 1, 12, gold);
    for (const x of [25, 40, 51]) {
      r(x, 27, 3, 2, steel);
      r(x, 27, 3, 1, ink);
    }
    for (const x of [4, 53]) r(x, 34, 3, 1, "#f87824");
    for (const x of [15, 69]) {
      const y = x === 15 ? 16 : 31;
      for (const d of [-1, 1]) line(x - 3, y + d * 2, x + 2, y - d * 2, 2, ink);
      r(x - 1, y - 4, 2, 9, ink);
      r(x, y - 2, 1, 5, white);
    }
    ctx2.fillStyle = white;
    ctx2.textAlign = "center";
    ctx2.font = "12px Arcade";
    ctx2.fillText("EMS", 37, 20);
    ctx2.fillStyle = ink;
    ctx2.font = "8px Arcade";
    ctx2.fillText("3935", 31, 34);
    for (const x of [15, 84]) {
      oval(x, 38, 9, 9, ink);
      oval(x, 38, 7, 7, "#222638");
      oval(x, 38, 5, 5, steel);
      oval(x, 38, 4, 4, light);
      oval(x, 38, 3, 3, ink);
      r(x - 1, 37, 3, 3, steel);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + f * 0.79;
        r(x + Math.cos(a) * 4, 38 + Math.sin(a) * 4, 1, 1, white);
      }
    }
  }));
  var tools = [
    tile(18, 18, ({ r, oval }) => {
      oval(8, 9, 7, 7, ink);
      oval(8, 9, 6, 6, "#98f8ff");
      oval(8, 9, 5, 5, "#5cbeff");
      oval(9, 8, 4, 4, "#6de9fb");
      r(4, 6, 2, 3, white);
      r(6, 5, 3, 2, white);
      r(10, 12, 3, 2, "#ffb8f8");
      oval(14, 4, 3, 3, ink);
      oval(14, 4, 2, 2, "#87d6fc");
      r(13, 3, 2, 1, white);
    }),
    tile(18, 18, ({ r, line }) => {
      r(1, 2, 16, 14, ink);
      r(2, 3, 14, 12, "#868aff");
      r(3, 4, 12, 9, "#5756da");
      r(2, 3, 14, 1, "#c0f3ff");
      for (const d of [-1, 1]) line(5, 9 + d * 2, 12, 9 - d * 2, 1, white);
      r(8, 5, 2, 8, white);
      r(4, 14, 2, 1, white);
    }),
    tile(18, 18, ({ r, poly, oval }) => {
      poly([2, 11, 9, 0, 16, 11], ink);
      oval(9, 11, 6, 6, ink);
      poly([4, 11, 9, 3, 14, 11], "#3d9dff");
      oval(9, 11, 5, 5, "#3d9dff");
      oval(9, 12, 4, 3, "#1664ed");
      r(6, 9, 2, 4, white);
      r(7, 8, 2, 2, white);
    })
  ];
  var shields = [0, 1].map((k) => tile(30, 18, ({ r, poly }) => {
    if (!k) {
      poly([6, 16, 13, 1, 17, 1, 24, 16], ink);
      poly([8, 16, 14, 3, 16, 3, 22, 16], "#ff7335");
      r(12, 7, 6, 2, white);
      r(10, 12, 10, 2, white);
      r(5, 15, 20, 3, ink);
      r(6, 16, 18, 1, "#ff7230");
    } else {
      for (const x of [5, 22]) {
        r(x, 3, 4, 15, ink);
        r(x + 1, 6, 2, 10, "#b5d9fa");
        r(x - 2, 16, 8, 2, ink);
      }
      r(0, 3, 30, 9, ink);
      r(1, 4, 28, 6, white);
      for (let x = 1; x < 26; x += 7) poly([x, 10, x + 3, 4, x + 7, 4, x + 4, 10], "#ff6738");
      for (const x of [6, 23]) {
        r(x - 1, 0, 4, 4, ink);
        r(x, 1, 2, 2, yellow);
      }
    }
  }));
  var scope = tile(30, 22, ({ r, oval, line }) => {
    for (const [c, w] of [[ink, 4], [yellow, 2]]) {
      const a = w === 2 ? 1 : 0;
      for (const x of [2, 12]) {
        r(x + a, 1 + a, w, 9, c);
        r(x === 2 ? x + a : x + a - 2, 1 + a, 6 - 2 * a, w, c);
      }
      line(2 + a, 8 + a, 7 + a, 12 + a, w, c);
      line(7 + a, 12 + a, 12 + a, 8 + a, w, c);
      line(7 + a, 12 + a, 11 + a, 17 + a, w, c);
      r(11 + a, 17 + a, 10, w, c);
      line(20 + a, 17 + a, 23 + a, 11 + a, w, c);
    }
    oval(25, 9, 4, 4, ink);
    oval(25, 9, 3, 3, yellow);
    oval(25, 9, 1, 1, "#eb8e10");
    r(23, 7, 2, 1, white);
  });

  // sim.mjs
  var WIDTH = 420;
  var HEIGHT = 300;
  var PLAYER_Y = 280;
  var tools2 = ["Soap", "Ice", "Water"];
  var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  function start(count = 1) {
    const g2 = {
      score: 0,
      lives: 3,
      level: 1,
      elapsed: 0,
      players: [],
      enemies: [],
      shots: [],
      drops: [],
      shields: [],
      events: [],
      direction: 1,
      nextDrop: 2,
      scope: null,
      nextScope: 4,
      protection: 0,
      result: null
    };
    for (let p = 0; p < count; p++) g2.players.push({ x: count === 1 ? 210 : 140 + p * 140, tool: 0, cool: 0 });
    for (let row = 0; row < 3; row++) for (let col = 0; col < 7; col++)
      g2.enemies.push({ x: 78 + 44 * col, y: 45 + 35 * row, kind: [1, 2, 0][row], hits: 0 });
    for (let i = 0; i < 5; i++)
      g2.shields.push({ x: 58 + i * 76, y: 230, kind: i % 2, hp: i % 2 ? 5 : 3, max: i % 2 ? 5 : 3 });
    return g2;
  }
  function hit(g2, e, tool) {
    const good = tool === e.kind;
    e.hits += good ? 3 : 1;
    if (e.hits >= 3) {
      g2.score += good ? 100 : 50;
      g2.enemies.splice(g2.enemies.indexOf(e), 1);
      g2.events.push({ type: "pop", x: e.x, y: e.y, kind: e.kind, label: good ? "+100" : "+50" });
    } else g2.events.push({ type: "bump", x: e.x, y: e.y, kind: e.kind });
  }
  function shots(g2, dt) {
    for (let i = g2.shots.length - 1; i >= 0; i--) {
      const b = g2.shots[i];
      b.y -= dt * 252;
      const target = g2.enemies.find((e) => Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 15);
      if (target) hit(g2, target, b.kind);
      else if (g2.scope && Math.abs(b.x - g2.scope.x) < 19 && Math.abs(b.y - g2.scope.y) < 12) {
        g2.score += 500;
        g2.scope = null;
        g2.events.push({ type: "bonus", x: b.x, y: b.y, label: "+500" });
      } else if (b.y > -8) continue;
      g2.shots.splice(i, 1);
    }
  }
  function hazards(g2, dt, rng) {
    if ((g2.nextDrop -= dt) <= 0 && g2.enemies.length) {
      const source = g2.enemies[Math.floor(rng() * g2.enemies.length)];
      g2.drops.push({ x: source.x, y: source.y + 7, kind: source.kind });
      g2.nextDrop = 1.5 + rng() * 0.6;
    }
    for (let i = g2.drops.length - 1; i >= 0; i--) {
      const b = g2.drops[i];
      b.y += dt * 82;
      const shield = g2.shields.find((s) => s.hp && Math.abs(b.x - s.x) < (s.kind ? 19 : 13) && Math.abs(b.y - s.y) < 10);
      if (shield) {
        shield.hp--;
        g2.events.push({ type: "bump", x: b.x, y: b.y, kind: b.kind });
      } else if (g2.players.some((p) => Math.abs(p.x - b.x) < 23 && Math.abs(b.y - PLAYER_Y) < 12)) {
        if (g2.protection <= 0) {
          g2.lives--;
          g2.protection = 2;
          g2.events.push({ type: "ouch", x: b.x, y: b.y, label: "-1" });
          if (!g2.lives) g2.result = "lost";
        }
      } else if (b.y < HEIGHT + 5) continue;
      g2.drops.splice(i, 1);
    }
  }
  function tick(g2, dt, inputs, rng = Math.random) {
    if (g2.result) return;
    g2.elapsed += dt;
    g2.protection = Math.max(0, g2.protection - dt);
    g2.players.forEach((p, i) => {
      const input2 = inputs[i];
      p.x = clamp(p.x + input2.move * dt * 185, 21, WIDTH - 21);
      p.cool = Math.max(0, p.cool - dt);
      if (input2.fire && !p.cool) {
        p.cool = 0.21;
        g2.shots.push({ x: p.x, y: PLAYER_Y - 10, kind: p.tool });
        g2.events.push({ type: "shoot", kind: p.tool });
      }
    });
    if ((g2.nextScope -= dt) <= 0) {
      g2.scope = { x: -13, y: 13 };
      g2.nextScope = 13;
    }
    if (g2.scope && (g2.scope.x += dt * 78) > WIDTH + 16) g2.scope = null;
    shots(g2, dt);
    if (!g2.enemies.length) {
      g2.result = "clear";
      return;
    }
    const dx = g2.direction * dt * (22 + (21 - g2.enemies.length) * 1.35);
    const turn = g2.enemies.some((e) => e.x + dx < 17 || e.x + dx > WIDTH - 17);
    if (turn) g2.direction *= -1;
    for (const e of g2.enemies) {
      if (turn) e.y += 12;
      else e.x += dx;
      if (e.y >= PLAYER_Y - 21) g2.result = "lost";
    }
    hazards(g2, dt, rng);
  }

  // millstadt.mjs
  function town(w, h, road) {
    const rng = random(39), int = (n) => Math.floor(rng() * n);
    const porch = road - 5;
    return tile(w, h, ({ r, line, poly, oval, ctx: ctx2 }) => {
      r(0, 0, w, h, "#101940");
      const sky2 = ["#172456", "#1c3066", "#243b78", "#304787", "#425190", "#655d9d", "#906aab", "#c678a3", "#f29299", "#ffa886", "#ffd28d"];
      sky2.forEach((c, i) => {
        const y2 = road - 166 + i * 12;
        r(0, y2, w, h, c);
        for (let j = 0; j < w / 5; j++) r(int(w), y2 - int(3), 1 + int(6), 1, c);
      });
      for (let j = 0; j < w / 33; j++) {
        const x2 = int(w), y2 = road - 74 - int(59), b = int(44) + 19;
        for (let i = 0; i < 5; i++) {
          const z = int(5);
          r(x2 - int(b), y2 + i * 3, b + int(b), 1 + z, i === 4 ? "#ffadb0" : i === 3 ? "#ed95ae" : "#ab78ae");
        }
      }
      for (let layer = 0; layer < 2; layer++) {
        for (let x2 = -8; x2 < w; ) {
          const b = 9 + int(24), y2 = road - 34 - int(layer ? 31 : 46), c = layer ? "#3b4170" : "#795e8c";
          r(x2, y2, b, 90, c);
          r(x2 + 2, y2 - 4, 7, 4, c);
          if (int(3) === 0) r(x2 + 4, y2 - 15, 1, 15, c);
          r(x2, y2, 2, 45, layer ? "#594b79" : "#ae7395");
          for (let i = 4; i < b - 2; i += 5) for (let j = 4; j < 34; j += 6) if (int(3)) r(x2 + i, y2 + j, 2, 3, int(2) ? "#fca985" : "#ffd58d");
          x2 += b + int(4);
        }
      }
      function tree(x2, y2, size) {
        r(x2 - 2, y2 - size, 5, size, "#101f3e");
        for (let i = 0; i < 12; i++) {
          const X = Math.round(x2 + int(size) - size / 2), Y = Math.round(y2 - size + int(size * 0.56) - size * 0.25), b = 3 + int(size * 0.36);
          oval(X, Y, b, b, "#102749");
          oval(X, Y - 3, b, b - 1, "#13506a");
          oval(X - 1, Y - 5, b - 2, b - 2, "#227682");
          r(X - 2, Y - b - 3, 4, 2, "#39a79f");
        }
      }
      for (let x2 = 0; x2 < w; x2 += 10) tree(x2, road - 4, 20 + int(16));
      function tower(x2, y2) {
        const beams = "#2b3557";
        for (const d of [-1, 1]) {
          line(x2 + 10 * d, y2 + 23, x2 + 17 * d, porch, 3, beams);
          line(x2 + 11 * d, y2 + 27, x2 - 15 * d, y2 + 53, 1, beams);
          line(x2 + 14 * d, y2 + 53, x2 - 17 * d, porch, 1, beams);
        }
        r(x2 - 2, y2 + 21, 5, porch - y2 - 21, beams);
        r(x2 - 13, y2 + 52, 29, 2, beams);
        r(x2, y2 - 12, 1, 13, beams);
        r(x2 - 1, y2 - 13, 3, 2, "#ff6d57");
        poly([x2 - 21, y2 + 3, x2, y2 - 8, x2 + 21, y2 + 3], beams);
        poly([x2 - 16, y2 + 2, x2, y2 - 6, x2 + 6, y2 + 2], "#89abc6");
        r(x2 - 18, y2 + 3, 37, 19, beams);
        oval(x2, y2 + 21, 18, 7, beams);
        oval(x2 - 1, y2 + 20, 16, 6, "#7285ad");
        r(x2 - 16, y2 + 4, 33, 17, "#9ab9d0");
        r(x2 - 15, y2 + 4, 23, 17, "#c9dadb");
        r(x2 - 15, y2 + 4, 4, 17, "#fcf3d7");
        r(x2 - 21, y2 + 20, 43, 2, beams);
        ctx2.textAlign = "center";
        ctx2.font = "9px Arcade";
        ctx2.fillStyle = "#2d4162";
        ctx2.fillText("MILLSTADT", x2, y2 + 15, 32);
      }
      tower(Math.floor(w * 0.84), porch - (w < 330 ? 69 : 87));
      function shop(x2, y2, b, kind) {
        const c = ["#8f3d50", "#46416a", "#ad4c41", "#386280"][kind];
        r(x2 - 2, y2 - 2, b + 4, porch - y2 + 3, ink);
        r(x2, y2, b, porch - y2, c);
        r(x2, y2, b, 3, "#e48571");
        r(x2 - 2, y2 + 3, b + 4, 3, "#291f41");
        for (let i = 0; i < 35; i++) r(x2 + int(b - 3), y2 + 6 + int(porch - y2 - 7), 3, 1, int(2) ? "#683b55" : "#ce735c");
        for (let j = x2 + 4; j < x2 + b - 6; j += 11) {
          r(j - 1, y2 + 9, 9, 13, ink);
          r(j, y2 + 10, 7, 10, int(3) ? "#ffb058" : "#6578a2");
          r(j + 3, y2 + 10, 1, 10, "#773452");
          r(j, y2 + 14, 7, 1, "#773452");
          r(j - 1, y2 + 21, 9, 1, "#ffa484");
        }
        r(x2 + 3, porch - 17, b - 6, 17, ink);
        for (let j = x2 + 5; j < x2 + b - 7; j += 8) {
          r(j, porch - 14, 6, 11, "#ef8253");
          r(j, porch - 14, 6, 7, "#ffcc74");
          r(j, porch - 14, 6, 3, "#ffeca0");
        }
        for (let j = 0; j < b; j += 4) r(x2 + j, porch - 20, 4, 5, j % 8 ? "#fff1b7" : "#d7374a");
        r(x2, porch - 15, b, 2, "#5f2141");
      }
      for (let x2 = w - 40; x2 > w * 0.85; x2 -= 47) shop(x2, porch - 44 - int(12), 44, int(4));
      const x = Math.floor(w * 0.13) - 35, y = porch - 49;
      shop(x - 49, y + 8, 44, 1);
      r(x - 2, y - 2, 74, 52, ink);
      r(x, y, 70, 49, "#a44943");
      for (let j = 0; j < 70; j++) r(x + int(67), y + int(47), 3, 1, int(2) ? "#d86648" : "#833947");
      r(x - 1, y, 72, 3, "#ffd7a3");
      r(x, y + 3, 70, 2, "#742639");
      r(x + 20, y + 6, 30, 11, ink);
      ctx2.font = "13px Arcade";
      ctx2.textAlign = "center";
      ctx2.fillStyle = white;
      ctx2.fillText("EMS", x + 35, y + 15);
      for (let i = 0; i < 2; i++) {
        const a = x + 5 + 32 * i;
        r(a - 1, y + 19, 28, 30, "#e99b77");
        r(a, y + 20, 26, 29, ink);
        r(a + 2, y + 22, 22, 26, "#cf4142");
        for (let j = 0; j < 7; j++) r(a + 2, y + 23 + 4 * j, 22, 1, "#8d3040");
        for (let j = 0; j < 3; j++) {
          r(a + 3 + 7 * j, y + 29, 6, 6, ink);
          r(a + 4 + 7 * j, y + 30, 4, 3, "#ffe58a");
        }
      }
      for (const a of [x - 6, x + 77, w * 0.76, w * 0.89, w * 0.99]) tree(Math.round(a), porch, 26 + int(9));
      r(0, porch, w, 5, "#737c9c");
      r(0, porch, w, 2, "#b4b6ce");
      for (let i = 0; i < w; i += 17) r(i, porch, 1, 5, "#424d77");
      for (const a of [Math.floor(w * 0.25), Math.floor(w * 0.75)]) {
        r(a, porch - 32, 2, 33, ink);
        r(a - 2, porch - 4, 6, 5, ink);
        r(a - 3, porch - 36, 8, 8, ink);
        r(a - 2, porch - 35, 6, 6, "#ffaa51");
        r(a - 1, porch - 35, 4, 5, "#fffcd3");
        r(a - 2, porch - 37, 6, 2, ink);
        r(a, porch - 39, 2, 2, ink);
      }
      r(0, road, w, h, "#222e54");
      r(0, road, w, 3, ink);
      r(0, road + 7, w, 1, "#8d7791");
      for (let i = 0; i < w; i += 32) r(i, road + 24, 19, 2, "#fabe66");
      for (let j = 0; j < 2 * w; j++) r(int(w), road + int(h - road), int(5) + 1, 1, int(2) ? "#374473" : "#172447");
    });
  }
  function stars(w, h) {
    const rng = random(935);
    return Array.from({ length: Math.round(w * h / 1300) }, () => [Math.floor(rng() * w), Math.floor(rng() * h), rng() * 5, rng() * 10]);
  }
  function glint(ctx2, x, y, k, c) {
    ctx2.fillStyle = c;
    ctx2.fillRect(x - k, y, k * 2 + 1, 1);
    ctx2.fillRect(x, y - k, 1, k * 2 + 1);
    if (k > 2) ctx2.fillRect(x - 1, y - 1, 3, 3);
  }

  // render.mjs
  var germ = titleWord("GERM", true);
  var invaders = titleWord("INVADERS", false);
  var banner = ribbon();
  var frame = (t, i = 0) => Math.floor(t * 3 + i) % 17 === 15 ? 2 : Math.floor(t * 3 + i) % 2;
  function label(ctx2, text, x, y, color = white, size = 14) {
    ctx2.font = size + "px Arcade";
    ctx2.textAlign = "center";
    ctx2.textBaseline = "middle";
    ctx2.strokeStyle = ink;
    ctx2.lineWidth = 3;
    ctx2.lineJoin = "round";
    ctx2.strokeText(text, x, y);
    ctx2.fillStyle = color;
    ctx2.fillText(text, x, y);
  }
  function scene(w, h, road = h - 35) {
    return { w, h, bg: town(w, h, road), points: stars(w, road - 106) };
  }
  function sky(ctx2, view2, t) {
    ctx2.drawImage(view2.bg, 0, 0);
    for (const [x, y, b, a] of view2.points) {
      ctx2.globalAlpha = 0.67 + 0.3 * Math.sin(t * 2 + a);
      glint(ctx2, x, y, b > 4.74 ? 3 : b > 4 ? 1 : 0, b > 4.75 ? "#ffec8a" : b > 3.4 ? "#fff" : "#95c8ff");
    }
    ctx2.globalAlpha = 1;
  }
  function layout(w, h) {
    const narrow = w < h, scale2 = Math.min(1.1, (w - 16) / invaders.width);
    const y = narrow ? Math.max(116, Math.min(h * 0.28, h - 282)) : h * 0.267;
    return { narrow, scale: scale2, y, sub: y + 41 * scale2, menu: y + 65 * scale2 + (narrow ? 13 : 0) };
  }
  function marquee(ctx2, v, t, cover = false) {
    const { w, h } = v, { narrow, scale: scale2, y, sub } = layout(w, h), mid = w / 2;
    const s = scale2;
    sky(ctx2, v, t);
    const small = w < 430;
    const pos = small ? [[0.103, y - 33 * s, 0.77], [0.895, y - 37 * s, 0.72], [0.86, h - 78, 0.81]] : [[0.186, y + 7, 1.54], [0.785, y - 27, 1.02], [0.842, y + 58, 1.25]];
    pos.forEach(([x, by, z], i) => {
      const fx = w * x, fy = by + Math.sin(t * 2 + i * 2.7) * 4;
      stamp(ctx2, bugs[i][frame(t, i * 2)], fx, fy, z * s, 0.12 * Math.sin(t * 1.7 + i) + [0.14, -0.16, -0.11][i]);
      glint(ctx2, Math.round(fx - z * s * 31), Math.round(fy - 10), 3, yellow);
      glint(ctx2, Math.round(fx + z * s * 26), Math.round(fy + 23), 2, white);
    });
    stamp(ctx2, germ, mid, y - 45 * s, s);
    stamp(ctx2, invaders, mid, y, s);
    stamp(ctx2, banner, mid, sub + 2 * s, s);
    if (cover) {
      label(ctx2, "AMBULANCE DEFENSE", mid, sub, white, 18 * s);
      stamp(ctx2, bugs[1][1], w * 0.27, h * 0.54, 1, -0.18);
    }
    const size = cover ? 2 : narrow ? Math.min(1.26, h / 405) : 1.08, cy = h - 16 - 24 * size;
    ctx2.fillStyle = ink;
    ctx2.fillRect(mid - 50 * size, h - 19, 100 * size, 6);
    stamp(ctx2, ambulance[Math.floor(t * 3) % 2], mid, cy, size);
    for (let i = 0; i < 3; i++) {
      const x = mid + size * (14 + i * 5), ay = cy - 17 * size;
      ctx2.fillStyle = Math.floor(t * 3) % 2 === 0 ? "#ff5460" : "#52f5ff";
      ctx2.fillRect(x, ay - 5 * size - Math.abs(i - 1), 2 * size, 4 * size);
    }
    for (const k of [-1, 1]) if (!narrow) stamp(ctx2, shields[0], mid + k * 65 * size, h - 24, 1);
  }
  function drawGame(ctx2, view2, t, g2, effects2) {
    sky(ctx2, view2, t);
    const { w, h } = view2;
    const sx = w / WIDTH, sy = h / HEIGHT, s = Math.min(sx, sy * 1.25), portrait = h > w, detail = portrait ? 1.35 : 1;
    const X = (o) => o.x * sx, Y = (o) => o.y * sy;
    ctx2.fillStyle = "#07193b40";
    ctx2.fillRect(0, h * 0.63, w, h * 0.37);
    if (g2.scope) {
      stamp(ctx2, scope, X(g2.scope), Y(g2.scope), s);
      glint(ctx2, X(g2.scope) - 19 * s, Y(g2.scope), 2, yellow);
    }
    for (const e of g2.enemies) {
      const x = X(e), y = Y(e) + Math.sin(g2.elapsed * 4 + e.x * 0.07) * s;
      stamp(ctx2, bugs[e.kind][frame(g2.elapsed, e.kind)], x, y, 0.58 * s * detail);
      for (let i = 0; i < e.hits; i++) glint(ctx2, x + (i * 6 - 3) * s, y - 12 * s, 2, "#fff");
    }
    for (const b of g2.shields) if (b.hp) {
      const x = X(b), y = Y(b);
      stamp(ctx2, shields[b.kind], x, y, s * detail);
      ctx2.fillStyle = ink;
      ctx2.fillRect(x - 11 * s, y + 9 * s * detail, 22 * s, 4 * s);
      ctx2.fillStyle = b.hp === 1 ? "#ff7744" : "#8cf054";
      ctx2.fillRect(x - 10 * s, y + 10 * s * detail, 20 * s * b.hp / b.max, 2 * s);
    }
    for (const b of g2.shots) stamp(ctx2, tools[b.kind], X(b), Y(b), 0.75 * s * detail);
    for (const b of g2.drops) {
      const x = X(b), y = Y(b);
      ctx2.fillStyle = ink;
      ctx2.fillRect(x - 5 * s, y - 5 * s, 10 * s, 10 * s);
      ctx2.fillStyle = colors[b.kind];
      ctx2.fillRect(x - 4 * s, y - 4 * s, 8 * s, 8 * s);
      ctx2.fillRect(x - 2 * s, y - 8 * s, 4 * s, 5 * s);
      ctx2.fillStyle = ink;
      ctx2.fillRect(x - 3 * s, y - 2 * s, 2 * s, 3 * s);
      ctx2.fillRect(x + s, y - 2 * s, 2 * s, 3 * s);
    }
    g2.players.forEach((p, i) => {
      const x = X(p), y = sy * PLAYER_Y;
      if (g2.protection > 0) {
        ctx2.strokeStyle = "#5aeaff";
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        ctx2.ellipse(x, y, 24 * s, 15 * s, 0, 0, Math.PI * 2);
        ctx2.stroke();
      }
      stamp(ctx2, ambulance[Math.floor(g2.elapsed * 4 + i) % 2], x, y, 0.45 * s * detail);
      stamp(ctx2, tools[p.tool], x, y - 15 * s * detail, 0.7 * s * detail);
      if (g2.players.length > 1) label(ctx2, "P" + (i + 1), x + (i ? 12 : -12) * s, y - 15 * s * detail, i ? "#66faff" : yellow, 11 * s);
    });
    for (const fx of effects2) {
      const x = X(fx), y = Y(fx), age = g2.elapsed - fx.time;
      ctx2.globalAlpha = Math.min(1, Math.max(0, 2 - age * 3));
      for (let i = 0; i < 8; i++) {
        const a = i * 0.79, d = s * (3 + age * 46);
        glint(ctx2, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1, s * 2 - age * 3), i % 2 ? white : colors[fx.kind] || yellow);
      }
      if (fx.label) label(ctx2, fx.label, x, Math.max(10, y - age * 28), yellow, Math.max(12, 15 * s));
    }
    ctx2.globalAlpha = 1;
  }

  // main.mjs
  var $ = (id) => document.getElementById(id);
  var canvas = document.querySelector("canvas");
  var ctx = canvas.getContext("2d", { alpha: false });
  var sound = soundEngine();
  var storage = "mems.germin.v1";
  var icons = {
    solo: "M5 1h6v6H5zM3 8h10v2h2v5H1v-5h2z",
    duo: "M2 2h5v5H2zM10 2h5v5h-5zM1 8h7v2h1v5H0v-5h1zM10 8h5v2h1v5h-5v-6h-1z",
    help: "M1 2h6v1h2V2h6v11H9v1H7v-1H1zM3 5v1h3V5zM3 8v1h3V8zM10 5v1h3V5zM10 8v1h3V8z",
    scores: "M3 1h10v2h3v5h-2v2h-4v2h3v3H3v-3h3v-2H2V8H0V3h3zM2 5v2h2V5zM12 5v2h2V5z",
    exit: "M8 2v3H6v2h9v3H6v2h2v3H5v-2H3v-2H1V6h2V4h2V2z",
    sound: "M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v6h-2zM12 2h2v2h2v8h-2v2h-2v-2h2V4h-2z",
    silent: "M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z",
    full: "M1 1h6v2H3v4H1zM9 1h6v6h-2V3H9zM1 9h2v4h4v2H1zM13 9h2v6H9v-2h4z",
    pause: "M3 2h4v12H3zM9 2h4v12H9z",
    heart: "M0 3h2V1h4v2h4V1h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0z",
    left: "M13 1v14L3 8z",
    right: "M3 1v14L13 8z"
  };
  function icon(name) {
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="' + icons[name] + '"/></svg>';
  }
  var picture = (s) => '<img alt="" draggable="false" src="' + s.toDataURL() + '">';
  for (const id of ["solo", "duo", "help", "scores", "exit", "pause", "full"]) $(id).insertAdjacentHTML("afterbegin", icon(id));
  var muted = false;
  var records = [];
  try {
    const data = JSON.parse(localStorage.getItem(storage) || "{}");
    muted = data.muted === true;
    if (Array.isArray(data.scores)) records = data.scores.filter((s) => typeof s?.name === "string" && /^[A-Z]{3}$/.test(s.name) && Number.isSafeInteger(s.score) && s.score > 0).slice(0, 5).map(({ name, score }) => ({ name, score }));
  } catch {
  }
  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify({ muted, scores: records }));
    } catch {
    }
  }
  var mode = "home";
  var g = null;
  var items = [];
  var choice = 0;
  var view;
  var scale = 1;
  var top = 0;
  var width = 0;
  var left = 0;
  var epoch = 0;
  var effects = [];
  var hudCache = "";
  var lastTime = 0;
  var now = 0;
  var active = true;
  var touch = /* @__PURE__ */ new Map();
  var pending = /* @__PURE__ */ new Set();
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var input = createInput(window, action);
  function resize() {
    const W = innerWidth, H = innerHeight, narrow = W <= H, ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(W * ratio));
    canvas.height = Math.max(1, Math.round(H * ratio));
    const unit = narrow ? Math.min(W / 236, H / 395) : Math.min(H / 360, W / 350);
    const ui = narrow ? Math.min(W / 222, H / 430) : Math.min(H / 360, W / 350);
    const css = document.documentElement.style;
    css.setProperty("--u", ui + "px");
    const safe = Math.max(0, parseFloat(getComputedStyle($("tools")).paddingBottom) || 0);
    top = g ? Math.max(43, 42 * ui) : 0;
    if (g && H < 460 && !narrow) top = 38;
    const rows = narrow && g ? g.players.length : 1;
    const bar = Math.max(46, rows * (narrow ? 44 : 38) * ui) + safe;
    css.setProperty("--top", top + "px");
    css.setProperty("--bar", bar + "px");
    const height = g ? Math.max(1, H - top - bar) : H;
    width = g ? Math.min(W, height * 2.45) : W;
    left = (W - width) / 2;
    scale = g ? Math.min(height / HEIGHT, width / 235) : unit;
    const w = Math.round(width / scale), h = Math.round(height / scale);
    view = scene(w, h, g ? h - Math.round(h * 0.115) : void 0);
    if (!g) {
      const dim = layout(w, h);
      $("ribbon").style.top = dim.sub * scale + "px";
      css.setProperty("--sub", 18 * dim.scale * scale + "px");
      $("home").style.top = dim.menu * scale + "px";
    }
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#101940";
    ctx.fillRect(0, 0, W, H);
    ctx.setTransform(ratio * width / w, 0, 0, ratio * height / h, ratio * left, ratio * top);
    touch.clear();
  }
  function audio() {
    $("sound").innerHTML = icon(muted ? "silent" : "sound");
    $("sound").setAttribute("aria-label", muted ? "Unmute" : "Mute");
    $("sound").setAttribute("aria-pressed", String(muted));
    sound.sync(!muted && active && !document.hidden, mode === "play");
  }
  function mark(index) {
    if (!items.length) return;
    choice = (index + items.length) % items.length;
    items.forEach((item, i) => item.classList.toggle("selected", i === choice));
    if (mode !== "home") items[choice].scrollIntoView({ block: "nearest" });
  }
  function screen(next) {
    input.reset();
    pending.clear();
    touch.clear();
    epoch++;
    mode = next;
    document.body.dataset.screen = next;
    $("title").hidden = mode !== "home";
    $("hud").hidden = !g;
    $("hud").inert = next !== "play";
    $("pause").hidden = next !== "play";
    $("shade").hidden = next === "home" || next === "play";
    $("panel").replaceChildren();
    items = [];
    choice = 0;
    $("callout").textContent = "";
    audio();
    resize();
  }
  function menu() {
    g = null;
    effects = [];
    screen("home");
    items = ["solo", "duo", "help", "scores"].map($);
    mark(0);
  }
  function panel(next, heading, body, actions) {
    screen(next);
    const p = $("panel");
    p.innerHTML = '<h2 id="heading">' + heading + "</h2>" + body;
    for (const [title, fn] of actions) {
      const b = document.createElement("button");
      b.textContent = title;
      b.className = "slab" + (items.length ? " cyan" : "");
      b.onclick = fn;
      items.push(b);
      p.append(b);
    }
    mark(0);
  }
  function help() {
    const tips = ["Germs", "Fever bugs", "Flame critters"].map((name, i) => "<div>" + picture(bugs[i][0]) + name + "<b>" + ["Soap bubbles", "Ice packs", "Water"][i] + "</b>" + picture(tools[i]) + "</div>").join("");
    panel("help", "HOW TO PLAY", '<p>Clear the wave before it reaches town. Match the tool for one hit. Any other tool takes three.</p><div class="list">' + tips + "</div><p>Dodge falling germs behind cones and barricades. Hit the gold stethoscope for 500 points.</p>", [["CONTROLS", controls], ["BACK", menu]]);
  }
  function controls() {
    panel("controls", "CONTROLS", "<p>P1 &nbsp; Arrows to move, Space to shoot, 1–3 or X for tools.</p><p>P2 &nbsp; A / D to move, F to shoot, G for tools. Share lives and points.</p><p>Touch &nbsp; Drag to move and shoot, or use the buttons.</p><p>Gamepad / stick &nbsp; Move left or right. A / button 1 shoots. X / button 2 switches tools.</p><p>P or Start pauses. M toggles sound.</p>", [["BACK", help], ["MAIN MENU", menu]]);
  }
  function scores() {
    const rows = records.map((e, i) => "<div>" + (i + 1) + ". &nbsp; " + e.name + "<b>" + e.score + "</b></div>").join("");
    panel("scores", "HIGH SCORES", rows ? '<div class="list">' + rows + "</div>" : "<p>Play a round to set the first score on this device.</p>", [["BACK", menu]]);
  }
  function resume() {
    screen("play");
    updateHud();
  }
  function pause() {
    if (mode === "play") panel("pause", "PAUSED", "<p>Level " + g.level + " &nbsp; • &nbsp; " + g.score + " points</p>", [["RESUME", resume], ["RESTART", () => begin(g.players.length)], ["MAIN MENU", menu]]);
  }
  function begin(count) {
    sound.unlock();
    g = start(count);
    effects = [];
    hudCache = "";
    const toolsNode = $("tools");
    toolsNode.replaceChildren();
    toolsNode.classList.toggle("duo", count === 2);
    g.players.forEach((p, i) => {
      const pad = document.createElement("div");
      pad.className = "pad";
      const compact = count > 1;
      if (compact) pad.innerHTML = "<span>P" + (i + 1) + "</span>";
      for (const [k, title] of [["left", icon("left")], ["right", icon("right")], ...tools2.map((name, j) => ["tool" + j, picture(tools[j]) + (compact ? "" : '<span class="toolName">' + name + "</span>")]), ["fire", "FIRE"]]) {
        const b = document.createElement("button");
        b.dataset.action = k;
        b.setAttribute("aria-label", "P" + (i + 1) + " " + (k.startsWith("tool") ? tools2[k.at(-1)] : k));
        b.innerHTML = title;
        if (k.startsWith("tool")) b.onclick = () => action(k, i);
        else {
          if (k === "fire") b.className = "tap";
          b.onpointerdown = (e) => {
            e.preventDefault();
            sound.unlock();
            b.setPointerCapture(e.pointerId);
            touch.set(e.pointerId, { i, k });
            if (k === "fire") pending.add(i);
          };
          b.onlostpointercapture = (e) => touch.delete(e.pointerId);
        }
        pad.append(b);
      }
      toolsNode.append(pad);
    });
    resume();
    sound.cue("select");
  }
  function updateHud() {
    const code = [g.score, g.lives, g.level, ...g.players.map((p) => p.tool)].join("-");
    if (code === hudCache) return;
    hudCache = code;
    $("score").textContent = String(g.score).padStart(6, "0");
    $("level").textContent = String(g.level).padStart(2, "0");
    $("lives").innerHTML = icon("heart") + "<strong>" + g.lives + "</strong>";
    $("lives").setAttribute("aria-label", g.lives + " lives");
    document.querySelectorAll(".pad").forEach((pad, i) => {
      for (const btn of pad.querySelectorAll('[data-action^="tool"]')) {
        const on = btn.dataset.action === "tool" + g.players[i].tool;
        btn.classList.toggle("chosen", on);
        btn.setAttribute("aria-pressed", String(on));
      }
    });
  }
  function finish() {
    const clear = g.result === "clear";
    sound.cue(clear ? "clear" : "ouch");
    panel("over", clear ? "LEVEL CLEAR!" : "ACHOO!", (clear ? "" : "<p>The town catches the sniffles!</p>") + "<p>" + g.score + " points</p>", [["TRY AGAIN", () => begin(g.players.length)], ["MAIN MENU", menu]]);
  }
  function exit() {
    sound.sync(false, false);
    if (window.parent !== window) window.parent.postMessage("district39:exit", "*");
    else location.assign("/games");
  }
  function back() {
    if (mode === "play") pause();
    else if (mode === "pause") resume();
    else if (mode === "home") exit();
    else if (mode === "controls") help();
    else menu();
    return true;
  }
  function action(key, i = 0) {
    if (key.startsWith("letter")) return false;
    if (!active) return;
    if (key === "mute") {
      muted = !muted;
      save();
      audio();
      return;
    }
    if (key === "back") {
      back();
      return;
    }
    if (mode === "play") {
      if (key === "pause" || key === "start") {
        pause();
        return;
      }
      const p = g.players[i];
      if (!p) return;
      if (key === "fire") pending.add(i);
      if (["up", "down", "next", "prev"].includes(key) || key.startsWith("tool")) {
        p.tool = key.startsWith("tool") ? Number(key.at(-1)) : (p.tool + (key === "prev" || key === "down" ? 2 : 1)) % 3;
        updateHud();
        sound.cue("switch", p.tool);
      }
    } else if (mode === "pause" && (key === "pause" || key === "start")) resume();
    else if (["left", "right", "up", "down"].includes(key)) {
      mark(choice + (key === "up" || key === "left" ? -1 : 1));
      sound.cue("select");
    } else if (key === "start" || key === "fire") items[choice]?.click();
  }
  function drag(e) {
    const info = touch.get(e.pointerId);
    if (info?.k === "drag") info.x = clamp((e.clientX - left) * WIDTH / width, 0, WIDTH);
  }
  canvas.onpointerdown = (e) => {
    if (mode !== "play") return;
    sound.unlock();
    const i = g.players.length === 2 && e.clientX > innerWidth / 2 ? 1 : 0;
    canvas.setPointerCapture(e.pointerId);
    touch.set(e.pointerId, { i, k: "drag" });
    pending.add(i);
    drag(e);
  };
  canvas.onpointermove = drag;
  canvas.onlostpointercapture = (e) => touch.delete(e.pointerId);
  function frame2(time) {
    const dt = Math.max(1e-4, Math.min(0.05, (time - lastTime) / 1e3));
    lastTime = time;
    const before = epoch, states = input.poll(g?.players.length || 1);
    if (!document.hidden && active) {
      if (mode === "home" || mode === "play") now += dt;
      if (!g) marquee(ctx, view, reduced.matches ? 0.4 : now);
      else {
        if (mode === "play" && before === epoch) {
          for (const { k, i, x } of touch.values()) {
            const state = states[i];
            if (k === "drag") {
              state.move = clamp((x - g.players[i].x) / (185 * dt), -1, 1);
              state.fire = true;
            } else if (k === "fire") state.fire = true;
            else state.move = k === "left" ? -1 : 1;
          }
          for (const i of pending) states[i].fire = true;
          pending.clear();
          const steps = Math.ceil(dt * 60);
          for (let n = 0; n < steps; n++) tick(g, dt / steps, states);
          for (const event of g.events) {
            if (event.type !== "shoot") effects.push({ ...event, time: g.elapsed });
            sound.cue(event.type, event.kind);
          }
          g.events.length = 0;
          effects = effects.filter((e) => g.elapsed - e.time < 0.7);
          updateHud();
          if (g.result) finish();
        }
        drawGame(ctx, view, now, g, effects);
      }
    }
    requestAnimationFrame(frame2);
  }
  $("solo").onclick = () => begin(1);
  $("duo").onclick = () => begin(2);
  $("help").onclick = help;
  $("scores").onclick = scores;
  $("exit").onclick = exit;
  $("sound").onclick = () => action("mute");
  $("pause").onclick = pause;
  $("full").hidden = !document.fullscreenEnabled;
  $("full").onclick = () => {
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {
    });
  };
  document.addEventListener("fullscreenchange", () => $("full").setAttribute("aria-label", document.fullscreenElement ? "Leave full screen" : "Full screen"));
  document.addEventListener("pointerover", (e) => {
    const i = items.indexOf(e.target.closest("button"));
    if (i !== -1 && e.pointerType === "mouse") mark(i);
  });
  window.district39Back = back;
  function suspend() {
    input.reset();
    touch.clear();
    pending.clear();
    pause();
    sound.sync(false, false);
  }
  window.addEventListener("blur", suspend);
  window.addEventListener("focus", audio);
  window.addEventListener("pagehide", suspend);
  window.addEventListener("district39arcadeexit", () => {
    active = false;
    suspend();
  });
  window.addEventListener("district39lifecycle", (e) => {
    active = e.detail?.active !== false;
    if (active) audio();
    else suspend();
  });
  document.addEventListener("visibilitychange", () => document.hidden ? suspend() : audio());
  window.addEventListener("resize", resize);
  for (const event of ["pointerdown", "keydown"]) window.addEventListener(event, () => {
    sound.unlock();
    if (mode === "play") audio();
  }, { capture: true });
  menu();
  document.fonts.ready.then(resize);
  requestAnimationFrame(frame2);
})();
