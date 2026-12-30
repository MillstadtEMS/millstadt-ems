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
      else if (name === "turbo") {
        tone(370, 740, 0.18);
        tone(740, 1480, 0.24, 0.12);
        tone(980, 1960, 0.3, 0.24);
      } else if (name === "rush") {
        tone(440, 220, 0.22);
        tone(550, 330, 0.26, 0.17);
      } else if (name === "power") {
        tone(510, 960, 0.23);
        tone(960, 530, 0.23, 0.18);
        tone(590, 1130, 0.21, 0.36);
      } else if (name === "ouch") tone(330, 110, 0.26);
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
    let cursor2 = pad;
    for (const rows of letters) {
      for (let y = 0; y < height; y++) [...rows[Math.floor(y / my)]].forEach((c, x) => {
        if (c === "1") mask[y].fill(1, cursor2 + x * mx, cursor2 + (x + 1) * mx);
      });
      cursor2 += rows[0].length * mx + mx + 1;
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

  // waves.mjs
  var chapters = [
    ["Sunset", "line", "vee", "steps", "wings", "King Sneeze"],
    ["Sunrise", "heart", "ripple", "peaks", "arrow", "Queen Fever"],
    ["Spring Rain", "stairs", "bowl", "jagged", "valley", "Captain Cinder"],
    ["Fair Day", "peaks", "heart", "arrow", "diamond", "King Sneeze"],
    ["Autumn", "bowl", "vee", "diamond", "steps", "Duchess Chills"],
    ["Moonrise", "ripple", "wings", "stairs", "jagged", "Ember Jack"],
    ["First Snow", "valley", "arrow", "peaks", "heart", "Doctor Achoo"],
    ["Winter Lights", "diamond", "jagged", "ripple", "valley", "King Sneeze XL"]
  ];
  var offsets = {
    line: [0, 0, 0, 0, 0, 0, 0],
    vee: [0, 10, 20, 30, 20, 10, 0],
    steps: [0, 0, 14, 14, 28, 28, 28],
    wings: [22, 10, 0, 20, 0, 10, 22],
    heart: [16, 0, 6, 22, 6, 0, 16],
    ripple: [9, 19, 9, 0, 9, 19, 9],
    peaks: [16, 0, 16, 32, 16, 0, 16],
    arrow: [27, 18, 9, 0, 9, 18, 27],
    stairs: [30, 25, 20, 15, 10, 5, 0],
    bowl: [0, 22, 30, 30, 30, 22, 0],
    jagged: [0, 28, 0, 28, 0, 28, 0],
    valley: [0, 0, 20, 34, 20, 0, 0],
    diamond: [27, 18, 9, 0, 9, 18, 27]
  };
  function wave(level) {
    const theme = Math.floor((level - 1) / 5) % chapters.length;
    const slot = (level - 1) % 5 + 1, pattern = chapters[theme][slot];
    return { theme, pattern, offsets: offsets[pattern] || offsets.line, boss: slot === 5 ? pattern : null };
  }

  // rounds.mjs
  var deck = [
    ["In the U.S., which number do you call for emergency help?", "911", "123", "555"],
    ["No tissue handy? Where should you sneeze?", "Into your elbow", "Into the air", "Into your hands"],
    ["How long should you scrub your hands with soap?", "At least 20 seconds", "One second", "Five seconds"],
    ["What helps a 911 dispatcher send help to the right place?", "Where the emergency is", "Your favorite color", "Your favorite snack"],
    ["Where does a used tissue go?", "In the trash", "On a desk", "Back in the box"],
    ["When should you hang up on an emergency call?", "When the dispatcher says so", "After you say hello", "Right away"],
    ["What should you do after blowing your nose?", "Wash your hands", "Rub your eyes", "Share the tissue"],
    ["When should you call 911?", "For an emergency", "To practice dialing", "To ask the time"],
    ["What helps wash germs off your hands?", "Soap and water", "A dry towel alone", "A quick shake"]
  ];
  function question(level) {
    const [text, answer, ...others] = deck[(level - 1) % deck.length];
    const correct = (level + Math.floor((level - 1) / deck.length)) % 3;
    others.splice(correct, 0, answer);
    return { text, choices: others, correct, answer };
  }
  function sanitize(records2) {
    if (!Array.isArray(records2)) return [];
    return records2.filter((e) => typeof e?.name === "string" && /^[A-Z]{3}$/.test(e.name) && Number.isSafeInteger(e.score) && e.score > 0).map(({ name, score }) => ({ name, score })).sort((a, b) => b.score - a.score).slice(0, 5);
  }
  function qualifies(records2, score) {
    return score > 0 && (records2.length < 5 || score > records2.at(-1).score);
  }

  // millstadt.mjs
  var palettes = [
    {
      // Sunset
      sky: ["#101940", "#172456", "#1c3066", "#243b78", "#304787", "#425190", "#655d9d", "#906aab", "#c678a3", "#f29299", "#ffa886", "#ffd28d"],
      cloud: ["#ab78ae", "#ed95ae", "#ffadb0"],
      town: ["#795e8c", "#ae7395", "#3b4170", "#594b79"],
      leaf: ["#102749", "#13506a", "#227682", "#39a79f"]
    },
    {
      // Sunrise
      sky: ["#423452", "#654260", "#8e4e69", "#ba5970", "#e67473", "#f99171", "#ffab72", "#ffbf77", "#ffd28d", "#ffdf9c", "#ffe7b6", "#fff2c7"],
      cloud: ["#f9957e", "#ffbb87", "#ffd597"],
      town: ["#ad6c68", "#fe9868", "#623f5b", "#9e5456"],
      leaf: ["#362f48", "#434b53", "#826047", "#dda260"]
    },
    {
      // Spring rain
      sky: ["#183044", "#1e3e54", "#264b60", "#32586d", "#456c7b", "#547f8b", "#67959b", "#79adac", "#8ac2ba", "#a1cec4", "#c3ded2", "#d0e5d5"],
      cloud: ["#425e73", "#4f6e82", "#628797"],
      town: ["#477481", "#6e959b", "#2a475b", "#425768"],
      leaf: ["#102a45", "#0a5558", "#188070", "#6ab08a"]
    },
    {
      // Fair day
      sky: ["#22577e", "#27698c", "#2c779b", "#3587a9", "#499cb8", "#62b3c5", "#84c8d0", "#98d6d8", "#aee0da", "#c5e9da", "#d9ecd5", "#ffedbb"],
      cloud: ["#b8e1df", "#e0eddb", "#fff4d3"],
      town: ["#518699", "#93b9ab", "#395477", "#637b8c"],
      leaf: ["#113748", "#0e6556", "#379755", "#9ac954"]
    },
    {
      // Autumn
      sky: ["#383149", "#4c3950", "#644353", "#834b51", "#ab5c50", "#cb744e", "#db914b", "#eca44e", "#f9b861", "#ffca71", "#ffdf85", "#ffe5a9"],
      cloud: ["#b4604e", "#e47749", "#f89054"],
      town: ["#974e44", "#c7784a", "#542f43", "#783d42"],
      leaf: ["#532338", "#a63a29", "#e46527", "#ffc049"]
    },
    {
      // Moonrise
      sky: ["#070c28", "#0b1331", "#0e1939", "#132446", "#203051", "#2a3c61", "#394c70", "#475e7d", "#577892", "#77a3ac", "#99cabe", "#c4dfce"],
      cloud: ["#243959", "#304765", "#405d7b"],
      town: ["#324668", "#4a6988", "#152746", "#2b3d5b"],
      leaf: ["#081531", "#0b3049", "#164d62", "#488283"]
    },
    {
      // First snow
      sky: ["#29425e", "#374f6a", "#3e5e78", "#466c86", "#597e96", "#6c8ead", "#86aabc", "#a1c2d0", "#bcd4d8", "#d2e2e7", "#dde9ee", "#f2f6ff"],
      cloud: ["#88a6bf", "#aac2d8", "#ccdfed"],
      town: ["#6f8bab", "#a4bfd7", "#395271", "#577196"],
      leaf: ["#163457", "#275571", "#7ba9bd", "#e2f5fc"]
    },
    {
      // Winter lights
      sky: ["#061d2a", "#0a2738", "#0c3444", "#104152", "#19565d", "#276d6c", "#3b827c", "#499690", "#71b1a0", "#9ed3b2", "#c7dfb3", "#f8e49c"],
      cloud: ["#106064", "#187979", "#329886"],
      town: ["#235467", "#438086", "#122e46", "#25516a"],
      leaf: ["#042b3e", "#08524f", "#367370", "#c0e2d5"]
    }
  ];
  var lights = ["#ffd277", "#fa5770", "#65e8ac", "#82c8ff"];
  function landmarks({ oval, line, r }, w, road, theme) {
    const x = Math.round(w * 0.28), y = road - 93;
    if (theme === 1 || theme === 4) {
      const sun = theme === 1 ? "#fff5ba" : "#ffda73";
      oval(x, y, 28, 28, sun);
      for (let k = 0; k < 3; k++) r(x - 30 + k * 8, y - 5 + k * 6, 43, 1 + k, theme === 1 ? "#ffd790" : "#f39a4b");
      for (const [dx, dy] of [[35, -30], [50, -24], [49, -37]]) {
        line(x + dx - 4, y + dy - 2, x + dx, y + dy, 1, "#603c52");
        line(x + dx, y + dy, x + dx + 4, y + dy - 2, 1, "#603c52");
      }
    }
    if (theme === 5) {
      oval(x, y - 16, 20, 20, "#98bac4");
      oval(x - 2, y - 18, 18, 18, "#dfeddb");
      for (const [dx, dy, b] of [[-10, -14, 5], [-3, -6, 2], [6, -25, 3], [11, -21, 2]]) oval(x + dx, y + dy, b, b, "#bad7d5");
    }
    if (theme === 3) {
      const cx = Math.floor(w * 0.66), cy = road - 85;
      oval(cx, cy, 29, 29, "#57758b");
      oval(cx, cy, 27, 27, "#8fc7d2");
      for (const d of [-1, 1]) line(cx, cy, cx + d * 14, cy + 48, 3, "#48567d");
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, bx = cx + Math.round(Math.cos(a) * 28), by = cy + Math.round(Math.sin(a) * 28);
        line(cx, cy, bx, by, 1, "#57758b");
        r(bx - 3, by - 2, 7, 6, "#48567d");
        r(bx - 2, by - 1, 5, 4, i % 2 ? "#e36159" : "#eabd57");
        r(bx - 2, by - 1, 5, 1, "#ffedac");
      }
      oval(cx, cy, 5, 5, "#b64850");
      oval(cx, cy, 3, 3, "#ffdd79");
    }
  }
  function town(w, h, road, theme = 0) {
    const { sky: sky2, cloud, town: city, leaf } = palettes[theme] || palettes[0];
    const snow = theme === 6 || theme === 7;
    const rng = random(39 + theme * 439), int = (n) => Math.floor(rng() * n);
    const porch = road - 5;
    return tile(w, h, ({ r, line, poly, oval, ctx: ctx2 }) => {
      r(0, 0, w, h, sky2[0]);
      sky2.slice(1).forEach((c, i) => {
        const y2 = road - 166 + i * 12;
        r(0, y2, w, h, c);
        for (let j = 0; j < w / 5; j++) r(int(w), y2 - int(3), 1 + int(6), 1, c);
      });
      for (let j = 0; j < w / 33; j++) {
        const x2 = int(w), y2 = road - 74 - int(59), b = int(44) + 19;
        for (let i = 0; i < 5; i++) {
          const z = int(5);
          r(x2 - int(b), y2 + i * 3, b + int(b), 1 + z, cloud[i === 4 ? 2 : i === 3 ? 1 : 0]);
        }
      }
      landmarks({ r, line, oval }, w, road, theme);
      for (let layer = 0; layer < 2; layer++) {
        for (let x2 = -8; x2 < w; ) {
          const b = 9 + int(24), y2 = road - 34 - int(layer ? 31 : 46), c = city[layer * 2];
          r(x2, y2, b, 90, c);
          r(x2 + 2, y2 - 4, 7, 4, c);
          if (int(3) === 0) r(x2 + 4, y2 - 15, 1, 15, c);
          r(x2, y2, 2, 45, city[layer * 2 + 1]);
          for (let i = 4; i < b - 2; i += 5) for (let j = 4; j < 34; j += 6) if (int(3)) r(x2 + i, y2 + j, 2, 3, int(2) ? "#fca985" : "#ffd58d");
          if (snow) r(x2, y2, b, 2, theme === 6 ? "#cce7f1" : "#75aeb3");
          x2 += b + int(4);
        }
      }
      function tree(x2, y2, size) {
        r(x2 - 2, y2 - size, 5, size, "#101f3e");
        for (let i = 0; i < 12; i++) {
          const X = Math.round(x2 + int(size) - size / 2), Y = Math.round(y2 - size + int(size * 0.56) - size * 0.25), b = 3 + int(size * 0.36);
          oval(X, Y, b, b, leaf[0]);
          oval(X, Y - 3, b, b - 1, leaf[1]);
          oval(X - 1, Y - 5, b - 2, b - 2, leaf[2]);
          r(X - 2, Y - b - 3, 4, 2, leaf[3]);
          if (snow) r(X - 2, Y - b - 2, Math.max(3, b), 2, "#ddf3fa");
          if (theme === 7 && i > 6) r(X, Y, 2, 2, lights[i + X & 3]);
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
        if (snow) r(x2 - 1, y2 - 2, b + 2, 4, "#dcf4ff");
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
      if (snow) {
        r(x - 1, y - 2, 72, 4, "#e1f4fb");
        for (let j = 0; j < 7; j++) r(x + j * 10 + 2, y + 2, 4, 2 + j % 3, "#bce2ec");
      }
      if (theme === 3 || theme === 7) {
        for (const dx of [0, 35, 70]) r(x + dx, y - 7, 1, 7, ink);
        for (let j = 0; j <= 70; j++) {
          const dy = Math.round(4 * Math.abs(Math.sin(j * Math.PI / 35))) - 6;
          r(x + j, y + dy, 1, 1, ink);
          if (j % 5 === 0) {
            const c = lights[j / 5 & 3];
            r(x + j - 1, y + dy + 1, 3, 2, c);
            if (theme === 3) r(x + j, y + dy + 3, 1, 2, c);
          }
        }
      }
      for (const a of [x - 6, x + 77, w * 0.76, w * 0.89, w * 0.99]) tree(Math.round(a), porch, 26 + int(9));
      r(0, porch, w, 5, "#737c9c");
      r(0, porch, w, 2, "#b4b6ce");
      for (let i = 0; i < w; i += 17) r(i, porch, 1, 5, "#424d77");
      if (snow) r(0, porch, w, 3, "#e5f8ff");
      if (theme === 7) {
        const span = Math.floor(w / 8);
        for (let i = 0; i < span * 4; i++) {
          const a = Math.floor(w * 0.25) + i;
          const b = porch - 35 + Math.round(8 * Math.abs(Math.sin(i * Math.PI / span)));
          r(a, b, 1, 1, ink);
          if (i % 5 === 0) r(a, b + 1, 2, 2, lights[i / 5 & 3]);
        }
      }
      if (theme === 2) for (let j = 0; j < w; j += 20) r(j, porch, 12, 2, "#91c5c7");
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
      if (theme === 2) for (const a of [0.25, 0.75]) {
        for (let j = 0; j < 8; j++) r(Math.round(w * a) + int(9) - 6, road + 3 + j * 3, 4 + int(8), 1, j < 3 ? "#d0a277" : "#877679");
      }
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
  function weather(ctx2, view2, t, theme) {
    if (!theme || theme === 1 || theme === 3) return;
    const { w, h, road = h - Math.round(h * 0.115) } = view2;
    const rain = theme === 2, autumn = theme === 4, flies = theme === 5;
    const count = Math.floor(w * road / (rain ? 1800 : autumn ? 4900 : flies ? 6200 : 2550));
    ctx2.save();
    for (let i = 0; i < count; i++) {
      const p = i * 2.4, phase = p + t * 0.9;
      const speed = (rain ? 74 : autumn ? 15 : 9) * (1 + i % 7 * 0.12);
      const x = Math.floor((i * 153.7 + 8 + t * (rain ? 22 : 4) + Math.cos(phase) * (rain ? 1 : 7)) % (w + 14)) - 7;
      if (flies) {
        ctx2.globalAlpha = 0.4 + 0.32 * Math.sin(phase * 2);
        ctx2.fillStyle = "#f6ef8a";
        ctx2.fillRect(x, Math.floor(road - 48 - i * 29 % 57 + Math.sin(phase) * 7), 2, 1);
        continue;
      }
      const y = Math.floor((i * i * 11.39 + speed * t) % road);
      ctx2.globalAlpha = autumn ? 0.56 : rain ? 0.28 : 0.48;
      ctx2.fillStyle = autumn ? i % 2 ? "#ffa743" : "#dc6943" : "#e1f7ff";
      const s = rain || i % 4 ? 1 : 2;
      ctx2.fillRect(x, y, autumn ? 2 : s, rain ? 3 : s);
      if (rain) ctx2.fillRect(x + 1, y + 3, 1, 2);
      if (autumn) ctx2.fillRect(x + (Math.sin(phase * 3) > 0 ? 1 : -1), y + 1, 2, 1);
    }
    ctx2.restore();
  }

  // support.mjs
  var crown = tile(29, 15, ({ poly, r }) => {
    poly([0, 2, 8, 6, 14, 0, 21, 6, 29, 2, 26, 15, 3, 15], ink);
    poly([3, 5, 8, 9, 14, 3, 21, 9, 26, 5, 24, 13, 5, 13], yellow);
    r(5, 11, 19, 2, "#f59718");
    r(13, 7, 3, 4, "#ff4848");
    r(7, 9, 2, 2, white);
    r(20, 9, 2, 2, white);
  });
  var helpers = [0, 1, 2].map((k) => tile(35, 21, ({ r, line, oval, poly }) => {
    if (k === 0) {
      r(7, 14, 21, 5, ink);
      r(10, 6, 15, 9, ink);
      r(12, 4, 11, 3, ink);
      r(12, 7, 11, 8, "#eb254a");
      r(14, 6, 7, 2, "#ff7793");
      r(13, 9, 3, 5, "#ff7963");
      r(14, 8, 2, 4, white);
      r(9, 16, 17, 1, "#baf0ff");
      for (const x of [3, 27]) {
        line(x, 8, x + 3, 8, 2, yellow);
        line(x, 12, x + 3, 12, 2, yellow);
      }
      r(16, 0, 3, 3, yellow);
    } else {
      const fire = k === 1, body = fire ? "#f64340" : "#3b68cc";
      r(0, 9, 34, 8, ink);
      r(1, 10, 32, 5, body);
      poly([4, 10, 9, 4, 22, 4, 29, 10], ink);
      poly([7, 9, 10, 6, 21, 6, 25, 9], "#88deff");
      r(15, 5, 2, 4, ink);
      r(12, 2, 9, 2, ink);
      r(13, 2, 4, 2, "#ff213c");
      r(17, 2, 3, 2, "#00beff");
      r(30, 11, 3, 2, yellow);
      r(1, 11, 2, 2, white);
      if (fire) {
        r(0, 3, 20, 12, ink);
        r(1, 6, 18, 9, body);
        r(2, 3, 16, 1, white);
        r(2, 6, 16, 1, white);
        for (let i = 2; i < 19; i += 4) r(i, 3, 1, 4, white);
        r(1, 10, 18, 2, white);
        r(21, 4, 4, 2, "#ff4141");
      } else {
        r(10, 10, 12, 5, white);
        r(15, 10, 3, 4, "#346ab5");
        r(14, 11, 5, 2, "#346ab5");
      }
      for (const x of [7, 26]) {
        oval(x, 16, 4, 4, ink);
        oval(x, 16, 2, 2, "#acc9d6");
        r(x, 16, 1, 1, white);
      }
    }
  }));
  function drawSupport(ctx2, g2, w, h, s, sx, sy) {
    const t = g2.elapsed;
    for (const b of g2.pickups) {
      const x = b.x * sx, y = b.y * sy;
      ctx2.fillStyle = ink;
      ctx2.fillRect(x - 18 * s, y - 14 * s, 36 * s, 28 * s);
      ctx2.lineWidth = 2 * s;
      ctx2.strokeStyle = yellow;
      ctx2.strokeRect(x - 16 * s, y - 12 * s, 32 * s, 24 * s);
      stamp(ctx2, helpers[b.kind], x, y, 0.83 * s);
      glint(ctx2, x + Math.sin(t * 4) * 16 * s, y + Math.cos(t * 4) * 12 * s, 2, white);
    }
    if (g2.freeze) {
      ctx2.fillStyle = "#79faff1f";
      ctx2.fillRect(0, 0, w, h);
      for (let i = 0; i < 28; i++) glint(ctx2, i * 151 % w, (i * 29 + t * 28) % h, i % 3, "#98faff");
    }
    if (g2.spray) {
      const x = g2.spray.x * sx;
      ctx2.fillStyle = "#55deff75";
      ctx2.fillRect(x - 28 * sx, 0, 56 * sx, h * 0.9);
      for (let i = 0; i < 22; i++) {
        ctx2.fillStyle = i % 2 ? "#f8ffff" : "#91f8ff";
        ctx2.fillRect(x + Math.sin(i * 43) * 25 * sx, h * 0.9 - (i * 31 + t * 320) % (h * 0.9), 2 * s, 16 * s);
      }
      stamp(ctx2, helpers[1], x, h * 0.87, s * 1.4);
    }
  }

  // sim.mjs
  var WIDTH = 420;
  var HEIGHT = 300;
  var PLAYER_Y = 280;
  var tools2 = ["Soap", "Ice", "Water"];
  var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  var powers = ["Siren blast", "Fire truck", "Police escort"];
  function start(count = 1, level = 1) {
    const layout2 = wave(level);
    const g2 = {
      theme: layout2.theme,
      streak: 0,
      comboTime: 0,
      turbo: 0,
      volley: 0,
      score: 0,
      lives: 3,
      level,
      elapsed: 0,
      waveTime: 0,
      pickups: [],
      escort: 0,
      freeze: 0,
      spray: null,
      cleared: 0,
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
    const boss = layout2.boss;
    const rows = boss ? 2 : level < 4 ? 3 : 4;
    if (boss) {
      const kind = [0, 1, 2, 0, 1, 2, 0, 0][layout2.theme], max = 3 * Math.min(14, 5 + level / 5);
      g2.enemies.push({ x: 210, y: 53, kind, hits: 0, boss, max });
    }
    for (let row = 0; row < rows; row++) for (let col = 0; col < 7; col++) {
      const offset = level === 1 ? 0 : level + Math.floor(col / (level < 4 ? 3 : 2));
      const shape = layout2.pattern === "diamond" && row > 1 ? 27 - layout2.offsets[col] : layout2.offsets[col];
      const y = (boss ? 111 : 45) + 35 * row + shape;
      if (layout2.pattern === "diamond" && row === 2 && Math.abs(col - 3) > 1) continue;
      if (layout2.pattern === "heart" && row === rows - 1 && Math.abs(col - 3) > 1) continue;
      g2.enemies.push({ x: 78 + 44 * col, y, kind: ([1, 2, 0, 2][row] + offset) % 3, hits: 0, max: 3 });
    }
    g2.total = g2.enemies.length;
    for (let i = 0; i < 5; i++)
      g2.shields.push({ x: 58 + i * 76, y: 230, kind: i % 2, hp: i % 2 ? 5 : 3, max: i % 2 ? 5 : 3 });
    return g2;
  }
  function advance(g2, correct) {
    const next = start(g2.players.length, g2.level + 1);
    next.score = g2.score;
    next.lives = g2.lives + (correct ? 1 : 0);
    next.players.forEach((p, i) => {
      p.tool = g2.players[i].tool;
    });
    return next;
  }
  function hit(g2, e, tool, assisted = false) {
    const good = tool === e.kind;
    e.hits += good ? 3 : 1;
    if (e.hits >= e.max) {
      if (!assisted && !g2.turbo) {
        g2.streak = good ? g2.streak + 1 : 0;
        g2.comboTime = 3.5;
        if (g2.streak === 3) {
          g2.events.push({ type: "turbo", x: e.x, y: e.y, kind: e.kind });
          g2.streak = 0;
          g2.turbo = 4.5;
        }
      }
      const points = e.boss ? 1e3 : good ? g2.turbo ? 200 : 100 : 50;
      g2.score += points;
      if (!e.boss && ++g2.cleared % 6 === 3) {
        const kind = (g2.level - 1 + Math.floor(g2.cleared / 6)) % 3;
        g2.pickups.push({ x: e.x, y: e.y, kind });
      }
      g2.enemies.splice(g2.enemies.indexOf(e), 1);
      g2.events.push({ type: "pop", x: e.x, y: e.y, kind: e.kind, label: "+" + points });
    } else {
      if (e.boss && e.hits >= e.max / 2 && !e.enraged) {
        e.enraged = true;
        g2.nextDrop = Math.min(g2.nextDrop, 0.45);
        g2.events.push({ type: "rush", x: e.x, y: e.y, kind: e.kind });
      }
      g2.events.push({ type: "bump", x: e.x, y: e.y, kind: e.kind });
    }
  }
  function shots(g2, dt) {
    for (let i = g2.shots.length - 1; i >= 0; i--) {
      const b = g2.shots[i];
      b.y -= dt * 252;
      b.x += (b.vx || 0) * dt;
      const target = g2.enemies.find((e) => Math.abs(b.x - e.x) < (e.boss ? 29 : 15) && Math.abs(b.y - e.y) < (e.boss ? 28 : 15));
      if (target) hit(g2, target, b.kind, b.assisted);
      else if (g2.scope && Math.abs(b.x - g2.scope.x) < 19 && Math.abs(b.y - g2.scope.y) < 12) {
        g2.score += 500;
        g2.scope = null;
        g2.events.push({ type: "bonus", x: b.x, y: b.y, label: "+500" });
      } else if (b.y > -8 && b.x > -8 && b.x < WIDTH + 8) continue;
      g2.shots.splice(i, 1);
    }
  }
  function collect(g2, kind, x) {
    if (kind === 0) g2.freeze = 5;
    if (kind === 1) g2.spray = { x, time: 1.25, next: 0 };
    if (kind === 2) g2.escort = 8;
    g2.events.push({ type: "power", kind, x, y: PLAYER_Y - 21 });
  }
  function support(g2, dt) {
    g2.freeze = Math.max(0, g2.freeze - dt);
    g2.escort = Math.max(0, g2.escort - dt);
    for (let i = g2.pickups.length - 1; i >= 0; i--) {
      const b = g2.pickups[i];
      b.y += dt * 55;
      const p = g2.players.find((p2) => Math.abs(b.x - p2.x) < 30 && Math.abs(b.y - PLAYER_Y) < 17);
      if (p) collect(g2, b.kind, p.x);
      else if (b.y < HEIGHT + 13) continue;
      g2.pickups.splice(i, 1);
    }
    const jet = g2.spray;
    if (jet) {
      jet.time -= dt;
      jet.next -= dt;
      if (jet.next <= 0) {
        jet.next = 0.33;
        for (const e of [...g2.enemies]) if (Math.abs(e.x - jet.x) < (e.boss ? 48 : 32)) hit(g2, e, e.kind, true);
        g2.drops = g2.drops.filter((b) => Math.abs(b.x - jet.x) > 32);
      }
      if (jet.time <= 0) g2.spray = null;
    }
  }
  function hazards(g2, dt, rng) {
    if ((g2.nextDrop -= dt) <= 0 && g2.enemies.length) {
      const leader = g2.enemies[0].boss ? g2.enemies[0] : null;
      const source = leader && g2.volley % 2 === 0 ? leader : g2.enemies[Math.floor(rng() * g2.enemies.length)];
      const vx = g2.level >= 5 && g2.volley % 3 === 2 ? g2.direction * 26 : 0;
      g2.drops.push({ x: source.x, y: source.y + 7, kind: source.kind, vx });
      if (source.boss) {
        const spread = leader.enraged ? 40 : 18;
        for (const d of [-1, 1]) g2.drops.push({ x: source.x + d * 22, y: source.y, kind: source.kind, vx: spread * d });
      } else if (g2.level >= 3 && g2.volley % (g2.level < 12 ? 4 : 2) === 1) {
        const other = g2.enemies.find((e) => Math.abs(e.x - source.x) > 78);
        if (other) g2.drops.push({ x: other.x, y: other.y, kind: other.kind, vx: -vx });
      }
      g2.volley++;
      g2.nextDrop = (Math.max(0.56, 1.24 - (g2.level - 1) * 0.052) + rng() * 0.42) * (leader?.enraged ? 0.72 : 1);
    }
    for (let i = g2.drops.length - 1; i >= 0; i--) {
      const b = g2.drops[i];
      b.y += dt * Math.min(150, 87 + (g2.level - 1) * 3);
      b.x += (b.vx || 0) * dt;
      if (b.x < 6 || b.x > WIDTH - 6) b.vx = -(b.vx || 0);
      const shield = g2.shields.find((s) => s.hp && Math.abs(b.x - s.x) < (s.kind ? 19 : 13) && Math.abs(b.y - s.y) < 10);
      if (shield) {
        shield.hp--;
        g2.events.push({ type: "bump", x: b.x, y: b.y, kind: b.kind });
      } else if (g2.players.some((p) => Math.abs(p.x - b.x) < 23 && Math.abs(b.y - PLAYER_Y) < 12)) {
        if (g2.protection <= 0 && !g2.escort) {
          g2.lives--;
          g2.protection = 2;
          g2.streak = 0;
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
    g2.turbo = Math.max(0, g2.turbo - dt);
    if ((g2.comboTime -= dt) <= 0) g2.streak = 0;
    g2.players.forEach((p, i) => {
      const input2 = inputs[i];
      p.x = clamp(p.x + input2.move * dt * 185, 21, WIDTH - 21);
      p.cool = Math.max(0, p.cool - dt);
      if (input2.fire && !p.cool) {
        p.cool = g2.turbo ? 0.16 : 0.21;
        for (const vx of g2.turbo ? [-48, 0, 48] : [0]) g2.shots.push({ x: p.x, y: PLAYER_Y - 10, kind: p.tool, vx, assisted: g2.turbo > 0 });
        g2.events.push({ type: "shoot", kind: p.tool });
      }
    });
    if ((g2.nextScope -= dt) <= 0) {
      g2.scope = { x: -13, y: 13 };
      g2.nextScope = 13;
    }
    if (g2.scope && (g2.scope.x += dt * 78) > WIDTH + 16) g2.scope = null;
    shots(g2, dt);
    support(g2, dt);
    if (!g2.enemies.length) {
      g2.result = "clear";
      return;
    }
    if (g2.freeze) return;
    g2.waveTime += dt;
    const dx = g2.direction * dt * (27 + Math.min(51, (g2.level - 1) * 2.7) + (g2.total - g2.enemies.length) * 1.1 + (g2.enemies[0].enraged ? 10 : 0));
    const turn = g2.enemies.some((e) => e.x + dx < (e.boss ? 38 : 17) || e.x + dx > WIDTH - (e.boss ? 38 : 17));
    if (turn) g2.direction *= -1;
    for (const e of g2.enemies) {
      if (turn) e.y += 12;
      else e.x += dx;
      if (e.y >= PLAYER_Y - (e.boss ? 38 : 21)) g2.result = "lost";
    }
    hazards(g2, dt, rng);
  }

  // ../../drive-by/medic-pattern.ts
  var DRIVE_MS = 4900;
  var flashes = [
    [0, "roofRed", "sideBlue"],
    [245, "roofRed", "grilleBlue", "sideRed"],
    [595, "roofBlue", "grilleRed"],
    [1080, "sideBlue", "roofBlue", "grilleRed"],
    [1310, "roofRed", "sideRed"],
    [1670, "grilleBlue", "sideRed", "roofBlue"],
    [2130, "grilleRed", "roofRed", "sideBlue"],
    [2470, "roofBlue", "grilleRed"],
    [2730, "sideRed", "roofBlue", "grilleBlue"],
    [3210, "roofRed", "sideBlue"],
    [3540, "grilleBlue", "sideBlue", "roofRed"],
    [3820, "grilleRed", "roofBlue", "sideRed"],
    [4280, "grilleBlue", "roofRed"],
    [4590, "roofBlue", "grilleRed", "sideBlue"]
  ];

  // medic.mjs
  var lamps = {
    roofRed: [[227, 70], [287, 65], [352, 59], [422, 53]],
    roofBlue: [[257, 68], [319, 62], [385, 56]],
    grilleRed: [[139, 264], [60, 322]],
    grilleBlue: [[66, 258], [134, 330]],
    sideRed: [[286, 247], [555, 60], [718, 86]],
    sideBlue: [[486, 51], [692, 83], [736, 91]]
  };
  function medic(ctx2, x, y, width2, t, spin = 0) {
    const image = document.getElementById("medic");
    if (!image?.width) return;
    const unit = width2 / 760;
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.scale(unit, unit);
    ctx2.translate(-380, -226);
    ctx2.fillStyle = "#080d28";
    ctx2.beginPath();
    ctx2.ellipse(366, 391, 346, 33, -0.088, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.imageSmoothingEnabled = true;
    ctx2.imageSmoothingQuality = "high";
    ctx2.drawImage(image, 0, 0, 760, 452);
    if (spin) for (const [cx, cy, r, ratio] of [[308, 379, 40, 0.65], [647, 333, 27, 0.5]]) {
      ctx2.save();
      ctx2.translate(cx, cy);
      ctx2.scale(ratio, 1);
      ctx2.beginPath();
      ctx2.arc(0, 0, r, 0, Math.PI * 2);
      ctx2.clip();
      ctx2.rotate(spin);
      ctx2.scale(1 / ratio, 1);
      ctx2.drawImage(image, -cx, -cy, 760, 452);
      ctx2.restore();
    }
    const ms = t * 1e3 % DRIVE_MS;
    for (const [start2, ...banks] of flashes) {
      const dt = ms - start2;
      if (dt < 0 || dt > 196) continue;
      for (const bank of banks) {
        const red = bank.endsWith("Red");
        for (const [px, py] of lamps[bank]) {
          const side = bank.startsWith("side"), w = side ? 18 : 25, h = side ? 15 : 16;
          ctx2.globalAlpha = Math.min(1, (196 - dt) / 90);
          ctx2.fillStyle = red ? "#ff1339" : "#227cff";
          ctx2.fillRect(px - w * 0.65, py - h * 0.66, w * 1.3, h * 1.32);
          ctx2.fillStyle = red ? "#ffb5a0" : "#a0eaff";
          ctx2.fillRect(px - w * 0.41, py - h * 0.4, w * 0.82, h * 0.8);
          ctx2.fillStyle = "#fff";
          ctx2.fillRect(px - w * 0.3, py - h * 0.24, w * 0.6, h * 0.48);
        }
      }
    }
    ctx2.restore();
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
  function scene(w, h, road = h - 35, theme = 0) {
    return { w, h, road, theme, bg: town(w, h, road, theme), points: [0, 5, 7].includes(theme) ? stars(w, road - 106) : [] };
  }
  function sky(ctx2, view2, t) {
    ctx2.drawImage(view2.bg, 0, 0);
    for (const [x, y, b, a] of view2.points) {
      ctx2.globalAlpha = 0.67 + 0.3 * Math.sin(t * 2 + a);
      glint(ctx2, x, y, b > 4.74 ? 3 : b > 4 ? 1 : 0, b > 4.75 ? "#ffec8a" : b > 3.4 ? "#fff" : "#95c8ff");
    }
    ctx2.globalAlpha = 1;
    weather(ctx2, view2, t, view2.theme);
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
    const small = w < 535;
    const pos = small ? [[0.103, y - 50 * s, 0.69], [0.895, y - 50 * s, 0.7], narrow && y > 99 * s ? [0.5, y - 98 * s, 0.84] : [0.91, h - 54, 0.76]] : [[0.186, y + 7, 1.54], [0.785, y - 27, 1.02], [0.842, y + 58, 1.25]];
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
    const size = cover ? 289 : Math.min(narrow ? 187 : 185, (h - 12 - (v.menuBottom || h - 135)) * 1.64);
    medic(ctx2, mid, h - 11 - size * 0.297, Math.max(80, size), t);
    for (const k of [-1, 1]) if (!narrow) stamp(ctx2, shields[0], mid + k * (size / 2 + 18), h - 24, 1);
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
      const x = X(e), y = Y(e) + Math.sin(g2.waveTime * 4 + e.x * 0.07) * s;
      if (e.boss) {
        const bossSize = s * (portrait ? 1.25 : 1) * (g2.theme === 7 ? 1.13 : 1);
        const color = e.enraged ? "#ff775a" : yellow;
        stamp(ctx2, bugs[e.kind][frame(g2.waveTime, e.kind)], x, y, 1.17 * bossSize);
        stamp(ctx2, crown, x, y - 24 * bossSize, bossSize);
        ctx2.fillStyle = ink;
        ctx2.fillRect(x - 28 * s, y + 28 * bossSize, 56 * s, 5 * s);
        ctx2.fillStyle = color;
        ctx2.fillRect(x - 27 * s, y + 28 * bossSize + s, 54 * s * (1 - e.hits / e.max), 3 * s);
        label(ctx2, e.boss, Math.min(w - 43, Math.max(x, 43)), Math.max(8, y - 36 * bossSize), color, Math.max(12, 12 * s));
      } else {
        stamp(ctx2, bugs[e.kind][frame(g2.waveTime, e.kind)], x, y, 0.58 * s * detail);
        for (let i = 0; i < e.hits; i++) glint(ctx2, x + (i * 6 - 3) * s, y - 12 * s, 2, "#fff");
      }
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
    drawSupport(ctx2, g2, w, h, s, sx, sy);
    g2.players.forEach((p, i) => {
      const x = X(p), y = sy * PLAYER_Y;
      if (g2.turbo) {
        for (let j = -1; j <= 1; j++) glint(ctx2, x + Math.sin(j * 2 + g2.elapsed * 8) * 29 * s, y - 10 * s + Math.cos(j * 2 + g2.elapsed * 8) * 7 * s, 2, yellow);
      }
      if (g2.escort > 0) stamp(ctx2, helpers[2], x + (x < w / 2 ? 45 : -45) * s, y + 2 * s, 0.84 * s);
      if (g2.protection > 0 || g2.escort) {
        ctx2.strokeStyle = "#5aeaff";
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        ctx2.ellipse(x, y, 29 * s * detail, 19 * s * detail, 0, 0, Math.PI * 2);
        ctx2.stroke();
      }
      const rigWidth = Math.min(55 * s * detail, 64 * sy);
      const rigX = Math.max(rigWidth * 0.5, Math.min(x, w - rigWidth * 0.5));
      const toolY = y - 0.28 * rigWidth - 4 * s;
      medic(ctx2, rigX, y, rigWidth, g2.elapsed + i * 0.45, p.x / 4);
      stamp(ctx2, tools[p.tool], x, toolY, 0.67 * s * detail);
      if (g2.players.length > 1) label(ctx2, "P" + (i + 1), x + (i ? 12 : -12) * s, toolY, i ? "#66faff" : yellow, 11 * s);
    });
    for (const fx of effects2) {
      const x = X(fx), y = Y(fx), age = g2.elapsed - fx.time;
      ctx2.globalAlpha = Math.min(1, Math.max(0, 2 - age * 3));
      const count = fx.type === "turbo" ? 22 : 8;
      for (let i = 0; i < count; i++) {
        const a = i * Math.PI * 2 / count, d = s * (3 + age * (count === 22 ? 130 : 46));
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
    levels: "M2 1h2v14H2zM4 2h6v2h5v7h-5V9H4z",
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
  for (const id of ["solo", "duo", "levels", "help", "scores", "exit", "pause", "full"]) $(id).insertAdjacentHTML("afterbegin", icon(id));
  var muted = false;
  var records = [];
  try {
    const data = JSON.parse(localStorage.getItem(storage) || "{}");
    muted = data.muted === true;
    records = sanitize(data.scores);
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
  var pickedLevel = 1;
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
    view = scene(w, h, g ? h - Math.round(h * 0.115) : void 0, g?.theme || 0);
    if (!g) {
      const dim = layout(w, h);
      $("ribbon").style.top = dim.sub * scale + "px";
      css.setProperty("--sub", 18 * dim.scale * scale + "px");
      $("home").style.top = dim.menu * scale + "px";
      if (mode === "home") view.menuBottom = $("home").getBoundingClientRect().bottom / scale + 6;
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
    if (mode === "levels" && items.length === 41) {
      const chapter = chapters[Math.floor(choice / 5)];
      $("zone").textContent = chapter ? chapter[0] + (choice % 5 === 4 ? " • " + chapter[5] : "") : "Gold numbers are boss levels";
    }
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
    items = ["solo", "duo", "levels", "help", "scores"].map($);
    $("picked").textContent = "LEVEL " + String(pickedLevel).padStart(2, "0");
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
  function levels() {
    panel("levels", "CHOOSE A LEVEL", '<div id="map"></div><p id="zone"></p>', [["BACK", menu]]);
    const grid = $("map"), backButton = items.pop();
    for (let level = 1; level <= 40; level++) {
      const b = document.createElement("button");
      b.textContent = String(level).padStart(2, "0");
      b.setAttribute("aria-label", "Level " + level);
      b.className = level % 5 ? "stage" : "stage boss";
      b.onclick = () => {
        pickedLevel = level;
        menu();
      };
      grid.append(b);
      items.push(b);
    }
    items.push(backButton);
    mark(pickedLevel - 1);
  }
  function help() {
    const tips = ["Germs", "Fever bugs", "Flame critters"].map((name, i) => "<div>" + picture(bugs[i][0]) + name + "<b>" + ["Soap bubbles", "Ice packs", "Water"][i] + "</b>" + picture(tools[i]) + "</div>").join("");
    panel("help", "HOW TO PLAY", '<p>Clear the wave before it reaches town. Match the tool for one hit. Any other tool takes three.</p><p>Match three quickly for double points and triple shots!</p><div class="list">' + tips + "</div><p>Dodge falling germs behind cones and barricades. Hit the gold stethoscope for 500 points.</p>", [["POWER-UPS", powerHelp], ["CONTROLS", controls], ["BACK", menu]]);
  }
  function powerHelp() {
    const list = ["Freeze the wave", "Spray one column", "Shield your team"].map((tip, i) => "<div>" + picture(helpers[i]) + powers[i] + "<b>" + tip + "</b></div>").join("");
    panel("powers", "POWER-UPS", '<p>Catch the gold-framed helpers with your ambulance.</p><div class="list">' + list + "</div><p>Watch for a crowned boss every fifth level. Match its tool to drain the meter faster.</p><p>Answer a safety question between waves for a bonus life.</p>", [["BACK", help]]);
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
    $("boost").textContent = "";
    updateHud();
  }
  function pause() {
    if (mode === "play") panel("pause", "PAUSED", "<p>Level " + g.level + " &nbsp; • &nbsp; " + g.score + " points</p>", [["RESUME", resume], ["RESTART", () => begin(g.players.length)], ["MAIN MENU", menu]]);
  }
  function begin(count) {
    sound.unlock();
    g = start(count, pickedLevel);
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
    if (g.level > 1) announce(g.enemies[0].boss || chapters[g.theme][0]);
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
  var draft;
  var cursor;
  var teamSize;
  function showOver() {
    panel("over", "ACHOO!", "<p>The town catches the sniffles!</p><p>Level " + g.level + " &nbsp; • &nbsp; " + g.score + " points</p>", [["TRY AGAIN", () => begin(teamSize)], ["MAIN MENU", menu]]);
  }
  function showScore() {
    draft = ["A", "A", "A"];
    cursor = 0;
    const step = (n) => '<button class="letterStep" aria-label="' + (n > 0 ? "Next" : "Previous") + ' letter">' + icon(n > 0 ? "left" : "right") + "</button>";
    const letters = draft.map((ch, i) => "<div>" + step(1) + '<span aria-label="Letter ' + (i + 1) + '">' + ch + "</span>" + step(-1) + "</div>").join("");
    panel("entry", "HIGH SCORE!", "<p>The town catches the sniffles!</p><p>" + g.score + " points &nbsp; • &nbsp; Level " + g.level + '</p><p>Pick three letters for this device.</p><div id="letters">' + letters + "</div>", [
      ["SAVE SCORE", () => {
        records = sanitize([...records, { name: draft.join(""), score: g.score }]);
        save();
        showOver();
      }],
      ["SKIP", showOver]
    ]);
    Array.from($("letters").children).forEach((col, i) => {
      const [up, letter, down] = col.children;
      up.onclick = () => changeLetter(i, 1);
      down.onclick = () => changeLetter(i, -1);
      letter.onclick = () => {
        cursor = i;
        paintDraft();
      };
    });
    paintDraft();
  }
  function paintDraft() {
    Array.from($("letters").children).forEach((col, i) => {
      col.classList.toggle("edit", cursor === i);
      col.children[1].textContent = draft[i];
    });
    items.forEach((btn, i) => btn.classList.toggle("selected", cursor === i + 3));
  }
  function changeLetter(index, amount) {
    cursor = index;
    draft[index] = String.fromCharCode(65 + (draft[index].charCodeAt(0) - 65 + 26 + amount) % 26);
    sound.cue("select");
    paintDraft();
  }
  function initials(key) {
    if (/^letter[A-Z]$/.test(key)) {
      if (cursor > 2) cursor = 0;
      draft[cursor++] = key.at(-1);
    } else if (key === "back") {
      showOver();
      return true;
    } else if (key === "left" || key === "right") cursor = (cursor + (key === "left" ? 4 : 1)) % 5;
    else if (key === "up" || key === "down") {
      if (cursor > 2) cursor = cursor === 3 ? 4 : 3;
      else changeLetter(cursor, key === "up" ? 1 : -1);
    } else if (key === "start" || key === "fire") {
      if (cursor > 2) {
        items[cursor - 3].click();
        return true;
      }
      cursor++;
    }
    paintDraft();
    return true;
  }
  function quiz() {
    const q = question(g.level);
    const respond = (i) => {
      const good = i === q.correct;
      sound.cue(good ? "clear" : "select");
      panel("answer", good ? "+1 LIFE!" : "KEEP GOING!", "<p>" + q.text + '</p><p class="correct">' + q.answer + "</p>", [["LEVEL " + (g.level + 1), () => {
        g = advance(g, good);
        effects = [];
        hudCache = "";
        resume();
        announce(g.enemies[0].boss || "Level " + g.level);
      }]]);
    };
    panel("quiz", "LEVEL " + g.level + " CLEAR!", "<p>Safety bonus &nbsp; • &nbsp; Earn one life</p><p>" + q.text + "</p>", q.choices.map((answer, i) => [answer, () => respond(i)]));
  }
  var bannerUntil = 0;
  function announce(text) {
    $("callout").textContent = text;
    bannerUntil = g.elapsed + 1.45;
  }
  function finish() {
    teamSize = g.players.length;
    if (g.result === "clear") {
      sound.cue("clear");
      quiz();
    } else {
      sound.cue("ouch");
      if (qualifies(records, g.score)) showScore();
      else showOver();
    }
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
    else if (mode === "controls" || mode === "powers") help();
    else if (mode === "entry") showOver();
    else if (mode === "quiz" || mode === "answer") return true;
    else menu();
    return true;
  }
  function action(key, i = 0) {
    if (!active || document.hidden) return;
    if (key === "mute") {
      muted = !muted;
      save();
      audio();
      return;
    }
    if (mode === "entry") return initials(key);
    if (key.startsWith("letter")) return false;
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
      const dy = key === "up" ? -1 : key === "down" ? 1 : 0;
      let next = choice + (key === "up" || key === "left" ? -1 : 1);
      if (mode === "levels" && dy) {
        const columns = getComputedStyle($("map")).gridTemplateColumns.split(" ").length;
        next = choice === 40 ? dy > 0 ? 0 : 40 - columns : choice + columns * dy;
        if (next > 39 || next < 0) next = 40;
      }
      if (mode === "home" && dy && innerWidth >= innerHeight) {
        next = dy > 0 ? [2, 4, 0, 0, 1][choice] : [2, 4, 0, 1, 1][choice];
      }
      mark(next);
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
            if (event.type === "turbo") announce("TRIPLE SHOT!");
            else if (event.type === "rush") announce("Boss rush!");
            else if (event.type === "power") announce(powers[event.kind] + "!");
            if (event.type !== "shoot") effects.push({ ...event, time: g.elapsed });
            sound.cue(event.type, event.kind);
          }
          g.events.length = 0;
          effects = effects.filter((e) => g.elapsed - e.time < 0.7);
          if (g.elapsed >= bannerUntil && $("callout").textContent) $("callout").textContent = "";
          const boost = [g.turbo ? "2x • Triple " + Math.ceil(g.turbo) + "s" : g.streak ? "Match " + g.streak + "/3" : "", g.freeze ? "Freeze " + Math.ceil(g.freeze) + "s" : "", g.escort ? "Shield " + Math.ceil(g.escort) + "s" : ""].filter(Boolean).join("   ");
          if ($("boost").textContent !== boost) $("boost").textContent = boost;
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
  $("levels").onclick = levels;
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
    if (i !== -1 && e.pointerType === "mouse" && mode !== "entry") mark(i);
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
  $("medic").addEventListener("load", resize);
  requestAnimationFrame(frame2);
})();
