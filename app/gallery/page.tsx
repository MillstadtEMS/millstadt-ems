import type { Metadata } from "next";
import { PublicPageHero } from "@/components/site/PublicChrome";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";
import GalleryGrid from "./GalleryGrid";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description:
    "Photos from Millstadt Ambulance Service — our crew, our units, and our community.",
};

export const dynamic = "force-dynamic";

export default function GalleryPage() {
  return (
    <>
      <PublicPageHero
        eyebrow="Millstadt Ambulance Service"
        title="Photo gallery"
        description="From our earliest crews to school visits and nights at the station, see Millstadt through the eyes of our team."
      />
      <section className="bg-[#040d1a] py-8" aria-label="Millstadt EMS photos">
        <div className="wrap">
          <GalleryGrid initialWinter={getSeasonalThemePublicConfig().initialTheme === "winter"} />
        </div>
      </section>
    </>
  );
}
