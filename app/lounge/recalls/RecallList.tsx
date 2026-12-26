"use client";

import { useState } from "react";
import type { RecallFeed } from "@/lib/public-data/recalls";

const labels = {drug:"Drugs", device:"Medical devices"};
const control = "mt-1 h-11 w-full rounded-lg border border-slate-600 bg-[#081626] px-3 text-base text-white focus:outline-2 focus:outline-amber-300";

export default function RecallList({ feeds }: { feeds: RecallFeed[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rows = feeds.flatMap(feed => feed.items)
    .filter(row => {
      if (type && row.type !== type) return false;
      if (terms.length === 0) return true;
      const value = [row.product,row.manufacturer,row.firm,row.number,row.codes].join(" ").toLowerCase();
      return terms.every(term => value.includes(term));
    })
    .sort((a,b) => b.reported.localeCompare(a.reported));
  return <section className="space-y-4 text-slate-100" aria-label="National enforcement reports">
    <div className="grid gap-3 sm:grid-cols-2">
      {feeds.map(feed => <div key={feed.type} className="rounded-xl border border-slate-700 bg-[#081626] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{labels[feed.type]}</h2>
          <span className={feed.state === "available" ? "text-sm text-sky-200" : "text-sm text-amber-300"}>
            {feed.state === "unavailable" ? "Feed unavailable" : feed.items.length + (feed.state === "partial" ? " reports · Partial" : " reports")}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-300">FDA update {feed.updated || "unavailable"} · Checked{" "}
          {new Date(feed.checked).toLocaleString("en-US", {timeZone:"America/Chicago", month:"short", day:"numeric", hour:"numeric", minute:"2-digit", timeZoneName:"short"})}
        </p>
      </div>)}
    </div>
    <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
      <label className="text-sm font-medium">Search these reports
        <input type="search" value={query} maxLength={100} autoComplete="off" spellCheck={false}
          onChange={event => setQuery(event.target.value)} className={control} placeholder="Product, firm, lot or recall number" />
      </label>
      <label className="text-sm font-medium">Product type
        <select value={type} onChange={event => setType(event.target.value)} className={control}>
          <option value="">All products</option><option value="drug">Drugs</option><option value="device">Medical devices</option>
        </select>
      </label>
    </div>
    <p className="text-sm text-slate-300" role="status">{rows.length ?
      rows.length + (rows.length === 1 ? " report shown" : " reports shown") + " · Most recent report date first" :
      "No matching reports in the available sample. Check the full FDA records."}</p>
    <div className="divide-y divide-slate-700 rounded-xl border border-slate-700 bg-[#081626]">
      {rows.map(row => <details key={row.type + row.number} className="group min-w-0 [overflow-wrap:anywhere]">
        <summary className="cursor-pointer px-4 py-4 hover:bg-slate-800/50">
          <span className="text-xs font-semibold tracking-wide text-amber-300">{[labels[row.type],row.number,row.classification,row.reported].filter(Boolean).join(" · ")}</span>
          <span className="mt-1 block font-medium group-not-open:line-clamp-2">{row.product}</span>
          {row.firm && <span className="mt-1 block text-sm text-slate-300">{row.firm}</span>}
        </summary>
        <dl className="grid gap-3 px-4 pb-5 text-sm leading-6">
          {[
            ["Reason for recall",row.reason],["Manufacturer",row.manufacturer],["Recall initiated",row.initiated],
            ["Lot and code information",row.codes],
          ].map(([name,value]) => <div key={name}>
            <dt className="font-semibold text-sky-200">{name}</dt>
            <dd className="max-h-64 overflow-y-auto whitespace-pre-wrap text-slate-200">{value || "Not listed in this report"}</dd>
          </div>)}
        </dl>
      </details>)}
    </div>
    <p className="text-sm text-slate-300">View the FDA’s full{" "}
      <a href="https://www.accessdata.fda.gov/scripts/ires/index.cfm" className="text-amber-300 underline" rel="noreferrer" target="_blank">Enforcement Reports</a>.
      {" "}Searches here stay on this device.
    </p>
  </section>;
}
