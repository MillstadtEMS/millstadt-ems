"use client";

import { useEffect, useState } from "react";
import { CHICAGO } from "@/app/commercial-club/documentMonth";
import { PublicPageHero } from "@/components/site/PublicChrome";
import SectionDivider from "@/components/SectionDivider";

interface Post {
  id: string; author: string; title: string; body: string;
  category: string; createdAt: string;
}

export default function BulletinPage() {
  const [posts, setPosts]     = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/bulletin", { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]) })
      .then(r => {
        if (!r.ok) throw new Error("Bulletin unavailable");
        return r.json();
      })
      .then(data => {
        if (!Array.isArray(data) || data.some(p => !p || typeof p.title !== "string" || typeof p.body !== "string")) {
          throw new Error("Invalid bulletin response");
        }
        if (!controller.signal.aborted) setPosts(data);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <>
      <PublicPageHero
        eyebrow="Official Posts"
        title="Bulletin Board"
        description="Official posts and updates from Millstadt Ambulance Service."
      />

      <SectionDivider />

      {/* Posts */}
      <section className="py-7 lg:py-12 bg-[#040d1a]">
        <div className="mx-auto max-w-4xl px-5 sm:px-10">
          {loading ? (
            <div role="status" className="space-y-4">
              <span className="sr-only">Loading bulletin posts</span>
              {[0,1,2].map(i => (
                <div key={i} aria-hidden="true" className="space-y-3 py-4 motion-safe:animate-pulse">
                  <div className="h-3 w-1/4 rounded-sm bg-slate-700" />
                  <div className="h-6 w-2/3 rounded-sm bg-slate-800" />
                  <div className="h-4 rounded-sm bg-slate-800" />
                </div>
              ))}
            </div>
          ) : failed ? (
            <div role="alert">
              <p>We couldn’t load the bulletin board.</p>
              <button type="button" className="mt-3 min-h-11 rounded-md bg-[#ffc640] px-5 font-bold text-[#08121c]"
                onClick={() => { setFailed(false); setLoading(true); setAttempt(n => n + 1); }}>Try again</button>
            </div>
          ) : posts.length === 0 ? (
            <div role="status" className="text-center py-8">
              <svg viewBox="0 0 24 24" className="w-12 h-12 fill-current mx-auto mb-3 text-slate-300"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
              <p className="text-slate-200 font-bold">No posts yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/20">
              {posts.map(p => (
                <div key={p.id} className="py-7 first:pt-0 last:pb-0 [overflow-wrap:anywhere]">
                  <div className="flex items-center gap-3 flex-wrap mb-3">
                    <span className="text-[#f0b429] text-xs font-extrabold uppercase tracking-wider">Millstadt EMS</span>
                    <span className="text-slate-300 text-sm ml-auto tabular-nums">{Number.isFinite(Date.parse(p.createdAt)) ? new Date(p.createdAt).toLocaleDateString("en-US", { timeZone: CHICAGO, month: "long", day: "numeric", year: "numeric" }) : "Date unavailable"}</span>
                  </div>
                  <h2 className="text-white font-extrabold text-2xl tracking-tight mb-3">{p.title}</h2>
                  <p className="text-slate-300 text-base leading-relaxed whitespace-pre-wrap">{p.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      </>
  );
}
