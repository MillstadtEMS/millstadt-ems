import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import WeatherClient from "./WeatherClient";
import SectionDivider from "@/components/SectionDivider";

export const metadata: Metadata = {
  title: "Weather",
  description:
    "Live weather conditions, 7-day forecast, and NEXRAD radar for Millstadt, Illinois. Powered by the National Weather Service.",
};

export default function WeatherPage() {
  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="National Weather Service"
        title="Local Weather"
        description="Live conditions, forecast, and NEXRAD radar for Millstadt and St. Clair County, Illinois."
      />

      <SectionDivider />

      <WeatherClient />

    </>
  );
}
