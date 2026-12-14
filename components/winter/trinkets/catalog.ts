export type Trinket = {
  slug: string;
  name: string;
  /** Size of the trimmed WebP. */
  w: number;
  h: number;
  /** Share of the height that shows when it peeks over a top edge. */
  peek: number;
  /** Which way the face points: -1 left, 1 right, 0 toward the viewer. */
  face: -1 | 0 | 1;
  /** Share of the width that shows when it leans out from behind a side edge. */
  side?: number;
  /** Share of the height that drops below an edge it stands or sits on (unset: it doesn't stand). */
  stand?: number;
  /** Hangs from a bottom edge by its rope. */
  hang?: boolean;
  /** The art is cut flat at the bottom, so it only ever shows against an edge. */
  cutoff?: boolean;
  /** Bright, wide figures (the dragons) hide a little smaller. */
  scale?: number;
};

// The blue dragons are all Trash the Dragon and the little elf-like fellows are all Ned, told apart
// by pose. Slugs stay as they are: saved finds and the art files use them.
export const trinkets: readonly Trinket[] = [
  { slug: "perched-dragon", name: "Perched Trash the Dragon", w: 160, h: 151, peek: .42, face: -1, side: .5, stand: .02, scale: .82 },
  { slug: "flying-dragon", name: "Flying Trash the Dragon", w: 160, h: 94, peek: .6, face: 0, scale: .82 },
  { slug: "sitting-dragon", name: "Sitting Trash the Dragon", w: 160, h: 120, peek: .62, face: -1, side: .45, stand: .03, scale: .82 },
  { slug: "snowflake-dragon", name: "Trash the Dragon with a Snowflake", w: 145, h: 160, peek: .46, face: -1, side: .5, stand: .02, scale: .82 },
  { slug: "jester-elf", name: "Jester Ned", w: 110, h: 160, peek: .45, face: 0, side: .55, stand: .02 },
  { slug: "peeking-elf", name: "Peeking Ned", w: 160, h: 117, peek: .92, face: 0, cutoff: true },
  { slug: "nutcracker-elf", name: "Nutcracker Ned", w: 132, h: 160, peek: .48, face: 0, side: .5, stand: .2 },
  { slug: "reindeer-elf", name: "Reindeer Ned", w: 153, h: 160, peek: .62, face: 1, side: .55, stand: .03 },
  { slug: "cocoa-elf", name: "Cocoa Ned", w: 147, h: 160, peek: .55, face: 0, side: .55, stand: .02 },
  { slug: "skating-elf", name: "Skating Ned", w: 149, h: 160, peek: .42, face: 1, side: .55, stand: .01 },
  { slug: "caroling-elf", name: "Caroling Ned", w: 134, h: 160, peek: .4, face: 0, side: .5, stand: .02 },
  { slug: "gingerbread-elf", name: "Gift-Box Ned", w: 135, h: 160, peek: .55, face: 0, stand: .01 },
  { slug: "medic-elf", name: "Medic Ned", w: 140, h: 160, peek: .48, face: 0, side: .55, stand: .02 },
  { slug: "snowman-elf", name: "Snowman Ned", w: 160, h: 144, peek: .6, face: 0, side: .5, stand: .03 },
  { slug: "pajama-elf", name: "Pajama Ned", w: 139, h: 160, peek: .47, face: 0, side: .5, stand: .02 },
  { slug: "star-elf", name: "Star Ned", w: 129, h: 160, peek: .42, face: -1, side: .5, hang: true },
];
export const total = trinkets.length;
export const bySlug = new Map(trinkets.map((trinket) => [trinket.slug, trinket]));
export const artOf = (trinket: Trinket) => `/images/winter/trinkets/${trinket.slug}.webp`;

// Staff tools, utility pages and the protected public forms stay clear.
export const skippedRoutes =
  /^\/(?:offline|weather-test|ten-eight|forms|truckcheck|inventory|lounge|admin)(?:\/|$)|^\/careers\/apply(?:\/|$)|^\/board(?!-minutes(?:\/|$))/;

/* ── Season, date and saved finds ──────────────────────────────────────────── */

const chicagoDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
});

/** The Chicago date, and the season it belongs to (New Year's Day counts toward the old year). */
export function today() {
  const parts = chicagoDate.formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const year = Number(get("year"));
  return { day: `${get("year")}-${get("month")}-${get("day")}`, season: get("month") === "01" ? year - 1 : year };
}

const storePrefix = "millstadt:trinkets:";
const foundEvent = "millstadt:trinkets-change";
export const nothingFound: readonly string[] = [];
// The latest write in this tab, so finds still count where storage is blocked.
let written: { key: string; raw: string } | null = null;
let snapshot: { raw: string; list: readonly string[] } = { raw: "", list: nothingFound };

export function readFound(): readonly string[] {
  const key = storePrefix + today().season;
  let raw = written?.key === key ? written.raw : null;
  if (raw === null) {
    try { raw = localStorage.getItem(key); } catch { /* Storage blocked: nothing saved yet. */ }
  }
  raw ??= "[]";
  if (raw !== snapshot.raw) {
    let list: string[] = [];
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed.filter((slug): slug is string => typeof slug === "string" && bySlug.has(slug));
    } catch { /* A damaged entry starts the book over. */ }
    snapshot = { raw, list: [...new Set(list)] };
  }
  return snapshot.list;
}

export function rememberFound(slug: string) {
  const key = storePrefix + today().season;
  const list = [...new Set([...readFound(), slug])];
  written = { key, raw: JSON.stringify(list) };
  try { localStorage.setItem(key, written.raw); } catch { /* Private browsing: finds last for this visit. */ }
  window.dispatchEvent(new Event(foundEvent));
  return list;
}

export function subscribeFound(onChange: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== null && !event.key.startsWith(storePrefix)) return;
    written = null;
    onChange();
  };
  window.addEventListener(foundEvent, onChange);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(foundEvent, onChange);
    window.removeEventListener("storage", fromOtherTab);
  };
}
