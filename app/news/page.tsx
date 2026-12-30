"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PublicMetric, PublicPageHero } from "@/components/site/PublicChrome";
import SiteIcon from "@/components/site/SiteIcon";
import verified from "@/lib/millstadt-news/verified.json";

function StorySeparator() {
  return (
    <div className="mems-story-separator flex items-center gap-4 py-2" aria-hidden="true">
      <span className="flex-1 h-px bg-gradient-to-r from-transparent to-white/8" />
      <Image
        src="/images/millstadt-ems/crest.png"
        alt=""
        width={16}
        height={16}
        className="shrink-0 opacity-30"
      />
      <span className="flex-1 h-px bg-gradient-to-l from-transparent to-white/8" />
    </div>
  );
}

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  image: string | null;
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric" });
}

export default function NewsPage() {
  const [feed, setFeed] = useState<{ items: NewsItem[]; checkedAt: string; stale: boolean }>({ ...verified, stale: false });

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function load() {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch("/api/millstadt-news", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Headlines unavailable");
        const data = await response.json();
        if (!data.ok || !Array.isArray(data.items) || !data.items.length || !Number.isFinite(Date.parse(data.checkedAt))) throw new Error("No verified headlines");
        if (!controller.signal.aborted) setFeed(previous => Date.parse(data.checkedAt) < Date.parse(previous.checkedAt)
          ? { ...previous, stale: true } : { items: data.items, checkedAt: data.checkedAt, stale: Boolean(data.stale) });
      } catch {
        if (!controller.signal.aborted) setFeed(previous => ({ ...previous, stale: true }));
      } finally { pending = false; }
    }
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);
  const { items } = feed;

  return (
    <>
      <PublicPageHero
        eyebrow="Local News"
        title="Millstadt"
        accent="News"
        description={(
          <>
            Latest stories from{" "}
            <a href="https://www.millstadtnews.com" target="_blank" rel="noopener noreferrer" className="inline-block min-h-6 max-w-full text-slate-200 hover:text-white underline underline-offset-4 transition-colors">
              millstadtnews.com
            </a>
            , updated automatically.
          </>
        )}
      >
        <PublicMetric label="Source" value="Local" tone="gold" />
        <PublicMetric label="Refresh" value="Auto" tone="cyan" />
      </PublicPageHero>

      <section className="py-7 lg:py-12 bg-[#040d1a]">
        <div className="mx-auto max-w-5xl px-5 sm:px-10">
          {feed.stale && <p className="border-l-2 border-[#f0b429] pl-4 text-slate-200 text-base mb-6" role="status">
            Showing the publisher’s headlines last verified on {new Date(feed.checkedAt).toLocaleDateString("en-US", { timeZone: "America/Chicago", month: "long", day: "numeric", year: "numeric" })}.
          </p>}
          <div>
              {items.map((item, i) => (
                <div key={item.link}>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col sm:flex-row gap-5 bg-[#071428] hover:bg-[#0a1c38] border border-white/10 hover:border-white/20 rounded-lg p-4 sm:p-5 transition-colors"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        unoptimized
                        width={320}
                        height={180}
                        alt=""
                        loading="lazy"
                        className="h-44 w-full object-cover rounded-md sm:h-24 sm:w-32 shrink-0 bg-white/5"
                        onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                    )}
                    <div className="flex flex-col justify-between min-w-0 flex-1">
                      <div>
                        <h2 className="text-white font-extrabold text-xl sm:text-2xl tracking-tight leading-snug mb-1.5 group-hover:text-[#f0b429] transition-colors [overflow-wrap:anywhere]">
                          {item.title}
                        </h2>
                        {item.description && (
                          <p className="text-slate-300 text-base leading-relaxed line-clamp-2">{item.description}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                        <span className="text-slate-300 text-sm tabular-nums">{timeAgo(item.pubDate)}</span>
                        <span className="flex items-center gap-1 text-slate-300 group-hover:text-[#f0b429] text-sm font-bold transition-colors">
                          Read more
                          <SiteIcon name="external" className="w-3.5 h-3.5 motion-safe:group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </a>
                  {i < items.length - 1 && <StorySeparator />}
                </div>
              ))}
          </div>

          <div className="mt-10 text-center">
              <a
                href="https://www.millstadtnews.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-slate-300 hover:text-white text-sm font-bold transition-colors"
              >
                View all stories on millstadtnews.com
                <SiteIcon name="external" className="w-4 h-4" />
              </a>
          </div>
        </div>
      </section>
      </>
  );
}
