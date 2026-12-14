"use client";

import { useEffect, useState } from "react";
import CallStatsExtras from "./CallStatsExtras";
import { chicagoDateTimeKey } from "@/lib/seasonal/themes";
import { PLATFORM_ORIGIN_DISCLAIMER } from "@/lib/cad/disclaimers";

function ScoreboardDigit({ digit }: { digit: string }) {
  return (
    <div
      className="relative overflow-hidden inline-flex items-center justify-center bg-[#111] border border-white/10 rounded-md mx-[2px] md:mx-1"
      style={{
        width: "clamp(2.5rem, 7vw, 5rem)",
        height: "clamp(3.5rem, 10vw, 7rem)",
        boxShadow: "inset 0 2px 8px rgba(0,0,0,0.6), 0 4px 20px rgba(0,0,0,0.4)",
      }}
    >
      {/* Split line across the middle */}
      <div className="absolute left-0 right-0 top-1/2 h-px bg-black/40 z-20" />

      {/* Re-key the digit so a changed value replays the short roll-in. */}
      <div
        key={digit}
        className="absolute inset-0 flex items-center justify-center"
        style={{ animation: "roll-in 0.5s ease-out" }}
      >
        <span
          className="font-black text-white tabular-nums"
          style={{ fontSize: "clamp(2rem, 6vw, 4.5rem)", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}
        >
          {digit}
        </span>
      </div>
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
  const digits = total === null ? ["—"] : String(total).split("");

  return (
    <>
    <div className="flex flex-col items-center justify-center">
      {/* Scoreboard digits */}
      <div className="flex items-center">
        {digits.map((d, i) => (
          <ScoreboardDigit key={i} digit={d} />
        ))}
      </div>
      <div
        className="text-[#f0b429] font-black text-sm md:text-base uppercase mt-3"
        style={{ letterSpacing: "0.3em", textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}
      >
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
        className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300 transition hover:text-white min-h-11"
        style={{ background: "none", border: "none", cursor: "pointer", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}
      >
        <span aria-hidden style={{ fontSize: 11 }}>ⓘ</span>
        Disclaimer
        <span aria-hidden style={{ fontSize: 9, transform: showDisc ? "rotate(180deg)" : "none", transition: "transform 0.15s", display: "inline-block" }}>▾</span>
      </button>
      {showDisc && (
        <p
          className="text-slate-300 text-xs mt-2 max-w-md text-center leading-relaxed"
          style={{ textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}
        >
          {PLATFORM_ORIGIN_DISCLAIMER}
        </p>
      )}
    </div>
    {snapshot && <CallStatsExtras calls={snapshot.calls} day={snapshot.day} />}
    </>
  );
}
