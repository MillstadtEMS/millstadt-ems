import { canPreviewDrafts } from "@/lib/admin/preview-access";
import { Fragment } from "react";
import { ArrowDown } from "lucide-react";
import { PublicPageHero } from "@/components/site/PublicChrome";
import styles from "@/components/site/PublicChrome.module.css";
import Image from "next/image";
import type { Metadata } from "next";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Fleet",
  description:
    "Explore the Millstadt Ambulance Service fleet — advanced life support units equipped for paramedic-level care across Millstadt and surrounding areas.",
};

const units = [
  {
    id: "3935",
    badge: "Paramedic Unit",
    headline: "M3935",
    subhead: "Demers E450",
    img: "/images/millstadt-ems/IMG_7770.jpeg",
    imgAlt: "Millstadt EMS Unit 3935 — Paramedic",
    capabilities: [
      "Advanced cardiac monitoring with 12-lead ECG",
      "Transcutaneous cardiac pacing",
      "Full ALS medication and IV therapy capability",
      "IV infusion pumps and vasoactive medication support",
      "Advanced airway management with RSI guidelines",
      "Video laryngoscopy for precision airway control",
      "Hamilton T1 ventilator for critical respiratory support",
      "LUCAS device for continuous automated CPR",
      "Powered stretcher with bariatric capability",
      "Temperature-controlled medication storage (refrigerated)",
    ],
    description:
      "M3935 serves as the primary paramedic response unit for Millstadt Ambulance Service. Built on a 2025 Ford E450 Demers chassis, it represents the highest standard in advanced life support — equipped to manage cardiac, respiratory, and multi-system emergencies in the field.",
  },
  {
    id: "3926",
    badge: "ALS Upgradeable",
    headline: "M3926",
    subhead: "Demers F350",
    img: "/images/millstadt-ems/IMG_0263.jpeg",
    imgAlt: "Millstadt EMS Unit 3926",
    capabilities: [
      "Fully equipped for BLS patient care and transport",
      "ALS-upgradeable with portable paramedic equipment",
      "IV therapy and select ALS interventions when upgraded",
      "Cardiac monitoring and emergency response support",
      "Mutual aid and regional backup response capability",
      "Event standby and community coverage support",
    ],
    description:
      "M3926 serves as a versatile response unit for Millstadt Ambulance Service, supporting both daily operations and regional coverage. While it primarily operates at the basic life support (BLS) level, it is fully equipped and capable of being upgraded to advanced life support (ALS) when needed.",
  },
  {
    id: "3925",
    badge: "Reserve Unit",
    headline: "M3925",
    subhead: "Demers Sprinter Van",
    img: "/images/millstadt-ems/3925.jpg",
    imgAlt: "Millstadt EMS Unit 3925 — Reserve",
    capabilities: [
      "Event standby and community deployment ready",
      "Backup coverage during primary unit maintenance",
      "Equipped with BLS and selected ALS supplies",
      "Available for mutual aid response when needed",
    ],
    description:
      "Unit M3925 is the reserve response unit for Millstadt Ambulance Service. Maintained in ready status, it serves as backup during maintenance cycles and is available for event standby and mutual aid deployment throughout the region.",
  },
];

export default async function FleetPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);
  const [fleetTitle, fleetSubtitle] = await Promise.all([
    getContent("fleet.header.title", "The Fleet", isPreview),
    getContent("fleet.header.subtitle", "Advanced and basic life support units maintained to the highest standards — ready to respond 24 hours a day, every day of the year.", isPreview),
  ]);

  return (
    <>
      <PublicPageHero
        eyebrow="Millstadt Ambulance Service"
        title={fleetTitle}
        description={fleetSubtitle}
        actions={
          <nav aria-label="Jump to a unit" className={styles.units}>
            {units.map((unit) => (
              <a className={styles.secondary} key={unit.id} href={`#unit-${unit.id}`}>
                {unit.headline} <ArrowDown size={16} aria-hidden />
              </a>
            ))}
          </nav>
        }
      />
      {units.map((unit, index) => (
        <Fragment key={unit.id}>
          {index > 0 && <SectionDivider variant={index % 2 ? "fadeDown" : "fadeUp"} />}
          <section
            id={`unit-${unit.id}`}
            aria-labelledby={`unit-name-${unit.id}`}
            className={`${styles.section} ${index % 2 ? "bg-[#071428]" : "bg-[#040d1a]"}`}
          >
            <div className={`wrap ${styles.columns} items-start`}>
              <div className={`relative w-full aspect-[8/5] overflow-hidden rounded-lg ${index % 2 ? "min-[901px]:order-2" : ""}`}>
                <Image
                  src={unit.img}
                  alt={unit.imgAlt}
                  fill
                  sizes="(max-width: 900px) 100vw, (max-width: 1440px) 45vw, 620px"
                  loading={index === 0 ? "eager" : "lazy"}
                  className="object-cover"
                />
              </div>
              <div>
                <p className={styles.label}>{unit.badge}</p>
                <h2 id={`unit-name-${unit.id}`}>
                  {unit.headline} <span className="block mt-2 text-lg font-semibold tracking-normal text-slate-300">{unit.subhead}</span>
                </h2>
                <p>{unit.description}</p>
                <details className={`${styles.row} mt-6`}>
                  <summary>Equipment and capabilities</summary>
                  <div>
                    <ul className={styles.list}>
                      {unit.capabilities.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                </details>
              </div>
            </div>
          </section>
        </Fragment>
      ))}
    </>
  );
}
