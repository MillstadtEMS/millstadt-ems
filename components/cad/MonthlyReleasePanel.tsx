"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { visibleRefresh } from "@/components/admin/visibleRefresh";
import { chicagoDateTimeKey } from "@/lib/seasonal/themes";

interface Review {
  period: string;
  total: number;
  released: number | null;
  unchanged: boolean;
  revision: string;
  version: string | null;
  entries: { day: string; time: string; category: string | null; units: string[] | null; agency: string | null }[];
}
const endpoint = "/api/admin/calls/monthly";
const label = (period: string) => new Intl.DateTimeFormat("en-US", {
  month: "long", year:"numeric", timeZone:"UTC",
}).format(new Date(period + "-01T00:00Z"));

// The server already knows this role. The API checks it independently for every read and write.
const CanReview = createContext(false);
export function MonthlyReleaseAccess({ admin, children }: { admin: boolean; children: React.ReactNode }) {
  return <CanReview.Provider value={admin}>{children}</CanReview.Provider>;
}

export default function MonthlyReleasePanel({ edits }: { edits: number }) {
  const admin = useContext(CanReview);
  const panel = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [current] = useState(() => chicagoDateTimeKey().slice(0,7));
  const [month, selectMonth] = useState(current);
  const [review, setReview] = useState<Review | null>(null);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const request = useRef<AbortController | null>(null);

  const load = useCallback(async (value: string, notice = "") => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setReview(null);
    setConfirmed(false);
    setMessage(notice);
    if (!value) return;
    try {
      const res = await fetch(endpoint + "?period=" + encodeURIComponent(value),
        { signal:controller.signal, cache:"no-store" });
      if (controller.signal.aborted) return;
      if (res.status === 403 || res.status === 401) { setDenied(true); return; }
      if (!res.ok) throw Error();
      const next: Review = await res.json();
      if (next.period !== value || next.total !== next.entries.length) throw Error();
      if (!controller.signal.aborted) setReview(next);
    } catch {
      if (!controller.signal.aborted) setMessage("Could not load the month. Refresh before releasing a total.");
    }
  }, []);
  useEffect(() => {
    if (!admin || denied) return;
    function followHash() {
      if (window.location.hash !== "#monthly-release" || !panel.current) return;
      panel.current.open = true;
      setOpen(true);
      panel.current.scrollIntoView?.({ block: "start" });
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [admin, denied]);

  useEffect(() => {
    if (!admin || denied || !open) return;
    const stop = visibleRefresh(() => { void load(month); });
    return () => { stop(); request.current?.abort(); };
  }, [admin, denied, open, month, load, edits]);

  async function submit(action: "release" | "withdraw") {
    if (busy || !review || review.period !== month || (action === "release" && !confirmed)) return;
    const total = action === "release" ? review.total : review.released;
    if (total === null) return;
    const change = action === "release"
      ? `Publish ${total} calls for ${label(month)} on the public homepage? Only the month and number will be visible.`
      : `Remove the public total of ${total} for ${label(month)}? The private log will stay intact.`;
    if (!window.confirm(change)) return;
    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method:"POST", headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ action, period:month, total, revision:review.revision, version:review.version }),
      });
      if (response.status === 401 || response.status === 403) { setDenied(true); return; }
      const data = await response.json();
      if (!panel.current?.open || document.hidden) return;
      await load(month, response.ok && data.ok
        ? (action === "release" ? "Monthly total released." : "Monthly total withdrawn.")
        : data.error || "The update did not complete. Review the month again.");
    } catch {
      if (panel.current?.open && !document.hidden) await load(month,"The request was interrupted. Check the current public number below.");
    }
    finally { setBusy(false); }
  }

  if (!admin || denied) return null;
  return (
    <details ref={panel} id="monthly-release" onToggle={e => {
      setOpen(e.currentTarget.open);
      if (!e.currentTarget.open) { setReview(null); setConfirmed(false); }
    }} className="mb-6 rounded-2xl border border-amber-300/25 bg-[#11151c] text-white">
      <summary className="cursor-pointer p-4 font-semibold text-[#f5bf46]">Review and release monthly totals</summary>
      <div className="px-4 pb-5 text-sm">
        <p className="mb-4 text-slate-300">Only the selected month and approved count will appear on the homepage. Later edits stay private until you release a new total.</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-slate-300">Reporting month
            <input type="month" min="2000-01" max={current} className="min-h-11 rounded-lg border border-white/20 bg-black p-2 text-white [color-scheme:dark]"
              disabled={busy} value={month} onChange={e => selectMonth(e.target.value)} />
          </label>
          <button type="button" className="min-h-11 px-3 text-sky-300 underline" disabled={busy || !month} onClick={() => void load(month)}>Refresh month</button>
        </div>
        {message && <p role="status" className="mt-3 text-amber-200">{message}</p>}
        {open && month && !review && !message && <p role="status" className="mt-3">Loading monthly totals…</p>}
        {review && review.period === month && <>
          <div className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-black/40 p-4">
            <div>Private log<strong className="mt-1 block text-2xl tabular-nums">{review.total}</strong></div>
            <div>Public website<strong className="mt-1 block text-xl text-emerald-200">{review.released ?? "Unpublished"}</strong></div>
          </div>
          {month === current && <p className="mb-2 text-amber-200">This month is still in progress. The count may change.</p>}
          {review.released !== null && !review.unchanged && <p className="mb-3 text-amber-200">The log has changed since this total was released.</p>}
          <div className="max-h-64 overflow-auto rounded-lg border border-white/10" tabIndex={0}>
            <table className="w-full text-left text-xs text-slate-200">
              <caption className="sr-only">Private calls for {label(month)}</caption>
              <thead className="sticky top-0 bg-slate-800 text-white"><tr>
                {["Date", "Time", "Unit or agency", "Call type"].map(x => <th key={x} scope="col" className="p-2">{x}</th>)}
              </tr></thead>
              <tbody>{review.entries.map((e,i) => <tr key={i} className="border-t border-white/10">
                <td className="p-2">{e.day.slice(0,5)}</td><td className="p-2">{e.time}</td>
                <td className="p-2">{e.agency || e.units?.join(", ") || "—"}</td><td className="p-2">{e.category || "Uncategorized"}</td>
              </tr>)}</tbody>
            </table>
            {!review.total && <p className="p-3">No calls recorded for this month.</p>}
          </div>
          {!review.unchanged && <label className="mt-4 flex gap-3 items-start">
            <input type="checkbox" checked={confirmed} disabled={busy} className="mt-0.5 size-5 shrink-0 accent-[#f5bf46]" onChange={e => setConfirmed(e.target.checked)} />
            I reviewed {label(month)} and approve {review.total} calls for public release.
          </label>}
          <div className="mt-4 flex flex-wrap gap-3">
            {!review.unchanged && <button type="button" className="min-h-11 rounded-lg bg-[#f5bf46] px-4 font-bold text-black disabled:opacity-40" disabled={!confirmed || busy} onClick={() => void submit("release")}>Release monthly total</button>}
            {review.released !== null && <button type="button" className="min-h-11 rounded-lg border border-red-300/40 px-4 text-red-200" disabled={busy} onClick={() => void submit("withdraw")}>Withdraw public total</button>}
          </div>
        </>}
      </div>
    </details>
  );
}
