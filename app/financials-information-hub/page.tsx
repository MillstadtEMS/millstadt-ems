import { cache } from "react";
import { notFound } from "next/navigation";
import { currentAdmin } from "@/lib/admin/auth";
import { readFinancialVisibility } from "@/lib/financial-visibility";
import type { Metadata } from "next";
import { withWinterShareCard } from "@/lib/seasonal/share-metadata";
import { HUB_TITLE } from "@/lib/financials-hub/types";
import { publicFinancialDocumentLibrary } from "@/lib/financials-hub/public-library";
import PublicDocumentLibrary from "./PublicDocumentLibrary";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const description =
  "View, download, enlarge, and print Millstadt EMS financial records and public disclosure documents.";
const shareTitle = "Millstadt EMS Financial Transparency";
const shareImage = {
  url: "https://www.millstadtems.org/images/financial-transparency/millstadt-ems-financial-transparency.png",
  width: 1536,
  height: 1024,
  alt: shareTitle,
};

const normalMetadata: Metadata = {
  title: HUB_TITLE,
  description,
  alternates: {
    canonical: "https://www.millstadtems.org/financials-information-hub",
  },
  openGraph: {
    type: "website",
    url: "https://www.millstadtems.org/financials-information-hub",
    title: shareTitle,
    description,
    siteName: "Millstadt Ambulance Service",
    images: [{ ...shareImage, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description,
    images: [shareImage],
  },
  manifest: "/financial-information.webmanifest",
  robots: { index: true, follow: true },
};

// Check the authoritative flag on every direct visit. Hidden pages do not
// expose the document listing or financial preview metadata to visitors.
const published = cache(async () => {
  try { return await readFinancialVisibility(); } catch { return false; }
});

export async function generateMetadata(): Promise<Metadata> {
  if (!await published()) return { title: "Millstadt EMS", robots: { index: false, follow: false, noarchive: true } };
  return withWinterShareCard(normalMetadata, "financial");
}

export default async function FinancialsInformationHubPage() {
  if (!await published()) {
    const admin = await currentAdmin();
    if (!admin || admin.mustChangePassword) notFound();
  }
  return (
    <PublicDocumentLibrary
      documents={publicFinancialDocumentLibrary()}
    />
  );
}
