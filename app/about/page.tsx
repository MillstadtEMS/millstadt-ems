import { canPreviewDrafts } from "@/lib/admin/preview-access";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PublicPageHero } from "@/components/site/PublicChrome";
import styles from "@/components/site/PublicChrome.module.css";
import SeasonalCrewPhoto from "@/components/SeasonalCrewPhoto";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getContent } from "@/lib/db";
import SectionDivider from "@/components/SectionDivider";
import MissionVisionValues from "./MissionVisionValues";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Who We Are",
  description:
    "Learn about Millstadt Ambulance Service — our history, mission, values, and the team providing advanced life support to Millstadt, Illinois since 1980.",
};

const values = [
  {
    label: "Excellence",
    desc: "We set high standards and bring our best to every call, every interaction, and every decision.",
  },
  {
    label: "Compassion",
    desc: "We treat every patient and family member with respect, empathy, and genuine care.",
  },
  {
    label: "Integrity",
    desc: "We do the right thing — with honesty, transparency, and professionalism in everything we do.",
  },
  {
    label: "Accountability",
    desc: "We take responsibility for our actions, learn from every experience, and hold ourselves to a high standard.",
  },
  {
    label: "Collaboration",
    desc: "We work closely with law enforcement, fire, hospitals, and community partners to provide the best care possible.",
  },
  {
    label: "Preparedness",
    desc: "We train continuously so we are always ready when the call comes.",
  },
];

