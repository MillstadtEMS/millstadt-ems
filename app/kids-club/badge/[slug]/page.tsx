import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";
import PrintPageButton from "@/components/kids/PrintPageButton";
import { BADGES, KIDS_ACTIVITIES } from "@/lib/kids/activities";
import { arcadeAward } from "@/lib/kids/games";
import MissionArt from "../../activities/MissionArt";
import s from "./award.module.css";

function badgeSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const allBadges = Array.from(new Set([...BADGES, ...KIDS_ACTIVITIES.map(a => a.badge), arcadeAward]));

export function generateStaticParams() {
  return allBadges.map(badge => ({ slug: badgeSlug(badge) }));
}

export default async function PrintableBadgePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const badge = allBadges.find(b => badgeSlug(b) === slug);
  if (!badge) notFound();

  const activity = KIDS_ACTIVITIES.find(a => a.badge === badge);
  const arcade = badge === arcadeAward;
  return (
    <div className={s.award}>
      <div className={s.buttons + " print-hide"}>
        <Link href={arcade ? "/kids-club/games" : "/kids-club/activities#badges"}>
          <ArrowLeft size={19} aria-hidden />{arcade ? "Games" : "Badges"}
        </Link>
        <PrintPageButton label="Print certificate" />
      </div>
      <article className={s.paper}>
        <div className={s.brand}>Millstadt EMS Kids Club</div>
        <div className={s.stars} aria-hidden>
          {[0,1,2,3,4,5].map(i => <Star key={i} size={26} fill="#ffcf26" />)}
        </div>
        <h1>Certificate of Achievement</h1>
        <div className={s.line}>Write your name here</div>
        <p>has earned the badge</p>
        <h2>{badge}</h2>
        <div className={s.seal}>
          {activity ? <MissionArt id={activity.id} /> : <Image src="/kids-club/rescue-crew.webp" alt="" width={330} height={220} unoptimized />}
        </div>
        {activity && <p>For completing <b>{activity.title}</b></p>}
        {arcade && <p>For earning a star in all six Kids Club games.</p>}
        <strong>Way to go, rescue crew!</strong>
        <div className={s.sign}><span>Grown-up signature</span><span>Date</span></div>
      </article>
    </div>
  );
}
