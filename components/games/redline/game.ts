import { Heat, idealMin, idealMax } from "./engine";
import { RaceSound } from "./sound";
import { prepareArt } from "./fleet";
import { scene } from "./raceway";
import { garage, opponents, races, quarter, venues } from "./roster";

export const costs = [200, 400, 650];
const key = "mems.redline.save.1";
export function saved(source: string | null = null) {
  let data;
  try {
    data = JSON.parse(source || "{}");
  } catch {
    data = {};
  }
  const num = (x: unknown, limit: number, def = 0) =>
    typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= limit ? x : def;
  return {
    cash: num(data?.cash, 99999999),
    truck: num(data?.truck, garage.length - 1),
    levels: [0, 1, 2].map((i) => num(data?.levels?.[i], 3)),
    gear: num(data?.gear, 2, 1),
    round: num(data?.round, races.length),
    auto: data?.auto === true,
    mute: data?.mute === true,
    best: venues.map((_, i) => num(data?.best?.[i], 28000)),
  };
}
type Screen = "home" | "race" | "settings" | "garage" | "cup" | "quick" | "pause" | "result" | "inspect";
export type Command =
  | Screen
  | "start"
  | "press"
  | "boost"
  | "restart"
  | "back"
  | "mute"
  | "auto"
  | "buy"
  | "gear"
  | "truck"
  | "opponent"
  | "venue"
  | "difficulty"
  | "next"
  | "quickstart"
  | "resume"
  | "round"
  | "cupstart";