const timeline = [
  { year: "1980", event: "Founded by a grassroots community effort. Began operations as a Basic Life Support service serving Millstadt and surrounding areas." },
  { year: "2013", event: "Upgraded to Advanced Life Support certification, bringing paramedic-level care directly to patients in the field." },
  { year: "2018", event: "Acquired current facility at 100 East Laurel Street, Millstadt, Illinois — a permanent home for the agency." },
  { year: "Today", event: "Serving Millstadt and surrounding areas with ALS, critical care-capable personnel, and a growing, modernizing fleet." },
];

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialWinter = getSeasonalThemePublicConfig().initialTheme === "winter";
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);

  const [headerTitle, mission, vision] = await Promise.all([
    getContent("about.header.title", "Who We Are", isPreview),
    getContent("about.mission.body", "At Millstadt EMS, our mission is to provide exceptional, compassionate, and timely emergency medical care to our diverse community. We are dedicated to advancing health and safety through highly trained professionals, cutting-edge technology, and a commitment to continuous improvement, ensuring the well-being of every person we serve.", isPreview),
    getContent("about.vision.body", "Our vision is to be a leader in pre-hospital care, setting the standard for emergency medical services through innovation, education, and collaboration. We strive to enhance the quality of life in our region by delivering the highest level of care, fostering community partnerships, and preparing for the challenges of tomorrow with excellence and integrity.", isPreview),
  ]);

  return (
    <>
      <PublicPageHero
        eyebrow="Millstadt Ambulance Service"
        title={headerTitle}
        description="Millstadt Ambulance Service has served our neighbors since 1980. Today, our paramedics, nurses, nurse practitioners and EMTs provide emergency care in Millstadt and the surrounding communities."
        actions={
          <>
            <a href="#history" className={styles.primary}>Our history <ArrowDown size={18} aria-hidden /></a>
            <Link href="/careers" className={styles.secondary}>Join our team</Link>
          </>
        }
        photo={
          <SeasonalCrewPhoto
            initialWinter={initialWinter}
            src="/images/millstadt-ems/truck1.jpg"
            alt="Millstadt EMS crew with their paramedic unit"
            fill
            loading="eager"
            sizes="(max-width: 900px) 100vw, (max-width: 1440px) 45vw, 620px"
          />
        }
      />

      <SectionDivider />
      <MissionVisionValues initialWinter={initialWinter} mission={mission} vision={vision} values={values} />
      <SectionDivider variant="fadeUp" />

      <section className={`${styles.section} bg-[#040d1a]`}>
        <div className={`wrap ${styles.columns} items-center`}>
          <div>
            <p className={styles.label}>Service area</p>
            <h2>Millstadt and beyond</h2>
            <p>Our crews cover approximately 107 square miles of southwestern Illinois, including Millstadt Township and nearby communities. Our station is about 16 miles from St. Louis, Missouri.</p>
            <p>Mutual aid agreements with neighboring communities help us respond across both rural and urban areas.</p>
            <Link className={styles.textLink} href="/fleet">Explore the fleet <ArrowRight size={18} aria-hidden /></Link>
          </div>
          <div className={styles.photo}>
            <Image
              src="/images/millstadt-ems/heli.jpg"
              alt="Ambulance and flight crews beside a helicopter"
              sizes="(max-width: 900px) 100vw, (max-width: 1440px) 45vw, 620px"
              fill
            />
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeDown" />
      <section id="history" className={`${styles.section} bg-[#071428]`}>
        <div className={`wrap ${styles.columns} items-center`}>
          <div>
            <p className={styles.label}>Our history</p>
            <h2>Built by the community</h2>
            <ol className={styles.timeline}>
              {timeline.map(({ year, event }) => (
                <li key={year} className="grid gap-1 py-4 sm:grid-cols-[5rem_1fr]">
                  <strong className={styles.label}>{year}</strong>
                  <p>{event}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[
              ["oldies1.jpg", "Black and white portrait of an early Millstadt crew"],
              ["oldies2.jpg", "Millstadt team members in orange shirts"],
              ["oldies3.jpg", "An early white ambulance with a red stripe"],
              ["oldies4.jpg", "Two Millstadt emergency units parked in the station bays"],
            ].map(([src, alt]) => (
              <div key={src} className="relative w-full aspect-[8/5] overflow-hidden rounded-md">
                <Image
                  src={`/images/millstadt-ems/${src}`}
                  alt={alt}
                  fill
                  sizes="(max-width: 900px) 50vw, (max-width: 1440px) 23vw, 310px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeUp" />
      <section className={`${styles.section} bg-[#040d1a]`}>
        <div className="wrap">
          <div className={styles.columns}>
            <div>
              <p className={styles.label}>Our team</p>
              <h2>People behind the call</h2>
              <p>Drivers, EMTs, paramedics, critical care paramedics and prehospital RNs work together to provide emergency care before patients reach the hospital.</p>
              <p>Continuing education and hands-on training keep our providers current with the latest guidelines and techniques in emergency medicine.</p>
              <Link href="/gallery" className={styles.textLink}>View the photo gallery <ArrowRight size={18} aria-hidden /></Link>
            </div>
            <div>
              <p className={styles.label}>Looking ahead</p>
              <h2>Growing with Millstadt</h2>
              <ul className={styles.list}>
                <li>Equipment upgrades and expanded advanced life support capability</li>
                <li>Higher levels of care, including critical care transport</li>
                <li>Expanded education and community training programs</li>
                <li>Stronger community partnerships and public engagement</li>
                <li>Continued investment in personnel and provider development</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["IMG_3145.jpeg", "Two crew members wearing headsets in a helicopter"],
              ["award.jpg", "Crew members holding an award beside their ambulance"],
              ["fair.jpg", "Four uniformed crew members at the fair"],
              ["pr.jpg", "Children visiting a Millstadt ambulance"],
            ].map(([src, alt]) => (
              <div key={src} className="relative w-full aspect-[4/3] overflow-hidden rounded-md">
                <Image
                  src={`/images/millstadt-ems/${src}`}
                  alt={alt}
                  fill
                  sizes="(max-width: 767px) 50vw, (max-width: 1440px) 25vw, 315px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeDown" />
      <section className={`${styles.section} bg-[#071428]`}>
        <div className="wrap">
          <h2>Join our team</h2>
          <p>All provider levels are welcome to apply online, from EMT through PHMD.</p>
          <div className={styles.actions}>
            <Link href="/careers/apply" className={styles.primary}>Apply now <ArrowRight size={18} aria-hidden /></Link>
            <Link href="/contact" className={styles.secondary}>Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
