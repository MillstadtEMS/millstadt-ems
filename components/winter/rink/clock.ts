import {
  createMotionLoop, isPageVisible, observeInView, prefersReducedMotion, subscribePageVisibility, subscribeReducedMotion,
} from "@/lib/motion";
import { isSnowballTimeout, snowballTimeoutEvent } from "@/lib/seasonal/snowballTimeout";

type Controls = {
  setRunning: (running: boolean, still: boolean) => void;
  placeStill: () => void;
  clearHits: () => void;
  advance: (time: number, seconds: number, still: boolean) => void;
};

export function startRinkClock(rink: HTMLElement, { setRunning, placeStill, clearHits, advance }: Controls) {
  let inView = false, timer: number | undefined;
  const loop = createMotionLoop(({ now, delta }) => advance(now, delta / 1000, false), { paused: true });

  // In still mode only the interaction clock runs, for expiring hits and returning skaters.
  function sync() {
    const running = inView && isPageVisible() && !isSnowballTimeout();
    const still = prefersReducedMotion();
    setRunning(running, still);
    window.clearInterval(timer);
    timer = undefined;
    if (running && !still) loop.resume();
    else {
      loop.pause();
      if (!running) return;
      let last = performance.now();
      timer = window.setInterval(() => {
        const now = performance.now();
        advance(now, Math.min(.4, (now - last) / 1000), true);
        last = now;
      }, 250);
    }
  }
  const stopView = observeInView(rink, visible => { inView = visible; sync(); });
  const stopPage = subscribePageVisibility(sync);
  const stopMotion = subscribeReducedMotion(() => {
    if (prefersReducedMotion()) placeStill();
    sync();
  });
  const timeout = () => {
    sync();
    if (isSnowballTimeout()) clearHits();
  };
  window.addEventListener(snowballTimeoutEvent, timeout);

  return () => {
    loop.dispose();
    window.clearInterval(timer);
    stopView();
    stopPage();
    stopMotion();
    window.removeEventListener(snowballTimeoutEvent, timeout);
  };
}
