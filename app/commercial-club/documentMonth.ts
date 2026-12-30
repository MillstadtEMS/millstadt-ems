export const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

export const CHICAGO = "America/Chicago";

export function chicagoMonth(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CHICAGO, month: "long", year: "numeric",
  }).formatToParts(now);
  return {
    month: parts.find(p => p.type === "month")!.value.toLowerCase(),
    year: parts.find(p => p.type === "year")!.value,
  };
}

// Preserve the archive and the two-year upload horizon as the year rolls over.
// Also include a published issue outside that interval without filling a huge gap.
export function archiveYears(first: number, year: string, selected = year) {
  const last = Math.max(2028, Number(year) + 2);
  const years = Array.from({ length: last - first + 1 }, (_, i) => String(first + i));
  if (!years.includes(selected)) years.push(selected);
  return years.sort();
}

export function validPeriod(month: unknown, year: unknown) {
  return typeof month === "string" && MONTHS.includes(month) && typeof year === "string" && /^\d{4}$/.test(year);
}
