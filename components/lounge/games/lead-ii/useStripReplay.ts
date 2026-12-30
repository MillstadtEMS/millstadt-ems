import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Replays an existing strip without resampling. Only foreground frame time
 * counts, so pausing or changing the paper width never restarts the strip. */
export function useStripReplay(duration: number, paused: boolean, draw: (ms: number, reduced: boolean) => void) {
  const [playing, play] = useState(false);
  const elapsed = useRef(0);
  const paint = useRef(draw);
  useLayoutEffect(() => { paint.current = draw; }, [draw]);
  useEffect(() => {
    if (!playing) {
      elapsed.current = 0;
      return;
    }
    if (paused) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now(), frame = 0;
    function tick(now: number) {
      if (document.hidden) return;
      elapsed.current = Math.min(duration, elapsed.current + Math.min(100, Math.max(0, now - last)));
      last = now;
      paint.current(elapsed.current, reduced.matches);
      if (elapsed.current >= duration) play(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, paused, duration]);
  return [playing, play] as const;
}
