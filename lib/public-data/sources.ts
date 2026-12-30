import { unstable_cache } from "next/cache";
import * as XLSX from "xlsx";

type Row = Record<string, unknown>;
export type DataCard = { title: string; source: string; note: string; checked: string; period: string; status: "Available" | "Stale" | "Unknown" | "Unavailable" | "Manual"; rows: string[][]; columns: string[] };
const txt = (v: unknown) => typeof v === "string" || typeof v === "number" ? String(v).slice(0, 180) : "Unknown";
const date = (v: unknown) => /^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : "Unknown";
const stale = (d: string, days: number) => Number.isFinite(Date.parse(d)) && Date.now() - Date.parse(d) > days * 86400000;
const num = (v: unknown) => v === "" || v == null || !Number.isFinite(Number(v)) ? "Unknown" : Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 });
function list(v: unknown): Row[] {
  if (!Array.isArray(v) || !v.every(x => x && typeof x === "object" && !Array.isArray(x))) throw Error("Invalid upstream response");
  return v;
}
async function get(url: string, method = "GET") {
  const r = await fetch(url, { method, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000), headers: { accept: method === "HEAD" ? "*/*" : "application/json", "user-agent": "MillstadtEMS public-data dashboard/1.0 (https://www.millstadtems.org)" } });
  if (!r.ok) throw Error("Source unavailable");
  return r;
}
async function json(url: string) { return (await get(url)).json(); }
function query(base: string, params: Record<string,string>) { return base + "?" + new URLSearchParams(params); }
function card(title: string, source: string, note: string, columns: string[], load: () => Promise<{ rows: string[][]; period: string; stale?: boolean }>) {
  return unstable_cache(async (): Promise<DataCard> => {
    const checked = new Date().toISOString();
    try {
      const result = await load();
      return { title, source, note, columns, checked, period: result.period, status: !result.rows.length || result.period === "Unknown" ? "Unknown" : result.stale ? "Stale" : "Available", rows: result.rows };
    } catch { return { title, source, note, columns, checked, status: "Unavailable", period: "Unknown", rows: [] }; }
  }, ["admin-public-data-v1", title], { revalidate: 86400 });
}
const cdc = card("Respiratory ED trends", "https://data.cdc.gov/d/rdmq-nq56", "St. Clair health service area includes other counties; percentages of reporting ED visits, not Millstadt cases. Not clinical guidance.", ["Week ending", "COVID-19 %", "Influenza %", "RSV %", "COVID / Flu / RSV trends"], async () => {
  const rows = list(await json(query("https://data.cdc.gov/resource/rdmq-nq56.json", { fips: "17163", "$order": "week_end DESC", "$limit": "8" }))).filter(r => r.fips === "17163");
  const period = date(rows[0]?.week_end);
  return { period, stale: stale(period, 21), rows: rows.map(r => [date(r.week_end), num(r.percent_visits_covid), num(r.percent_visits_influenza), num(r.percent_visits_rsv), [r.ed_trends_covid,r.ed_trends_influenza,r.ed_trends_rsv].map(txt).join(" / ")]) };
});
const pdc = (nursing: boolean) => card(nursing ? "Nursing facility directory" : "Hospital directory", "https://data.cms.gov/provider-data/dataset/" + (nursing ? "4pq5-n9py" : "xubh-q36u"), "St. Clair County, up to 100 records. CMS quality rating is historical; certified beds do not indicate availability. Not a destination or transfer decision.", ["Facility", "Address", "Overall rating (1–5)", nursing ? "Certified beds" : "Emergency services (reported)"], async () => {
  const id = nursing ? "4pq5-n9py" : "xubh-q36u";
  const base = "https://data.cms.gov/provider-data/api/1/";
  const [data, meta] = await Promise.all([json(query(base+"datastore/query/"+id+"/0", { "conditions[0][property]":"state", "conditions[0][value]":"IL", "conditions[1][property]":"countyparish", "conditions[1][value]": nursing ? "St. Clair" : "ST. CLAIR", limit:"100" })), json(base+"metastore/schemas/dataset/items/"+id).catch(()=>null)]);
  const period = date(meta?.modified ?? meta?.[0]?.modified);
  return { period, stale: stale(period, 120), rows: list(data.results).filter(r=>r.state==="IL" && txt(r.countyparish).toLowerCase()==="st. clair").map(r => [txt(nursing?r.provider_name:r.facility_name), [nursing?r.provider_address:r.address,r.citytown,r.state,r.zip_code].map(txt).join(", "),txt(nursing?r.overall_rating:r.hospital_overall_rating),txt(nursing?r.number_of_certified_beds:r.emergency_services)]) };
});
const medicare = card("Medicare county planning", "https://data.cms.gov/summary-statistics-on-use-and-payments/medicare-geographic-comparisons/medicare-geographic-variation-by-national-state-county", "2024 published annual release, St. Clair County. Original Medicare utilization/payment statistics are geographic aggregates, not agency revenue, contracts, claims or current rates.", ["Metric","Value"], async()=>{
  const rows = list(await json(query("https://data.cms.gov/data-api/v1/dataset/1e426446-7192-4c40-bb9c-c9d801bdf671/data", { "filter[BENE_GEO_CD]":"17163","filter[YEAR]":"2024","filter[BENE_AGE_LVL]":"All",size:"1"})));
  const r=rows.find(r=>r.BENE_GEO_CD==="17163" && r.BENE_AGE_LVL==="All" && txt(r.YEAR)==="2024");
  return {period:"2024 annual release",rows:r?[["Total Medicare beneficiaries",num(r.BENES_TOTAL_CNT)],["Original Medicare beneficiaries",num(r.BENES_OM_CNT)],["Medicare Advantage beneficiaries",num(r.BENES_MA_CNT)],["Ambulance events per 1,000 Original Medicare beneficiaries",num(r.AMBLNC_EVNTS_PER_1000_BENES)],["Standardized ambulance Medicare payment per user (USD)",num(r.AMBLNC_MDCR_STDZD_PYMT_PER_USER)]]:[]};
});
const npi = card("Agency NPI registry", "https://npiregistry.cms.hhs.gov/", "Exact organizational NPI 1780709139. An NPI is not proof of licensure, enrollment, credentialing or successor district authority. No individual provider records collected.", ["Organization","NPI","Registry status","Taxonomy","Registry update"], async()=>{
  const d=await json("https://npiregistry.cms.hhs.gov/api/?version=2.1&enumeration_type=NPI-2&number=1780709139");
  const rows=list(d.results).filter(r=>String(r.number)==="1780709139" && r.enumeration_type==="NPI-2");
  const r=rows[0];
  const b=r?.basic as Row|undefined;
  return {period:date(b?.last_updated),rows:r&&b?[[txt(b.organization_name),txt(r.number),b.status==="A"?"Active in NPPES":b.status==="D"?"Deactivated":"Unknown",list(r.taxonomies).map(t=>txt(t.desc)).join("; "),date(b.last_updated)]]:[]};
});
const epa=card("EPA-regulated facility records","https://echo.epa.gov/","RCRA public registered facility records and counts only, not live incidents or chemical inventories. Selected local municipality/ZIP query and first 25 Millstadt registry records are not an exhaustive hazard assessment. Consult authorized preplans.",["Search area","Registry detail"],async()=>{
  const queries=[["Millstadt ZIP 62260",{p_zip:"62260"}],["Belleville",{p_ct:"BELLEVILLE"}],["East St. Louis",{p_ct:"EAST ST LOUIS"}]];
  const rows=await Promise.all(queries.map(async ([label,params])=>{
    const d=await json(query("https://echodata.epa.gov/echo/rcra_rest_services.get_facilities",{output:"JSON",p_st:"IL",responseset:String(label)==="Millstadt ZIP 62260"?"25":"1",...(params as Record<string,string>)}));
    if(d.Results?.Message!=="Success" || !/^\d+$/.test(String(d.Results.QueryRows))) throw Error("Unexpected EPA response");
    const summary = [String(label), num(d.Results.QueryRows)+" matching records"];
    if (String(label)!=="Millstadt ZIP 62260" || !/^\d+$/.test(String(d.Results.QueryID)) || Number(d.Results.QueryRows)===0) return [summary];
    try {
      const page=await json(query("https://echodata.epa.gov/echo/rcra_rest_services.get_qid",{output:"JSON",qid:String(d.Results.QueryID),pageno:"1"}));
      const facilities=list(page.Results?.Facilities).filter(r=>r.RCRAState==="IL" && txt(r.RCRAZip).startsWith("62260")).slice(0,25);
      return [summary,...facilities.map(r=>[txt(r.RCRAName),txt(r.RCRACity)+" · "+txt(r.RCRAStatus)])];
    } catch { return [summary,["Local facility list","Unavailable; consult official ECHO portal"]]; }
  }));
  return {period:"Registry query; revision date not supplied",rows:rows.flat()};
});
const oig=card("OIG LEIE publication","https://oig.hhs.gov/exclusions/leie-database-supplement-downloads/","Official downloadable exclusion list publication only. Authorized staff must verify identities and document screening separately in the official portal; never infer exclusion or clearance from a name match. No SSNs or personnel records collected.",["File","HTTP Last-Modified"],async()=>{
  const r=await get("https://oig.hhs.gov/exclusions/downloadables/UPDATED.csv","HEAD");
  const d=r.headers.get("last-modified"); const period=d && Number.isFinite(Date.parse(d))?new Date(d).toISOString().slice(0,10):"Unknown";
  return {period,stale:stale(period,45),rows:[["Official full LEIE CSV (not downloaded)",period]]};
});
const census=card("Public address planning","https://geocoding.geo.census.gov/geocoder/","Fixed example: public EMS station only. Coordinates are address-range interpolated, not dispatch-grade or patient addresses.",["Matched public address","Latitude","Longitude"],async()=>{
  const d=await json(query("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress",{address:"100 E Laurel St Millstadt IL 62260",benchmark:"Public_AR_Current",format:"json"}));
  return {period:"Current public address-range benchmark",rows:list(d.result?.addressMatches).slice(0,3).map(r=>[txt(r.matchedAddress),txt((r.coordinates as Row)?.y),txt((r.coordinates as Row)?.x)])};
});
const fuel=card("Midwest weekly fuel prices","https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_r20_w.htm","EIA Midwest PADD 2 retail average, dollars per gallon including taxes; not agency purchase price.",["Fuel","Week","USD / gallon"],async()=>{
  const rows=await Promise.all([["Regular gasoline","EMM_EPMR_PTE_R20_DPG"],["On-highway diesel","EMD_EPD2D_PTE_R20_DPG"]].map(async ([label,series])=>{
    const r=await fetch("https://www.eia.gov/dnav/pet/hist_xls/"+series+"w.xls",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
    if(!r.ok) throw Error("Fuel source unavailable");
    const bytes=await r.arrayBuffer();
    if(bytes.byteLength>2_000_000) throw Error("Fuel file too large");
    const book=XLSX.read(bytes,{type:"array",cellDates:true});
    const sheet=book.Sheets["Data 1"];
    if(!sheet) throw Error("Fuel sheet missing");
    const values=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,raw:true});
    if(values[1]?.[1]!==series) throw Error("Unexpected fuel series");
    const valid=values.filter(row=>row[0] instanceof Date && typeof row[1]==="number" && Number.isFinite(row[1]) && row[1]>0);
    const latest=valid.at(-1);
    if(!latest) throw Error("Fuel date unknown");
    return [label,(latest[0] as Date).toISOString().slice(0,10),num(latest[1])];
  }));
  const period=rows.map(row=>row[1]).sort()[0];
  return {period,stale:stale(period,21),rows};
});
export const sources=[cdc,pdc(false),pdc(true),medicare,npi,epa,oig,census,fuel];
export const manualSources=[{title:"FCC ULS · WSL894",source:"https://wireless2.fcc.gov/UlsSearch/searchLicense.jsp",note:"Manual exact call-sign confirmation; license status and renewal date not automatically verified."},{title:"Illinois EMS licensing",source:"https://dph.illinois.gov/topics-services/emergency-preparedness-response/ems.html",note:"Official licensing information only; authorized access pending."},{title:"St. Clair County GIS",source:"https://www.co.st-clair.il.us/",note:"Official county portal; authorized GIS access pending."}];
