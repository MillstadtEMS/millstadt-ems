"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Activity, ArrowUpRight, ChevronDown, CloudAlert, Layers, LocateFixed, Satellite, Waves } from "lucide-react";
import type * as Leaflet from "leaflet";
import { activeAlert, currentGauges, feedFresh, recentFire, SOURCE_LINKS, type Feed, type HazardData, type Gauge, type GaugeReading } from "@/lib/weather/hazards-model";
import Helicopters from "./Helicopters";
import styles from "./Weather.module.css";

type LayerKey = keyof HazardData;
const layers = [
  { key: "alerts", label: "NWS alerts", source: "NWS St. Louis", Icon: CloudAlert, color: "#ff9691" },
  { key: "gauges", label: "River gauges", source: "NOAA Water Prediction Service", Icon: Waves, color: "#65cdfd" },
  { key: "fires", label: "Thermal detections", source: "NASA FIRMS", Icon: Satellite, color: "#ffb276" },
  { key: "quakes", label: "Earthquakes", source: "USGS Earthquakes", Icon: Activity, color: "#d3b2ff" },
] as const;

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

function description(key: LayerKey, count: number) {
  switch (key) {
    case "alerts": return count ? `${count} active · St. Louis & Metro East` : "None reported · Selected counties";
    case "gauges": return `${count} ${count === 1 ? "station" : "stations"} · USGS & NOAA`;
    case "fires": return `${count} in 24 hours · NASA FIRMS`;
    case "quakes": return `${count} in 7 days · USGS`;
  }
}

function problem(feed: Feed<unknown> | undefined, key: LayerKey, now: number, error: boolean) {
  if (error) return "Update failed · layer hidden";
  if (!feed) return "Checking…";
  if (feed.state === "unconfigured" || feed.state === "unavailable") return "Data unavailable";
  if (!feedFresh(feed, key, now)) return "Out of date · layer hidden";
  return "";
}

function GaugeValues({ gauge: g, now }: { gauge: Gauge; now: number }) {
  const noaa = g.id !== g.usgs?.site;
  return <div className={styles.levels}>
    {g.usgs && <div>
      <span>USGS observed</span>
      <strong>{g.usgs.feet.toFixed(2)} ft</strong>
      <span>{format(g.usgs.time)} · {g.usgs.status}</span>
      <a href={"https://waterdata.usgs.gov/monitoring-location/" + g.usgs.site + "/"} target="_blank" rel="noopener noreferrer">
        {g.usgs.site}<ArrowUpRight size={14} aria-hidden />
      </a>
    </div>}
    {noaa && [g.observed, g.forecast].map((r, index) => {
      const stale = !!r?.validTime && (index === 0 ? !freshReading(r, now) : Date.parse(r.validTime) < now);
      return <div key={index}>
        <span>{index === 0 ? "NOAA observed" : "NOAA forecast"}</span>
        {!r || r.value == null || !r.validTime ? <span>Not reported</span> : <>
          <strong>{r.value} {r.unit}{stale && " · Stale"}</strong>
          <span>{format(r.validTime)}</span>
          <span>{r.category.replaceAll("_", " ") || "Category unavailable"}</span>
        </>}
      </div>;
    })}
  </div>;
}

type Props = { map: Leaflet.Map | null; L: typeof Leaflet | null; children: ReactNode };

