import interior from "@/components/site/Interior.module.css";
import type { Metadata } from "next";
import Link from "next/link";
import EmsTaxCalculator from "@/components/EmsTaxCalculator";
import EmsReferendumFacts from "@/components/EmsReferendumFacts";
import { PublicPageHero } from "@/components/site/PublicChrome";
import { hasElectionReviewSession, requireElectionAccess } from "@/lib/election-review";
import LockElectionReview from "@/components/LockElectionReview";

export const metadata: Metadata = {
  openGraph: null,
  twitter: null,
  title: "EMS Tax Calculator",
  robots: { index: false, follow: false },
  description: "Estimate the planned 0.30% ESD levy and the existing ambulance levy offset for your fire tax district. Understand home value, EAV and exemptions.",
};

export default async function EmsTaxCalculatorPage() {
  await requireElectionAccess("/ems-tax-calculator");
  const reviewing = await hasElectionReviewSession();
  return (
    <>
      <LockElectionReview privateReview={reviewing} />
      <PublicPageHero
        title="EMS Tax"
        accent="Calculator"
        description={<>Estimate the change to the planned <strong>0.30%</strong> ESD rate using your fire tax district and property value.</>}
      />
      <nav className={`wrap ${interior.navigation}`} aria-label="Calculator page sections">
        <Link href="/">← Back to homepage</Link>
        {reviewing && <>
          <a href="#referendum-facts">Referendum facts</a>
          <a href="#service-continuity">Funding &amp; service</a>
          <a href="#flyer-review">Flyer comparison</a>
        </>}
      </nav>
      <EmsTaxCalculator />
      {reviewing && <EmsReferendumFacts />}
    </>
  );
}
