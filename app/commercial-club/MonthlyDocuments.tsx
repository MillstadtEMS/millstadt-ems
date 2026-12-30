"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Newspaper, Utensils } from "lucide-react";
import interior from "@/components/site/Interior.module.css";
import { archiveYears, chicagoMonth, MONTHS, validPeriod } from "./documentMonth";

const newsletter = { key: "newsletter", label: "View Newsletter", title: "Newsletter", Icon: Newspaper };
const senior = [
  { key: "menu", label: "View Menu", title: "Monthly Menu", Icon: Utensils },
  { key: "activities", label: "View Activities", title: "Activities", Icon: CalendarDays },
  newsletter,
];
const club = [{ ...newsletter, title: "Commercial Club Newsletter", label: "Open PDF" }];

type Period = ReturnType<typeof chicagoMonth>;
type Documents = Record<string, string | null>;
type Result = { docs: Documents; fallback?: boolean } | { error: true };

async function read(path: string, signal: AbortSignal) {
  const response = await fetch(path, { cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]) });
  if (!response.ok) throw new Error("Document service unavailable");
  return response.json();
}

export default function MonthlyDocuments({ source }: { source: "commercial-club" | "senior-center" }) {
  const isClub = source === "commercial-club";
  const [today] = useState(chicagoMonth);
  // Only the initial newsletter lookup chooses a date. A visitor's choice always wins.
  const [selected, setSelected] = useState<Period | null>(isClub ? null : today);
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);
  const { month, year } = selected ?? today;
  const title = month.charAt(0).toUpperCase() + month.slice(1) + " " + year;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      if (!selected) {
        const latest = await read("/api/commercial-club/latest", signal);
        if (signal.aborted) return;
        if (latest.month === null && latest.year === null) setSelected(today);
        else if (validPeriod(latest.month, latest.year)) setSelected({ month: latest.month, year: latest.year });
        else throw new Error("Missing publication date");
        return;
      }
      const data = await read(`/api/${source}/docs?${new URLSearchParams(selected)}`, signal);
      if (signal.aborted) return;
      if (data.month !== selected.month || data.year !== selected.year) throw new Error("Unexpected month");
      const docs = source === "commercial-club" ? { newsletter: data.url } : data.docs;
      if (!docs || typeof docs !== "object" || Array.isArray(docs) ||
          Object.values(docs).some(url => url !== null &&
            (typeof url !== "string" || !/^(?:https:\/\/|\/(?![\/\\]))/.test(url)))) throw new Error("Invalid document");
      setResult({ docs, fallback: data.fallback === true });
    }
    load().catch(() => { if (!signal.aborted) setResult({ error: true }); });
    return () => controller.abort();
  }, [selected, source, today, attempt]);

  function select(next: Period) {
    setResult(null);
    setSelected(next);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-white font-bold text-2xl">{title}</h2>
        <div className={interior.selection}>
          <select aria-label="Month" value={month} onChange={e => select({ month: e.target.value, year })}>
            {MONTHS.map(m => <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>)}
          </select>
          <select aria-label="Year" value={year} onChange={e => select({ month, year: e.target.value })}>
            {archiveYears(isClub ? 2024 : 2025, today.year, year).map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>
      {!result ? (
        <p role="status" className="py-6 text-slate-300">{selected ? "Loading documents…" : "Checking for the latest newsletter…"}</p>
      ) : "error" in result ? (
        <div role="alert" className="border-l-4 border-amber-400 pl-5 py-3">
          <p>{selected ? `We couldn't load documents for ${title}.` : "We couldn't check the latest newsletter."}</p>
          <button type="button" className="mt-3 min-h-11 rounded-md bg-[#ffc640] px-5 font-bold text-[#08121c]"
            onClick={() => { setResult(null); setAttempt(n => n + 1); }}>Try again</button>
        </div>
      ) : (
        <div aria-live="polite" className="divide-y divide-white/20 border-y border-white/20">
          {result.fallback && <p role="status" className="py-3 text-slate-300">Showing archived copies while the document service is unavailable.</p>}
          {(isClub ? club : senior).map(({ key, title: label, Icon, label: action }) => {
            const url = result.docs[key];
            return url ? (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 py-5 hover:underline underline-offset-4">
                <Icon aria-hidden className="size-7 shrink-0 text-[#ffc640]" />
                <span className="flex-1 flex flex-wrap items-center justify-between gap-2">
                  <span><strong className="block text-lg text-white">{label}</strong>
                    <span className="text-slate-300">{title} · PDF</span></span>
                  <span className="flex items-center gap-2 text-[#ffc640] font-semibold">{action}<ArrowUpRight size={18} aria-hidden /></span>
                </span>
              </a>
            ) : (
              <div key={key} className="flex items-center gap-4 py-5">
                <Icon className="size-7 shrink-0 text-slate-300" aria-hidden />
                {isClub ? <div>
                  <p className="font-semibold">No newsletter posted yet for {title}.</p>
                  <p className="text-slate-300 mt-1">Check back soon or select a different month.</p>
                </div> : <div>
                  <strong className="block text-lg">{label}</strong><span className="text-slate-300">Not yet posted</span>
                </div>}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
