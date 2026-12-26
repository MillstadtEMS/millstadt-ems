import "server-only";
const ENDPOINT = "https://www5.whentowork.com/cgi-bin/w2wE.dll/api/AssignedShiftList";
export type PublishedShift = { name: string; position: string; start: string; end: string };
export type ScheduleResult = { status: "available" | "unconfigured" | "unavailable"; checkedAt: string; from: string; through: string; shifts: PublishedShift[] };
function dateAdd(day: string, days: number) {
  const d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function scheduleWindow(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return { from: today, through: dateAdd(today, 13), queryStart: dateAdd(today, -3) };
}
function clean(v: unknown, max = 100) { return typeof v === "string" ? v.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max) : ""; }
function date(v: unknown): string {
  const s = clean(v);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const ymd = m ? m[3]+"-"+m[1].padStart(2,"0")+"-"+m[2].padStart(2,"0") : s;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "";
  const parsed = new Date(ymd+"T12:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10)===ymd ? ymd : "";
}
function time(v: unknown): string {
  const s=clean(v).toUpperCase();
  const m=s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/);
  if (!m) return "";
  let h=Number(m[1]); const minutes=Number(m[2]);
  if(minutes>59 || (m[3] ? h<1 || h>12 : h>23))return "";
  if(m[3]) h=h%12+(m[3]==="PM"?12:0);
  return String(h).padStart(2,"0")+":"+m[2];
}
function stamp(d: unknown,t: unknown) { const day=date(d), clock=time(t); return day&&clock?day+"T"+clock:""; }
function list(input: unknown): unknown[] {
  if(Array.isArray(input))return input;
  if(input && typeof input==="object") {
    const r=input as Record<string,unknown>;
    // Explicit known-shaped list only; do not interpret object error payloads as empty schedules.
    if(Array.isArray(r.AssignedShiftList))return r.AssignedShiftList;
  }
  throw Error("Unrecognized schedule response");
}
export function sanitizeShifts(input: unknown, from: string, through: string): PublishedShift[] {
  const rows=list(input);
  if(rows.length>10000)throw Error("Schedule too large");
  const byId=new Map<string, PublishedShift>();
  const removed=new Set<string>();
  for(const value of rows) {
    if(!value || typeof value!=="object" || Array.isArray(value))throw Error("Invalid schedule row");
    const r=value as Record<string,unknown>;
    const id=typeof r.SHIFT_ID==="number" ? String(r.SHIFT_ID) : clean(r.SHIFT_ID);
    if(!id)throw Error("Missing shift identity");
    // Conflicting duplicates or unpublished/deleted rows must never resurrect a shift.
    if(r.PUBLISHED!=="Y" || r.DELETED==="Y" || r.IS_DELETED==="Y") { removed.add(id);byId.delete(id);continue; }
    if(removed.has(id))continue;
    const name=[clean(r.FIRST_NAME,60),clean(r.LAST_NAME,60)].filter(Boolean).join(" ");
    const start=stamp(r.START_DATE,r.START_TIME), end=stamp(r.END_DATE,r.END_TIME);
    if(!name || !start || !end || end<=start)throw Error("Invalid published shift");
    if(end<=from+"T00:00" || start>through+"T23:59")continue;
    const shift={name,position:clean(r.POSITION_NAME,100)||"Not specified",start,end};
    const old=byId.get(id);
    if(old && JSON.stringify(old)!==JSON.stringify(shift)) { removed.add(id); byId.delete(id); continue; }
    byId.set(id,shift);
  }
  return [...byId.values()].sort((a,b)=>a.start.localeCompare(b.start)||a.name.localeCompare(b.name));
}
const w2wDate=(d:string)=>d.slice(5,7)+"/"+d.slice(8,10)+"/"+d.slice(0,4);
export async function readPublishedSchedule(now = new Date(), key = process.env.WTW_API_KEY, fetcher=fetch): Promise<ScheduleResult> {
  const {from,through,queryStart}=scheduleWindow(now);
  const base={checkedAt:now.toISOString(),from,through,shifts:[]};
  if(!key?.trim())return {...base,status:"unconfigured"};
  try {
    const url=new URL(ENDPOINT);
    url.searchParams.set("start_date",w2wDate(queryStart));url.searchParams.set("end_date",w2wDate(through));
    const response=await fetcher(url,{headers:{key:key.trim(),accept:"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error("Source unavailable");
    // Fetch only this bounded date range. Raw response is neither logged, stored, nor cached.
    const text=await response.text();
    if(text.length>3_000_000)throw Error("Response too large");
    return {...base,status:"available",shifts:sanitizeShifts(JSON.parse(text),from,through)};
  } catch {return {...base,status:"unavailable"};}
}
