// Switch the writer and the public status together. No end date or automatic fallback.
export const CLOSEOUTS_FROM = Date.parse("2027-01-01T00:00:00-06:00");
export const closeoutMode = (now: number) => now >= CLOSEOUTS_FROM;
