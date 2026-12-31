"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { visibleRefresh } from "./visibleRefresh";

type Endpoint = "/api/admin/calls" | "/api/lounge/ticker-control/calls";

/** The admin endpoint returns a list, while the crew endpoint wraps it in { calls }. */
export function useCallLog<T extends { dispatchNature: string }>(path: Endpoint) {
  const [calls, setCalls] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const crew = path === "/api/lounge/ticker-control/calls";
  const load = useCallback(async ({ quiet = false } = {}) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    if (!quiet) setLoading(true);
    try {
      const response = await fetch(path, {
        cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
      });
      if (controller.signal.aborted) return;
      if (response.status === 401 || response.status === 403) {
        setCalls([]);
        setFailed(true);
        window.location.reload();
        return;
      }
      if (!response.ok) throw Error("Log unavailable");
      const body = await response.json();
      const rows = crew ? body?.calls : body;
      if (!Array.isArray(rows) || rows.some(row => typeof row?.dispatchNature !== "string")) throw Error("Invalid log");
      if (controller.signal.aborted) return;
      setCalls(rows);
      setFailed(false);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setLoading(false);
      }
    }
  }, [crew, path]);

  useEffect(() => {
    const stop = visibleRefresh(reason => {
      if (reason === "timer" && pending.current) return;
      void load({ quiet: reason !== "initial" });
    }, crew ? 300_000 : undefined);
    return () => { stop(); pending.current?.abort(); };
  }, [crew, load]);
  return { calls, loading, failed, load };
}

/** Never silently retry a write. A broken connection may occur after the server has committed. */
export async function writeCall(path: Endpoint, method: "POST" | "PATCH" | "DELETE", body: object) {
  try {
    const response = await fetch(path, {
      method, signal: AbortSignal.timeout(30000),
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const data = await response.json();
    if (response.ok && data?.ok === true) return null;
    if (!response.ok && typeof data?.error === "string" && data.error) return data.error as string;
  } catch { /* The caller keeps the draft available. */ }
  return "Could not confirm the change. Check the log before trying again.";
}
