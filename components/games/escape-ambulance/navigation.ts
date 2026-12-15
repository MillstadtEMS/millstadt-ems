// Keep the same focus and activation actions for remotes, keyboards and gamepads.
export function connect(root: HTMLElement) {
  const choices = () =>
    Array.from(
      (
        root.querySelector('[role="dialog"]') || root
      ).querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"),
    ).filter((el) => el.offsetWidth > 0);
  function move(dx: number, dy: number) {
    const options = choices();
    const here = document.activeElement;
    const first =
      options.find((el) => el.hasAttribute("data-first")) || options[0];
    if (!options.includes(here as HTMLElement)) return first?.focus();
    const from = here!.getBoundingClientRect();
    let best = Infinity;
    let target: HTMLElement | undefined;
    for (const el of options) {
      if (el === here) continue;
      const to = el.getBoundingClientRect();
      const x = to.x + to.width / 2 - (from.x + from.width / 2);
      const y = to.y + to.height / 2 - (from.y + from.height / 2);
      const forward = x * dx + y * dy;
      if (forward < 2) continue;
      const cost = forward + Math.abs(x * dy - y * dx) * 2.6;
      if (cost < best) {
        best = cost;
        target = el;
      }
    }
    if (!target) {
      const i = options.indexOf(here as HTMLElement);
      target = options[(i + dx + dy + options.length) % options.length];
    }
    target.focus();
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  const back = () =>
    root.querySelector<HTMLButtonElement>("[data-back]")?.click();
  function keys(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const items = choices();
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Tab" && root.querySelector('[role="dialog"]')) {
      e.preventDefault();
      items[
        current < 0
          ? 0
          : (current + (e.shiftKey ? -1 : 1) + items.length) % items.length
      ]?.focus();
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      move(
        Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"),
        Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"),
      );
    } else if (e.key === "Escape") {
      if (!e.repeat) back();
    } else if ((e.key === "Enter" || e.key === " ") && current < 0) {
      e.preventDefault();
      if (!e.repeat)
        (
          items.find((el) => el.hasAttribute("data-first")) || items[0]
        )?.focus();
    }
  }
  // Embedded browsers may turn off gamepad support via a permissions policy.
  function gamepad() {
    try {
      return Array.from(navigator.getGamepads?.() ?? []).find(
        (g) => g?.connected,
      );
    } catch {
      return undefined;
    }
  }
  let frame = 0;
  let last = 0;
  const poll = () => {
    if (!document.hidden) {
      const pad = gamepad();
      if (pad) {
        const down = (i: number) => pad.buttons[i]?.pressed;
        const action =
          down(0) || down(9)
            ? 1
            : down(1) || down(8)
              ? 2
              : down(4)
                ? 7
                : down(5)
                  ? 8
                  : down(12) || pad.axes[1] < -0.55
                    ? 3
                    : down(13) || pad.axes[1] > 0.55
                      ? 4
                      : down(14) || pad.axes[0] < -0.55
                        ? 5
                        : down(15) || pad.axes[0] > 0.55
                          ? 6
                          : 0;
        if (action && action !== last) {
          root.dataset.pad = "true";
          if (action === 1) {
            const items = choices();
            const el =
              items.find((b) => b === document.activeElement) ||
              items.find((b) => b.hasAttribute("data-first")) ||
              items[0];
            el?.click();
          } else if (action >= 7) {
            const items = choices();
            const i = items.indexOf(document.activeElement as HTMLElement);
            items[
              (i + (action === 7 ? -1 : 1) + items.length) % items.length
            ]?.focus();
          } else if (action === 2) back();
          else
            move(
              Number(action === 6) - Number(action === 5),
              Number(action === 4) - Number(action === 3),
            );
        }
        last = action;
      }
    }
    frame = requestAnimationFrame(poll);
  };
  const pointer = () => delete root.dataset.pad;
  const start = () => {
    if (!frame) frame = requestAnimationFrame(poll);
  };
  root.addEventListener("pointerdown", pointer);
  window.addEventListener("keydown", keys);
  window.addEventListener("gamepadconnected", start);
  if (gamepad()) start();
  return () => {
    cancelAnimationFrame(frame);
    root.removeEventListener("pointerdown", pointer);
    window.removeEventListener("keydown", keys);
    window.removeEventListener("gamepadconnected", start);
  };
}
