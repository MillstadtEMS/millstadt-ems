"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import {
  createMotionLoop, isPageVisible, observeInView, prefersReducedMotion, subscribePageVisibility,
  subscribeReducedMotion, type MotionFrame, type MotionLoop, type MotionOptions,
} from "./runtime";

export {
  createMotionLoop, isPageVisible, observeInView, prefersReducedMotion, subscribePageVisibility,
  subscribeReducedMotion, type MotionFrame, type MotionLoop, type MotionOptions,
};
export { isPrimaryPointer, isTap, type PointerPosition } from "./pointer";
export { deviceProfile, isTesla, reachSamples, tapSlop, touchReach, useDeviceProfile, type DeviceProfile } from "@/lib/device/profile";

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
}

export function usePageVisible() {
  return useSyncExternalStore(subscribePageVisibility, isPageVisible, () => true);
}

export function useInView(ref: RefObject<Element | null>, rootMargin = "0px", threshold = 0) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (ref.current) return observeInView(ref.current, setVisible, rootMargin, threshold);
  }, [ref, rootMargin, threshold]);
  return visible;
}

/** A fresh callback every render without restarting the clock or subscribing again. */
export function useMotionFrame(draw: (frame: MotionFrame) => void, options: MotionOptions = {}) {
  const { paused = false, respectReducedMotion = true } = options;
  const latest = useRef(draw);
  const loop = useRef<MotionLoop | null>(null);
  useEffect(() => { latest.current = draw; }, [draw]);
  useEffect(() => {
    const clock = createMotionLoop(frame => latest.current(frame), { paused: true, respectReducedMotion });
    loop.current = clock;
    return () => {
      clock.dispose();
      loop.current = null;
    };
  }, [respectReducedMotion]);
  useEffect(() => {
    if (paused) loop.current?.pause();
    else loop.current?.resume();
  }, [paused, respectReducedMotion]);
}
