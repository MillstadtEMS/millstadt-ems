import { moonRoute, routes } from "@/lib/games/siren-run/routes";
import { Run, profile, purchase, styles, type Profile, type Style } from "@/lib/games/siren-run/run";
import { Sound } from "./audio";
import { World } from "./world";

type Mode = "home" | "garage" | "help" | "drive" | "paused" | "results";
export type Action =
  | "home"
  | "garage"
  | "help"
  | "play"
  | "pause"
  | "sound"
  | "lights"
  | "prev"
  | "next"
  | "buy"
  | "jump"
  | "moon"
  | "customize"
  | Style
  | "back";
const key = "mems.siren-run.v1";
const gasKeys = ["ArrowRight", "ArrowUp", "KeyD", "KeyW"];
const brakeKeys = ["ArrowLeft", "ArrowDown", "KeyA", "KeyS"];
const tick = 1 / 120;
export function initial() {
  return {
    p: profile(),
    mode: "home" as Mode,
    distance: 0,
    customizing: false,
    jumpReady: true,
    recharge: 0,
    message: "",
    flipMessage: "",
    flips: 0,
    speed: 0,
    fuel: 100,
    peak: 0,
    longest: 0,
    earned: 0,
    previous: 0,
    reason: "",
    started: false,
    gas: false,
    brake: false,
    gamepad: false,
    airborne: false,
    saved: true,
  };
}
export type View = ReturnType<typeof initial>;

