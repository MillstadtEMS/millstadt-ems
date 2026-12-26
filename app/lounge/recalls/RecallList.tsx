"use client";

import { useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { Recall, RecallFeed } from "@/lib/public-data/recalls";

const labels = { drug: "Drugs", device: "Medical devices" };
const reportDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
});
const checkedAt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
});
const columns = "grid-cols-[minmax(0,1fr)_1.25rem] @2xl:grid-cols-[minmax(0,1fr)_9rem_8rem_1.25rem] gap-x-4 px-4 @2xl:px-5";
const label = "text-xs font-medium text-(--mas-ink-soft)";

function Report({ row }: { row: Recall }) {
  return (
    <details className="group min-w-0 border-t border-(--mas-border-strong) open:bg-(--mas-surface-2) [overflow-wrap:anywhere]">
      <summary className={`grid ${columns} cursor-pointer list-none items-center gap-y-2 py-4 hover:bg-(--mas-surface-2) [&::-webkit-details-marker]:hidden`}>
        <span className="min-w-0">
          <span className="mas-display block text-[0.975rem] leading-snug font-semibold group-not-open:line-clamp-2">{row.product}</span>
          {row.firm && <span className="mt-1 block text-sm text-(--mas-ink-muted)">{row.firm}</span>}
        </span>
        <span className="col-start-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm @2xl:col-start-auto @2xl:block">
          <span className="mas-mono block text-[0.8125rem] font-medium text-(--mas-brand-gold)">{row.number}</span>
          <span className="block text-(--mas-ink-muted) @2xl:mt-1">{row.classification || "Class unlisted"}</span>
        </span>
        <span className="col-start-1 flex flex-wrap gap-x-3 gap-y-1 text-sm @2xl:col-start-auto @2xl:block">
          <time dateTime={row.reported} className="block tabular-nums">
            <span className="sr-only">Reported </span>{reportDate.format(new Date(row.reported))}
          </time>
          <span className="block text-(--mas-ink-soft) @2xl:mt-1">{labels[row.type]}</span>
        </span>
        <ChevronDown aria-hidden size={18} className="col-start-2 row-start-1 text-(--mas-ink-soft) transition-transform group-open:rotate-180 group-open:text-(--mas-brand-gold) @2xl:col-start-4" />
      </summary>
      <dl className="mx-4 grid gap-4 border-t border-(--mas-border-strong) py-5 text-sm leading-6 @2xl:mx-5 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {[
          ["Lot and code information", row.codes],
          ["Recall initiated", row.initiated && reportDate.format(new Date(row.initiated))],
          ["Reason for recall", row.reason],
          ["Manufacturer", row.manufacturer],
        ].map(([name, value]) => (
          <div key={name} className="min-w-0">
            <dt className="mb-1 font-semibold">{name}</dt>
            <dd className="max-h-64 overflow-y-auto whitespace-pre-wrap text-(--mas-ink-muted) first-of-type:wrap-anywhere">
              {value || "Not listed in this report"}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default function RecallList({ feeds }: { feeds: RecallFeed[] }) {
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<Recall["type"] | "">("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = feeds.flatMap(feed => feed.items).filter(row => {
    if (!terms.length) return true;
    const value = [row.product, row.manufacturer, row.firm, row.number, row.codes].join(" ").toLowerCase();
    return terms.every(term => value.includes(term));
  });
  const rows = matches.filter(row => !type || row.type === type).sort((a, b) => b.reported.localeCompare(a.reported));
  const filters = [
    { value: "" as const, name: "All", count: matches.length },
    ...feeds.map(feed => ({
      value: feed.type, name: feed.type === "device" ? "Devices" : labels[feed.type],
      count: feed.state === "unavailable" ? "–" : matches.filter(row => row.type === feed.type).length,
    })),
  ];
  const unavailable = feeds.filter(feed => !type || feed.type === type).every(feed => feed.state === "unavailable");

  return (
    <section className="@container" aria-label="National enforcement reports">
      <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:gap-6">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search by product, manufacturer, firm, lot or recall number</span>
          <Search aria-hidden size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-(--mas-ink-soft)" />
          <input type="search" ref={search} value={query} maxLength={100} autoComplete="off" spellCheck={false}
            onChange={event => setQuery(event.target.value)} placeholder="Product, firm, lot or recall number"
            className="h-12 w-full rounded-(--mas-r-2) border border-(--mas-border-strong) bg-(--mas-surface-well) pr-3 pl-10 text-base placeholder:text-(--mas-ink-soft)" />
        </label>
        <fieldset className="flex min-w-0 justify-between gap-3 border-b border-(--mas-border-strong) @3xl:gap-6">
          <legend className="sr-only">Product type</legend>
          {filters.map(filter => (
            <label key={filter.value} className="relative inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border-b-2 border-transparent text-sm font-medium text-(--mas-ink-muted) hover:text-(--mas-ink) has-checked:border-(--mas-brand-gold) has-checked:text-(--mas-brand-gold) has-focus-visible:outline-2 has-focus-visible:outline-(--mas-brand-gold)">
              <input className="sr-only" type="radio" name="report-type" checked={type === filter.value} onChange={() => setType(filter.value)} />
              {filter.name} <span className="mas-mono text-xs">{filter.count}</span>
            </label>
          ))}
        </fieldset>
      </div>
      {feeds.filter(feed => feed.state !== "available").map(feed => (
        <p key={feed.type} className="mt-3 text-sm text-(--mas-warn)">
          {labels[feed.type]} · {feed.state === "unavailable" ? "Feed unavailable" : "Partial results"} · Check the full FDA records.
        </p>
      ))}
      <div className="my-2 flex flex-wrap items-center justify-between gap-x-4 text-sm text-(--mas-ink-muted)">
        <p role="status" className="py-2">
          {rows.length ? `${rows.length} ${rows.length === 1 ? "report" : "reports"} · Newest first` :
            unavailable ? "No reports available from the selected feeds." : "No matches in this sample. Check the full FDA records."}
        </p>
        {(query || type) && (
          <button type="button" className="min-h-11 cursor-pointer font-medium text-(--mas-brand-gold) hover:underline"
            onClick={() => { setQuery(""); setType(""); search.current?.focus(); }}>Clear filters</button>
        )}
        <details className="group grow basis-auto open:basis-full">
          <summary className="ml-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 text-(--mas-ink-muted) hover:text-(--mas-ink) [&::-webkit-details-marker]:hidden">
            FDA updates <ChevronDown aria-hidden size={15} className="group-open:rotate-180" />
          </summary>
          {feeds.map(feed => (
            <p key={feed.type} className="pb-2 text-xs leading-relaxed">
              <strong>{labels[feed.type]}</strong> · {feed.items.length} reports · FDA update {feed.updated || "unavailable"} · Checked {checkedAt.format(new Date(feed.checked))}
            </p>
          ))}
        </details>
      </div>
      {rows.length > 0 && (
        <div className="rounded-(--mas-r-3) border border-(--mas-border) bg-(--mas-surface-1) shadow-(--mas-shadow-1)">
          <div aria-hidden className={`hidden ${columns} ${label} py-3 tracking-wider uppercase @2xl:grid`}>
            <span>Product / recalling firm</span><span>Recall / class</span><span>Reported / type</span>
          </div>
          {rows.map(row => <Report key={row.type + row.number} row={row} />)}
        </div>
      )}
      <p className="mt-4 text-xs text-(--mas-ink-soft)">Searches stay on this device.</p>
    </section>
  );
}
