/** Read-only official public feeds; never expose credentials or raw upstream payloads. */
export type Feed<T> = { state: "ok" | "error" | "unconfigured"; checkedAt: string; data: T[]; detail: string };
type RecordData = Record<string, unknown>;
export const nonprofitUEI = "PCK6VL2MT4J7";
export const sources = {
  sam: "https://open.gsa.gov/api/entity-api/",
  grants: "https://www.grants.gov/search-grants",
  fema: "https://catalog.data.gov/dataset/disaster-declarations-summaries",
  awards: "https://catalog.data.gov/dataset/non-disaster-and-assistance-to-firefighter-grants",
  irs: "https://www.irs.gov/charities-non-profits/search-for-tax-exempt-organizations",
  ag: "https://charitable.illinoisattorneygeneral.gov/search",
  gata: "https://gata.illinois.gov/grantee.html",
  sos: "https://www.ilsos.gov/departments/business-services/business-searches.html",
  tax: "https://tax.illinois.gov/programs/mytax/help/mytax-illinois-functions.html",
  femaGo: "https://go.fema.gov/",
} as const;
export const entityNames = { nonprofit: "Millstadt Ambulance Service (nonprofit)", district: "Millstadt EMS Emergency Services District" };
export const checks = [
  {id:"sam", title:"SAM registration", source:sources.sam, detail:"Verify active registration, assistance eligibility and entity-specific UEI."},
  {id:"irs", title:"IRS exemption / 990", source:sources.irs, detail:"Verify status and latest required filing; public extracts may lag."},
  {id:"ag", title:"Illinois Attorney General charity report", source:sources.ag, detail:"Verify registration and accepted annual report, not merely submission."},
  {id:"gata", title:"Illinois GATA prequalification", source:sources.gata, detail:"Verify prerequisite and relevant grant qualifications."},
  {id:"sos", title:"Secretary of State good standing", source:sources.sos, detail:"Verify the entity or record documented non-applicability."},
  {id:"tax", title:"Illinois sales tax exemption", source:sources.tax, detail:"Verify this entity’s exemption and expiry in MyTax."},
  {id:"femaGo", title:"FEMA GO application / grant status", source:sources.femaGo, detail:"Authorized portal review only; public award data is not a filing receipt."},
] as const;
export const programs = [
  {label:"AFG / Fire Prevention & Safety", aln:"97.044"},
  {label:"SAFER", aln:"97.083"},
  {label:"Public Assistance", aln:"97.036"},
  {label:"Hazard Mitigation", aln:"97.039"},
] as const;
export function dateOnly(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const iso = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v) ? v.slice(0,10) : /^\d{2}\/\d{2}\/\d{4}$/.test(v) ? v.slice(6)+"-"+v.slice(0,2)+"-"+v.slice(3,5) : "";
  const date = new Date(iso+"T00:00:00Z");
  return iso && Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===iso ? iso : null;
}
export function deadline(due: unknown, today: string): string {
  const valid = dateOnly(due);
  if (!valid) return "Date unverified";
  const days = Math.round((Date.parse(valid)-Date.parse(today))/86400000);
  if (!Number.isFinite(days)) return "Date unverified";
  if(days<0) return "Past listed date · verify";
  if(days<=30) return "Within 30 days · "+days+"d";
  if(days<=60) return "Within 60 days · "+days+"d";
  if(days<=90) return "Within 90 days · "+days+"d";
  return days+" days";
}
export function reviewState(status:string, date:string|null, due:string|null, today:string): string {
  if(!date || !["verified","action","not-applicable"].includes(status)) return "Unverified";
  if(due && due < today) return "Past listed date · verify";
  if(Date.parse(today)-Date.parse(date)>90*86400000) return "Review stale";
  return status === "verified" ? "Manually verified" : status==="action" ? "Action required" : "Not applicable (manual)";
}
function records(value:unknown):RecordData[] {
  if (!Array.isArray(value)) throw new Error("Unexpected source format");
  return value.filter((v):v is RecordData=>!!v && typeof v==="object" && !Array.isArray(v));
}
function obj(value:unknown):RecordData {
  if(!value || typeof value!=="object" || Array.isArray(value)) throw new Error("Unexpected source format");
  return value as RecordData;
}
function string(v:unknown):string { return typeof v==="string" ? v.slice(0,300) : typeof v==="number" ? String(v):""; }
async function json(url:string, init?:RequestInit):Promise<unknown> {
  const response=await fetch(url,{...init,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new Error("Source unavailable");
  return response.json();
}
async function load<T>(fn:()=>Promise<T[]>, detail:string):Promise<Feed<T>> {
  const checkedAt=new Date().toISOString();
  try { return {state:"ok",checkedAt,data:await fn(),detail}; }
  catch { return {state:"error",checkedAt,data:[],detail:"Could not verify the source. No results or compliance conclusions can be inferred."}; }
}
export type Opportunity={id:string; number:string; title:string; status:string; close:string|null; agency:string};
export async function loadProgram(aln:string):Promise<Feed<Opportunity>> {
  return load(async()=>{
    const raw=obj(await json("https://api.grants.gov/v1/api/search2",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cfda:aln,oppStatuses:"posted|forecasted",rows:50})}));
    if(raw.errorcode!==0) throw new Error("Search failed");
    const data=obj(raw.data), params=obj(data.searchParams);
    if(params.cfda!==aln && params.aln!==aln) throw new Error("Search criteria not honored");
    return records(data.oppHits).map(r=>({id:string(r.id),number:string(r.number),title:string(r.title),status:string(r.oppStatus),close:dateOnly(r.closeDate),agency:string(r.agency??r.agencyName)}));
  },"Posted and forecasted opportunities only, first 50. Open notices to confirm eligibility, actual deadlines and application status.");
}
export type Disaster={number:string; title:string; area:string; type:string; declared:string|null; programs:string; refreshed:string|null};
export async function loadDisasters():Promise<Feed<Disaster>> {
 return load(async()=>{
   const url=new URL("https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries");
   url.search=new URLSearchParams({"$filter":"state eq 'IL' and (fipsCountyCode eq '163' or fipsCountyCode eq '000')","$orderby":"declarationDate desc","$top":"15"}).toString();
   const raw=obj(await json(url.toString()));
   return records(raw.DisasterDeclarationsSummaries).map(r=>({number:string(r.femaDeclarationString),title:string(r.declarationTitle),area:string(r.designatedArea),type:string(r.incidentType),declared:dateOnly(r.declarationDate),refreshed:dateOnly(r.lastRefresh),programs:[r.paProgramDeclared===true?"PA":"",r.iaProgramDeclared===true?"IA":"",r.hmProgramDeclared===true?"HM":""].filter(Boolean).join(" · ")||"Not listed"}));
 },"Latest St. Clair County / statewide Illinois declarations, not incident alerts or confirmed applicant eligibility.");
}
export type Award={number:string; agency:string; program:string; amount:number|null; year:string};
export async function loadAwards():Promise<Feed<Award>> {
 return load(async()=>{
   const url=new URL("https://www.fema.gov/api/open/v1/NonDisasterAssistanceFirefighterGrants");
   url.search=new URLSearchParams({"$filter":"vendorState eq 'IL' and programName eq 'Assistance to Firefighters Grants'","$orderby":"fiscalYear desc","$top":"20"}).toString();
   return records(obj(await json(url.toString())).NonDisasterAssistanceFirefighterGrants).map(r=>({number:string(r.awardNumber),agency:string(r.vendorName),program:string(r.programName),amount:typeof r.awardAmount==="number"&&Number.isFinite(r.awardAmount)?r.awardAmount:null,year:string(r.fiscalYear)}));
 },"Historical Illinois AFG awards (up to 20), not eligibility or your own application outcome.");
}
export type Sam={uei:string; name:string; status:string; expires:string|null; purpose:string; updated:string|null};
export async function loadSam(uei:string|undefined):Promise<Feed<Sam>> {
 const key=process.env.SAM_PUBLIC_API_KEY;
 if(!uei || !key || !/^[A-Z0-9]{12}$/.test(uei)) return {state:"unconfigured",checkedAt:new Date().toISOString(),data:[],detail:!uei?"Entity UEI not recorded; do not reuse the nonprofit registration.":"Server SAM public API key not configured. Check the official portal manually."};
 return load(async()=>{
  const url=new URL("https://api.sam.gov/entity-information/v3/entities");
  url.search=new URLSearchParams({ueiSAM:uei,includeSections:"entityRegistration",api_key:key}).toString();
  return records(obj(await json(url.toString())).entityData).map(x=>obj(x.entityRegistration)).filter(x=>x.ueiSAM===uei).map(x=>({uei:string(x.ueiSAM),name:string(x.legalBusinessName),status:string(x.registrationStatus),expires:dateOnly(x.registrationExpirationDate),purpose:string(x.purposeOfRegistrationDesc),updated:dateOnly(x.lastUpdateDate)}));
 },"Public entity registration only; no match does not prove inactivity. Verify assistance eligibility separately.");
}
/** IRS public Illinois BMF: exact name and locality, never infer 990 receipt or district status. */
export type IrsRecord={name:string; city:string; subsection:string; statusCode:string; taxPeriod:string};
export function parseIrsExtract(csv:string):IrsRecord[]{
 // RFC 4180 quoted commas, escaped quotes, and embedded line breaks.
 const rows:string[][]=[]; let row:string[]=[],field="",quoted=false;
 for(let i=0;i<csv.length;i++){
  const c=csv[i];
  if(c==='"'){if(quoted&&csv[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
  else if(c===","&&!quoted){row.push(field);field="";}
  else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&csv[i+1]==="\n")i++;row.push(field);rows.push(row);row=[];field="";}
  else field+=c;
 }
 if(quoted)throw new Error("Invalid CSV");
 if(field||row.length){row.push(field);rows.push(row);}
 const header=rows.shift()?.map(v=>v.replace(/^\uFEFF/,""))??[];
 const required=["NAME","CITY","STATE","ZIP","SUBSECTION","STATUS","TAX_PERIOD"];
 if(required.some(k=>!header.includes(k)))throw new Error("Unexpected IRS format");
 const index=(k:string)=>header.indexOf(k);
 const hits=rows.filter(r=>r[index("NAME")]?.trim().toUpperCase()==="MILLSTADT AMBULANCE SERVICE"&&r[index("CITY")]?.trim().toUpperCase()==="MILLSTADT"&&r[index("STATE")]==="IL"&&r[index("ZIP")]?.startsWith("62260"));
 if(hits.length!==1)return [];
 return hits.map(r=>({name:r[index("NAME")],city:r[index("CITY")],subsection:r[index("SUBSECTION")],statusCode:r[index("STATUS")],taxPeriod:r[index("TAX_PERIOD")]}));
}
export async function loadIrs():Promise<Feed<IrsRecord>>{
 return load(async()=>{
  const response=await fetch("https://www.irs.gov/pub/irs-soi/eo_il.csv",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error("Source unavailable");
  const csv=await response.text();
  if(csv.length>50_000_000)throw new Error("Extract exceeds limit");
  return parseIrsExtract(csv);
 },"Public Illinois EO Business Master File extract; codes and most recent reported tax period may lag. Not proof of current 990 acceptance, exemption reinstatement, or district status.");
}