export function connect(canvas: HTMLCanvasElement, render: (view: View) => void) {
  let p: Profile,
    saved = true;
  try {
    p = profile(localStorage.getItem(key));
  } catch {
    p = profile();
    saved = false;
  }
  const root = canvas.parentElement!;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sound = new Sound();
  sound.setMuted(p.muted);
  const world = new World(canvas);
  const keys = new Set<string>(),
    pedals = new Map<number, "gas" | "brake">();
  let run: Run | undefined;
  let mode: Mode = "home",
    previousMode: Mode = "home";
  let padGas = 0,
    padBrake = 0,
    gamepad = false,
    oldPad: boolean[] = [];
  let gas = 0,
    brake = 0,
    raf = 0,
    last = 0,
    lastUI = 0,
    total = 0,
    lastSave = 0,
    freeze = 0;
  let padLock = false;
  let customizing = false;
  const refresh = () =>
    render({
      p: { ...p, best: [...p.best], levels: [...p.levels] },
      mode,
      saved,
      distance: run?.distance ?? 0,
      customizing,
      jumpReady: !!run?.jumpReady,
      recharge: run?.recharge ?? 0,
      started: !!run?.started,
      speed: Math.round(Math.abs(run?.rig.vx ?? 0) * 2.237),
      peak: Math.round((run?.peak ?? 0) * 2.237),
      fuel: Math.ceil((run?.fuel ?? 1) * 100),
      earned: run?.earned ?? 0,
      previous: run?.previous ?? 0,
      longest: run?.longest ?? 0,
      message: run?.message ?? "",
      flipMessage: run?.flipMessage ?? "",
      flips: run?.flips ?? 0,
      reason: run?.end ?? "",
      gas: gas > 0,
      brake: brake > 0,
      gamepad,
      airborne: !!run && !run.rig.grounded,
    });
  const save = () => {
    if (run) p.best[p.route] = Math.max(run.distance, p.best[p.route]);
    try {
      localStorage.setItem(key, JSON.stringify(p));
    } catch {
      saved = false;
    }
  };
  const release = () => {
    pedals.clear();
    keys.clear();
    gas = brake = padGas = padBrake = 0;
  };
  const change = (next: Mode) => {
    release();
    mode = next;
    total = 0;
    if (mode !== "drive") sound.idle();
    if (mode === "home") run = undefined;
    save();
    refresh();
  };
  function act(action: Action, index = 0) {
    sound.unlock();
    if (action === "jump") {
      if (mode === "drive") run?.jump();
      return;
    }
    if (action === "play") {
      world.reset();
      freeze = lastSave = 0;
      run = new Run(p, (cue, item) => {
        sound.play(cue);
        if (run) world.effect(run, cue, item);
      });
      sound.play("go");
      change("drive");
      return;
    }
    if (action === "sound") {
      p.muted = !p.muted;
      sound.setMuted(p.muted);
    } else if (action === "lights") p.lights = !p.lights;
    else if (action === "customize" && mode === "garage") customizing = !!index;
    else if (action === "tires" || action === "rims" || action === "accent") {
      if (mode !== "garage" || !styles[action][index]) return;
      p[action] = index;
    } else if (action === "buy") {
      if (mode === "garage" && purchase(p, index)) sound.play("upgrade");
      save();
      refresh();
      return;
    } else if (action === "moon" && mode === "home") {
      p.route = p.route === moonRoute ? 0 : moonRoute;
    } else if (action === "prev" || action === "next") {
      if (mode !== "home") return;
      p.route = (p.route + (action === "next" ? 1 : -1) + routes.length) % routes.length;
    } else if (action === "home") change("home");
    else if (action === "garage" || action === "help") {
      customizing = false;
      previousMode = mode;
      change(action);
    } else if (mode === "garage" || mode === "help") change(previousMode);
    else if (mode === "drive" && !run?.end) change("paused");
    else if (mode === "paused") change("drive");
    else if (mode === "results") change("home");
    sound.play("click");
    save();
    refresh();
  }
  const down = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || document.hidden) return;
    const code = e.code;
    const pedal = gasKeys.includes(code) || brakeKeys.includes(code);
    const select = code === "Enter" || code === "Space";
    if (mode === "drive" && code === "Space") {
      e.preventDefault();
      if (!e.repeat) act("jump");
      return;
    }
    if (select && (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) return;
    if (!pedal && !select && !["KeyP", "Escape", "KeyM", "KeyG", "KeyR", "KeyH"].includes(code)) return;
    e.preventDefault();
    if (e.repeat) return;
    sound.unlock();
    if (pedal && mode === "drive") keys.add(code);
    else if (code === "KeyM") act("sound");
    else if (code === "KeyP" || code === "Escape") act("back");
    else if (code === "KeyG" && (mode === "home" || mode === "results")) act("garage");
    else if (code === "KeyH" && mode === "home") act("help");
    else if (code === "KeyR" && (mode === "results" || mode === "paused")) act("play");
    else if (select && (mode === "home" || mode === "results")) act("play");
    else if (select && (mode === "paused" || mode === "drive")) act("pause");
    else if (mode === "home" && pedal) act(gasKeys.includes(code) ? "next" : "prev");
  };
  const up = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };
  const pointer = (id: number, side?: "gas" | "brake") => {
    if (side) {
      sound.unlock();
      pedals.set(id, side);
    } else pedals.delete(id);
  };

  function pad() {
    if (!document.hasFocus()) {
      padGas = padBrake = 0;
      return;
    }
    let pad: Gamepad | undefined;
    try {
      pad = Array.from(navigator.getGamepads?.() ?? []).find((g) => g?.connected) ?? undefined;
    } catch {
      /* Disabled by browser. */
    }
    if (gamepad !== !!pad) {
      if (gamepad && mode === "drive" && run?.started && !run.end) change("paused");
      gamepad = !!pad;
      oldPad = [];
      refresh();
    }
    padGas = padBrake = 0;
    if (!pad) return;
    const axis = pad.axes[0] || 0;
    const buttons = pad.buttons.map((b) => b.pressed || b.value > 0.55);
    buttons[14] ||= axis < -0.55;
    buttons[15] ||= axis > 0.55;
    buttons[12] ||= pad.axes[1] < -0.55;
    buttons[13] ||= pad.axes[1] > 0.55;
    const edge = (i: number) => buttons[i] && !oldPad[i];
    if (padLock) {
      if (!buttons.some(Boolean)) padLock = false;
    } else if (edge(9) || (mode !== "drive" && edge(1))) {
      if (mode === "home" && edge(9)) act("play");
      else act("back");
    } else if (mode === "drive") {
      if (edge(2)) act("jump");
      const trigger = (i: number) => Math.max(0, ((pad?.buttons[i]?.value ?? 0) - 0.06) / 0.94);
      padGas = Math.max(trigger(7), axis > 0.2 ? axis : 0, buttons[0] || pad.buttons[15]?.pressed ? 1 : 0);
      padBrake = Math.max(trigger(6), axis < -0.2 ? -axis : 0, buttons[1] || pad.buttons[14]?.pressed ? 1 : 0);
    } else if (mode === "home" && (edge(14) || edge(15))) act(edge(15) ? "next" : "prev");
    else if ((mode === "home" || mode === "results") && edge(2)) act("garage");
    else if (mode === "home" && edge(3)) act("help");
    else if (edge(12) || edge(13) || edge(14) || edge(15)) {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-nav]:not(:disabled)"));
      const active = nodes.findIndex((el) => el === document.activeElement);
      const dir = edge(12) || edge(14) ? -1 : 1;
      nodes[active < 0 ? 0 : (active + nodes.length + dir) % nodes.length]?.focus();
    } else if (edge(0)) {
      const current = document.activeElement;
      if (current instanceof HTMLElement && current.matches("[data-nav]") && root.contains(current))
        current.click();
      else if (mode === "home" || mode === "results") act("play");
      else if (mode === "paused" || mode === "help") act("back");
      else root.querySelector<HTMLElement>("[data-nav]:not(:disabled)")?.focus();
    }
    oldPad = buttons;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    if (document.hidden) return;
    pad();
    if (!run || mode !== "drive") return;
    const touch = Array.from(pedals.values());
    gas = gasKeys.some((k) => keys.has(k)) || touch.includes("gas") ? 1 : padGas;
    brake = brakeKeys.some((k) => keys.has(k)) || touch.includes("brake") ? 1 : padBrake;
    total += dt;
    while (total >= tick) {
      run.tick(gas, brake);
      total -= tick;
    }
    world.draw(run, now, calm.matches, document.documentElement.dataset.memsSeason === "winter");
    if (run.end) {
      if (!freeze) {
        freeze = now;
        save();
        sound.idle();
      }
      if (now - freeze > 550) change("results");
    } else if (run.started) {
      sound.drive(run.rig.vx, gas, brake, run.rig.grounded);
      if (run.time - lastSave >= 2) {
        lastSave = run.time;
        save();
      }
    }
    if (now - lastUI > 50) {
      lastUI = now;
      refresh();
    }
  }
  const blur = () => {
    release();
    if (mode === "drive" && run?.started && !run.end) change("paused");
  };
  const leave = () => {
    padLock = true;
    save();
    change("home");
    sound.dispose();
  };
  const visibility = () => {
    if (document.hidden) leave();
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", visibility);
  raf = requestAnimationFrame(frame);
  refresh();
  return {
    act,
    pointer,
    dispose() {
      cancelAnimationFrame(raf);
      sound.dispose();
      save();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
