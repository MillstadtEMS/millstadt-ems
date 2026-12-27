import type { Metadata } from "next";
import SectionDivider from "@/components/SectionDivider";
import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import HealthReports from "./HealthReports";

export const metadata: Metadata = {
  title: "Recalls & Public Health",
  description: "Search recent national FDA recall reports and drug shortages. Find public health updates from CDC, HHS and WHO.",
};

export default function HealthAlertsPage() {
  return (
    <>
      <PublicPageHero
        eyebrow="Help & Resources"
        title="Recalls & public health"
        description="Look up a product by name or lot number, check for drug shortages and review public health updates."
        actions={
          <nav className={interior.indexLinks} aria-label="Health resources">
            <a href="#products">Product search</a>
            <a href="#updates">Health updates</a>
            <a href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts" rel="noreferrer">FDA safety notices</a>
          </nav>
        }
      />
      <SectionDivider />
      <section className={`${interior.band} bg-[#040d1a]`} aria-label="National reports and health updates">
        <div className="wrap">
          <HealthReports />
        </div>
      </section>
    </>
  );
}