function telemetry(r?: Heat) {
  const { me, rival } = r ?? {};
  return {
    time: r?.time ?? -3,
    rpm: me?.rpm ?? 0,
    speed: Math.round((me?.v ?? 0) * 2.23694),
    gear: me?.gear ?? 0,
    ready: !!me && me.gear < 6 && me.rpm >= idealMin && me.rpm <= idealMax,
    boosted: r?.usedBoost ?? false,
    boosting: (me?.boosting ?? 0) > 0,
    early: r?.falseStart ?? false,
    reaction: r?.reaction ?? null,
    perfect: r?.perfects ?? 0,
    text: r?.message || "",
    mine: me?.finish ?? null,
    theirs: rival?.finish ?? null,
    win: r?.won ?? false,
    pos: (me?.x ?? 0) / (r?.distance ?? 1),
    op: (rival?.x ?? 0) / (r?.distance ?? 1),
  };
}
export function initial() {
  return {
    mode: "home" as Screen,
    p: saved(),
    selected: 0,
    venue: 0,
    level: 1,
    quick: false,
    inspectingRival: false,
    raceTruck: 0,
    raceAuto: false,
    pad: false,
    earned: 0,
    record: false,
    art: 0,
    storage: true,
    hud: telemetry(),
  };
}
type View = ReturnType<typeof initial>;
export function controller(root: HTMLElement, canvas: HTMLCanvasElement, update: (v: View) => void) {
  const v = initial();
  const sound = new RaceSound(),
    c = canvas.getContext("2d")!;
  try {
    v.p = saved(localStorage.getItem(key));
  } catch {
    v.storage = false;
  }
  const p = v.p;
  sound.mute(p.mute);
  let race: Heat | undefined,
    previous: Screen = "home";
  const round = (i: number) => {
    v.quick = false;
    v.selected = Math.min(i, races.length - 1);
    const r = races[v.selected];
    v.venue = r.venue;
    v.level = r.level;
  };
  round(p.round);
  const notify = () => {
    v.hud = telemetry(race);
    update({ ...v, p: { ...p, levels: [...p.levels], best: [...p.best] } });
  };
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(p));
      v.storage = true;
    } catch {
      v.storage = false;
    }
  };
  const silence = () => sound.engine(0, false, false, 0, 0);
  let last = 0,
    drawn = 0,
    changed = true,
    focusFrame = 0;
  const go = (m: Screen) => {
    v.mode = m;
    changed = true;
    last = 0;
    if (m !== "race") silence();
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(() => {
      const target = root.querySelector<HTMLElement>("[data-first]:not([inert] *):not([disabled])");
      if (target) target.focus({ preventScroll: true });
      else root.focus({ preventScroll: true });
    });
  };
  const fresh = () => {
    race = undefined;
    round(p.round);
    go("home");
  };
  const start = () => {
    v.raceTruck = p.truck;
    v.raceAuto = p.auto;
    race = new Heat(
      quarter(v.venue) ? 402.336 : 201.168,
      v.level,
      p.levels,
      p.gear - 1,
      p.auto,
      Math.floor(Math.random() * 4294967296),
    );
    go("race");
  };
  const finish = (heat: Heat) => {
    v.record = false;
    v.earned = 0;
    if (heat.me.finish !== null) {
      const ms = Math.round(heat.me.finish * 1000);
      v.record = !p.best[v.venue] || ms < p.best[v.venue];
      if (v.record) p.best[v.venue] = ms;
      const firstWin = !v.quick && heat.won && v.selected === p.round;
      if (firstWin) p.round++;
      v.earned = (firstWin ? 300 : heat.won ? 165 : 90) + heat.perfects * 15;
      p.cash = Math.min(99999999, p.cash + v.earned);
      save();
    }
    sound.cue(heat.won ? "win" : "lose");
    go("result");
    notify();
  };
  function act(cmd: Command, index = 0) {
    sound.unlock();
    if (cmd === "press" || cmd === "boost") {
      if (v.mode === "race" && race) {
        if (cmd === "press") race.press();
        else race.boost();
        notify();
      }
      return;
    }
    if (cmd !== "mute" && cmd !== "buy") sound.cue("tap");
    switch (cmd) {
      case "back":
        if (v.mode === "race") go("pause");
        else if (v.mode === "pause") go("race");
        else if (v.mode === "inspect") go(v.inspectingRival ? "quick" : "garage");
        else if (v.mode === "settings" || v.mode === "garage") go(previous);
        else fresh();
        break;
      case "inspect":
        v.inspectingRival = v.mode === "quick";
        go("inspect");
        break;
      case "garage":
      case "settings":
        previous = v.mode;
        go(cmd);
        break;
      case "home":
        fresh();
        break;
      case "cup":
        round(p.round);
        go("cup");
        break;
      case "quick":
        previous = v.mode;
        if (!v.quick) {
          v.selected = 0;
          v.venue = 4;
          v.level = 1;
        }
        v.quick = true;
        go("quick");
        break;
      case "venue":
        v.venue = index;
        break;
      case "difficulty":
        v.level = index;
        break;
      case "opponent":
        v.selected = (index + opponents.length) % opponents.length;
        break;
      case "round":
        if (index <= p.round) {
          round(index);
          start();
        }
        break;
      case "start":
      case "cupstart":
        round(p.round);
        start();
        break;
      case "restart":
      case "quickstart":
        start();
        break;
      case "next":
        round(Math.min(v.selected + 1, p.round));
        start();
        break;
      case "pause":
        if (v.mode === "race") go("pause");
        break;
      case "resume":
        if (v.mode === "pause") go("race");
        break;
      case "mute":
        p.mute = !p.mute;
        sound.mute(p.mute);
        save();
        break;
      case "auto":
        p.auto = !p.auto;
        save();
        break;
      case "gear":
        p.gear = index;
        save();
        break;
      case "truck":
        p.truck = (index + garage.length) % garage.length;
        save();
        break;
      case "buy": {
        const cost = costs[p.levels[index]];
        if (cost && p.cash >= cost) {
          p.cash -= cost;
          p.levels[index]++;
          sound.cue("buy");
          save();
        }
        break;
      }
    }
    changed = true;
    notify();
  }
  const compact = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nav = (direction: number) => {
    const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-nav]:not([inert] *):not([disabled])")).filter(
      (el) => el.getClientRects().length,
    );
    if (!buttons.length) return;
    const active = buttons.indexOf(document.activeElement as HTMLElement);
    buttons[(active + buttons.length + direction) % buttons.length]?.focus();
  };
  function press() {
    if (v.mode === "race") act("press");
    else {
      const el = document.activeElement as HTMLElement;
      if (el?.matches("[data-nav]:not([inert] *)") && root.contains(el)) el.click();
      else root.querySelector<HTMLElement>("[data-first]:not([inert] *):not([disabled])")?.click();
    }
  }
  function keyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLSelectElement && e.code !== "Escape") return;
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const k = e.code;
    if (
      ![
        "Space",
        "Enter",
        "KeyB",
        "KeyN",
        "KeyP",
        "Escape",
        "KeyM",
        "ArrowUp",
        "ArrowDown",
        "ArrowRight",
        "ArrowLeft",
        "ShiftLeft",
        "KeyW",
      ].includes(k)
    )
      return;
    if (k === "Enter" && v.mode === "race" && document.activeElement?.matches("button")) return;
    e.preventDefault();
    if (e.repeat) return;
    if (k === "Escape" || k === "KeyP") act("back");
    else if (k === "KeyM") act("mute");
    else if (v.mode === "race") {
      if (["Space", "Enter", "ArrowUp", "KeyW"].includes(k)) act("press");
      if (["KeyB", "KeyN", "ShiftLeft", "ArrowRight"].includes(k)) act("boost");
    } else if (k === "Space" || k === "Enter") press();
    else if (v.mode === "inspect" && (k === "ArrowRight" || k === "ArrowLeft")) {
      const delta = k === "ArrowRight" ? 1 : -1;
      if (v.inspectingRival) act("opponent", v.selected + delta);
      else act("truck", p.truck + delta);
    } else if (k.startsWith("Arrow")) nav(k === "ArrowUp" || k === "ArrowLeft" ? -1 : 1);
  }
  let was: number[] = [];
  function pad() {
    let joy;
    try {
      joy = Array.from(navigator.getGamepads?.() ?? []).find(Boolean);
    } catch {
      return;
    }
    if (v.pad !== !!joy) {
      v.pad = !!joy;
      notify();
    }
    if (!joy) {
      was = [];
      return;
    }
    const current = joy.buttons.map((b) => +(b.pressed || b.value > 0.55));
    const edge = (i: number) => current[i] && !was[i];
    current[30] = +(joy.axes[0] > 0.55 || joy.axes[1] > 0.55);
    current[31] = +(joy.axes[0] < -0.55 || joy.axes[1] < -0.55);
    if (edge(9) || edge(1)) act("back");
    else if (edge(0) || edge(7)) press();
    else if (edge(2) || edge(5)) act("boost");
    else if (v.mode !== "race") {
      if (v.mode === "inspect" && (edge(14) || edge(15))) {
        const delta = edge(15) ? 1 : -1;
        if (v.inspectingRival) act("opponent", v.selected + delta);
        else act("truck", p.truck + delta);
      } else if (edge(30) || edge(13) || edge(15)) nav(1);
      else if (edge(31) || edge(12) || edge(14)) nav(-1);
    }
    was = current;
  }
  // Simulation and the input loop run independently of raster resolution.
  // On slower devices step down only the race canvas, keeping labels sharp.
  let frame = 0,
    slowFrames = 0,
    quality = 2,
    lastPaint = 0;
  function animate(t: number) {
    const dt = last ? Math.min(0.075, (t - last) * 0.001) : 0;
    last = t;
    pad();
    if (v.mode === "race" && race) {
      race.step(dt);
      for (const cue of race.cues.splice(0)) {
        sound.cue(cue);
        if (cue === "perfect" || cue === "launch") navigator.vibrate?.(18);
      }
      sound.engine(
        race.me.finish ? 0 : race.me.rpm,
        !!race.me.gear,
        !!race.me.boosting,
        race.me.v * 2.23694,
        race.rival.finish ? 0 : race.rival.rpm,
      );
      if (race.done) finish(race);
      else if (t - drawn >= 24) {
        notify();
        drawn = t;
      }
    }
    const racing = v.mode === "race";
    if (racing && dt > 0) {
      slowFrames = Math.max(0, slowFrames + (dt > 0.025 ? 1 : -1));
      if (slowFrames > 20 && quality > 1) {
        quality = Math.max(1, quality - 0.5);
        slowFrames = 0;
      }
    }
    if (
      (racing && t - lastPaint >= 1000 / 62) ||
      changed ||
      (!compact.matches && v.mode === "home" && t - drawn >= 42)
    ) {
      lastPaint = t;
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        ratio = Math.min(
          window.devicePixelRatio || 1,
          quality,
          2560 / Math.max(1, w),
          Math.sqrt(3200000 / Math.max(1, w * h)),
        );
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      const drawing = racing || v.mode === "pause" || v.mode === "result";
      scene(
        c,
        w,
        h,
        garage[drawing ? v.raceTruck : p.truck],
        opponents[v.selected].id,
        v.venue,
        t / 1000,
        compact.matches,
        drawing ? race : undefined,
      );
      if (!racing) drawn = t;
      changed = false;
    }
    frame = requestAnimationFrame(animate);
  }
  function leave() {
    silence();
    last = 0;
    if (v.mode !== "home") {
      fresh();
      notify();
    }
  }
  function visibility() {
    if (document.hidden) leave();
  }
  const ro = new ResizeObserver(() => {
    changed = true;
  });
  ro.observe(canvas);
  const clear = prepareArt(() => {
    v.art++;
    changed = true;
    notify();
  });
  window.addEventListener("keydown", keyDown);
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", visibility);
  frame = requestAnimationFrame(animate);
  notify();
  return {
    act,
    dispose() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(focusFrame);
      sound.dispose();
      ro.disconnect();
      clear();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
