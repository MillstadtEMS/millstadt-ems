import { chicagoDate, chicagoToUtc } from "../station/cad/time";
import type { MillstadtUnit, MutualAidAgency, Classification } from "./structured";

export function nightlyCutoff(now: number) {
  // The previous Central calendar day becomes eligible five minutes after midnight.
  const d = chicagoDate(now - 5 * 60_000);
  return chicagoToUtc(d.year, d.month, d.day);
}

export interface CountyCall {
  eventNumber: string;
  openedAt: number;
  closedAt: number;
  firstActivity: number;
  date: string;
  time: string;
  year: number;
  units: MillstadtUnit[];
  agency: MutualAidAgency | null;
  category: string;
  classification: Classification;
}

type Decision = { call: CountyCall } | { review: string } | { skip: true };
const pad = (x: number) => String(x).padStart(2, "0");
const localClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit",
});
function stamp(raw = "") {
  const parts = /^(\d{1,2})\/(\d{1,2})\/(20\d\d)\s+(\d{1,2}):(\d\d):(\d\d)$/.exec(raw);
  if (!parts) return null;
  const [, mo, day, year, hour, min, sec] = parts.map(Number);
  const at = chicagoToUtc(year, mo, day, hour, min, sec);
  const local = chicagoDate(at);
  const hms = [hour, min, sec].map(pad).join(":");
  if (local.year !== year || local.month !== mo || local.day !== day || localClock.format(at) !== hms) return null;
  return { at, year, date: [pad(mo), pad(day), year].join("/"), time: hms.slice(0, 5) };
}

// Only constant, public-safe categories may leave this parser.
const types = new Map<string, string>([
  ["MEDICAL FIRST RESPONDER", "Medical First Responder"], ["LIFT ASSIST", "Lift Assist"],
  ["CHECK WELL BEING", "Check Well Being"], ["ALARM MEDICAL", "Medical Alarm"],
  ["ACCIDENT W/ INJURIES", "Accident w/ Injuries"], ["ACCIDENT W/ ENTRAPMENT", "Accident w/ Entrapment"],
  ["ACCIDENT W/ ANIMAL", "Accident"], ["ACCIDENT NO INJ/NO LANE BLK", "Accident"],
  ["FIRE ALARM 1ST", "Fire Alarm - 1st"], ["FIRE ALARM STILL", "Fire Alarm - Still"],
  ["FIRE 1ST", "Fire - 1st"], ["FIRE STILL", "Fire - Still"], ["STANDBY", "Standby"],
  ["SPECIAL DETAIL", "Standby"], ["ASSIST OTHER AGENCY", "Assist"],
  ["MENTAL SUBJECT", "Psychiatric Emergency"], ["SUICIDAL SUBJECT", "Psychiatric Emergency"],
  ["ALOC", "Altered Mental Status"], ["ALTERED MENTAL STATUS", "Altered Mental Status"],
  ["ALTERED LEVEL OF CONSCIOUSNESS", "Altered Mental Status"], ["SICK PERSON", "Sick Case"],
  ["SICK CASE", "Sick Case"], ["CHEST PAIN", "Chest Pain"], ["FALL", "Fall"], ["FALLS", "Fall"],
  ["SEIZURE", "Seizure"], ["SEIZURES", "Seizure"], ["ABDOMINAL PAIN", "Abdominal Pain"],
  ["BREATHING PROBLEMS", "Difficulty Breathing"], ["DIFFICULTY BREATHING", "Difficulty Breathing"],
  ["SHORTNESS OF BREATH", "Difficulty Breathing"], ["CARDIAC ARREST", "Cardiac Arrest"],
  ["FELL", "Fall"], ["SOB", "Difficulty Breathing"], ["TROUBLE BREATHING", "Difficulty Breathing"],
  ["OVERDOSE", "Overdose"], ["STROKE", "Stroke"], ["FAINTING", "Fainting"],
]);
const normalize = (s: string) => s.replace(/[-\s]+/g, " ").trim().toUpperCase();
const medical = new Set(["Medical First Responder", "Medical Alarm", "Psychiatric Emergency",
  "Altered Mental Status", "Sick Case", "Chest Pain", "Seizure", "Abdominal Pain",
  "Difficulty Breathing", "Cardiac Arrest", "Overdose", "Stroke", "Fainting"]);

// Terse CAD complaint cells only. Never extract a keyword from a sentence or
// publish free text, demographics, identifiers, destinations or measurements.
function noteComplaint(rows: string[][]) {
  const begin = rows.findIndex(r => /^incident notes:$/i.test(r[0]));
  if (begin < 0) return undefined;
  const found = new Set<string>();
  for (const row of rows.slice(begin)) {
    for (const raw of row) {
      const text = normalize(raw)
        .replace(/^(?:(?:CHIEF COMPLAINT|COMPLAINT|C\/O|CC)\s*:?\s+)/, "")
        .replace(/^(?:\d{1,3}\s*(?:YO|Y\/O|YR OLD|YEAR OLD)?\s*(?:MALE|FEMALE|M|F)\b[ ,:/]*)/, "")
        .replace(/[.!]+$/, "").trim();
      const mapped = types.get(text);
      if (mapped && (medical.has(mapped) || mapped === "Fall" || mapped === "Lift Assist")) found.add(mapped);
    }
  }
  return found.size === 1 ? [...found][0] : undefined;
}

