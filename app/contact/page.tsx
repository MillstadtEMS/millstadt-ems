import { canPreviewDrafts } from "@/lib/admin/preview-access";
import interior from "@/components/site/Interior.module.css";
import type { Metadata } from "next";
import Image from "next/image";
import EmbedSection from "../EmbedSection";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";
import { PublicMetric, PublicPageHero } from "@/components/site/PublicChrome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Millstadt Ambulance Service — address, phone, non-emergency numbers, and local public safety contacts for Millstadt, Illinois.",
};

const localContacts = [
  { label: "Millstadt Police Department", number: "618-476-7250" },
  { label: "Millstadt Fire Protection District (Non-Emergency)", number: "618-476-1234" },
  { label: "St. Clair County Sheriff's Department", number: "618-277-3505" },
  { label: "Illinois State Police", number: "618-346-3990" },
  { label: "Southwestern Illinois EMS System", number: "618-257-5736" },
  { label: "Millstadt CCSD #160", number: "618-476-1803" },
  { label: "St. James Catholic School", number: "618-476-3510" },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);

  const [phone, address, email] = await Promise.all([
    getContent("contact.phone", "(618) 476-1201", isPreview),
    getContent("contact.address", "100 East Laurel Street, Millstadt, Illinois 62260", isPreview),
    getContent("contact.email", "millstadtems@gmail.com", isPreview),
  ]);

  return (
    <>
      <PublicPageHero
        eyebrow="Get in Touch"
        title="Contact"
        accent="Millstadt EMS"
        description="Station contact information, emergency guidance, local public safety numbers, and directions."
      >
        <a className={interior.destination} href="#emergency">
          <PublicMetric label="Emergency" value="911" tone="red" />
        </a>
        <a className={interior.destination} href="#station">
          <PublicMetric label="Non-emergency" value="Station" tone="gold" />
        </a>
      </PublicPageHero>

      {/* Emergency Banner */}
      <section id="emergency" className="bg-[#0a0f1f] border-y border-white/8">
        <div className="wrap py-7">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 sm:gap-7">
            <div className="flex items-center gap-4 shrink-0">
              <span className="w-3 h-3 rounded-full bg-red-500 motion-safe:animate-pulse shrink-0" />
              <span className="text-white font-black text-sm uppercase tracking-widest">Emergency</span>
            </div>
            <a href="tel:911" className="text-white font-black text-5xl tracking-wider hover:text-[#f0b429] transition-colors shrink-0">
              9-1-1
            </a>
            <p className="text-slate-200 text-base leading-relaxed max-w-prose sm:basis-64 sm:grow">
              For any life-threatening emergency, call 9-1-1 immediately. Do not call the station directly for emergencies.
            </p>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Main Contact Info */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap grid gap-5 lg:grid-cols-2 lg:gap-7">

          {/* Station Contact */}
          <div id="station" className="lg:row-span-2 p-4 md:p-7 rounded-lg bg-[#071428] border border-white/10">
            <div className="flex items-center justify-between gap-3 mb-4 pb-4 border-b border-white/10 text-center">
              <Image src="/images/millstadt-ems/crest.png" alt="" width={26} height={26} />
              <h2 className="text-white font-black text-xl">Millstadt Ambulance Service</h2>
              <Image src="/images/millstadt-ems/crest.png" alt="" width={26} height={26} />
            </div>

            <ul className="flex flex-col gap-4">
              {/* Address */}
              <li className="flex items-center gap-3 px-2 py-3 sm:px-4 [overflow-wrap:anywhere] bg-[#040d1a] border border-white/8 rounded-lg">
                <div className="w-10 h-10 rounded-md bg-[#1a3a6e]/60 border border-[#2563eb]/20 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 fill-current text-[#f0b429]">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                  </svg>
                </div>
                <div>
                  <div className="text-slate-300 text-xs uppercase tracking-widest mb-1">Address</div>
                  <address className="text-slate-300 text-base not-italic">{address}</address>
                </div>
              </li>

              {/* Phone */}
              <li>
                <a href="tel:6184761201" className="flex items-center gap-3 px-2 py-3 sm:px-4 [overflow-wrap:anywhere] bg-[#040d1a] border border-white/8 rounded-lg hover:border-[#f0b429]/30 transition-colors group w-full">
                  <div className="w-10 h-10 rounded-md bg-[#1a3a6e]/60 border border-[#2563eb]/20 flex items-center justify-center shrink-0">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 fill-current text-[#f0b429]">
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-slate-300 text-xs uppercase tracking-widest mb-1">Non-Emergency Phone</div>
                    <div className="text-slate-300 text-base font-semibold group-hover:text-[#f0b429] transition-colors">{phone}</div>
                  </div>
                </a>
              </li>

              {/* Email */}
              <li>
                <a href="mailto:millstadtems@gmail.com" className="flex items-center gap-3 px-2 py-3 sm:px-4 [overflow-wrap:anywhere] bg-[#040d1a] border border-white/8 rounded-lg hover:border-[#f0b429]/30 transition-colors group w-full">
                  <div className="w-10 h-10 rounded-md bg-[#1a3a6e]/60 border border-[#2563eb]/20 flex items-center justify-center shrink-0">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 fill-current text-[#f0b429]">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-slate-300 text-xs uppercase tracking-widest mb-1">Email</div>
                    <div className="text-slate-300 text-base group-hover:text-[#f0b429] transition-colors">{email}</div>
                  </div>
                </a>
              </li>
            </ul>
          </div>

          {/* 24/7 Response */}
          <div className={`${interior.panel} bg-[#071428]`}>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 motion-safe:animate-pulse shrink-0" />
                <span className="text-emerald-400 text-sm font-bold uppercase tracking-widest">Always Available</span>
              </div>
              <h2 className={interior.heading}>24-Hour Emergency Response</h2>
              <p className="text-slate-300 leading-relaxed text-base sm:text-lg max-w-prose">
                Millstadt Ambulance Service operates 24 hours a day, 365 days a year. For all
                life-threatening emergencies, call 9-1-1. Our providers are on call around the clock.
              </p>
            </div>

          {/* Important Note */}
          <div className={`${interior.panel} bg-[#071428]`}>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-2 h-2 rounded-full bg-[#f0b429] motion-safe:animate-pulse shrink-0" />
              <span className="text-[#f0b429] text-sm font-bold uppercase tracking-widest">Important</span>
            </div>
            <h2 className={interior.heading}>We Come to You</h2>
            <p className="text-slate-300 leading-relaxed text-base sm:text-lg max-w-prose">
              Our ambulance base is not always staffed in person — but our providers are on call 24/7
              and ready to respond at a moment&apos;s notice. If you need emergency assistance, call
              9-1-1 and we will come to you. Please do not drive to the station.
            </p>
          </div>

        </div>
      </section>

      <SectionDivider variant="fadeDown" />

      {/* Local Emergency Contacts */}
      <section className={`${interior.band} bg-[#071428]`}>
        <div className="wrap">
          <div className="flex items-center gap-4 mb-4">
            <Image src="/images/millstadt-ems/crest.png" alt="" width={32} height={32} />
            <span className={interior.kicker}>Local Resources</span>
          </div>
          <h2 className={interior.heading}>Community Contacts</h2>
          <div>
            {localContacts.map((c) => (
              <a
                key={c.label}
                href={`tel:${c.number.replace(/-/g, "")}`}
                className={`${interior.directory} group flex-wrap`}
              >
                <div className="text-white font-semibold text-base group-hover:text-[#f0b429] transition-colors">{c.label}</div>
                <div className="flex items-center gap-3">
                  <div className="text-slate-200 text-lg font-bold tabular-nums">{c.number}</div>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0">
                    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeUp" />

      {/* Embed */}
      <EmbedSection />

    </>
  );
}
