import "server-only";
import { unstable_cache } from "next/cache";
import { get } from "node:https";
import { BOUNDS, COUNTIES, GAUGES, WATER_SITES, object, iso, polygon, parseAlerts, parseQuakes, parseGauge, parseWaterStages, combineGauges, currentGauges, parseFires, recentFire, type Feed, type HazardData, type Alert, type Quake, type Gauge, type Hotspot } from "./hazards-model";

const NWS="https://api.weather.gov";
const headers={"User-Agent":"(millstadtems.org, millstadtems@gmail.com)",Accept:"application/geo+json"};
const checked=()=>new Date().toISOString();
const validMapKey=(key:string|undefined):key is string=>!!key&&/^[A-Za-z0-9]{20,80}$/.test(key);
function feed<T>(state:Feed<T>["state"],data:T[],detail:string,checkedAt=checked(),sourceUpdated:string|null=null):Feed<T>{return {state,data,detail,checkedAt,sourceUpdated};}
async function json(url:string,extra?:RequestInit):Promise<unknown>{
 const r=await fetch(url,{...extra,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8500)});
 if(!r.ok)throw new Error("Source unavailable");
 const content=await r.text();
 if(content.length>6_000_000)throw new Error("Source too large");
 return JSON.parse(content);
}
async function alerts():Promise<Feed<Alert>>{
 const stamp=checked();
 try {
  const raw=await json(NWS+"/alerts/active?zone="+COUNTIES.join(","),{headers});
  const result=parseAlerts(raw,Date.now());
  const ids=[...new Set([...result.zoneIds.values()].flat())];
  let partial=false;
  const zones=await Promise.all(ids.map(async id=>{
    try{const z=await json(NWS+"/zones/county/"+id,{headers});const g=object(z)?polygon(z.geometry):null;if(!g)partial=true;return [id,g] as const;}
    catch{partial=true;return [id,null] as const;}
  }));
  const map=new Map(zones);
  for(const a of result.items) a.zoneGeometry=(result.zoneIds.get(a.id)??[]).flatMap(id=>{const g=map.get(id);return g?[g]:[];});
  return feed(partial?"partial":"ok",result.items,"Selected Metro East and St. Louis counties. Dashed county outlines represent affected counties, not a storm-track polygon. Alerts with no available geometry remain listed.",stamp,result.sourceUpdated);
 }catch{return feed("unavailable",[],"NWS alerts could not be verified. Check NWS directly.",stamp);}
}
async function quakes():Promise<Feed<Quake>>{
 const stamp=checked(), now=Date.now();
 try{
  const query=new URLSearchParams({format:"geojson",starttime:new Date(now-7*86400_000).toISOString(),minlatitude:String(BOUNDS.south),maxlatitude:String(BOUNDS.north),minlongitude:String(BOUNDS.west),maxlongitude:String(BOUNDS.east),minmagnitude:"1",limit:"150",orderby:"time",eventtype:"earthquake"});
  const raw=await json("https://earthquake.usgs.gov/fdsnws/event/1/query?"+query.toString());
  const updated=object(raw)&&object(raw.metadata)?iso(raw.metadata.generated):null;
  return feed("ok",parseQuakes(raw,now),"Magnitude 1+ earthquakes reported in the regional box during the past 7 days; up to 150. Preliminary events may be revised.",stamp,updated);
 }catch{return feed("unavailable",[],"USGS earthquake reports could not be verified.",stamp);}
}
async function waterStages(){
 const key=process.env.USGS_WATER_API_KEY?.trim();
 const url="https://api.waterdata.usgs.gov/ogcapi/v1/collections/latest-continuous/items?f=json&monitoring_location_id="+
  WATER_SITES.map(s=>s.site).join(",")+"&parameter_code=00065&limit=30";
 const raw=await json(url,key?{headers:{"X-Api-Key":key}}:undefined);
 return parseWaterStages(raw,Date.now());
}
async function gauges():Promise<Feed<Gauge>>{
 const stamp=checked();
 const [result,water]=await Promise.all([
  Promise.allSettled(GAUGES.map(async id=>parseGauge(await json("https://api.water.noaa.gov/nwps/v1/gauges/"+id),id))),
  waterStages().catch(()=>[]),
 ]);
 const noaa=result.flatMap(r=>r.status==="fulfilled"?[r.value]:[]);
 const rows=combineGauges(noaa,water);
 return feed("ok",rows,"NOAA observations and forecasts, plus USGS stream heights. Each gauge has its own reference level. Heights do not indicate road depth or bridge clearance.",stamp);
}
function freshGauges(cached:Feed<Gauge>):Feed<Gauge>{
 const data=currentGauges(cached.data,Date.now());
 const full=GAUGES.every(id=>data.some(g=>g.id===id))&&WATER_SITES.every(s=>data.some(g=>g.usgs?.site===s.site));
 return {...cached,data,state:full?"ok":data.length?"partial":"unavailable"};
}
/** NASA requires the map key in its HTTPS request path. Keep outside Next fetch logging and raw response caches. */
async function firmsRequest(key:string):Promise<string>{
 // Two UTC calendar days cover a rolling 24-hour window across midnight.
 const path="/api/area/csv/"+key+"/VIIRS_NOAA20_NRT/"+[BOUNDS.west,BOUNDS.south,BOUNDS.east,BOUNDS.north].join(",")+"/2";
 return new Promise((resolve,reject)=>{
  let size=0,body="";
  const req=get({hostname:"firms.modaps.eosdis.nasa.gov",path,protocol:"https:",timeout:8500},res=>{
   if(res.statusCode!==200){res.resume();reject(new Error("FIRMS unavailable"));return;}
   res.setEncoding("utf8");
   res.on("data",(chunk:string)=>{size+=chunk.length;if(size>2_000_000){req.destroy();reject(new Error("FIRMS response too large"));}else body+=chunk;});
   res.on("end",()=>resolve(body));
   res.on("error",()=>reject(new Error("FIRMS unavailable")));
  });
  const timer=setTimeout(()=>{req.destroy();reject(new Error("FIRMS timeout"));},9000);
  req.on("close",()=>clearTimeout(timer));
  req.on("timeout",()=>{req.destroy();reject(new Error("FIRMS timeout"));});
  req.on("error",()=>reject(new Error("FIRMS unavailable")));
 });
}
async function fires():Promise<Feed<Hotspot>>{
 const stamp=checked(),key=process.env.NASA_FIRMS_MAP_KEY;
 if(!validMapKey(key))return feed("unconfigured",[],"NASA FIRMS server map key not configured.",stamp);
 try{
  return feed("ok",parseFires(await firmsRequest(key),Date.now()),"NASA NOAA-20 VIIRS near-real-time thermal anomalies, last 24 hours, up to 500. Satellite observations can be delayed, miss fires, or include industrial heat; not confirmed fire incidents.",stamp);
 }catch{return feed("unavailable",[],"NASA FIRMS data unavailable; check the official source.",stamp);}
}
const cachedAlerts=unstable_cache(alerts,["public-hazards-nws-v1"],{revalidate:60});
const cachedQuakes=unstable_cache(quakes,["public-hazards-usgs-v1"],{revalidate:300});
const cachedGauges=unstable_cache(gauges,["public-hazards-nwps-water-v2"],{revalidate:300});
const cachedFires=unstable_cache(fires,["public-hazards-firms-v2"],{revalidate:900});
export async function publicHazards():Promise<HazardData>{
 const [a,q,g,f]=await Promise.allSettled([cachedAlerts(),cachedQuakes(),cachedGauges(),validMapKey(process.env.NASA_FIRMS_MAP_KEY)?cachedFires():fires()]);
 const now=Date.now();
 return {
  alerts:a.status==="fulfilled"?a.value:feed("unavailable",[],"NWS unavailable."),
  quakes:q.status==="fulfilled"?q.value:feed("unavailable",[],"USGS unavailable."),
  gauges:g.status==="fulfilled"?freshGauges(g.value):feed("unavailable",[],"River gauges unavailable."),
  fires:f.status==="fulfilled"?{...f.value,data:f.value.data.filter(x=>recentFire(x,now))}:feed("unavailable",[],"FIRMS unavailable."),
 };
}
