import { canPreviewDrafts } from "@/lib/admin/preview-access";
import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import Image from "next/image";
import LeadershipPortrait from "@/components/LeadershipPortrait";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Medical Control",
  description:
    "Medical oversight for Millstadt Ambulance Service provided by Dr. Leo Hsu, MD, MBA, MDiv, FACEP, FAEMS — Medical Director for the Southwestern Illinois EMS System.",
};

export default async function MedicalControlPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [pageTitle, directorName, directorCredentials] = await Promise.all([
    getContent("medical-control.header.title", "Medical Control", isPreview),
    getContent("medical-control.director.name", "Dr. Leo Hsu", isPreview),
    getContent("medical-control.director.credentials", "MD, MBA, MDiv, FACEP, FAEMS", isPreview),
  ]);

  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="Leadership"
        title={pageTitle}
        description="Expert physician oversight guiding the clinical guidelines and standards of care for Millstadt Ambulance Service. Our Medical Director provides regional leadership across the Southwestern Illinois EMS System."
      />

      <SectionDivider />

      {/* Medical Director Profile — photo left, name + bio right */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* Photo */}
            <div className="md:col-span-4">
              <div className="mx-auto max-w-[14rem] md:max-w-sm w-full aspect-[4/5] rounded-lg overflow-hidden border border-white/8 relative">
                <LeadershipPortrait
                  person="leo-hsu"
                  alt="Dr. Leo Hsu, MD, MBA, MDiv, FACEP, FAEMS"
                  initialWinter={getSeasonalThemePublicConfig().initialTheme === "winter"}
                />
              </div>
            </div>

            {/* Name + bio */}
            <div className="md:col-span-8">
              <div className="text-[#f0b429] text-sm font-bold tracking-[0.25em] uppercase mb-3">Medical Director</div>
              <h2 className={interior.heading}>{directorName}</h2>
              <p className="text-slate-300 text-lg mb-6">{directorCredentials}</p>

              <div className="text-slate-300 text-base md:text-lg leading-relaxed max-w-prose">
                <div className="flex items-start gap-3 mb-5">
                  <Image src="/images/millstadt-ems/crest.png" alt="" width={20} height={20} className="shrink-0 mt-1" />
                  <p>Dr. Leo Hsu is a board-certified emergency physician and a Fellow of both the American College of Emergency Physicians (FACEP) and the Academy of Emergency Medical Services (FAEMS). He currently serves as Regional Medical Director at TeamHealth, a position he has held since 2017, and as Medical Director at Rezilient Health since 2022.</p>
                </div>
                <div className="flex items-start gap-3 mb-5">
                  <Image src="/images/millstadt-ems/crest.png" alt="" width={20} height={20} className="shrink-0 mt-1" />
                  <p>His EMS leadership spans multiple systems across the region. Dr. Hsu has served as EMS Medical Director for the Southwestern Illinois EMS System (SWIL) since April 2018 and for Missouri Baptist Sullivan Hospital since March 2018. He also served as EMS Medical Director for St. Charles County Ambulance District from 2012 to 2023, and currently serves as EMS Medical Director for St. François County EMS in Missouri.</p>
                </div>
                <div className="flex items-start gap-3 mb-5">
                  <Image src="/images/millstadt-ems/crest.png" alt="" width={20} height={20} className="shrink-0 mt-1" />
                  <p>Earlier in his career, Dr. Hsu was an Attending Physician in the Emergency Department at Progress West Hospital beginning in 2007. He went on to serve as the hospital&apos;s Stroke Medical Director from 2014 to 2017 and as Medical Director of the Emergency Department from 2012 to 2017.</p>
                </div>
                <div className="flex items-start gap-3">
                  <Image src="/images/millstadt-ems/crest.png" alt="" width={20} height={20} className="shrink-0 mt-1" />
                  <p>Dr. Hsu&apos;s breadth of experience across clinical practice, hospital leadership, and regional EMS direction reflects a lifelong commitment to advancing emergency medicine and improving outcomes for the communities he serves.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Education — full width */}
      <section className="py-7 bg-[#040d1a]">
        <div className="wrap">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#f0b429]" />
            <h2 className={interior.kicker}>Education</h2>
          </div>
          <div className="divide-y divide-white/15">
            {[
              { degree: "BAS, Biology & Economics", school: "Stanford University", year: "1998" },
              { degree: "Doctor of Medicine (MD)", school: "Saint Louis University School of Medicine", year: "2003" },
              { degree: "Residency, Emergency Medicine", school: "Washington University in St. Louis", year: "2003–2007" },
              { degree: "Master of Divinity (MDiv)", school: "Covenant Theological Seminary", year: "2007–2011" },
              { degree: "MBA, Health Care Administration & Management", school: "Southeast Missouri State University", year: "2017" },
            ].map((item) => (
              <div key={item.degree} className="flex items-start gap-3 py-4">
                <Image src="/images/millstadt-ems/crest.png" alt="" width={18} height={18} className="shrink-0 mt-1" />
                <div>
                  <div className="text-white font-bold text-base mb-1">{item.degree}</div>
                  <div className="text-slate-400 text-sm">{item.school} &mdash; {item.year}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Current Roles — full width */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#f0b429]" />
            <h2 className={interior.kicker}>Current Roles</h2>
          </div>
          <div className="divide-y divide-white/15">
            {[
              { label: "Regional Medical Director", value: "TeamHealth (2017–present)" },
              { label: "Medical Director", value: "Rezilient Health (2022–present)" },
              { label: "EMS Medical Director", value: "SWIL EMS System (2018–present)" },
              { label: "EMS Medical Director", value: "MoBap Sullivan Hospital (2018–present)" },
              { label: "EMS Medical Director", value: "St. François County EMS, MO" },
            ].map((item) => (
              <div key={item.label + item.value} className="grid gap-1 py-4 sm:grid-cols-[1fr_2fr] sm:items-baseline sm:gap-5">
                <div className="text-[#f0b429] text-xs font-bold tracking-wide uppercase">{item.label}</div>
                <div className="text-white font-semibold text-base">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Medical Oversight Section */}
      <section className={`${interior.band} bg-[#071428]`}>
        <div className="wrap">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-8 bg-[#f0b429]" />
            <span className="text-[#f0b429] text-xs font-bold tracking-[0.13em] uppercase">Medical Oversight</span>
          </div>
          <h2 className={interior.heading}>Physician-Directed Care</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Clinical Guidelines",
                desc: "All Millstadt EMS guidelines are reviewed, approved, and regularly updated by Dr. Hsu to reflect current best practices in emergency medicine.",
              },
              {
                title: "Quality Assurance",
                desc: "Ongoing quality assurance review of patient care reports ensures our providers maintain the highest standards on every call.",
              },
              {
                title: "Provider Oversight",
                desc: "Medical director oversight covers all levels of care — from EMTs through Paramedics, Critical Care Paramedics, Prehospital RNs, Advanced Practice Registered Nurses, Prehospital PAs, and MDs.",
              },
              {
                title: "Online Medical Control",
                desc: "Providers have direct physician contact available for medical direction during complex calls and critical interventions.",
              },
              {
                title: "Continuing Education",
                desc: "Dr. Hsu oversees continuing education requirements and clinical competency standards for all Millstadt EMS personnel.",
              },
              {
                title: "System Coordination",
                desc: "As regional Medical Director, Dr. Hsu coordinates guideline alignment across the Southwestern Illinois EMS System.",
              },
            ].map((item) => (
              <div key={item.title} className={`${interior.panel} bg-[#040d1a]`}>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-base leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
