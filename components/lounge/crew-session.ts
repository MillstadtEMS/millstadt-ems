const MINUTE = 60_000;
const LIFETIME = 15 * MINUTE;
const INTERVAL = 5 * MINUTE;

// A background tab can sleep past cookie expiration. Check time before accepting
// new activity, including the very first touch after a device wakes.
export function watchCrewSession(leave: () => void) {
  let activity = Date.now();
  let confirmed = activity;
  let attempted = activity;
  let closed = false;
  let pending = false;
  function expire() {
    if (closed) return;
    closed = true;
    leave();
  }
  function check() {
    const now = Date.now();
    if (now - Math.min(confirmed, activity) >= LIFETIME) expire();
    return !closed;
  }
  function interact() {
    if (check()) activity = Date.now();
  }
  async function update() {
    if (!check() || pending || document.hidden || activity <= confirmed || Date.now() - attempted < INTERVAL) return;
    attempted = Date.now();
    pending = true;
    try {
      const response = await fetch("/api/lounge/heartbeat", { method: "POST", signal: AbortSignal.timeout(10000) });
      if (response.status === 401 || response.status === 403) expire();
      if (response.ok && check()) confirmed = attempted;
    } catch {
      // Network failures never extend the lifetime of the displayed document.
    } finally {
      pending = false;
    }
  }
  const events = ["pointerdown", "keydown", "touchstart", "scroll", "input"] as const;
  for (const name of events) document.addEventListener(name, interact, { passive: true });
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pageshow", update);
  const timer = window.setInterval(update, 5000);
  return () => {
    closed = true;
    for (const name of events) document.removeEventListener(name, interact);
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pageshow", update);
    window.clearInterval(timer);
  };
}
