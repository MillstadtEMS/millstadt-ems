/** Public environmental data only; fixed regional extent, never employee or vehicle positions. */
import type { Polygon, MultiPolygon } from "geojson";
export const BOUNDS = { west:-92, south:36.8, east:-88, north:40 };
export const COUNTIES = ["ILC163","ILC133","ILC119","ILC157","ILC027","MOC099","MOC189","MOC510"] as const;
export const GAUGES = ["EADM7","CHSI2","ALNI2"] as const;
export const WATER_SITES = [
 {site:"USGS-05594600",name:"Silver Creek near Mascoutah"},
 {site:"USGS-05595000",name:"Kaskaskia River at New Athens"},
 {site:"USGS-07010000",name:"Mississippi River at St. Louis",noaa:"EADM7"},
 {site:"USGS-05594800",name:"Silver Creek near Freeburg"},
 {site:"USGS-05595200",name:"Richland Creek near Hecker"},
] satisfies {site:string;name:string;noaa?:string}[];
export type Geometry=Polygon|MultiPolygon;
export type Alert={id:string; event:string; headline:string; areas:string; sent:string; expires:string; geometry:Geometry|null; zoneGeometry:Geometry[]};
export type Quake={id:string; lat:number; lon:number; magnitude:number; place:string; time:string; updated:string|null};
export type GaugeReading={value:number|null; unit:string; category:string; validTime:string|null};
export type WaterStage={site:string; feet:number; time:string; status:"Approved"|"Provisional"};
export type Gauge={id:string; name:string; lat:number; lon:number; observed:GaugeReading|null; forecast:GaugeReading|null; usgs?:WaterStage};
export type Hotspot={lat:number; lon:number; time:string; confidence:string};
export type Feed<T>={state:"ok"|"partial"|"unavailable"|"unconfigured"; checkedAt:string; sourceUpdated:string|null; data:T[]; detail:string};
export type HazardData={alerts:Feed<Alert>; quakes:Feed<Quake>; gauges:Feed<Gauge>; fires:Feed<Hotspot>};
export const SOURCE_LINKS={alerts:"https://www.weather.gov/lsx/",quakes:"https://earthquake.usgs.gov/earthquakes/map/",gauges:"https://water.noaa.gov/",fires:"https://firms.modaps.eosdis.nasa.gov/map/"};
export const FRESH_MS={alerts:5*60_000,quakes:20*60_000,gauges:30*60_000,fires:45*60_000};
type Obj=Record<string,unknown>;
export const object=(v:unknown):v is Obj=>!!v&&typeof v==="object"&&!Array.isArray(v);
export const str=(v:unknown,max=300)=>typeof v==="string"?v.slice(0,max):"";
export const num=(v:unknown):number|null=>typeof v==="number"&&Number.isFinite(v)?v:null;
export function iso(v:unknown):string|null {
 if(typeof v!=="string"&&typeof v!=="number")return null;
 const t=new Date(v);
 return Number.isFinite(t.getTime())?t.toISOString():null;
}
export function inRegion(lat:number,lon:number){return lat>=BOUNDS.south&&lat<=BOUNDS.north&&lon>=BOUNDS.west&&lon<=BOUNDS.east;}
export function feedFresh(feed:Feed<unknown>,kind:keyof typeof FRESH_MS,now:number){
 const checked=Date.parse(feed.checkedAt);
 const updated=feed.sourceUpdated ? Date.parse(feed.sourceUpdated) : checked;
 const age=now-checked,sourceAge=now-updated;
 if(feed.state==="unavailable"||feed.state==="unconfigured")return false;
 return Number.isFinite(age)&&Number.isFinite(sourceAge)&&age>=-120_000&&sourceAge>=-120_000&&age<=FRESH_MS[kind]&&sourceAge<=FRESH_MS[kind];
}
export const activeAlert=(alert:Alert,now:number)=>Date.parse(alert.sent)<=now&&Date.parse(alert.expires)>now;
export function polygon(value:unknown):Geometry|null{
 if(!object(value)||!Array.isArray(value.coordinates))return null;
 const ring=(r:unknown):boolean=>Array.isArray(r)&&r.length>=4&&r.length<=15000&&r.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==="number"&&Number.isFinite(x))&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90)&&r[0][0]===r[r.length-1][0]&&r[0][1]===r[r.length-1][1];
 const poly=(p:unknown):boolean=>Array.isArray(p)&&p.length>0&&p.length<=30&&p.every(ring);
 if(value.type==="Polygon"&&poly(value.coordinates))return value as unknown as Polygon;
 if(value.type==="MultiPolygon"&&value.coordinates.length<=30&&value.coordinates.length>0&&value.coordinates.every(poly))return value as unknown as MultiPolygon;
 return null;
}
function features(raw:unknown):Obj[]{
 if(!object(raw)||raw.type!=="FeatureCollection"||!Array.isArray(raw.features)||!raw.features.every(object))throw new Error("Malformed feature collection");
 return raw.features;
}
export function parseAlerts(raw:unknown,now:number){
 const items:Alert[]=[];const zoneIds=new Map<string,string[]>();
 for(const f of features(raw)){
  if(!object(f.properties))throw new Error("Malformed alert");
  const p=f.properties, id=str(p.id??f.id),event=str(p.event),sent=iso(p.sent),expires=iso(p.expires);
  if(typeof p.status!=="string")throw new Error("Alert status missing");
  if(p.status!=="Actual")continue;
  if(!id||!event||!sent||!expires)throw new Error("Alert missing required fields");
  if(Date.parse(expires)<=now)continue;
  if(Date.parse(sent)>now+120_000)throw new Error("Alert timestamp invalid");
  const geometry=polygon(f.geometry);
  items.push({id,event,headline:str(p.headline,500),areas:str(p.areaDesc,500),sent,expires,geometry,zoneGeometry:[]});
  if(!geometry){
   const ids=(Array.isArray(p.affectedZones)?p.affectedZones:[]).flatMap(z=>{
    if(typeof z!=="string")return [];
    const match=/^https:\/\/api\.weather\.gov\/zones\/county\/([A-Z]{3}\d{3})$/.exec(z);
    return match&&(COUNTIES as readonly string[]).includes(match[1])?[match[1]]:[];
   });
   if(object(p.geocode)&&Array.isArray(p.geocode.UGC)) for(const code of p.geocode.UGC) if(typeof code==="string"&&(COUNTIES as readonly string[]).includes(code))ids.push(code);
   zoneIds.set(id,[...new Set(ids)]);
  }
 }
 return {items:[...new Map(items.map(x=>[x.id,x])).values()],zoneIds,sourceUpdated:object(raw)?iso(raw.updated):null};
}
export function parseQuakes(raw:unknown,now:number):Quake[]{
 const list:Quake[]=[];
 for(const f of features(raw)){
  if(!object(f.geometry)||f.geometry.type!=="Point"||!Array.isArray(f.geometry.coordinates)||!object(f.properties))throw new Error("Malformed quake");
  const [lon,lat]=f.geometry.coordinates, p=f.properties, magnitude=num(p.mag),time=iso(p.time);
  if(typeof lat!=="number"||typeof lon!=="number"||!Number.isFinite(lat)||!Number.isFinite(lon))throw new Error("Invalid quake coordinates");
  if(!inRegion(lat,lon)||p.type!=="earthquake"||magnitude===null||magnitude<1||!time||Date.parse(time)<now-7*86400_000||Date.parse(time)>now)continue;
  const id=str(f.id,80);
  if(!id)throw new Error("Invalid earthquake ID");
  list.push({id,lat,lon,magnitude,place:str(p.place),time,updated:iso(p.updated)});
 }
 return list.slice(0,150);
}
export function parseGauge(raw:unknown,id:string):Gauge{
 if(!object(raw)||raw.lid!==id||!object(raw.status))throw new Error("Invalid gauge");
 const lat=num(raw.latitude),lon=num(raw.longitude);
 if(lat===null||lon===null||!inRegion(lat,lon))throw new Error("Invalid gauge location");
 const reading=(v:unknown):GaugeReading|null=>{
  if(!object(v))return null;
  const value=num(v.primary);
  return {value:value!==null&&value>-9990?value:null,unit:str(v.primaryUnit,12),category:str(v.floodCategory,40),validTime:iso(v.validTime)};
 };
 return {id,name:str(raw.name),lat,lon,observed:reading(raw.status.observed),forecast:reading(raw.status.forecast)};
}
function currentStage(time:string,now:number){
 const age=now-Date.parse(time);
 return age>=0&&age<2*3600_000;
}

