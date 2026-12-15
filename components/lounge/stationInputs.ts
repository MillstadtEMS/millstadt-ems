/** Calendar date for an input[type=date], independent of the device time zone. */
export function stationDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"].map(name => parts.find(p => p.type === name)?.value).join("-");
}

export interface LiveEta { minutes: number; miles: number; source: "osrm" | "estimate"; rush: boolean }

export function isUsableEta(value: unknown): value is LiveEta {
  if (!value || typeof value !== "object") return false;
  const eta = value as Partial<LiveEta>;
  return typeof eta.minutes === "number" && Number.isFinite(eta.minutes) && eta.minutes > 0 &&
    typeof eta.miles === "number" && Number.isFinite(eta.miles) && eta.miles >= 0 &&
    (eta.source === "osrm" || eta.source === "estimate") && typeof eta.rush === "boolean";
}

export function canSendReport(summary: string, saving: boolean, uploading: boolean, photoFailed: boolean) {
  return !!summary.trim() && !saving && !uploading && !photoFailed;
}
