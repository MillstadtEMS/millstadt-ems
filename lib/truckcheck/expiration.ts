import type { CheckFrequency } from "./schedule";

export type ExpirationEntry = {
  item: string;
  location: string;
  lot: string;
  quantity: number;
  expiresOn: string;
  unknown: boolean;
  action: string;
};

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
});
export function stationDate(now = new Date()) {
  const parts = formatter.formatToParts(now);
  const value = (type: string) => parts.find(p => p.type === type)?.value;
  return [value("year"), value("month"), value("day")].join("-");
}

export function checkPeriod(date: string, frequency: CheckFrequency) {
  if (frequency === "daily") return date;
  if (frequency === "monthly") return date.slice(0, 7);
  return date.slice(0, 4) + "-Q" + Math.ceil(Number(date.slice(5, 7)) / 3);
}

export function expirationStatus(entry: Pick<ExpirationEntry, "expiresOn" | "unknown">, today: string) {
  if (entry.unknown) return "Unknown date";
  const value = entry.expiresOn;
  const when = Date.parse(value + "T00:00:00Z");
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(when) || new Date(when).toISOString().slice(0, 10) !== value) return "Enter date";
  const days = (when - Date.parse(today + "T00:00:00Z")) / 86400000;
  if (days < 0) return "Expired";
  if (days <= 30) return "Due soon";
  return "Current";
}

export function expirationError(entries: readonly ExpirationEntry[], today: string) {
  for (const entry of entries) {
    if (!entry.item.trim() || !entry.location.trim()) return "Enter the item and location for each expiration record.";
    if (!Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 100000) return "Enter a positive whole quantity for each expiration record.";
    const status = expirationStatus(entry, today);
    if (status === "Enter date" || (entry.unknown && entry.expiresOn)) return "Enter the label date or mark it unavailable.";
    if (status !== "Current" && !entry.action.trim()) return "Record action taken or follow-up for " + entry.item + ".";
  }
  return null;
}

// Both status and follow-up are derived again by the server using the station date.
export function expirationRows(entries: readonly ExpirationEntry[], today: string, checkedAt: string) {
  return entries.map((entry, index) => {
    const status = expirationStatus(entry, today);
    const isAbnormal = status !== "Current";
    return {
      itemKey: "expiry_" + (index + 1), label: entry.item, category: "Expiration log",
      responseType: "stock", status, numericValue: entry.quantity, unitOfMeasure: "items",
      amountAdded: null, amountUnit: null, photos: [], isAbnormal, requiresFollowUp: isAbnormal,
      checkedAt, trendGroup: "expiry",
      comment: [
        "Expires " + (entry.expiresOn || "unknown"), entry.location,
        entry.lot && "Lot " + entry.lot, "Qty " + entry.quantity, entry.action,
      ].filter(Boolean).join(" · "),
    };
  });
}

export function failedResult(status: string | null) {
  return !!status && ["Fail", "Missing", "Discrepancy", "Expired", "Expired Found", "Out of Range", "Too Cold", "Too Hot"].includes(status);
}
