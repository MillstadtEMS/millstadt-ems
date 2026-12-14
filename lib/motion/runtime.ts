// Browser conditions for both imperative animations and React's external stores.
// No browser globals are read at import time.
const reducedQuery = "(prefers-reduced-motion: reduce)";
const noop = () => {};

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.(reducedQuery).matches === true;
}

export function subscribeReducedMotion(notify: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return noop;
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function isPageVisible() {
  return typeof document !== "undefined" && !document.hidden;
}

export function subscribePageVisibility(notify: () => void) {
  if (typeof document === "undefined") return noop;
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

/** Fallback to available content if a browser lacks IntersectionObserver. */
export function observeInView(
  element: Element,
  onChange: (visible: boolean) => void,
  rootMargin = "0px",
  threshold = 0,
) {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return noop;
  }
  let active = true;
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    if (active && entry) onChange(entry.isIntersecting && (!threshold || entry.intersectionRatio >= threshold));
  }, { rootMargin, threshold });
  observer.observe(element);
  return () => {
    active = false;
    observer.disconnect();
  };
}

export type MotionFrame = {
  /** Milliseconds of active playback, excluding hidden and paused periods. */
  elapsed: number;
  /** Milliseconds since the previous active frame. Zero on start and resume. */
  delta: number;
  /** Browser frame timestamp in the same time base as performance.now(). */
  now: number;
};
export type MotionOptions = {
  paused?: boolean;
  /** Set to false for an opt-in game clock that also supports a still presentation. */
  respectReducedMotion?: boolean;
};
export type MotionLoop = { pause(): void; resume(): void; dispose(): void };

/** Runs only while permitted. No catch-up frames after Time Out or a hidden tab. */
export function createMotionLoop(
  draw: (frame: MotionFrame) => void,
  { paused = false, respectReducedMotion = true }: MotionOptions = {},
): MotionLoop {
  let frame: number | null = null;
  let last: number | null = null;
  let elapsed = 0;
  let disposed = false;
  let running = false;

  function schedule() {
    if (running && frame === null) frame = window.requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = null;
    if (!running) return;
    const delta = last === null ? 0 : Math.max(0, now - last);
    last = now;
    elapsed += delta;
    draw({ elapsed, delta, now });
    schedule();
  }
  function sync() {
    running = !disposed && !paused && isPageVisible() &&
      (!respectReducedMotion || !prefersReducedMotion());
    if (running) schedule();
    else {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = last = null;
    }
  }
  const stopVisibility = subscribePageVisibility(sync);
  const stopMotion = respectReducedMotion ? subscribeReducedMotion(sync) : noop;
  sync();
  return {
    pause() { paused = true; sync(); },
    resume() { paused = false; sync(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      sync();
      stopVisibility();
      stopMotion();
    },
  };
}