export default function HazardLayers({ map, L, children }: Props) {
  const pendingPoint = useRef<{ lat: number; lon: number } | null>(null);
  const [expanded, setExpanded] = useState<LayerKey | "helicopters" | null>(null);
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
    const marker = L.circleMarker([q.lat,q.lon],{radius:Math.max(5,Math.min(13,4+q.magnitude*1.6)),color:"#c084fc",fillOpacity:0.75,weight:2}).bindPopup(popup("USGS magnitude "+q.magnitude,[q.place,format(q.time),"Report updated "+format(q.updated)])).addTo(group);
    if (pendingPoint.current === q) marker.openPopup();
   }
  }
  if(enabled.gauges&&feedFresh(data.gauges,"gauges",now)){
   for(const g of gauges){
    const stale=!g.usgs&&!freshReading(g.observed,now);
    const marker = L.circleMarker([g.lat,g.lon],{radius:7,color:stale?"#94a3b8":"#38bdf8",fillOpacity:0.85,weight:2}).bindPopup(popup(g.name,gaugeLines(g,now))).addTo(group);
    if (pendingPoint.current === g) marker.openPopup();
   }
  }
  if(enabled.fires&&feedFresh(data.fires,"fires",now)){
   for(const f of data.fires.data.filter(x=>recentFire(x,now))){
    const marker = L.circleMarker([f.lat,f.lon],{radius:5,color:"#fb923c",fillOpacity:0.55,weight:2}).bindPopup(popup("Satellite thermal detection — not a confirmed fire",["Observed "+format(f.time),"Source confidence: "+f.confidence])).addTo(group);
    if (pendingPoint.current === f) marker.openPopup();
   }
  }
  pendingPoint.current = null;
  return()=>{group.remove();};
 },[map,L,data,error,now,enabled,gauges]);

  const alerts = data?.alerts.data.filter(a => activeAlert(a, now)) ?? [];
  const quakes = data?.quakes.data.filter(q => Date.parse(q.time) >= now - 7 * 86400_000 && Date.parse(q.time) <= now) ?? [];
  const fires = (data?.fires.data.filter(f => recentFire(f, now)) ?? []).sort((a,b) => b.time.localeCompare(a.time));
  const counts = { alerts: alerts.length, gauges: gauges.length, quakes: quakes.length, fires: fires.length };

  function locate(key: LayerKey, point: { lat: number; lon: number }) {
    if (!map || !L) return;
    pendingPoint.current = point;
    setEnabled(previous => ({ ...previous, [key]: true }));
    map.setView([point.lat, point.lon], Math.max(9, map.getZoom()), { animate: false });
    map.getContainer().scrollIntoView({ block: "center" });
    map.getContainer().focus({ preventScroll: true });
  }

  return <section className={styles.console} aria-label="Radar and regional hazard overlays">
    {children}
    <div className={styles.layerIntro}>
      <h3 className={styles.layerHeading}><Layers size={18} aria-hidden />Map layers</h3>
      <p>Playback changes only the radar image.</p>
    </div>
    {layers.map(({ key, label, Icon, color, source }) => {
      const feed = data?.[key];
      const issue = problem(feed, key, now, error);
      const partial = feed?.state === "partial" && !issue;
      const open = expanded === key;
      const status = issue || description(key, counts[key]);
      return <Fragment key={key}>
        <div className={styles.layer} data-open={open}>
          <button type="button" className={styles.detailsButton} aria-expanded={open}
            aria-controls={`reports-${key}`} onClick={() => setExpanded(open ? null : key)}>
            <Icon color={color} size={24} strokeWidth={1.85} aria-hidden />
            <span>
              <strong>{label}<ChevronDown size={15} aria-hidden /></strong>
              <small className={issue || partial ? styles.problem : undefined}>{partial && "Partial · "}{status}</small>
            </span>
          </button>
          <button type="button" className={styles.toggle} aria-label={label} role="switch" aria-checked={enabled[key]}
            aria-describedby={`layer-state-${key}`}
            onClick={() => {
              const next = !enabled[key];
              setEnabled(previous => ({ ...previous, [key]: next }));
              if (next) setExpanded(key);
              else if (open) setExpanded(null);
            }}>
            <span aria-hidden />
          </button>
          <span className="sr-only" id={`layer-state-${key}`}>{partial && "Partial results. "}{status}</span>
        </div>
        <section id={`reports-${key}`} hidden={!open} className={styles.reports} aria-label={label + " details"}>
          {open && <>
            <div className={styles.reportHeader}>
              <h4>{label}</h4>
              <a href={SOURCE_LINKS[key]} target="_blank" rel="noopener noreferrer">{source}<ArrowUpRight size={16} aria-hidden /></a>
            </div>
            {(issue || partial) && <strong className={styles.problem}>{issue || "Partial results"}</strong>}
            {feed && <p className={styles.timestamp}>Checked {format(feed.checkedAt)}{feed.sourceUpdated && " · Source updated " + format(feed.sourceUpdated)}</p>}
            <p>{feed?.state === "unconfigured" ? "Check the agency website for current reports." : feed?.detail}</p>
            {!issue && !counts[key] && <p>{key === "alerts" ? "No active alerts reported for these counties. Conditions may change." : "No matching reports for this area and time period."}</p>}
            {!issue && key === "alerts" && alerts.map(a => <article key={a.id} className={styles.notice}>
              <strong>{a.event}</strong><p>{a.headline || a.areas}</p>
              <p>Issued {format(a.sent)} · Expires {format(a.expires)} · {a.geometry ? "Official alert polygon" : a.zoneGeometry.length ? "Affected county outline" : "No available map geometry"}</p>
            </article>)}
            {!issue && key === "gauges" && <ul>{gauges.map(g => <li key={g.id} className={styles.gauge}>
              <button type="button" title="Show station on map" onClick={() => locate(key, g)}>
                <LocateFixed size={17} aria-hidden /><span>{g.name}</span><span className="sr-only"> on map</span>
              </button>
              <GaugeValues gauge={g} now={now} />
            </li>)}</ul>}
            {!issue && key === "quakes" && <ul className={styles.points}>{quakes.map(q => <li key={q.id}>
              <button type="button" onClick={() => locate(key, q)}>
                <LocateFixed size={17} aria-hidden /><strong>M{q.magnitude}</strong> {q.place}<span>{format(q.time)}</span>
              </button>
            </li>)}</ul>}
            {!issue && key === "fires" && <ul className={styles.points}>{fires.map((f, index) => <li key={index}>
              <button type="button" onClick={() => locate(key, f)}>
                <LocateFixed size={17} aria-hidden /><strong>{f.lat.toFixed(3)}° N, {Math.abs(f.lon).toFixed(3)}° W</strong>
                {f.confidence === "unknown" ? "Confidence unknown" : f.confidence + " confidence"}<span>{format(f.time)}</span>
              </button>
            </li>)}</ul>}
          </>}
        </section>
      </Fragment>;
    })}
    <Helicopters map={map} L={L} open={expanded === "helicopters"} setExpanded={setExpanded} />
    <div className={styles.advisory}>
      {data && !error && feedFresh(data.alerts, "alerts", now) && alerts.length > 0 && expanded !== "alerts" &&
        <button type="button" onClick={() => setExpanded("alerts")}>{alerts[0].event}{alerts.length > 1 && ` + ${alerts.length - 1} more`} · View alerts</button>}
      <p>Satellite heat alone cannot confirm a fire. Gauge heights do not show road depth or bridge clearance.</p>
    </div>
    <p className={styles.safety}>Follow official NWS warnings, local authorities and dispatch for safety decisions. Call 911 for emergencies.</p>
  </section>;
}
