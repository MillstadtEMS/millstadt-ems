"use client";

import { useEffect, useRef, useState } from "react";
import CallStatsExtras from "./CallStatsExtras";
import { chicagoDateTimeKey } from "@/lib/seasonal/themes";
import { PLATFORM_ORIGIN_DISCLAIMER } from "@/lib/cad/disclaimers";
import { useInView, useMotionFrame, usePageVisible, useReducedMotion } from "@/lib/motion";
import styles from "./CallVolumeCounter.module.css";

// Only the final, authoritative value is exposed to assistive technology.
// Reserve the full width from the first frame and never replay on refresh.
function Score({ total }: { total: number }) {
  const score = useRef<HTMLDivElement>(null);
  const seen = useInView(score);
  const visible = usePageVisible();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  const target = String(total);
  useMotionFrame(({ elapsed }) => {
    const progress = Math.min(1, elapsed / 740);
    setCount(Math.floor(total * (1 - (1 - progress) ** 3)));
    if (progress === 1) setDone(true);
  }, { paused: done || reduced || !seen || !visible || total === 0 });
  const display = done || reduced || !seen || !total ? target : String(count).padStart(target.length, " ");
  return (
    <div ref={score} className={styles.score}>
      <span className="sr-only">{target}</span>
      {Array.from(display, (digit, index) => (
        <span key={index} className={styles.digit} aria-hidden="true">{digit}</span>
      ))}
    </div>
  );
}

export default function CallVolumeCounter() {
  const [snapshot, setSnapshot] = useState<{ day: string; calls: { dispatchDate: string }[] } | null>(null);
  const [dataState, setDataState] = useState<"loading" | "ready" | "stale" | "unavailable">("loading");
  const [showDisc, setShowDisc] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    async function fetchCount() {
      try {
        const res = await fetch("/api/cad/log", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
        });
        if (!res.ok) throw new Error("Call totals unavailable");
        const calls: unknown = await res.json();
        if (!Array.isArray(calls) || !calls.every(call => typeof call?.dispatchDate === "string")) {
          throw new Error("Invalid call totals");
        }
        if (controller.signal.aborted) return;
        setSnapshot({ day: chicagoDateTimeKey().slice(0, 10), calls });
        setDataState("ready");
      } catch {
        if (controller.signal.aborted) return;
        setDataState(current => current === "ready" || current === "stale" ? "stale" : "unavailable");
      }
      timer = window.setTimeout(fetchCount, 60_000);
    }
    void fetchCount();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  const total = snapshot?.calls.length ?? null;
  const year = snapshot?.day.slice(0, 4);

  return (
    <>
    <div className="flex flex-col items-center justify-center">
      {total === null ? <div className={styles.digit} aria-hidden="true">—</div> : <Score total={total} />}
      <div className={styles.label}>
        Calls{year && ` · ${year}`}
      </div>
      {(dataState === "stale" || dataState === "unavailable") && (
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55">
          {dataState === "stale" ? "Last verified total" : "Call total unavailable"}
        </div>
      )}
      {/* Disclaimer collapsed behind a small toggle so it no longer dumps a
          wall of legal text over the section background. */}
      <button
        type="button"
        onClick={() => setShowDisc((v) => !v)}
        aria-expanded={showDisc}
        className={styles.toggle}
      >
        <span aria-hidden>ⓘ</span>
        Disclaimer
        <span aria-hidden>▾</span>
      </button>
      {showDisc && (
        <p
          className="text-slate-300 text-xs mt-2 max-w-md text-center leading-relaxed"
        >
          {PLATFORM_ORIGIN_DISCLAIMER}
        </p>
      )}
    </div>
    {snapshot && <CallStatsExtras calls={snapshot.calls} day={snapshot.day} />}
    </>
  );
}
