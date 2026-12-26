// Match the category and the complete item name. Never rely on the current
// sort order, a similar spelling or a guessed identifier from a custom row.
type Source = {category:string; section:"Illinois"|"SWIL"; name:string; id:string};
type Row = {categorySlug?:string; name:string; location?:string|null};
const key = (slug:string|undefined, name:string) => JSON.stringify([slug,name.trim().replace(/\s+/g," ")]);
const path = "/inventory/m3935/viewer/index.html#";
export function inspectionLinks(refs: Source[]) {
  const index = new Map<string,string>();
  const sections = new Map<string,string>();
  for (const row of refs) {
    if (!/^st_[a-z0-9_]+$/.test(row.id) || !["Illinois","SWIL"].includes(row.section)) continue;
    const k = key(row.category, row.name);
    index.set(k, index.has(k) ? "unmatched" : row.id);
    sections.set(row.category, row.section);
  }
  return {
    item(row:Row) {
      const section = row.categorySlug && sections.get(row.categorySlug);
      const exact = section && (!row.location || row.location === section)
        ? index.get(key(row.categorySlug,row.name)) : null;
      return path + "locate-" + (exact ?? "unmatched");
    },
    section(slug:string) {
      const section = sections.get(slug);
      return section ? { name:section, href:path+section.toLowerCase() } : null;
    },
  };
}
