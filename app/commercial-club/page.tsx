"use client";

import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import MonthlyDocuments from "@/app/commercial-club/MonthlyDocuments";
import SectionDivider from "@/components/SectionDivider";

export default function CommercialClubPage() {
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
          <MonthlyDocuments source="commercial-club" />
        </div>
      </section>
      </>
  );
}
