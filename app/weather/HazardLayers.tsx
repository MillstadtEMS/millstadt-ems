"use client";

import { useEffect, useMemo, useState } from "react";
import type * as Leaflet from "leaflet";
import { activeAlert, currentGauges, feedFresh, recentFire, SOURCE_LINKS, type Feed, type HazardData, type Gauge, type GaugeReading } from "@/lib/weather/hazards-model";

type LayerKey=keyof HazardData;
const layers: {key:LayerKey;label:string;color:string}[]=[
 {key:"alerts",label:"NWS alerts",color:"#f87171"},
 {key:"quakes",label:"Earthquakes",color:"#c084fc"},
 {key:"gauges",label:"River gauges",color:"#38bdf8"},
 {key:"fires",label:"Thermal detections",color:"#fb923c"},
];
const format=(t:string|null)=>t?new Date(t).toLocaleString("en-US",{timeZone:"America/Chicago",dateStyle:"short",timeStyle:"short"})+" CT":"Not reported";
const freshReading=(r:GaugeReading|null,now:number)=>!!r?.validTime&&Date.parse(r.validTime)<=now+120_000&&now-Date.parse(r.validTime)<3*3600_000;
const reading=(r:GaugeReading|null,now:number,forecast=false)=>{
 if(!r||r.value===null||!r.validTime)return "Not reported";
 const stale=forecast?Date.parse(r.validTime)<now:!freshReading(r,now);
 return `${r.value} ${r.unit} · valid ${format(r.validTime)} · ${r.category.replaceAll("_"," ")||"category not reported"}${stale?" · stale":""}`;
};
function gaugeLines(g:Gauge,now:number){
 const lines:string[]=[];
 if(g.usgs)lines.push(`USGS · ${g.usgs.feet.toFixed(2)} ft · ${g.usgs.status} · observed ${format(g.usgs.time)}`);
 if(g.id!==g.usgs?.site)lines.push("NOAA observed: "+reading(g.observed,now),"NOAA forecast summary: "+reading(g.forecast,now,true));
 return lines;
}
function popup(title:string,lines:string[]){
 const node=document.createElement("div");
 const h=document.createElement("strong");h.textContent=title;node.append(h);
 for(const value of lines){const p=document.createElement("div");p.textContent=value;node.append(p);}
 return node;
}
function sourceState(feed:Feed<unknown>|undefined,key:LayerKey,now:number,error:boolean){
 if(!feed)return error?"Unavailable":"Checking";
 if(error)return "Update failed · overlays hidden";
 if(feed.state==="unconfigured")return "Not configured";
 if(feed.state==="unavailable")return "Unavailable";
 if(!feedFresh(feed,key,now))return "Stale · overlays hidden";
 return feed.state==="partial"?"Partial results":"Source checked";
}

