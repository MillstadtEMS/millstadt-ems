import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { parseAlerts, parseQuakes, parseGauge, parseWaterStages, currentGauges, combineGauges, parseFires, feedFresh, activeAlert, polygon, type Feed } from "../lib/weather/hazards-model";
const now=Date.parse("2026-12-24T08:00:00Z");
const geometry={type:"Polygon",coordinates:[[[-90,38],[-89,38],[-89,39],[-90,38]]]};
const alert={type:"Feature",geometry,properties:{id:"one",event:"Tornado Warning",headline:"<script>not html</script>",status:"Actual",sent:"2026-12-24T07:50:00Z",expires:"2026-12-24T09:00:00Z",areaDesc:"St. Clair County"}};
test("NWS actual alert polygons, local zone-only fallback, and expired/test alerts",()=>{
 const raw={type:"FeatureCollection",updated:"2026-12-24T08:00:00Z",features:[alert,{...alert,geometry:null,properties:{...alert.properties,id:"watch",event:"Tornado Watch",affectedZones:["https://api.weather.gov/zones/county/ILC163","https://api.weather.gov/zones/county/ILC999","https://bad.example/zones/county/ILC163"]}},{...alert,properties:{...alert.properties,id:"expired",expires:"2026-12-24T07:59:00Z"}},{...alert,properties:{...alert.properties,id:"test",status:"Test"}}]};
 const result=parseAlerts(raw,now);
 assert.equal(result.items.length,2);assert.deepEqual(result.items[0].geometry,geometry);
 assert.deepEqual(result.zoneIds.get("watch"),["ILC163"]);
 assert.equal(result.items[1].geometry,null);
 assert.equal(activeAlert(result.items[0],now+7200000),false);
 assert.throws(()=>parseAlerts({type:"FeatureCollection",features:[{properties:{}}]},now));
 assert.equal(polygon({type:"Polygon",coordinates:[[[999,0],[1,1],[2,2],[999,0]]]}),null);
});
test("USGS filters to actual regional earthquakes from the last seven days",()=>{
 const feature={type:"Feature",id:"nm1",geometry:{type:"Point",coordinates:[-90,38,12]},properties:{type:"earthquake",mag:2.4,place:"Local",time:now-1000,updated:now}};
 const records=parseQuakes({type:"FeatureCollection",features:[feature,{...feature,geometry:{type:"Point",coordinates:[-110,38,12]}},{...feature,properties:{...feature.properties,time:now-8*86400000}},{...feature,properties:{...feature.properties,type:"quarry blast"}}]},now);
 assert.equal(records.length,1);assert.equal(records[0].magnitude,2.4);
 assert.throws(()=>parseQuakes({features:[]},now));
});
test("gauge values and forecasts never substitute missing observations",()=>{
 const gauge=parseGauge({lid:"EADM7",latitude:38.6,longitude:-90.18,name:"St Louis",status:{observed:{primary:-9999,primaryUnit:"ft",validTime:"2026-12-24T07:30:00Z",floodCategory:"unknown"},forecast:{primary:5.2,primaryUnit:"ft",validTime:"2026-12-29T12:00:00Z",floodCategory:"no_flooding"}}},"EADM7");
 assert.equal(gauge.observed?.value,null);assert.equal(gauge.forecast?.value,5.2);
 assert.throws(()=>parseGauge({lid:"OTHER"},"EADM7"));
});
test("USGS uses the latest valid instantaneous height and expires it independently of NOAA",()=>{
 const point=(props:Record<string,unknown>)=>({
  geometry:{type:"Point",coordinates:[-90.17978,38.629]},
  properties:{monitoring_location_id:"USGS-07010000",parameter_code:"00065",statistic_id:"00011",
   unit_of_measure:"ft",time:"2026-12-24T07:45:00+00:00",value:"2.73",approval_status:"Provisional",qualifier:null,...props},
 });
 const rejected=[
  {parameter_code:"00060"},{statistic_id:"00003"},{unit_of_measure:"m"},{qualifier:"ice"},
  {time:"2026-12-24T06:00:00Z"},{time:"2026-12-24T08:01:00Z"},{time:"2026-12-24"},{time:"invalid"},
  {approval_status:"Unknown"},{value:"-9999"},{value:""},{value:"-1e5"},{value:null},{monitoring_location_id:"USGS-12345678"},
 ];
 assert.deepEqual(parseWaterStages({type:"FeatureCollection",features:rejected.map(point)},now),[]);
 const direct=parseWaterStages({type:"FeatureCollection",features:[point({}),point({time:"2026-12-24T07:00:00Z",value:"1.00"})]},now);
 assert.deepEqual(direct[0].usgs,{site:"USGS-07010000",time:"2026-12-24T07:45:00.000Z",feet:2.73,status:"Provisional"});
 const noaa=parseGauge({lid:"EADM7",latitude:38.6,longitude:-90.18,name:"St Louis",status:{
  observed:{primary:2.75,primaryUnit:"ft",validTime:"2026-12-24T07:30:00Z",floodCategory:"action"},
  forecast:{primary:5.2,primaryUnit:"ft",validTime:"2026-12-25T12:00:00Z"}}},"EADM7");
 const merged=combineGauges([noaa],direct);
 assert.equal(merged.length,1);
 assert.deepEqual(merged[0],{...noaa,usgs:direct[0].usgs});
 const expiry=Date.parse("2026-12-24T09:45:00Z");
 assert.deepEqual(currentGauges(direct,expiry),[]);
 assert.equal(currentGauges(merged,expiry)[0].usgs,undefined);
 assert.equal(currentGauges(merged,expiry)[0].forecast?.value,5.2);
 assert.equal(currentGauges(merged,expiry-1)[0].usgs?.feet,2.73);
});
test("FIRMS parsers reject provider error text, filter last day and region",()=>{
 const head="latitude,longitude,acq_date,acq_time,confidence\n";
 const midnight=parseFires(head+"38.5,-90,2026-12-23,0800,n\n38.5,-90,2026-12-23,0801,n\n38.5,-90,2026-12-24,0801,n",now);
 assert.deepEqual(midnight.map(x=>x.time),["2026-12-23T08:01:00.000Z"]);
 assert.deepEqual(parseFires(head+"38.5,-90,2026-12-24,0730,n\n38.5,-110,2026-12-24,0730,n\n38.5,-90,2026-12-20,0730,n",now),[{lat:38.5,lon:-90,time:"2026-12-24T07:30:00.000Z",confidence:"nominal"}]);
 assert.throws(()=>parseFires("invalid map key",now));
 assert.equal(parseFires(head+"38.5,-90,2026-12-24,0730,SECRET_SENTINEL",now)[0].confidence,"unknown");
});
test("stale, unavailable and future source stamps never appear current",()=>{
 const f:Feed<unknown>={state:"ok",checkedAt:"2026-12-24T07:58:00Z",sourceUpdated:"2026-12-24T07:58:00Z",data:[],detail:""};
 assert.equal(feedFresh(f,"alerts",now),true);
 assert.equal(feedFresh(f,"alerts",now+6*60000),false);
 assert.equal(feedFresh({...f,state:"unavailable"},"alerts",now),false);
 assert.equal(feedFresh({...f,sourceUpdated:"2026-12-24T07:20:00Z"},"alerts",now),false);
 assert.equal(feedFresh({...f,sourceUpdated:"2026-12-24T09:00:00Z"},"alerts",now),false);
});
test("public endpoint contains no incoming parameter, account or tracking data, and client never imports secrets",()=>{
 const route=readFileSync("app/api/public/hazards/route.ts","utf8");
 const server=readFileSync("lib/weather/hazards-server.ts","utf8");
 const ui=readFileSync("app/weather/HazardLayers.tsx","utf8");
 assert.match(route,/function GET\(\)/);assert.doesNotMatch(route+server,/lib\/(admin|lounge|board)|currentEmployee|DATABASE_URL|patientId|vehicleLocation/);
 assert.match(server,/^import "server-only";/);assert.match(server,/revalidate:900/);
 assert.doesNotMatch(ui,/NASA_FIRMS_MAP_KEY|USGS_WATER_API_KEY|X-Api-Key|hazards-server|innerHTML|dangerouslySetInnerHTML/);
 assert.match(ui,/textContent/);
});
