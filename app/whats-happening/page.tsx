import type { Metadata } from "next";
import { PublicActionCard, PublicPageHero } from "@/components/site/PublicChrome";
import type { SiteIconName } from "@/components/site/SiteIcon";
import { hasPublicMinutes } from "@/lib/board/governance";

export const metadata: Metadata = {
  title: "What's Happening in Millstadt",
  description: "Millstadt events, Senior Center updates, Commercial Club news, and community notices.",
};

export const dynamic = "force-dynamic";

const cards = [
  {
    href: "/events",
    icon: "calendar",
    title: "Events Calendar",
    desc: "Upcoming community events, public appearances, and local happenings around Millstadt.",
    tone: "blue",
    label: "View Calendar",
  },
  {
    href: "/games",
    icon: "ambulance",
    title: "EMS Arcade",
    desc: "Play a round with the Millstadt EMS crew on your phone, tablet or computer.",
    tone: "gold",
    label: "Play Games",
  },
  {
    href: "/epi-route",
    icon: "ambulance",
    title: "Epi Route",
    desc: "Ride through Millstadt and learn to recognize a serious allergic reaction after a bee sting.",
    tone: "blue",
    label: "Play Epi Route",
  },
  {
    href: "/kids-club",
    icon: "ambulance",
    title: "Kids Club",
    desc: "Monthly safety activities, games, and our own Millstadt EMS coloring pages for kids.",
    tone: "cyan",
    label: "Enter Kids Club",
  },
  {
    href: "/senior-center",
    icon: "home",
    title: "Senior Center",
    desc: "Monthly menus, activity schedules, and newsletters from the Millstadt Senior Center.",
    tone: "gold",
    label: "Visit Senior Center",
  },
  {
    href: "/commercial-club",
    icon: "newspaper",
    title: "Commercial Club",
    desc: "The latest newsletter and news from the Millstadt Commercial Club.",
    tone: "green",
    label: "Read Newsletter",
  },
  {
    href: "/bulletin",
    icon: "pin",
    title: "Bulletin Board",
    desc: "Posts and updates from Millstadt Ambulance Service.",
    tone: "purple",
    label: "View Posts",
  },
  {
    href: "/news",
    icon: "newspaper",
    title: "Millstadt News",
    desc: "Latest stories and headlines pulled directly from millstadtnews.com.",
    tone: "red",
    label: "Read News",
  },
  {
    href: "/ecg-challenge",
    icon: "heartbeat",
    title: "Public ECG Challenge",
    desc: "A separate rhythm-pattern challenge for clinicians, students, and medically knowledgeable visitors.",
    tone: "blue",
    label: "Try Challenge",
  },
] satisfies {
  href: string;
  icon: SiteIconName;
  title: string;
  desc: string;
  tone: "blue" | "gold" | "cyan" | "green" | "purple" | "red";
  label: string;
}[];

export default async function WhatsHappeningPage() {
  // A board records outage should not interrupt access to the other community resources.
  const showBoardMinutes = await hasPublicMinutes().catch(() => false);
  const visibleCards = showBoardMinutes
    ? [
        ...cards,
        {
          href: "/board-minutes",
          icon: "newspaper" as SiteIconName,
          title: "EMS Board Minutes",
          desc: "Meeting minutes shared by the Millstadt EMS Board.",
          tone: "blue" as const,
          label: "Read Minutes",
        },
      ]
    : cards;

  return (
    <>
      <PublicPageHero
        eyebrow="Community Hub"
        title="What's Happening"
        accent="in Millstadt"
        description="Events, Kids Club, senior resources, agency notices, and local news."
      />

      <section className="py-7 md:py-10 bg-[#040d1a]">
        <div className="wrap">
          <div className="mems-action-grid">
            {visibleCards.map(card => (
              <PublicActionCard
                key={card.href}
                href={card.href}
                title={card.title}
                description={card.desc}
                label={card.label}
                icon={card.icon}
                tone={card.tone}
              />
            ))}
          </div>
        </div>
      </section>
      </>
  );
}
