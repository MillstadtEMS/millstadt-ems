import {staffEntry} from "../lib/ten-eight-portal/staff-entry";

// The field service independently limits sign-in by agency, IP and work email.
// This outer limit also handles repeated requests at the website, before the field service.
const windowMs = 10 * 60 * 1000;
const visitors = new Map<string, {count:number; expires:number}>();

export function websiteAllowance(request: Request, now = Date.now()) {
  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "local";
  let record = visitors.get(address);
  if (!record || record.expires <= now) {
    if (visitors.size >= 2048) {
      for (const [key, value] of visitors) if (value.expires <= now) visitors.delete(key);
      if (visitors.size >= 2048) return {allowed:false,retryAfterSeconds:60};
    }
    record = {count:0,expires:now+windowMs};
    visitors.set(address,record);
  }
  record.count++;
  return {allowed:record.count <= 6,retryAfterSeconds:Math.ceil((record.expires-now)/1000)};
}

export function serveEntry(request: Request, dispatch: boolean, fetcher:typeof fetch = fetch) {
  return staffEntry(request, dispatch, async () => websiteAllowance(request), fetcher, "/teneight");
}
