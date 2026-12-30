import { canPreviewDrafts } from "@/lib/admin/preview-access";
import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Support Millstadt Ambulance Service with a donation via Venmo, cash, or check. Your contribution funds equipment, training, and community readiness.",
};

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [pageTitle, venmoHandle] = await Promise.all([
    getContent("donate.header.title", "Support Your Local EMS", isPreview),
    getContent("donate.venmo.handle", "@Millstadt-Ambulance", isPreview),
  ]);

  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="Community Support"
        title={pageTitle}
        description="Millstadt Ambulance Service is a community-based organization. Your donation directly funds the equipment, training, and readiness that protects Millstadt. Every dollar stays local — there is no administrative overhead. Your contribution goes to work immediately."
      />

      <SectionDivider />

      {/* Venmo Donation */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 lg:gap-16 items-center">
          {/* QR Code */}
          <div className="flex flex-col items-center">
            <div className="rounded-lg overflow-hidden bg-white">
              <Image
                src="/images/millstadt-ems/venmo-qr.png"
                alt="Millstadt EMS Venmo QR Code — @Millstadt-Ambulance"
                width={320}
                height={340}
                className="block"
              />
            </div>
            <div className="mt-5 text-center space-y-2 [overflow-wrap:anywhere]">
              <div className="text-white font-bold text-xl sm:text-2xl">{venmoHandle.replace(/^@/, "")}</div>
              <div className="text-[#f0b429] font-bold text-lg">{venmoHandle.startsWith("@") ? venmoHandle : `@${venmoHandle}`}</div>
              <div className="text-slate-300 text-base">Venmo · Scan or search to donate</div>
            </div>
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-3 mb-8">
              <span className="h-px w-8 bg-[#f0b429]" />
              <span className="text-[#f0b429] text-xs font-bold tracking-[0.13em] uppercase">How to Donate</span>
            </div>
            <h2 className={interior.heading}>
              Every Dollar<br />Stays Local
            </h2>
            <p className="text-slate-300 text-lg leading-relaxed mb-5 max-w-prose">
              Every dollar goes directly toward equipment, supplies, training, and resources that keep Millstadt safe.
            </p>

            <div className="space-y-1">
              {[
                { method: "Venmo", detail: "@Millstadt-Ambulance", icon: "V" },
                { method: "Check", detail: "Make payable to Millstadt Ambulance Service", icon: "✓" },
                { method: "Cash", detail: "Drop off at 100 E Laurel St, Millstadt, IL 62260", icon: "$" },
              ].map((m) => (
                <div key={m.method} className="flex items-center gap-4 py-4 border-t border-white/15">
                  <div className="w-12 h-12 rounded-xl bg-[#1a3a6e]/60 border border-[#2563eb]/20 flex items-center justify-center shrink-0">
                    <span className="text-[#f0b429] font-black text-lg">{m.icon}</span>
                  </div>
                  <div>
                    <div className="text-white font-bold text-base mb-1">{m.method}</div>
                    <div className="text-slate-300 text-base">{m.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeDown" />

      {/* What Donations Fund */}
      <section className={`${interior.band} bg-[#071428]`}>
        <div className="wrap">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-8 bg-[#f0b429]" />
            <span className="text-[#f0b429] text-xs font-bold tracking-[0.13em] uppercase">Impact</span>
          </div>
          <h2 className={interior.heading}>Where Your Donation Goes</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Equipment",
                desc: "Life-saving equipment, monitors, ventilators, and the tools our providers depend on.",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
                  </svg>
                ),
              },
              {
                title: "Training",
                desc: "Continuing education, certifications, and clinical development for our EMS providers.",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                    <path d="M12 3L1 9l4 2.18V18l7 4 7-4v-6.82L23 9zm-1 13.99L6 14.45V11.24l5 2.73v3.02zm0-4.62L4.28 9 12 5.28 19.72 9 11 12.37z" />
                  </svg>
                ),
              },
              {
                title: "Fleet",
                desc: "Vehicle maintenance, upgrades, and the operational readiness of our ambulance units.",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z" />
                  </svg>
                ),
              },
              {
                title: "Community",
                desc: "Outreach programs, school visits, public safety education, and community events.",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                  </svg>
                ),
              },
            ].map((item) => (
              <div key={item.title} className={`${interior.panel} bg-[#040d1a]`}>
                <div className="text-[#f0b429] mb-6">{item.icon}</div>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-300 text-base leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeUp" />

      {/* CTA */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <h2 className={interior.heading}>Questions About Donating?</h2>
          <p className="text-slate-300 text-lg mb-6">Reach out to us directly — we appreciate every contribution.</p>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-10 py-5 border border-white/15 hover:border-white/35 text-white font-semibold text-base rounded-lg transition-colors hover:bg-white/5"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </>
  );
}
