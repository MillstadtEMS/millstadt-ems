"use client";

import { useEffect, useState } from "react";
import { BudgetPreview } from "./BudgetPreview";

const filePath = "/api/admin/budget-documents/file";
type Availability = "loading" | "empty" | "ready" | "denied" | "failed";

export default function BudgetDocumentsAdmin() {
  const [viewing, setViewing] = useState(false);

  const [availability, setAvailability] = useState<Availability>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      const response = await fetch("/api/admin/budget-documents", {
        cache: "no-store", signal: controller.signal, redirect: "error",
      });
      if (response.status === 401 || response.status === 403) return "denied";
      if (!response.ok) return "failed";
      const body = await response.json();
      if (body?.url === null) return "empty";
      return body?.url === filePath ? "ready" : "failed";
    }
    check().then(value => {
      if (!controller.signal.aborted) setAvailability(value);
    }).catch(() => {
      if (!controller.signal.aborted) setAvailability("failed");
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="h-px w-8 bg-[#f5bf46]" />
          <span className="text-[#f5bf46] text-xs font-black tracking-[0.25em] uppercase">
            Internal Documents
          </span>
        </div>
        <h1 className="text-3xl font-black text-white">
          Draft Annual Budget &amp; Strategic Overview
        </h1>
        <p className="text-slate-400 text-sm mt-1.5">
          FY 2025–2026 (May 1, 2025 — April 30, 2026). This document is only visible
          in the admin panel and is <strong className="text-slate-300">not published</strong> on
          the public website.
        </p>
      </div>

      {/* Document card */}
      <div className="bg-[#101010] border border-white/10 rounded-2xl p-7 mb-6">
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 rounded-xl bg-[#f5bf46]/10 border border-[#f5bf46]/20 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-[#f5bf46]">
              <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11zm-2-8H8v-2h8v2zm0 4H8v-2h8v2z"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-black text-lg mb-1">
              Millstadt Ambulance Service
            </h2>
            <p className="text-slate-400 text-sm mb-1">
              Annual Budget &amp; Strategic Overview — Fiscal Year 2025–2026
            </p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-[#f5bf46] text-xs font-black tracking-widest uppercase bg-[#f5bf46]/10 px-2.5 py-1 rounded">
                DRAFT
              </span>
              <span className="text-slate-300 text-xs">
                Private PDF
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {availability !== "ready" && (
            <p className="basis-full text-sm text-slate-200" role={availability === "failed" ? "alert" : "status"}>
              {availability === "loading" && "Checking for a private draft…"}
              {availability === "denied" && "An active administrator session is required to view this draft."}
              {availability === "empty" && "No draft PDF has been uploaded yet."}
              {availability === "failed" && "The draft could not be checked. Try again."}
            </p>
          )}
          {availability !== "ready" && availability !== "loading" && (
            <button type="button" className="min-h-11 rounded border px-4 text-white" onClick={() => {
              setAvailability("loading");
              setAttempt(previous => previous + 1);
            }}>Check again</button>
          )}
          <button
            type="button" disabled={availability !== "ready"}
            onClick={() => setViewing(true)}
            className="flex-1 disabled:opacity-50 bg-[#f5bf46] hover:bg-[#f5c842] text-[#000000] font-black py-3.5 rounded-xl transition-colors text-sm"
          >
            View Document
          </button>
          <a
            href={availability === "ready" ? filePath : undefined}
            aria-disabled={availability !== "ready"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 aria-disabled:opacity-50 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3.5 rounded-xl transition-colors text-sm text-center"
          >
            Open in New Tab
          </a>
        </div>
      </div>

      {viewing && <BudgetPreview url={filePath} onClose={() => setViewing(false)} />}

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[#101010] border border-white/10 rounded-xl p-4 text-center">
          <p className="text-[#f5bf46] text-2xl font-black">879</p>
          <p className="text-slate-500 text-xs mt-1">Calls (2025)</p>
        </div>
        <div className="bg-[#101010] border border-white/10 rounded-xl p-4 text-center">
          <p className="text-red-400 text-2xl font-black">-$157K</p>
          <p className="text-slate-500 text-xs mt-1">Projected Deficit</p>
        </div>
        <div className="bg-[#101010] border border-white/10 rounded-xl p-4 text-center">
          <p className="text-emerald-400 text-2xl font-black">35%</p>
          <p className="text-slate-500 text-xs mt-1">Levy Utilization</p>
        </div>
      </div>

      <p className="text-slate-300 text-xs text-center">
        This document is not linked from any public-facing page on millstadtems.org.
        To print, open in a new tab and use File → Print → Save as PDF.
      </p>
    </div>
  );
}
// deployed Thu Apr  9 22:32:39 CDT 2026