// A new NOAA forecast never refreshes an older USGS observation in the same row.
export function currentGauges(rows:Gauge[],now:number):Gauge[]{
 return rows.flatMap(row=>{
  if(!row.usgs||currentStage(row.usgs.time,now))return [row];
  return row.id===row.usgs.site ? [] : [{...row,usgs:undefined}];
 });
}

export function parseWaterStages(raw:unknown,now:number):Gauge[]{
 const latest=new Map<string,Gauge>();
 for(const f of features(raw)){
  if(!object(f.properties)||!object(f.geometry)||f.geometry.type!=="Point"||!Array.isArray(f.geometry.coordinates))continue;
  const p=f.properties,[lon,lat]=f.geometry.coordinates;
  const station=WATER_SITES.find(s=>s.site===p.monitoring_location_id);
  if(!station||!Number.isFinite(lat)||!Number.isFinite(lon)||!inRegion(lat,lon))continue;
  // Only instantaneous gauge heights in feet, never elevations, flow, or qualified estimates.
  if(p.parameter_code!=="00065"||p.statistic_id!=="00011"||p.unit_of_measure!=="ft"||p.qualifier!=null||
     (p.approval_status!=="Approved"&&p.approval_status!=="Provisional")||
     typeof p.value!=="string"||!/^-?\d+(?:\.\d+)?$/.test(p.value)||
     typeof p.time!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(p.time))continue;
  const feet=Number(p.value),time=iso(p.time);
  if(!time||!currentStage(time,now)||!Number.isFinite(feet)||feet < -100||feet > 1000)continue;
  const {site,name}=station;
  if((latest.get(site)?.usgs?.time??"")>=time)continue;
  latest.set(site,{id:site,name,lat,lon,observed:null,forecast:null,usgs:{site,feet,time,status:p.approval_status}});
 }
 return [...latest.values()];
}

