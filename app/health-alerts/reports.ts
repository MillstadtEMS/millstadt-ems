import type { HealthBoard, HealthFeed, HealthItem } from "@/lib/health-alerts";

export const products = [
  { id: "drug", label: "Medicines" },
  { id: "device", label: "Devices" },
  { id: "food", label: "Food" },
  { id: "shortages", label: "Drug shortages" },
] as const;
export type Product = (typeof products)[number]["id"];
export type Filter = Product | "all";
export const isProduct = (feed: HealthFeed) => products.some(({ id }) => feed.id === id);

export function officialLink(value: string) {
  try {
    const url = new URL(value);
    const trusted = /(^|\.)(fda\.gov|cdc\.gov|hhs\.gov|healthdata\.gov|cms\.gov|who\.int)$/i;
    if (url.protocol === "https:" && !url.username && !url.password && !url.port && trusted.test(url.hostname)) {
      return url.href;
    }
  } catch { /* Keep the record readable without an unsafe or malformed link. */ }
}

const text = (value: unknown) => typeof value === "string";
const isItem = (item: HealthItem) => item && item.title && [
  item.title, item.date, item.detail, item.firm, item.classification, item.codes, item.reference, item.status, item.url,
].every(text);

export function parseBoard(value: HealthBoard): HealthBoard {
  if (!value || !Number.isFinite(Date.parse(value.checked)) || !Array.isArray(value.feeds)) throw Error("Invalid health reports");
  const feeds = value.feeds.filter(feed => feed && feed.id && feed.title &&
    [feed.id, feed.title, feed.agency, feed.source, feed.note, feed.checked, feed.updated].every(text) &&
    ["available", "partial", "unavailable", "stale"].includes(feed.state) && Array.isArray(feed.items)
  ).map(feed => {
    const items = feed.state === "unavailable" ? [] : feed.items.filter(isItem);
    if (feed.state === "available" && items.length < feed.items.length) {
      return { ...feed, state: "partial" as const, items };
    }
    return { ...feed, items };
  });
  if (!feeds.length) throw Error("No health reports");
  return { checked: value.checked, feeds };
}

const normalize = (value: string) => value.toLowerCase().replace(/[-–—]/g, "");
export function productMatches(feeds: HealthFeed[], filter: Filter, query: string) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return feeds.flatMap(feed => {
    const category = products.find(product => product.id === feed.id);
    if (!category || feed.state === "unavailable" ||
        (filter === "all" ? feed.id === "shortages" : filter !== feed.id)) return [];
    return feed.items.filter(item => {
      if (!terms.length) return true;
      const text = normalize([item.title, item.codes, item.firm, item.reference, feed.id === "shortages" ? item.detail : ""].join(" "));
      return terms.every(term => text.includes(term));
    }).map(item => ({ category, feed, item }));
  }).sort((a, b) => b.item.date.localeCompare(a.item.date));
}
