import { useLayoutEffect, useRef } from "react";

/**
 * A burst of presses can be delivered before React renders the feedback.
 * Claim the attempt synchronously. Reopen only after an explicit retry has
 * replaced the previous feedback or a new keyed case has mounted.
 */
export function useStationCommit(reviewed: boolean, paused = false) {
  const claimed = useRef(reviewed);
  useLayoutEffect(() => { claimed.current = reviewed; }, [reviewed]);
  return () => {
    if (paused || reviewed || claimed.current || document.hidden) return false;
    claimed.current = true;
    return true;
  };
}