function table(html: string) {
  return Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), row =>
    Array.from(row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi), m =>
      m[1].replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim(),
    ).filter(Boolean),
  ).filter(row => row.length);
}

function localUnit(raw: string): MillstadtUnit | null {
  const number = /^(?:MILSEMS|MILSM|M)(3925|3926|3935)$/.exec(raw.toUpperCase().replace(/\s/g, ""));
  return number ? ("M" + number[1]) as MillstadtUnit : null;
}

function aidUnit(raw: string): MutualAidAgency | null {
  const agency = raw.toUpperCase().replace(/\s+/g, " ").replace(/\s+(?:EMS|MEDIC|AMB|M)?\s*\d+$/, "");
  switch (agency) {
    case "COLUMBIA EMS": case "COLUMBIA": return "Columbia EMS";
    case "MEDSTAR EMS": case "MEDSTAR": return "Medstar EMS";
    case "MONROE COUNTY EMS": return "Monroe County EMS";
    default: return null;
  }
}

export function countyCloseout(subject: string, html: string, received: number, earliest = 0): Decision {
  const title = /^EVENT CLOSEOUT\s+(.+)$/i.exec(subject.trim());
  if (!title) return { skip: true };
  const rows = table(html);
  const log = rows.findIndex(r => /^Date\s*\/\s*Time$/i.test(r[0]) && /^Activity$/i.test(r[1]) && /^Unit$/i.test(r[2]));
  if (log < 0 || !rows.slice(0, log).some(r => /^Event Log$/i.test(r[0]))) return { review: "Missing unit log" };
  const fields = rows.slice(0, log);
  const field = (label: string) => {
    for (const row of fields) {
      const i = row.findIndex(c => c.toLowerCase() === label);
      if (i >= 0) return row[i + 1] || "";
    }
    return "";
  };
  const eventNumber = field("event no:");
  const open = stamp(field("open:"));
  if (open && open.at < earliest) return { skip: true };
  const closed = stamp(field("closed:"));
  if (!open || !closed || !/^20\d\d-\d{1,10}$/.test(eventNumber) || !eventNumber.startsWith(open.year + "-")
    || !/^closed$/i.test(field("status:"))) return { review: "Invalid event number, status or time" };

  const district = /^millstadt ems$/i.test(field("ems:"));
  let end = closed.at, reopened = 0;
  const activity: { at: number; action: string; unit: MillstadtUnit | null; agency: MutualAidAgency | null }[] = [];
  for (const [clock, text = "", resource = ""] of rows.slice(log + 1)) {
    const action = normalize(text);
    const unit = localUnit(resource), agency = district ? aidUnit(resource) : null;
    if (!unit && !agency && !/^(?:EVENT CLOSED|(?:EVENT )?REOPEN)/.test(action)) continue;
    const when = stamp(clock);
    if (!when) continue;
    if (/^EVENT CLOSED\b/.test(action)) end = Math.max(end, when.at);
    if (/^(?:EVENT )?REOPEN/.test(action)) reopened = Math.max(reopened, when.at);
    if (unit || agency) activity.push({ at: when.at, action, unit, agency });
  }
  if (end <= open.at || end <= reopened || end > received + 300_000) return { review: "Inconsistent final close time" };
  const moved = activity.filter(a => a.at >= open.at && a.at <= end
    && /^(ENROUTE TO SCENE|ON SCENE|ENROUTE HOSPITAL|OUT AT HOSPITAL)$/.test(a.action));
  const confirmed = moved.filter(a => {
    const cleared = activity.find(b => b.unit === a.unit && b.agency === a.agency && b.action === "CLEAR UNIT" && b.at >= a.at);
    return (cleared?.at ?? end) - a.at > 10_000;
  });
  const local = confirmed.filter(a => a.unit);
  if (local.length && !district && !local.some(a => a.action !== "ENROUTE TO SCENE"))
    return { review: "Outside district without confirmed arrival" };
  const units = Array.from(new Set(local.map(a => a.unit!))).sort();
  const agencies = Array.from(new Set(confirmed.flatMap(a => a.agency ? [a.agency] : [])));
  const agency = units.length === 0 && agencies.length === 1 ? agencies[0] : null;
  if (!units.length && !agency) return { review: "No verified local movement or district aid response" };
  const broad = types.get(normalize(field("category:"))) ?? types.get(normalize(title[1]));
  const specific = types.get(normalize(field("chief complaint:")))
    ?? (broad === "Medical First Responder" ? noteComplaint(fields) : undefined);
  const category = specific ?? broad ?? "EMS Response";
  const classification = medical.has(category) ? "medical"
    : /^(?:Fall|Accident w\/ (?:Injuries|Entrapment))$/.test(category) ? "trauma" : "uncategorized";
  return { call: {
    eventNumber, openedAt: open.at, closedAt: end, firstActivity: Math.min(...confirmed.map(a => a.at)),
    date: open.date, time: open.time, year: open.year, units, agency, category, classification,
  } };
}
