import type { Metadata } from "next";
import { connection } from "next/server";
import { withWinterShareCard } from "@/lib/seasonal/share-metadata";
import { siteSans } from "./fonts";
import "./globals.css";
import "./agency.css";
import "./forms-ui.css";
import { showFinancialLinks } from "@/lib/financial-visibility";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AmboScroll from "@/components/AmboScroll";
import SiteShell from "@/components/SiteShell";
import PwaRegistration from "@/components/PwaRegistration";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import PrivacyPreferences from "@/components/analytics/PrivacyPreferences";
import SeasonalThemeController from "@/components/SeasonalThemeController";
import { Suspense } from "react";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";

const normalMetadata: Metadata = {
  title: {
    default: "Millstadt Ambulance Service | Advanced Life Support",
    template: "%s | Millstadt Ambulance Service",
  },
  description:
    "Millstadt Ambulance Service provides 24/7 advanced life support and emergency medical services to Millstadt and surrounding areas in Illinois.",
  keywords: ["EMS", "ambulance", "Millstadt", "emergency medical services", "ALS", "Illinois"],
  manifest: "/manifest.json",
  // Page-specific Home Screen apps must be able to replace this icon.
  icons: { apple: "/images/millstadt-ems/pwa-icon.png" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Millstadt EMS",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  // Read the Chicago season on the initial HTML request, including bot requests.
  await connection();
  return withWinterShareCard(normalMetadata);
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The server and the first client snapshot must agree even across a deployment season.
  await connection();
  const seasonalTheme = getSeasonalThemePublicConfig();
  const showTransparency = await showFinancialLinks();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-mems-season={seasonalTheme.initialTheme}
      className={`${siteSans.variable} h-full`}
    >
      <head>
        <meta name="theme-color" content={seasonalTheme.initialTheme === "normal" ? "#000000" : "#040d1a"} />
      </head>
      <body className="min-h-full flex flex-col bg-[#040d1a] text-slate-100 antialiased overflow-x-hidden">
        <PwaRegistration />
        <AnalyticsTracker />
        <PrivacyPreferences />
        <Suspense fallback={null}>
          <SeasonalThemeController config={seasonalTheme} />
        </Suspense>
        <SiteShell
          header={<Nav showTransparency={showTransparency} />}
          footer={
            <>
              <AmboScroll enabled={process.env.ENABLE_PUBLIC_AMBULANCE_DRIVE_BY !== "false"} />
              <Footer showTransparency={showTransparency} />
            </>
          }
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
