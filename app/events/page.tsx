import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import Image from "next/image";
import SectionDivider from "@/components/SectionDivider";

export const metadata: Metadata = {
  title: "Community Events",
  description:
    "Stay up to date with Millstadt Ambulance Service community events, public appearances, safety demonstrations, and local happenings.",
};

// ── SETUP INSTRUCTIONS ──────────────────────────────────────────────────────
// 1. Go to calendar.google.com and sign in with the Millstadt EMS Google account.
// 2. Open the calendar you want to display → Settings → "Integrate calendar".
// 3. Copy the "Calendar ID" (looks like: abc123@group.calendar.google.com).
// 4. Replace YOUR_CALENDAR_ID_HERE below with that ID.
// 5. To make events public: Settings → Access permissions → check "Make available to public".
// ────────────────────────────────────────────────────────────────────────────
const GOOGLE_CALENDAR_ID = "10235a6f36b714b6c4670bc575e228e67be3024e97feb44585a33e4171fecc86@group.calendar.google.com";
const CALENDAR_EMBED_URL = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(GOOGLE_CALENDAR_ID)}&ctz=America%2FChicago&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=0&showCalendars=0&mode=MONTH&bgcolor=%23040d1a&color=%23F0B429`;

export default function EventsPage() {
  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="Community"
        title="Community Events"
        description="A live look at upcoming community events, public appearances, and local happenings in and around Millstadt."
      />

      <SectionDivider />

      {/* Calendar */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <div className="flex items-center gap-3 mb-5">
            <Image src="/images/millstadt-ems/crest.png" alt="" width={32} height={32} />
            <h2 className="text-2xl font-bold text-white">Event Calendar</h2>
          </div>

          <div className="rounded-lg border border-white/15 overflow-hidden focus-within:outline-2 focus-within:outline-[#ffcf5d]">
            <iframe
              src={CALENDAR_EMBED_URL}
              className={interior.calendar}
              width="100%"
              height="700"
              title="Millstadt EMS Community Calendar"
            />
          </div>
        </div>
      </section>
    </>
  );
}
