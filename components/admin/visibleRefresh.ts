/** Run private reads only in a visible tab, including after a back/forward restore. */
export function visibleRefresh(
  read: (reason: "initial" | "resume" | "timer") => void,
  intervalMs?: number,
) {
  let started = false;
  let active = false;
  let timer: number | undefined;
  function pause() {
    active = false;
    window.clearInterval(timer);
  }
  function sync() {
    if (document.hidden) return pause();
    if (active) return;
    active = true;
    read(started ? "resume" : "initial");
    started = true;
    if (intervalMs) timer = window.setInterval(() => {
      if (active && !document.hidden) read("timer");
    }, intervalMs);
  }
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", sync);
  sync();
  return () => {
    pause();
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pagehide", pause);
    window.removeEventListener("pageshow", sync);
  };
}