// Merge only verified station pairs, preserving both providers' own times and units.
export function combineGauges(noaa:Gauge[],water:Gauge[]):Gauge[]{
 const rows=[...noaa];
 for(const row of water){
  const lid=WATER_SITES.find(s=>s.site===row.id)?.noaa;
  const match=rows.findIndex(g=>g.id===lid);
  if(match===-1)rows.push(row);
  else if(rows[match].observed?.category!=="out_of_service")rows[match]={...rows[match],usgs:row.usgs};
 }
 return rows;
}
export function recentFire(f:Hotspot,now:number){
 const age=now-Date.parse(f.time);
 return age>=0&&age<24*3600_000;
}
export function parseFires(csv:string,now:number):Hotspot[]{
 const rows=csv.trim().split(/\r?\n/);
 const header=rows.shift()?.split(",").map(x=>x.trim().replace(/^\uFEFF/,""))??[];
 const keys=["latitude","longitude","acq_date","acq_time","confidence"];
 if(keys.some(x=>!header.includes(x)))throw new Error("Unexpected FIRMS response");
 const results:Hotspot[]=[];
 for(const row of rows){
  const r=row.split(","),get=(key:string)=>r[header.indexOf(key)]??"";
  if(!row.trim())continue;
  const lat=Number(get("latitude")),lon=Number(get("longitude")),day=get("acq_date"),hour=get("acq_time").padStart(4,"0");
  if(!get("latitude")||!get("longitude")||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^\d{4}$/.test(hour)||!Number.isFinite(lat)||!Number.isFinite(lon))throw new Error("Invalid FIRMS row");
  const time=iso(day+"T"+hour.slice(0,2)+":"+hour.slice(2)+":00Z");
  const confidenceCode=get("confidence").toLowerCase();
  const confidence=confidenceCode==="l"||confidenceCode==="low"?"low":confidenceCode==="n"||confidenceCode==="nominal"?"nominal":confidenceCode==="h"||confidenceCode==="high"?"high":"unknown";
  if(time&&inRegion(lat,lon)&&recentFire({lat,lon,time,confidence},now))results.push({lat,lon,time,confidence});
 }
 return results.slice(0,500);
}
