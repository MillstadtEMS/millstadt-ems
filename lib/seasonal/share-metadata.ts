import type { Metadata } from "next";
import { chicagoDateTimeKey, getSeasonalThemePublicConfig, type SeasonalThemeId } from "./themes";

const site = "https://www.millstadtems.org/images/";
const cards = {
  site: {
    normal: {
      url: site + "millstadt-ems/logo.png",
      width: 1417, height: 1417, type: "image/png", alt: "Millstadt Ambulance Service",
    },
    file: "share-millstadt.jpg",
    alt: "Christmas in Millstadt, with the village landmarks and Millstadt EMS ambulances.",
  },
  financial: {
    normal: {
      url: site + "financial-transparency/millstadt-ems-financial-transparency.png",
      width: 1536, height: 1024, type: "image/png", alt: "Millstadt EMS Financial Transparency",
    },
    file: "share-financial-transparency.jpg",
    alt: "Millstadt EMS Financial Transparency, with the agency emblem and Christmas greenery.",
  },
} as const;
type Page = keyof typeof cards;

export function shareImage(page: Page, theme: SeasonalThemeId, now: Date) {
  const card = cards[page];
  if (theme !== "winter") return card.normal;
  const localDate = chicagoDateTimeKey(now);
  const seasonYear = Number(localDate.slice(0, 4)) - (localDate.slice(5, 7) === "01" ? 1 : 0);
  return {
    url: `${site}winter/${card.file}?season=${seasonYear}&art=3`,
    width: 1200, height: 630, type: "image/jpeg", alt: card.alt,
  };
}

export function withWinterShareCard(normal: Metadata, page: Page = "site", now = new Date()): Metadata {
  const theme = getSeasonalThemePublicConfig(now).initialTheme;
  if (theme !== "winter" && normal.openGraph?.images) return normal;
  const image = shareImage(page, theme, now);
  // Omitting a shared title and description lets Next inherit the leaf page's
  // final title/description. Preserve explicitly authored social text as well.
  return {
    ...normal,
    openGraph: { type: "website", siteName: "Millstadt Ambulance Service", ...normal.openGraph, images: [image] },
    twitter: { ...normal.twitter, card: "summary_large_image", images: [image] },
  };
}

// Update existing tags in place on a season change. Pages with no shared
// social card (e.g. employee tools) must stay opted out. No image is fetched.
export function syncShareImage(doc: Document, theme: SeasonalThemeId, now: Date) {
  const src = doc.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content;
  if (!src) return;
  const page = (Object.keys(cards) as Page[]).find(key =>
    src === cards[key].normal.url || src.startsWith(site + "winter/" + cards[key].file + "?"),
  );
  if (!page) return;
  const image = shareImage(page, theme, now);
  if (src === image.url) return;
  for (const [field, value] of Object.entries(image)) {
    const suffix = field === "url" ? "" : ":" + field;
    const selector = `meta[property="og:image${suffix}"],meta[name="twitter:image${suffix}"]`;
    doc.querySelectorAll<HTMLMetaElement>(selector).forEach(tag => { tag.content = String(value); });
  }
}
