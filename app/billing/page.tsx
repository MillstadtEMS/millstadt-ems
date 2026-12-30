import { canPreviewDrafts } from "@/lib/admin/preview-access";
import { ArrowRight, ExternalLink, Phone } from "lucide-react";
import { PublicPageHero } from "@/components/site/PublicChrome";
import styles from "@/components/site/PublicChrome.module.css";
import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Billing Information",
  description:
    "Pay your Millstadt Ambulance Service bill securely online via EMSMC Secure Pay, or contact us for billing assistance.",
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [pageTitle, billingUrl] = await Promise.all([
    getContent("billing.header.title", "Billing Information", isPreview),
    getContent("billing.portal.url", "https://emsecurepay.emsbilling.com/", isPreview),
  ]);

  return (
    <>
      <PublicPageHero
        eyebrow="Patient services"
        title={pageTitle}
        description="EMSMC Secure Pay processes online payments for Millstadt Ambulance Service. The secure portal opens in a new tab and encrypts your payment information."
        actions={
          <>
            <a href={billingUrl} target="_blank" rel="noopener noreferrer" className={styles.primary}>
              Pay bill online <ExternalLink size={18} aria-hidden />
            </a>
            <Link href="/billing/run-number" className={styles.secondary}>Request a run number</Link>
          </>
        }
      />
      <section className={`${styles.section} bg-[#040d1a]`}>
        <div className={`wrap ${styles.columns} ${styles.billingHelp}`}>
          <div>
            <p className={styles.label}>Before you pay</p>
            <h2>Need your run number?</h2>
            <p>The payment portal may ask for the run number from your ambulance call. An authorized staff member can provide it after verifying your identity by phone.</p>
            <Link href="/billing/run-number" className={styles.textLink}>
              How to request a run number <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <div>
            <p className={styles.label}>Billing help</p>
            <h2>Questions about a bill?</h2>
            <p>Call the station for help with your account. Please keep patient and payment details out of the general contact form.</p>
            <div className={styles.actions}>
              <a href="tel:6184761201" className={styles.secondary}>
                <Phone size={18} aria-hidden /> (618) 476-1201
              </a>
              <Link href="/contact" className={styles.textLink}>Contact us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
