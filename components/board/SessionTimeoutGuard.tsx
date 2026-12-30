"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const IDLE_LIMIT_MS = 30 * 60 * 1000;
const WARNING_MS = 2 * 60 * 1000;
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export default function SessionTimeoutGuard() {
  const lastActivity = useRef(0);
  const lastRefresh = useRef(0);
  const refreshing = useRef(false);
  const leaving = useRef(false);
  const [warning, setWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(WARNING_MS / 1000);

  const signOut = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    // Clear the protected document immediately, even with a stalled network.
    void fetch("/api/board/logout", { method: "POST", keepalive: true }).catch(() => null);
    window.location.replace("/board/login");
  }, []);

  const refreshSession = useCallback(async (explicit: boolean) => {
    if (refreshing.current || leaving.current) return;
    refreshing.current = true;
    try {
      const response = await fetch("/api/board/session/refresh", {
        method: "POST", signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) { signOut(); return; }
      lastRefresh.current = Date.now();
      if (explicit) {
        lastActivity.current = lastRefresh.current;
        setWarning(false);
      }
    } catch {
      if (explicit) signOut();
    } finally {
      refreshing.current = false;
    }
  }, [signOut]);

  useEffect(() => {
    lastActivity.current = lastRefresh.current = Date.now();
    const tick = () => {
      const remaining = IDLE_LIMIT_MS - (Date.now() - lastActivity.current);
      if (remaining <= 0) { signOut(); return; }
      setWarning(remaining <= WARNING_MS);
      if (remaining <= WARNING_MS) setSecondsLeft(Math.ceil(remaining / 1000));
    };

    const noteActivity = () => {
      const now = Date.now();
      // Once the warning appears, only an explicit renewal extends the session.
      if (now - lastActivity.current >= IDLE_LIMIT_MS - WARNING_MS) { tick(); return; }
      lastActivity.current = now;
      if (now - lastRefresh.current >= REFRESH_INTERVAL_MS) void refreshSession(false);
    };
    const events = ["click", "keydown", "pointerdown", "scroll", "touchstart"] as const;
    events.forEach(name => window.addEventListener(name, noteActivity, { passive: true }));
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    const interval = window.setInterval(tick, 1000);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
      events.forEach(name => window.removeEventListener(name, noteActivity));
    };
  }, [refreshSession, signOut]);

  if (!warning) return null;
  return (
    <div className="board-session-warning" role="dialog" aria-label="Session timeout warning">
      <strong>Still there?</strong>
      <span>Your board session will sign out in {secondsLeft} seconds.</span>
      <button type="button" onClick={() => void refreshSession(true)}>Stay signed in</button>
    </div>
  );
}
