"use client";

import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import { useEffect, useState } from "react";
import SectionDivider from "@/components/SectionDivider";

const MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];

export default function CommercialClubPage() {
  const now = new Date();
  const [month, setMonth] = useState(MONTHS[now.getMonth()]);
  const [year,  setYear]  = useState(String(now.getFullYear()));
  const [url,   setUrl]   = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [latestLoaded, setLatestLoaded] = useState(false);

  // On first mount, find the latest uploaded month and default to it
  useEffect(() => {
    fetch("/api/commercial-club/latest")
      .then(r => r.json())
      .then(d => {
        if (d.month && d.year) {
          setMonth(d.month);
          setYear(d.year);
        }
        setLatestLoaded(true);
      })
      .catch(() => setLatestLoaded(true));
  }, []);

  useEffect(() => {
    if (!latestLoaded) return;
    setLoading(true);
    fetch(`/api/commercial-club/docs?month=${month}&year=${year}`)
      .then(r => r.json())
      .then(d => { setUrl(d.url ?? null); setLoading(false); })
      .catch(() => setLoading(false));
  }, [month, year, latestLoaded]);

  const displayMonth = month.charAt(0).toUpperCase() + month.slice(1);

  return (
    <>
      <PublicPageHero
        eyebrow="Community"
        title="Commercial Club"
        accent="Newsletter"
        description="Monthly newsletter from the Millstadt Commercial Club."
      />

      <SectionDivider />

      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="mx-auto max-w-4xl px-5 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#f0b429]" />
              <h2 className="text-white font-black text-2xl">{displayMonth} {year}</h2>
            </div>
            <div className={interior.selection}>
              <select value={month} onChange={e => setMonth(e.target.value)} aria-label="Month" className="capitalize">
                {MONTHS.map(m => <option key={m} value={m} className="bg-[#040d1a]">{m.charAt(0).toUpperCase()+m.slice(1)}</option>)}
              </select>
              <select value={year} onChange={e => setYear(e.target.value)} aria-label="Year">
                {["2025","2026","2027"].map(y => <option key={y} value={y} className="bg-[#040d1a]">{y}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div role="status" aria-label="Loading newsletter" className="h-40 rounded-lg bg-white/10 motion-safe:animate-pulse" />
          ) : url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-wrap sm:flex-nowrap items-center gap-4 bg-gradient-to-br from-emerald-600/15 to-emerald-900/10 border border-emerald-500/20 hover:border-emerald-400/40 rounded-lg p-5 md:p-8 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-12 h-12 fill-current text-emerald-400 shrink-0">
                <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/>
              </svg>
              <div>
                <div className="text-white font-black text-xl mb-1">Commercial Club Newsletter</div>
                <div className="text-slate-400 text-sm">{displayMonth} {year} · PDF Document</div>
                <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-bold mt-3">
                  Open PDF
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current group-hover:translate-x-1 transition-transform"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/></svg>
                </div>
              </div>
            </a>
          ) : (
            <div className="text-center px-4 py-8 sm:py-12 border border-white/15 rounded-lg">
              <div className="text-4xl mb-4">📰</div>
              <p className="text-slate-300 font-bold">No newsletter posted yet for {displayMonth} {year}.</p>
              <p className="text-slate-300 text-base mt-2">Check back soon or select a different month.</p>
            </div>
          )}
        </div>
      </section>
      </>
  );
}