export default function HazardLayers({map,L}:{map:Leaflet.Map|null;L:typeof Leaflet|null}){
 const [data,setData]=useState<HazardData|null>(null);
 const [error,setError]=useState(false);
 const [now,setNow]=useState(()=>Date.now());
 const gauges=useMemo(()=>currentGauges(data?.gauges.data??[],now),[data,now]);
 const [enabled,setEnabled]=useState<Record<LayerKey,boolean>>({alerts:true,quakes:false,gauges:false,fires:false});
 useEffect(()=>{
  let live=true;
  let controller:AbortController|undefined;
  const refresh=()=>{
   controller?.abort();controller=new AbortController();
   const signal=controller.signal;
   fetch("/api/public/hazards",{signal,cache:"no-store"})
    .then(r=>{if(!r.ok)throw new Error("Hazards unavailable");return r.json();})
    .then((value:HazardData)=>{
      if(!value||layers.some(({key})=>!value[key]||!Array.isArray(value[key].data)))throw new Error("Invalid hazard response");
      if(live&&!signal.aborted){setData(value);setError(false);setNow(Date.now());}
    })
    .catch(()=>{if(live&&!signal.aborted){setError(true);setNow(Date.now());}});
  };
  refresh();
  const poll=setInterval(()=>{if(document.visibilityState==="visible")refresh();},120000);
  const expiry=setInterval(()=>setNow(Date.now()),30000);
  document.addEventListener("visibilitychange",refresh);
  return()=>{live=false;controller?.abort();clearInterval(poll);clearInterval(expiry);document.removeEventListener("visibilitychange",refresh);};
 },[]);
 useEffect(()=>{
  if(!map||!L||!data||error)return;
  const group=L.layerGroup().addTo(map);
  if(enabled.alerts&&feedFresh(data.alerts,"alerts",now)){
   for(const item of data.alerts.data.filter(a=>activeAlert(a,now))){
    const color=item.event.toLowerCase().includes("warning")?"#ef4444":"#fbbf24";
    const message=[item.headline,item.areas,"Issued "+format(item.sent),"Expires "+format(item.expires)].filter(Boolean);
    if(item.geometry)L.geoJSON(item.geometry,{style:{color,weight:3,fillOpacity:0.14}}).bindPopup(popup(item.event,message)).addTo(group);
    else for(const geometry of item.zoneGeometry)L.geoJSON(geometry,{style:{color,weight:2,dashArray:"6 7",fillOpacity:0.08}}).bindPopup(popup(item.event,["Affected county boundary, not storm track",...message])).addTo(group);
   }
  }
  if(enabled.quakes&&feedFresh(data.quakes,"quakes",now)){
   for(const q of data.quakes.data.filter(q=>Date.parse(q.time)>=now-7*86400_000&&Date.parse(q.time)<=now)){
    L.circleMarker([q.lat,q.lon],{radius:Math.max(5,Math.min(13,4+q.magnitude*1.6)),color:"#c084fc",fillOpacity:0.75,weight:2}).bindPopup(popup("USGS magnitude "+q.magnitude,[q.place,format(q.time),"Report updated "+format(q.updated)])).addTo(group);
   }
  }
  if(enabled.gauges&&feedFresh(data.gauges,"gauges",now)){
   for(const g of gauges){
    const stale=!g.usgs&&!freshReading(g.observed,now);
    L.circleMarker([g.lat,g.lon],{radius:7,color:stale?"#94a3b8":"#38bdf8",fillOpacity:0.85,weight:2}).bindPopup(popup(g.name,gaugeLines(g,now))).addTo(group);
   }
  }
  if(enabled.fires&&feedFresh(data.fires,"fires",now)){
   for(const f of data.fires.data.filter(x=>recentFire(x,now))){
    L.circleMarker([f.lat,f.lon],{radius:5,color:"#fb923c",fillOpacity:0.55,weight:2}).bindPopup(popup("Satellite thermal detection — not a confirmed fire",["Observed "+format(f.time),"Source confidence: "+f.confidence])).addTo(group);
   }
  }
  return()=>{group.remove();};
 },[map,L,data,error,now,enabled,gauges]);
 const alerts=data?.alerts.data.filter(a=>activeAlert(a,now))??[];
 return <section className="border-t border-white/8 bg-[#020912] px-4 py-5 sm:px-5" aria-label="Regional hazard overlays">
  <div className="flex flex-wrap items-start justify-between gap-3">
   <div><h3 className="font-bold text-slate-100">Regional hazard overlays</h3><p className="mt-1 text-xs text-slate-400">Independent of the radar time scrubber. Latest reported alerts and observations, not historical radar-frame hazards.</p></div>
   <span className="text-xs text-amber-200">Official feeds · informational only</span>
  </div>
  <div className="my-3 flex flex-wrap gap-2">{layers.map(({key,label,color})=><button type="button" key={key} aria-pressed={enabled[key]} onClick={()=>setEnabled(v=>({...v,[key]:!v[key]}))} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${enabled[key]?"border-slate-400 bg-slate-800 text-white":"border-slate-700 bg-slate-950/40 text-slate-400"}`}><span className="h-3 w-3 rounded-full" style={{background:color}}/>{label} <span className="text-xs">{enabled[key]?"On":"Off"}</span></button>)}</div>
  <div className="grid gap-3 md:grid-cols-2">
   {layers.map(({key,label})=>{
    const f=data?.[key] as Feed<unknown>|undefined,available=!!f&&feedFresh(f,key,now)&&!error;
    const count=key==="alerts"?alerts.length:key==="quakes"?data?.quakes.data.filter(q=>Date.parse(q.time)>=now-7*86400_000).length:key==="fires"?data?.fires.data.filter(x=>recentFire(x,now)).length:gauges.length;
    return <div key={key} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-sm">
     <div className="flex flex-wrap justify-between gap-2"><strong>{label}</strong><span className={available?"text-sky-300 text-xs":"text-amber-300 text-xs"}>{sourceState(f,key,now,error)}</span></div>
     <p className="mt-1 text-xs text-slate-400">Checked: {format(f?.checkedAt??null)}{f?.sourceUpdated&&" · Source timestamp "+format(f.sourceUpdated)}</p>
     <p className="mt-1 text-xs text-slate-300">{f?.detail??"Waiting for hazard data."}</p>
     {available&&<p className="mt-2 text-sm">{count===0?(key==="alerts"?"No active alerts returned for selected counties. This is not an all-clear.":"No matching records returned for the stated query."):count+" reported "+(key==="alerts"?"active alerts":key==="quakes"?"earthquakes":key==="gauges"?"gauges":"thermal detections")}</p>}
     {available&&enabled[key]&&key==="alerts"&&alerts.length>0&&<ul className="mt-2 space-y-2">{alerts.map(a=><li key={a.id} className="rounded border border-amber-800/60 p-2"><strong className="text-amber-200">{a.event}</strong><p>{a.headline||a.areas}</p><p className="text-xs text-slate-400">Issued {format(a.sent)} · Expires {format(a.expires)} · {a.geometry?"Official alert polygon":a.zoneGeometry.length?"Affected county outline":"No available map geometry"}</p></li>)}</ul>}
     {available&&enabled[key]&&key==="gauges"&&<ul className="mt-2 space-y-2">{gauges.map(g=><li key={g.id}>
      <strong>{g.name}</strong>
      {gaugeLines(g,now).map(line=><p key={line} className="text-xs text-slate-300">{line}</p>)}
      {g.usgs&&<a href={"https://waterdata.usgs.gov/monitoring-location/"+g.usgs.site+"/"} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-300 underline underline-offset-4">{g.usgs.site} ↗</a>}
     </li>)}</ul>}
     {available&&enabled[key]&&key==="quakes"&&<ul className="mt-2 max-h-40 space-y-1 overflow-auto text-xs">{data?.quakes.data.filter(q=>Date.parse(q.time)>=now-7*86400_000).map(q=><li key={q.id}>M {q.magnitude} · {q.place} · {format(q.time)}</li>)}</ul>}
     <a href={SOURCE_LINKS[key]} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-sky-300 underline underline-offset-4">{key==="gauges"?"NOAA Water Prediction Service":"Official source"} ↗</a>
    </div>;
   })}
  </div>
  <p className="mt-3 text-xs leading-relaxed text-slate-400">Do not rely on this map for emergency warnings, road/bridge clearance, or scene safety. Always follow official NWS warnings, local authorities and normal dispatch channels. Call 911 for emergencies.</p>
 </section>;
}
