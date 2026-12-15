import { Phone } from "lucide-react";
import { PublicPageHero } from "@/components/site/PublicChrome";
import styles from "@/components/site/PublicChrome.module.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Request Run Number",
  description: "Request your EMS incident run number from Millstadt Ambulance Service to complete online bill payment through EMSMC Secure Pay.",
};

export default function RunNumberPage() {
  return (
    <>
      <PublicPageHero
        eyebrow="Patient services"
        title="Request a run number"
        description="EMSMC Secure Pay may ask for the run number from your ambulance call. Call the station so an authorized staff member can verify your identity and provide the number."
        actions={
          <>
            <a href="tel:6184761201" className={styles.primary}>
              <Phone size={18} aria-hidden /> Call (618) 476-1201
            </a>
            <Link href="/billing" className={styles.secondary}>Return to billing</Link>
          </>
        }
      />
      <section className={`${styles.section} bg-[#040d1a]`}>
        <div className="wrap grid gap-2 lg:grid-cols-[1fr_2fr] lg:gap-8 lg:items-baseline">
          <div>
            <p className={styles.label}>Patient privacy</p>
            <h2>Identity verification by phone</h2>
          </div>
          <p>For your privacy, this website does not collect patient names, dates of birth, dates of service or authorization documents for run number requests.</p>
        </div>
      </section>
    </>
  );
}
