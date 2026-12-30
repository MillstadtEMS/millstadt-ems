import { canPreviewDrafts } from "@/lib/admin/preview-access";
import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, Ambulance, CalendarDays, GraduationCap, Heart, FileText, CreditCard, MapPin, UsersRound } from "lucide-react";
import styles from "./home.module.css";
import HolidayOverlay from "@/components/HolidayOverlay";
import SeasonalVillage, { SeasonalShorts } from "@/components/SeasonalVillage";
import HeroCarousel from "@/components/HeroCarousel";
import CallVolumeCounter from "@/components/CallVolumeCounter";
import TopCallCategories from "@/components/TopCallCategories";
import DistrictMapStat from "@/components/DistrictMapStat";
import PublicStatsSummary from "@/components/PublicStatsSummary";
import SectionDivider from "@/components/SectionDivider";
import SerenityPrayer from "@/components/SerenityPrayer";
import { getContent } from "@/lib/db";

// Always SSR so ?preview=ve shows fresh draft content
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const isPreview = await canPreviewDrafts(params?.preview);

  const [
    eyebrow,
    titleLine1, titleLine2, titleLine3,
    subtitle, subtitle2,
    primaryBtnText, primaryBtnHref,
    secondaryBtnText, secondaryBtnHref,
    stat0Num, stat0Label,
    stat1Num, stat1Label,
    stat2Num, stat2Label,
    stat3Num, stat3Label,
  ] = await Promise.all([
    getContent("homepage.hero.eyebrow",          "Millstadt, Illinois · Est. 1980",             isPreview),
    getContent("homepage.hero.title.line1",       "Millstadt",                                   isPreview),
    getContent("homepage.hero.title.line2",       "Ambulance",                                   isPreview),
    getContent("homepage.hero.title.line3",       "Service",                                     isPreview),
    getContent("homepage.hero.subtitle",          "Advanced life support for Millstadt and our neighbors.", isPreview),
    getContent("homepage.hero.subtitle2",         "Here 24 hours a day, every day.",                  isPreview),
    getContent("homepage.hero.primaryBtn.text",   "Pay Your Bill",                               isPreview),
    getContent("homepage.hero.primaryBtn.href",   "https://emsecurepay.emsbilling.com/",         isPreview),
    getContent("homepage.hero.secondaryBtn.text", "Donate",                                      isPreview),
    getContent("homepage.hero.secondaryBtn.href", "/donate",                                     isPreview),
    getContent("homepage.stats.0.num",   "1980",               isPreview),
    getContent("homepage.stats.0.label", "Established",        isPreview),
    getContent("homepage.stats.1.num",   "ALS / BLS",          isPreview),
    getContent("homepage.stats.1.label", "Level of Care",      isPreview),
    getContent("homepage.stats.2.num",   "24 / 7",             isPreview),
    getContent("homepage.stats.2.label", "Emergency Response", isPreview),
    getContent("homepage.stats.3.num",   "Millstadt",          isPreview),
    getContent("homepage.stats.3.label", "District",           isPreview),
  ]);

  const shortcuts = [
    { href: "/forms", title: "Forms & requests", icon: FileText },
    { href: "/careers", title: "Join our team", icon: UsersRound },
    { href: "/community-education", title: "Community education", icon: GraduationCap },
    { href: "/contact", title: "Contact us", icon: MapPin },
  ];

  return (
    <>
      <section className={styles.cover} data-agency-cover="" aria-labelledby="agency-name">
        <HeroCarousel />
        <HolidayOverlay />
        <div className={`wrap hero-content ${styles.intro}`}>
          <div className={styles.kicker}>{eyebrow}</div>
          <h1 id="agency-name">{titleLine1} <br /><span>{titleLine2}</span>{" "}<span className={styles.lastLine}>{titleLine3}</span></h1>
          <p>{subtitle} <br />{subtitle2}</p>
          <div className={styles.heroLinks} data-no-trinkets="">
            <div className={styles.actions}>
              <a href={primaryBtnHref} target="_blank" rel="noopener noreferrer">
                <CreditCard size={19} aria-hidden />{primaryBtnText}<ArrowUpRight size={16} aria-hidden />
              </a>
              <Link href={secondaryBtnHref}><Heart size={18} aria-hidden />{secondaryBtnText}</Link>
            </div>
            <div className={styles.transparency}>
              <Link
              href="/financials-information-hub"
              className="group mt-5 flex items-center justify-center rounded-2xl px-2 py-1 transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b429]"
              aria-label="Open Financial Transparency"
            >
              <Image
                src="/images/financial-transparency/millstadt-ems-financial-transparency.png"
                alt="Millstadt EMS Financial Transparency"
                width={255}
                height={170}
                className="h-auto w-[230px] drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)] transition group-hover:drop-shadow-[0_8px_22px_rgba(240,180,41,0.3)]"
              />
            </Link>
              <span aria-hidden="true">Financial Transparency <ArrowRight size={17} /></span>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Frequently requested services" className={styles.shortcuts}>
        <div className="wrap">
          {shortcuts.map(({ href, title, icon: Icon }) => (
            <Link key={href} href={href}><Icon size={23} strokeWidth={1.75} aria-hidden />{title}<ArrowRight size={17} aria-hidden /></Link>
          ))}
          <div className={styles.gameLinks}>
            <Link className={styles.gamesTab} href="/games" prefetch={false}>
              <svg width="52" height="40" viewBox="0 0 52 40" fill="none" aria-hidden>
                <path fill="#ffc955" d="M4 3h2v3h3v2H6v3H4V8H1V6h3zm42 22h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>
                <g transform="rotate(-10 26 20)" stroke="#0b182b" strokeWidth="2" strokeLinejoin="round">
                  <path fill="#6ec4d4" d="M15 11h22q6 0 8 7l3 12q1 10-8 7l-7-6H19l-7 6q-9 3-8-7l3-12q2-7 8-7Z"/>
                  <path fill="#f5fbff" d="M15 8h22q6 0 8 7l3 12q1 10-8 7l-7-6H19l-7 6q-9 3-8-7l3-12q2-7 8-7Z"/>
                  <path fill="#11273e" stroke="none" d="M15 12h4v4h4v4h-4v4h-4v-4h-4v-4h4Z"/>
                  <circle cx="33" cy="20.5" r="2.7" fill="#10df9c" strokeWidth="1.5"/>
                  <circle cx="39" cy="15.5" r="2.7" fill="#ff674e" strokeWidth="1.5"/>
                  <path stroke="#037675" strokeWidth="1.5" d="M22 23h2l1-3 2 5 1-2h2"/>
                </g>
                <path fill="#60f3bb" d="M44 0h2v3h3v2h-3v3h-2V5h-3V3h3Z"/>
              </svg>
              <span>All games</span>
            </Link>
            <Link className={styles.leadTab} href="/games/lead-ii" prefetch={false} aria-label="Play Lead II">
              <Activity size={21} aria-hidden />
              <span>Lead II</span>
            </Link>
          </div>
        </div>
      </nav>

      <SeasonalShorts />

      <section aria-label="Millstadt EMS at a glance" className={styles.numbers}>
        <div className={`wrap hero-bottom ${styles.facts}`}>
          {[
            { num: stat0Num, label: stat0Label },
            { num: stat1Num, label: stat1Label },
            { num: stat2Num, label: stat2Label },
          ].map((stat, i) => (
            <div key={i}><div>{stat.num}</div><div>{stat.label}</div></div>
          ))}
          <DistrictMapStat num={stat3Num} label={stat3Label} />
        </div>
        <div className={`wrap ${styles.reporting}`}>
          <div className="hero-middle">
            <CallVolumeCounter />
            <TopCallCategories />
          </div>
          <PublicStatsSummary />
        </div>
      </section>

      <SeasonalVillage />
      <SectionDivider />

      <section className={`wrap ${styles.spread}`} aria-labelledby="about-us">
        <div className={styles.portrait}>
          <Image src="/images/millstadt-ems/fair.jpg" alt="Millstadt crew members in front of the black and yellow ambulance" fill sizes="(max-width: 760px) 100vw, 50vw" />
        </div>
        <div className={styles.copy}>
          <div className={styles.kicker}>Since 1980</div>
          <h2 id="about-us">Meet your local EMS crew</h2>
          <p>Millstadt Ambulance Service has served this community since 1980. Get to know the people who answer the call and see the ambulances they take out on the road.</p>
          <div className={styles.textLinks}>
            <Link href="/about">Who we are <ArrowRight /></Link>
            <Link href="/fleet">Our fleet <ArrowRight /></Link>
          </div>
          <div className={styles.directory}>
            <Link href="/careers/apply"><UsersRound />Apply to join the team<ArrowRight /></Link>
            <Link href="/forms/ride-along"><Ambulance />Request a ride-along<ArrowRight /></Link>
          </div>
        </div>
      </section>

      <section className={styles.community} aria-labelledby="community">
        <div className={`wrap ${styles.spread}`}>
          <div className={styles.copy}>
            <div className={styles.kicker}>In the community</div>
            <h2 id="community">Bring EMS to your school or event</h2>
            <p>Invite our crew for a classroom visit, an ambulance tour or a safety demonstration. Families can find activities to try at home in Kids Club.</p>
            <div className={styles.textLinks}>
              <Link href="/forms/event-request">Request a visit <ArrowRight /></Link>
              <Link href="/events"><CalendarDays />Events calendar</Link>
            </div>
          </div>
          <div className={styles.portrait}>
            <Image src="/images/millstadt-ems/community33.jpg" alt="A Millstadt EMS crew member showing students the ambulance" fill sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
        </div>
        <div className="wrap">
          <Link href="/kids-club" className={styles.kids}>
            <Image src="/kids-club/kids-club-home.png" alt="" width={86} height={86} sizes="86px" />
            <div><h3>Millstadt EMS Kids Club</h3><p>Safety games, coloring pages and monthly activities for families.</p></div>
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </section>

      <SectionDivider />
      <section className={`wrap ${styles.support}`} aria-label="Support and public information">
        <div className={styles.copy}>
          <div className={styles.kicker}>Support Millstadt EMS</div>
          <h2>Help equip our crews</h2>
          <p>Your donations help pay for equipment, supplies and training for the people who respond to emergencies in our community.</p>
          <div className={styles.textLinks}>
            <Link href="/donate">Donate now <ArrowRight /></Link>
            <Link href="/contact">Contact us <ArrowRight /></Link>
          </div>
        </div>
        <div className={styles.publicInfo}>
          <Link href="/election-information">ESD election results <ArrowRight /></Link>
        </div>
      </section>
      <SerenityPrayer />
    </>
  );
}
