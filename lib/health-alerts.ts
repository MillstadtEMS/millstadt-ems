// Shared public-data contract for Millstadt EMS and Ten-Eight. Server-side only.
// No user, incident, inventory or search data is accepted by the fetcher.
import { Buffer } from "node:buffer";

export type HealthItem = {
  title: string; date: string; reference: string; classification: string; status: string;
  firm: string; codes: string; detail: string; url: string;
};
export type HealthFeed = {
  id: string; agency: string; title: string; source: string; note: string;
  state: "available" | "partial" | "unavailable" | "stale";
  checked: string; updated: string; items: HealthItem[];
};
export type HealthBoard = { checked: string; feeds: HealthFeed[] };
type Row = Record<string, unknown>;
type Result = { updated: string; items: HealthItem[]; partial?: boolean };
type Entry = Pick<HealthFeed,"id"|"title"|"agency"|"source"|"note"> & {
  days: number; read: () => Promise<Result>;
};
const notices = "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts";
const enforcement = notices + "/enforcement-reports";
const medwatch = "https://www.fda.gov/safety/medwatch-fda-safety-information-and-adverse-event-reporting-program";
const shortages = "https://www.fda.gov/drugs/drug-safety-and-availability/drug-shortages";
const cdc = "https://data.cdc.gov/d/rdmq-nq56";
const empower = "https://empowerprogram.hhs.gov/empower-rest.html";
const who = "https://www.who.int/emergencies/disease-outbreak-news";
const layer = "https://services2.arcgis.com/ZQ4jTQn6k7VPXEwO/arcgis/rest/services/HHS_emPOWER_REST_Service_Public/FeatureServer/2";
const fields = "FIPS_Code,County,State,Medicare_Benes,Power_Dependent_Devices_DME,O2_Services_Any_DME,Facility_ESRD_Dialysis_Any_DME";
const cap = 2 * 1024 * 1024;
const row = (x: unknown): Row => x && typeof x === "object" && !Array.isArray(x) ? x as Row : {};
const rows = (x: unknown): Row[] => Array.isArray(x) ? x.map(row) : [];
const clean = (x: unknown) => typeof x === "string" ? x.replace(/[\p{Cc}\p{Cf}\s]+/gu," ").trim() : "";
const item = (data: Pick<HealthItem,"title"|"date"|"url"> & Partial<HealthItem>): HealthItem =>
  ({ reference:"", classification:"", status:"", firm:"", codes:"", detail:"", ...data });

function day(raw: unknown) {
  const iso = clean(raw).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")
    .replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$1-$2").split("T")[0];
  const ms = Date.parse(iso);
  return /^20\d\d-\d\d-\d\d$/.test(iso) && ms <= Date.now() &&
    new Date(ms).toISOString().startsWith(iso) ? iso : "";
}

