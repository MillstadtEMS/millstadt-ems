import { canPreviewDrafts } from "@/lib/admin/preview-access";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { PublicPageHero } from "@/components/site/PublicChrome";
import styles from "@/components/site/PublicChrome.module.css";
import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join the Millstadt Ambulance Service team. We are hiring EMTs, Paramedics, Critical Care Paramedics, and advanced prehospital providers.",
};

const positions = [
  {
    title: "EMT — Emergency Medical Technician",
    badge: "BLS",
    description:
      "EMTs are the backbone of our operation. You'll respond to 911 calls across our service area, deliver high-quality basic life support, and work alongside ALS providers on advanced calls.",
    responsibilities: [
      "Respond to 911 calls and provide BLS patient assessment and care",
      "Perform CPR, airway management, hemorrhage control, splinting, and patient packaging",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, hospital staff, and the public",
      "Support ALS providers during advanced calls",
    ],
    requirements: [
      "Current Illinois EMT license in good standing",
      "Current BLS certification",
      "Valid Illinois driver's license with clean driving record",
      "Ability to lift and carry up to 125 lbs with a partner",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
  {
    title: "Paramedic",
    badge: "ALS",
    description:
      "Paramedics at Millstadt EMS work in a progressive, physician-directed clinical environment under Dr. Leo Hsu. You'll handle 911 responses and interfacility transports with a high degree of clinical autonomy.",
    responsibilities: [
      "Respond to 911 calls and perform ALS assessment and care within scope",
      "Perform interfacility and critical care transports as assigned",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, medical control, hospital staff, and the public",
      "Maintain all required licensure, certifications, and continuing education",
    ],
    requirements: [
      "Current Illinois Paramedic license in good standing",
      "Current BLS, ACLS, and ITLS/PHTLS certifications",
      "Minimum 1 year of ALS field experience preferred",
      "Valid Illinois driver's license with clean driving record",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
  {
    title: "Critical Care Paramedic",
    badge: "CCP",
    description:
      "CCPs manage complex interfacility transports and high-acuity 911 calls requiring skills beyond the standard ALS scope — ventilator management, vasoactive infusions, and advanced monitoring.",
    responsibilities: [
      "Respond to 911 calls and perform care within critical care paramedic scope",
      "Manage high-acuity interfacility transports including vented and drip-dependent patients",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, medical control, hospital staff, and the public",
      "Maintain all required licensure, certifications, and continuing education",
    ],
    requirements: [
      "Current Illinois Paramedic license in good standing",
      "FP-C or CCP-C certification required",
      "Current BLS, ACLS, PALS, and ITLS/PHTLS certifications",
      "Minimum 3 years of ALS field experience",
      "Demonstrated proficiency with ventilator management and vasoactive infusions",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
  {
    title: "Prehospital Registered Nurse",
    badge: "PHRN",
    description:
      "PHRNs bring acute and critical care nursing expertise to the prehospital environment. You'll apply your clinical background to 911 responses and interfacility transports under the direction of Dr. Leo Hsu.",
    responsibilities: [
      "Respond to 911 calls and perform care within PHRN scope of practice",
      "Perform interfacility and critical care transports as assigned",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, medical control, hospital staff, and the public",
      "Maintain all required licensure, certifications, and continuing education",
    ],
    requirements: [
      "Current Illinois RN license in good standing",
      "Current BLS, ACLS, and PALS certifications",
      "Minimum 2 years of critical care, emergency, or flight nursing experience",
      "CFRN, CCRN, CEN, or equivalent specialty certification preferred",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
  {
    title: "Advanced Practice Prehospital RN",
    badge: "APHRN",
    description:
      "APHRNs operate at the intersection of advanced practice nursing and prehospital medicine, bringing expanded clinical scope to both emergency calls and interfacility transports.",
    responsibilities: [
      "Respond to 911 calls and perform care within APRN scope of practice",
      "Perform interfacility and critical care transports as assigned",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, medical control, hospital staff, and the public",
      "Maintain all required licensure, certifications, and continuing education",
    ],
    requirements: [
      "Current Illinois APRN license (NP) in good standing",
      "Current BLS, ACLS, and PALS certifications",
      "Emergency or critical care specialty background strongly preferred",
      "DEA license required if prescriptive authority will be utilized",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
  {
    title: "Prehospital Physician Assistant",
    badge: "PHPA",
    description:
      "PHPAs extend physician-level clinical decision-making into the field. You'll manage high-acuity patients in collaboration with medical control and contribute to a clinically advanced EMS system.",
    responsibilities: [
      "Respond to 911 calls and perform care within PA scope of practice",
      "Perform interfacility and critical care transports as assigned",
      "Operate and assist in operating emergency vehicles",
      "Complete accurate patient care reports (PCRs) for every call",
      "Maintain unit readiness — equipment checks, cleaning, and restocking",
      "Communicate with dispatch, medical control, hospital staff, and the public",
      "Maintain all required licensure, certifications, and continuing education",
    ],
    requirements: [
      "Current Illinois PA license in good standing",
      "Current BLS, ACLS, and PALS certifications",
      "Emergency medicine or critical care background preferred",
      "DEA license required if prescriptive authority will be utilized",
      "Good standing within the Southwestern Illinois EMS System or reciprocity required",
    ],
  },
];

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [pageTitle, subtitle] = await Promise.all([
    getContent("careers.header.title", "Careers at Millstadt EMS", isPreview),
    getContent("careers.header.subtitle", "We are always looking for dedicated prehospital providers at every level — EMT through PHPA. Millstadt EMS offers a progressive clinical environment with physician medical direction through Dr. Leo Hsu.", isPreview),
  ]);

  return (
    <>
      <PublicPageHero
        eyebrow="Join the team"
        title={pageTitle}
        description={subtitle}
        actions={
          <>
            <Link href="/careers/apply" className={styles.primary}>Apply now <ArrowRight size={18} aria-hidden /></Link>
            <a href="#positions" className={styles.secondary}>Explore positions</a>
          </>
        }
        photo={
          <Image
            src="/images/millstadt-ems/heli.jpg"
            alt="Millstadt EMS providers and flight crew beside a helicopter"
            sizes="(max-width: 900px) 100vw, (max-width: 1440px) 45vw, 620px"
            fill
            loading="eager"
          />
        }
      />
      <section id="positions" className={`${styles.section} bg-[#040d1a]`}>
        <div className="wrap">
          <p className={styles.label}>Open positions</p>
          <h2>Roles and qualifications</h2>
          <div className={`${styles.rows} ${styles.positions}`}>
            {positions.map((position) => (
              <details key={position.title} className={styles.row}>
                <summary>
                  <span className={`${styles.label} w-16 shrink-0`}>{position.badge}</span>
                  <span>{position.title}</span>
                </summary>
                <div>
                  <p>{position.description}</p>
                  <div className={`${styles.columns} mt-6`}>
                    <div>
                      <h3 className={`${styles.label} mb-3`}>Responsibilities</h3>
                      <ul className={styles.list}>
                        {position.responsibilities.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3 className={`${styles.label} mb-3`}>Requirements</h3>
                      <ul className={styles.list}>
                        {position.requirements.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeDown" />
      <section className={`${styles.section} bg-[#071428]`}>
        <div className="wrap">
          <h2>Ready to apply?</h2>
          <p>We welcome applications at every provider level. Select your role on the application form.</p>
          <div className={styles.actions}>
            <Link href="/careers/apply" className={styles.primary}>Apply now <ArrowRight size={18} aria-hidden /></Link>
            <Link href="/contact" className={styles.secondary}>Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
