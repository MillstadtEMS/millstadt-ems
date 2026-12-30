import { canPreviewDrafts } from "@/lib/admin/preview-access";
import { ExternalLink } from "lucide-react";
import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Important Links",
  description:
    "Important external links and community resources for Millstadt, Illinois and surrounding areas.",
};

const linkGroups = [
  {
    id: "medical",
    category: "EMS & Medical",
    links: [
      { label: "Southwestern Illinois EMS System", url: "https://www.bjc.org/locations/southwestern-illinois-ems-system", note: "Regional EMS medical oversight — BJC Memorial Hospital" },
      { label: "SWIC EMT Program", url: "https://www.swic.edu/academics/career-certificates/emergency-services/emergency-medical-technician/", note: "Southwestern Illinois College — EMT certification" },
      { label: "SWIC Paramedic Program", url: "https://www.swic.edu/academics/career-degrees/emergency-services/paramedic/", note: "Southwestern Illinois College — Paramedic certification" },
      { label: "Illinois Department of Public Health — EMS", url: "https://dph.illinois.gov/topics-services/emergency-preparedness-response/ems.html", note: "State EMS licensing and regulations" },
    ],
  },
  {
    id: "community",
    category: "Millstadt Community",
    links: [
      { label: "Village of Millstadt", url: "https://www.villageofmillstadt.org/", note: "Village government and public resources" },
      { label: "Village of Millstadt — Municipal Code", url: "https://codelibrary.amlegal.com/codes/millstadt/latest/overview", note: "Millstadt village ordinances and municipal code" },
      { label: "Millstadt CCSD #160", url: "https://www.mccsd160.com/", note: "Community Consolidated School District #160" },
      { label: "St. James Catholic School", url: "https://www.stjmillstadt.org/st-james-school/", note: "Millstadt K–8 parochial school" },
    ],
  },
  {
    id: "safety",
    category: "Public Safety",
    links: [
      { label: "Illinois Emergency Management Agency (IEMA)", url: "https://iemaohs.illinois.gov/", note: "State emergency preparedness and response" },
      { label: "St. Clair County Emergency Management", url: "https://www.co.st-clair.il.us/departments/emergency-management-agency", note: "County-level emergency coordination" },
      { label: "National Weather Service — St. Louis", url: "https://www.weather.gov/lsx/", note: "Official weather alerts and forecasts for the Millstadt area" },
      { label: "Illinois State Police", url: "https://isp.illinois.gov/", note: "ISP Troop 8 MetroEast — Collinsville District" },
    ],
  },
  {
    id: "billing",
    category: "Billing & Insurance",
    links: [
      { label: "EMS Secure Pay — Pay Your Bill", url: "https://emsecurepay.emsbilling.com/", note: "Online ambulance bill payment portal" },
      { label: "Medicare — Ambulance Services", url: "https://www.medicare.gov/coverage/ambulance-services", note: "Medicare coverage information for ambulance transport" },
      { label: "Illinois Medicaid (HFS)", url: "https://hfs.illinois.gov/", note: "Illinois Department of Healthcare and Family Services" },
    ],
  },
];

export default async function LinksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [pageTitle, pageSubtitle] = await Promise.all([
    getContent("links.header.title", "Important Links", isPreview),
    getContent("links.header.subtitle", "Community resources, EMS education, and public safety links for Millstadt and the surrounding area.", isPreview),
  ]);

  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="Resources"
        title={pageTitle}
        description={pageSubtitle}
        actions={
          <nav className={interior.indexLinks} aria-label="Resource categories">
            {linkGroups.map(group => (
              <a key={group.id} href={`#${group.id}`}>{group.category}</a>
            ))}
          </nav>
        }
      />

      {/* Link Groups */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          {linkGroups.map(group => (
            <section key={group.category} id={group.id} className={`${interior.subsection} grid gap-3 md:grid-cols-[1fr_2fr] md:gap-10`}>
              <h2 className={interior.heading}>{group.category}</h2>
              <div>
                {group.links.map(link => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={interior.directory}
                  >
                    <div>
                      <div className="text-lg font-bold">{link.label}</div>
                      <div className="mt-1 text-base text-slate-300">{link.note}</div>
                    </div>
                    <ExternalLink size={18} aria-hidden />
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <SectionDivider variant="fadeDown" />

      {/* CTA */}
      <section className={`${interior.band} bg-[#071428] border-t border-white/5`}>
        <div className="wrap flex flex-col items-center text-center gap-2">
          <h2 className={interior.heading}>Missing a Link?</h2>
          <p className="text-slate-400 text-lg max-w-md leading-relaxed">
            Let us know and we&apos;ll add it to the directory.
          </p>
          <Link
            href="/contact"
            className={`${interior.action} mt-4`}
          >
            Contact Us
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/></svg>
          </Link>
        </div>
      </section>

    </>
  );
}
