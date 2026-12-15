import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import SectionDivider from "@/components/SectionDivider";

export const metadata: Metadata = {
  title: "Traffic",
  description:
    "Live traffic conditions for Millstadt, Illinois and key St. Louis area bridges — Poplar Street, Jefferson Barracks, Stan Musial, Eads, MLK, and McKinley.",
};

const maps = [
  {
    id: "millstadt",
    label: "Millstadt",
    sublabel: "Local Area",
    src: "https://embed.waze.com/iframe?zoom=15&lat=38.460643&lon=-90.090448&ct=livemap",
    accent: "text-[#f0b429]",
    span: "lg:col-span-2",
  },
  {
    id: "poplar",
    label: "Poplar Street Bridge",
    sublabel: "I-64 / US-40 Mississippi Crossing",
    src: "https://embed.waze.com/iframe?zoom=13&lat=38.609562&lon=-90.195805&ct=livemap",
    accent: "text-sky-300",
    span: "",
  },
  {
    id: "jefferson",
    label: "Jefferson Barracks Bridge",
    sublabel: "South St. Louis Crossing",
    src: "https://embed.waze.com/iframe?zoom=13&lat=38.487054&lon=-90.299807&ct=livemap",
    accent: "text-sky-300",
    span: "",
  },
  {
    id: "downtown",
    label: "Downtown Bridges",
    sublabel: "Stan Musial · McKinley · Eads · MLK",
    src: "https://embed.waze.com/iframe?zoom=14&lat=38.648623&lon=-90.179691&ct=livemap",
    accent: "text-[#f0b429]",
    span: "lg:col-span-2",
  },
];

export default function TrafficPage() {
  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="Live · Powered by Waze"
        title="Traffic"
        description="Live traffic conditions for Millstadt and key St. Louis river crossings."
        actions={
          <nav className={interior.indexLinks} aria-label="Traffic maps">
            {maps.map(map => (
              <a key={map.id} href={`#${map.id}`}>{map.label}</a>
            ))}
          </nav>
        }
      />

      <SectionDivider />

      {/* Maps grid */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8">
            {maps.map((m) => (
              <div
                key={m.label}
                id={m.id}
                className={`rounded-lg bg-[#071428] border border-white/8 flex flex-col ${m.span}`}
              >
                {/* Card header */}
                <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className={`${m.accent} text-xs font-black tracking-[0.2em] uppercase mb-1.5`}>
                      {m.sublabel}
                    </div>
                    <h2 className="text-white font-bold text-xl sm:text-2xl">{m.label}</h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
                    <span className="text-emerald-400 text-xs font-black tracking-widest uppercase">Live</span>
                  </div>
                </div>

                {/* Waze iframe — taller aspect ratio */}
                <div className="w-full rounded-b-lg">
                  <iframe
                    src={m.src}
                    className={interior.map}
                    allowFullScreen
                    title={`${m.label} live traffic map`}
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
