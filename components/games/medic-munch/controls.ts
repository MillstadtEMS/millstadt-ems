import type { Dir } from "@/lib/games/medic-munch/maze";

const directions: Record<string, Dir> = {
  arrowup: "up", arrowdown: "down", arrowright: "right", arrowleft: "left",
  up: "up", down: "down", right: "right", left: "left",
  dpadup: "up", dpaddown: "down", dpadright: "right", dpadleft: "left",
  w: "up", a: "left", s: "down", d: "right",
};

// Some TV browsers deliver only a legacy code. Prefer the named key so a
// device's volume, transport or navigation key never becomes a turn by accident.
const fallback: Record<number, string> = {
  13: "enter", 19: "pause", 23: "dpadcenter", 27: "escape", 32: " ",
  37: "left", 38: "up", 39: "right", 40: "down", 41: "select",
  166: "browserback", 179: "mediaplaypause", 461: "back", 10009: "back", 10252: "mediaplaypause",
};

function keyName(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null;
  if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey ||
      target?.isContentEditable || target?.closest?.("input,textarea,select,[role=textbox]")) return "";
  let key = e.key;
  if (!key || key === "Unidentified") key = e.code;
  if (!key || key === "Unidentified") key = fallback[e.keyCode || e.which] ?? "";
  return key.toLowerCase().replace(/^dpad[_-]/, "dpad");
}

function hasNativeAction(e: KeyboardEvent) {
  return (e.target as HTMLElement | null)?.closest?.("button,a[href],summary,[role=button],[role=link]");
}

type RemoteAction = "confirm" | "pause" | "back";

function actionFor(key: string, e: KeyboardEvent): RemoteAction | undefined {
  switch (key) {
    case "ok": case "select": case "accept": case "enter": case "numpadenter": case "dpadcenter":
      return hasNativeAction(e) ? undefined : "confirm";
    case "p": case "pause": case "mediapause": case "mediaplaypause": case "playpause":
      return "pause";
    case "escape": case "esc": case "back": case "browserback": case "goback":
      return "back";
  }
}

// Menus opt in to particular actions. Leave browser navigation alone when
// the current screen has nothing to do with a key.
export function remoteAction(e: KeyboardEvent): RemoteAction | undefined {
  return e.repeat ? undefined : actionFor(keyName(e), e);
}

// Keep document-level activity listeners working, including on a prolonged drag.
export function steer(surface: HTMLElement, turn: (dir: Dir) => void, tap: () => void,
  pause: () => void, mute: () => void, wake?: () => void, confirm?: () => void) {
  let drag: { id: number; x: number; y: number; moved: boolean } | undefined;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  window.addEventListener("keydown", e => {
    const key = keyName(e);
    if (Object.hasOwn(directions, key)) {
      if (!e.repeat) wake?.();
      turn(directions[key]);
    } else {
      const action = actionFor(key, e);
      let handler: () => void;
      if (action === "confirm") handler = confirm ?? tap;
      else if (action === "back" || action === "pause") handler = pause;
      else if (key === "m") handler = mute;
      else if ([" ", "space", "spacebar"].includes(key) && !hasNativeAction(e)) handler = tap;
      else return;
      if (!e.repeat) handler();
    }
    e.preventDefault();
  }, opts);
  surface.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button || (e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "touch" && (e.clientX < 14 || e.clientX > innerWidth - 14)) {
      pause();
      return;
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    surface.setPointerCapture(e.pointerId);
  }, opts);
  surface.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x, y = e.clientY - drag.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < 10) return;
    turn(Math.abs(x) > Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up");
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved = true;
  }, opts);
  surface.addEventListener("pointerup", e => {
    if (drag?.id !== e.pointerId) return;
    wake?.();
    if (!drag.moved) tap();
    drag = undefined;
  }, opts);
  surface.addEventListener("pointercancel", () => { drag = undefined; pause(); }, opts);
  return () => abort.abort();
}
