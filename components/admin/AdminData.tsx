"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function LoadError({ subject, retry }: { subject: string; retry: () => void }) {
  return <p role="alert" style={{ padding: 16, color: "#fecaca" }}>
    Could not load {subject}.{" "}
    <button type="button" onClick={retry} style={{ minHeight: 44, paddingInline: 12, textDecoration: "underline" }}>
      Try again
    </button>
  </p>;
}

/** The server remains authoritative. Only start admin queries after a successful session check. */
export function useAdminAccess() {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "allowed" | "failed">("checking");
  useEffect(() => {
    if (state !== "checking") return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    async function check() {
      const response = await fetch("/api/lounge/me", { cache: "no-store", signal });
      if (controller.signal.aborted) return;
      if (response.status === 401 || response.status === 403) return router.push("/lounge/login");
      if (!response.ok) throw Error("Session unavailable");
      const { employee } = await response.json();
      if (controller.signal.aborted) return;
      if (!employee?.isAdmin) return router.push(employee ? "/lounge" : "/lounge/login");
      setState("allowed");
    }
    void check().catch(() => { if (!controller.signal.aborted) setState("failed"); });
    return () => controller.abort();
  }, [router, state]);
  return { allowed: state === "allowed", failed: state === "failed", retry: () => setState("checking") };
}

/** Loading, unavailable and genuinely empty collections are separate states. */
export function useAdminRows<T>(path: string, field: string) {
  const access = useAdminAccess();
  const [rows, setRows] = useState<T[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    if (!access.allowed || state !== "loading") return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    async function read() {
      const response = await fetch(path, { cache: "no-store", signal });
      if (!response.ok) throw Error("Collection unavailable");
      const data = (await response.json())?.[field];
      if (!Array.isArray(data)) throw Error("Invalid collection");
      if (!controller.signal.aborted) {
        setRows(data);
        setState("ready");
      }
    }
    void read().catch(() => { if (!controller.signal.aborted) setState("failed"); });
    return () => controller.abort();
  }, [path, field, access.allowed, state]);
  return {
    rows, loading: state === "loading", failed: access.failed || state === "failed",
    retry: access.failed ? access.retry : () => setState("loading"),
  };
}

/** Ref changes are synchronous even when two activations occur before a disabled button re-renders. */
export function usePendingWrite() {
  const saving = useRef(false);
  return async (write: () => Promise<void>) => {
    if (saving.current) return;
    saving.current = true;
    try { await write(); } finally { saving.current = false; }
  };
}