async function read(url: string, xml = false) {
  const headers: Record<string,string> = {Accept:xml ? "application/rss+xml, application/xml, text/xml" : "application/json"};
  const key = process.env.OPENFDA_API_KEY?.trim();
  if (key && url.startsWith("https://api.fda.gov/")) {
    headers.Authorization = "Basic " + Buffer.from(key + ":").toString("base64");
  }
  const res = await fetch(url,{headers,credentials:"omit",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(7500)});
  const type = res.headers.get("content-type") || "";
  // ArcGIS may serve its JSON responses as text/plain.
  if (res.status !== 200 || res.redirected || !res.body || Number(res.headers.get("content-length")) > cap ||
      !(xml ? /^(?:text|application)\/(?:rss\+)?xml\b/i : /^(?:application\/json|text\/plain)\b/i).test(type)) {
    await res.body?.cancel();
    throw Error("Feed unavailable");
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for (;;) {
    const { value,done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > cap) { await reader.cancel(); throw Error("Feed too large"); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function json(url: string): Promise<unknown> { return JSON.parse(await read(url)); }
function result(input: (HealthItem|null)[], updated?: string): Result {
  const items = input.filter((x): x is HealthItem => !!x && !!x.date && !!x.title)
    .sort((a,b)=>b.date.localeCompare(a.date));
  if (!items.length || Buffer.byteLength(JSON.stringify(items)) > 1_200_000) throw Error("No verified records");
  return { items, updated:updated || items[0].date, partial:items.length!==input.length || updated==="" };
}

// Only the narrow, bounded RSS 2 fields published by FDA. No DTD, HTML or external entity resolution.
function rssField(block: string, name: string) {
  const raw = block.split("<"+name+">")[1]?.split("</"+name+">")[0] || "";
  return clean(raw.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/gi,(_,key:string)=>{
      if (key.startsWith("#")) {
        const n=key.startsWith("#x")?parseInt(key.slice(2),16):Number(key.slice(1));
        return n>0 && n<=0x10ffff ? String.fromCodePoint(n) : "";
      }
      return ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'"} as Record<string,string>)[key] || "";
    }));
}
async function announcements(feed: "recalls"|"medwatch") {
  const xml = await read("https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/"+feed+"/rss.xml",true);
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || !xml.includes("</rss>")) throw Error("Unexpected feed");
  return result(xml.split("<item>").slice(1,26).map(section=>{
    const block=section.split("</item>")[0];
    const title=rssField(block,"title");
    const url=rssField(block,"link").replace(/^http:/,"https:");
    const stamp=Date.parse(rssField(block,"pubDate"));
    if (!/^https:\/\/www\.fda\.gov\/(?:safety\/(?:recalls-market-withdrawals-safety-alerts|medwatch-fda-safety-information-and-adverse-event-reporting-program)|medical-devices\/(?:medical-device-recalls-and-early-alerts|safety-communications|letters-health-care-providers)|drugs\/drug-safety-and-availability)\/[a-z0-9_-]+\/?$/i.test(url)
        || url.length>1024 || !Number.isFinite(stamp) || stamp>Date.now() || !title || title.length>1200) return null;
    // Keep the FDA publication day even when an evening notice is already tomorrow in UTC.
    const date=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(stamp);
    return item({title, date:day(date), url});
  }));
}
const kinds = {drug:"Drugs",device:"Devices",food:"Food"};
async function reports(kind: keyof typeof kinds) {
  const data=row(await json("https://api.fda.gov/"+kind+"/enforcement.json?sort=report_date:desc&limit=25"));
  return result(rows(data.results).slice(0,25).map(r=>{
    const reference=clean(r.recall_number);
    if (r.product_type !== kinds[kind] || !reference || reference.length>64) return null;
    const info=row(r.openfda);
    const productCodes=Array.isArray(info.product_ndc) ? info.product_ndc.map(clean).filter(Boolean) : [];
    // Keep complete lot strings. Some device reports have tens of thousands of characters.
    const codes=[clean(r.code_info),clean(r.more_code_info),...productCodes].filter(Boolean).join(" · ");
    return item({title:clean(r.product_description), date:day(r.report_date), reference,
      classification:clean(r.classification), firm:clean(r.recalling_firm), codes,
      detail:clean(r.reason_for_recall),url:enforcement});
  }),day(row(data.meta).last_updated));
}
async function shortageReports() {
  const data=row(await json("https://api.fda.gov/drug/shortages.json?search=status:Current&sort=update_date:desc&limit=25"));
  return result(rows(data.results).slice(0,25).map(r=>{
    if (r.status!=="Current" || !clean(r.generic_name)) return null;
    return item({title:clean(r.presentation)||clean(r.generic_name), date:day(r.update_date),
      firm:clean(r.company_name), codes:clean(r.package_ndc),url:shortages,
      detail:[clean(r.generic_name),clean(r.shortage_reason)].filter(Boolean).join(" · ")});
  }),day(row(data.meta).last_updated));
}

async function respiratory() {
  const data=await json("https://data.cdc.gov/resource/rdmq-nq56.json?fips=17163&$order=week_end%20DESC&$limit=8");
  const series=[["influenza","Flu"],["covid","COVID-19"],["rsv","RSV"]];
  return result(rows(data).slice(0,8).map(r=>{
    if (r.fips!=="17163" || r.geography!=="Illinois" || r.trend_source!=="HSA" || !clean(r.hsa)) return null;
    const values=series.map(([key,label])=>{
      const raw=clean(r["percent_visits_"+key]);
      return label+" "+(/^\d+(\.\d+)?$/.test(raw) && Number(raw)<=100 ? raw+"%" : "unreported");
    });
    if (values.every(v=>v.endsWith("unreported"))) return null;
    return item({title:values.join(" · "),date:day(r.week_end),detail:clean(r.hsa)+" health service area",url:cdc});
  }));
}
async function power() {
  const query = new URLSearchParams({where:"FIPS_Code='17163'",returnGeometry:"false",outFields:fields,f:"json"});
  const [body,meta]=await Promise.all([json(layer+"/query?"+query),json(layer+"?f=json")]);
  const data=rows(row(body).features);
  const r=row(data[0]?.attributes);
  const edited=row(row(meta).editingInfo).dataLastEditDate;
  if (data.length!==1 || row(body).exceededTransferLimit===true || r.State!=="IL" || r.FIPS_Code!=="17163" ||
      typeof edited!=="number" || edited>Date.now()) throw Error("Invalid county");
  const date=day(new Date(edited).toISOString());
  return result([["Power_Dependent_Devices_DME","Electricity-dependent medical equipment"],
    ["O2_Services_Any_DME","Oxygen services"],["Facility_ESRD_Dialysis_Any_DME","Facility dialysis"]].map(([key,name])=>{
    const n=r[key];
    if (typeof n!=="number" || !Number.isSafeInteger(n) || n<0) return null;
    return item({title:name, date, detail:n.toLocaleString("en-US")+" Medicare beneficiaries in St. Clair County, IL",url:empower});
  }),date);
}
async function outbreaks() {
  const data = row(await json("https://www.who.int/api/emergencies/diseaseoutbreaknews?$select=Title,PublicationDate,UrlName&$orderby=PublicationDate%20desc&$top=10"));
  return result(rows(data.value).slice(0,10).map(r=>{
    const slug=clean(r.UrlName);
    if (!/^[a-z0-9_-]{1,128}$/i.test(slug)) return null;
    return item({title:clean(r.Title),date:day(r.PublicationDate),reference:slug,url:who+"/item/"+slug});
  }));
}

const reportNote="Up to 25 recent national enforcement reports. Weekly records can lag. Verify the exact lot and current instructions with FDA or the manufacturer.";
const feeds: Entry[]=[
  {id:"notices",agency:"FDA",title:"Public recall announcements",source:notices,days:14,
    note:"Selected recalls, market withdrawals and safety notices. Open each announcement for affected products and instructions.",read:()=>announcements("recalls")},
  {id:"medwatch",agency:"FDA",title:"MedWatch safety notices",source:medwatch,days:30,
    note:"Medical product safety communications and early alerts. Some also appear in FDA recall announcements.",read:()=>announcements("medwatch")},
  {id:"drug",agency:"FDA",title:"Medication recalls",source:enforcement,days:21,note:reportNote,read:()=>reports("drug")},
  {id:"device",agency:"FDA",title:"Medical device recalls",source:enforcement,days:21,note:reportNote,read:()=>reports("device")},
  {id:"food",agency:"FDA",title:"Food recalls",source:enforcement,days:21,note:reportNote,read:()=>reports("food")},
  {id:"shortages",agency:"FDA",title:"Drug shortages",source:shortages,days:14,
    note:"Up to 25 recently updated national shortage listings. Local supply can differ. Verify the exact presentation and NDC.",read:shortageReports},
  {id:"cdc",agency:"CDC",title:"Regional emergency department visits",source:cdc,days:21,
    note:"Share of reporting emergency department visits by week ending, for the health service area covering St. Clair County. These percentages do not measure community prevalence.",read:respiratory},
  {id:"hhs",agency:"HHS",title:"St. Clair County outage planning",source:empower,days:65,
    note:"HHS emPOWER county estimates from Medicare claims. Categories overlap. Dates show the layer update. Use for planning only.",read:power},
  {id:"who",agency:"WHO",title:"Disease Outbreak News",source:who,days:45,
    note:"Selected international reports. Check local public health guidance for Illinois.",read:outbreaks},
];

// Cache only validated projections. Never replay old results after a failed refresh.
export function createHealthReader() {
  const cache = new Map<string,{feed:HealthFeed;expires:number}>();
  const pending = new Map<string,Promise<HealthFeed>>();
  async function get(entry: Entry): Promise<HealthFeed> {
    const {read,days,...fields}=entry;
    const prior=cache.get(entry.id);
    if (prior && prior.expires>Date.now() && Date.parse(prior.feed.checked)<=Date.now()) return prior.feed;
    const inflight=pending.get(entry.id);
    if (inflight) return inflight;
    const checked=new Date().toISOString();
    const task=(async()=>{
      const feed:HealthFeed={...fields,state:"unavailable",checked,updated:"",items:[]};
      let ttl=300;
      try {
        const {items,updated,partial}=await read();
        feed.items=items;
        feed.updated=updated;
        feed.state=Date.now()-Date.parse(updated)>(days+1)*86400000 ? "stale" : partial?"partial":"available";
        ttl=["notices","medwatch"].includes(entry.id)?900:3600;
      } catch { /* No credentials, error bodies or upstream diagnostics in the public response. */ }
      cache.set(entry.id,{feed,expires:Date.now()+ttl*1000});
      return feed;
    })();
    pending.set(entry.id,task);
    try { return await task; } finally { pending.delete(entry.id); }
  }
  return async function healthAlerts():Promise<HealthBoard> {
    const data=await Promise.all(feeds.map(get));
    return {checked:data.map(f=>f.checked).sort().at(-1)!,feeds:data};
  };
}
export const healthAlerts=createHealthReader();
