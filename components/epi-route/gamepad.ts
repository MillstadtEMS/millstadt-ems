/** One sample per animation frame, including the menu and street breaks. */
export type PadAction =
  | "left" | "right" | "up" | "down"
  | "throw" | "throwLeft" | "throwRight"
  | "pause" | "back" | "mute" | "confirm";

// Standard Gamepad buttons. An unmapped joystick can still use axes 0/1 and trigger 0.
const A = 0, B = 1, Y = 3, LB = 4, RB = 5, SELECT = 8, START = 9;
const UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const buttons = [A, B, Y, LB, RB, SELECT, START, UP, DOWN, LEFT, RIGHT];
const shoulders = (1 << LB) | (1 << RB);

function axis(value: number, negative: number, positive: number, held: number) {
  // The stick must return toward center before a second nudge moves another lane.
  const bit = 1 << (value < 0 ? negative : positive);
  return Math.abs(value) >= ((held & bit) ? .28 : .55) ? bit : 0;
}

export function createPad(onAction: (action: PadAction) => void) {
  let held = 0;
  let connected = false;
  let resuming = false;

  /** Call on focus loss. A button still held on return must first be released. */
  function reset() {
    held = 0;
    resuming = true;
  }

  function poll() {
    if (typeof document !== "undefined" && document.hidden) {
      reset();
      return;
    }
    let pads: (Gamepad | null)[];
    try {
      pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() ?? [] : [];
    } catch {
      // Some embedded browsers block the API. Other input methods remain available.
      connected = false;
      reset();
      return;
    }
    let down = 0;
    connected = false;
    for (const pad of pads) {
      if (!pad || pad.connected === false) continue;
      connected = true;
      for (const i of buttons) {
        const b = pad.buttons[i];
        const bit = 1 << i;
        if (b && (b.pressed || b.value >= ((held & bit) ? .28 : .55))) down |= bit;
      }
      down |= axis(pad.axes[0] ?? 0, LEFT, RIGHT, held);
      down |= axis(pad.axes[1] ?? 0, UP, DOWN, held);
    }

    const fresh = resuming ? 0 : down & ~held;
    held = down;
    resuming = false;
    if (!fresh) return;

    // A transition button consumes this frame, so a stray trigger cannot activate the next screen.
    if (fresh & (1 << START)) return onAction("confirm");
    if (fresh & (1 << SELECT)) return onAction("pause");
    if (fresh & (1 << B)) return onAction("back");
    if (fresh & (1 << Y)) onAction("mute");

    if (down & ((1 << LEFT) | (1 << RIGHT))) {
      if ((fresh & (1 << LEFT)) && !(down & (1 << RIGHT))) onAction("left");
      if ((fresh & (1 << RIGHT)) && !(down & (1 << LEFT))) onAction("right");
    } else {
      if ((fresh & (1 << UP)) && !(down & (1 << DOWN))) onAction("up");
      if ((fresh & (1 << DOWN)) && !(down & (1 << UP))) onAction("down");
    }

    // Suppress ambiguous chords. Each press can use at most one pen, even if a
    // controller also maps its shoulder or trigger to the main action button.
    if ((down & shoulders) === shoulders) return;
    if (fresh & (1 << LB)) onAction("throwLeft");
    else if (fresh & (1 << RB)) onAction("throwRight");
    else if ((fresh & (1 << A)) && !(down & shoulders)) onAction("throw");
  }

  return { poll, reset, connected: () => connected };
}
