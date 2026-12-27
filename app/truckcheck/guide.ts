import { siteRelease } from "@/lib/inventory/m3935-host";
import { sql } from "@/lib/neon";

export type GuideItem = {
  id: string;
  name: string;
  location: string;
  flag: string;
};

// Called from the server page only after checking the named crew and truck sessions.
// Select only searchable fields from the verified sheet. Never ship the whole private template.
export async function getTruckGuide(): Promise<GuideItem[]> {
  try {
    const release = await siteRelease((query, ...values) => sql()(query, ...values), "session");
    const items: GuideItem[] = [];
    for (const row of release.catalog.values()) {
      if (row.hold || !/^[a-zA-Z0-9_-]+$/.test(row.id)) continue;
      const info = row as typeof row & { area?: string; path?: string; flag?: string; restricted?: boolean };
      const { area, path = "", flag = "" } = info;
      if (info.restricted || typeof area !== "string" || !area.trim() ||
          typeof path !== "string" || typeof flag !== "string") continue;
      if (/location unknown|withheld|restricted|narcotic|controlled substance/i.test([area, path, row.name, flag].join(" "))) continue;
      items.push({ id: row.id, name: row.name, location: [area, path].filter(Boolean).join(" · "), flag });
    }
    return items;
  } catch {
    // The physical check must remain usable if the independent training release is offline.
    return [];
  }
}
