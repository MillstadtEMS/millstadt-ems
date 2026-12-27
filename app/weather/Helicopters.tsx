"use client";

import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { ArrowUpRight, ChevronDown, Helicopter, LocateFixed } from "lucide-react";
import type { HelicopterSnapshot, PublicHelicopter } from "@/lib/weather/helicopters";
import { layerStyle, markerColors } from "./layerColors";
import styles from "./Weather.module.css";

const interval = 180_000;
const maxAge = 240_000;
const visibilityKey = "millstadt:weather:helicopters";
const sourceMap = "https://adsb.lol/?lat=38.46&lon=-90.09&zoom=9&filterDescription=H..&enableLabels";
const centralTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", hour: "numeric", minute: "2-digit", second: "2-digit",
});
const time = (value: string) => centralTime.format(new Date(value)) + " CT";

type Props = {
  map: Leaflet.Map | null;
  L: typeof Leaflet | null;
  open: boolean;
  setExpanded: (value: "helicopters" | null) => void;
};

// Original miniature profiles. Aircraft data only selects a preset and tail shape.
// Side view is illustrative. Only the separate track arrow indicates direction.
function fleetName(fleet?: string) {
  switch (fleet) {
    case "arch": return "ARCH";
    case "air-evac": return "Air Evac";
    case "survival-flight": return "Survival Flight";
    case "air-methods": return "Air Methods";
    default: return "";
  }
}

function helicopterProfile(fleet?: string, model = "") {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 128 64");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-profile", fleetName(fleet) || "Other");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const path = (d: string, fill: string, stroke = "none", width = 0) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", fill);
    p.setAttribute("stroke", stroke);
    p.setAttribute("stroke-width", String(width));
    svg.append(p);
  };
  const arch = fleet === "arch", evac = fleet === "air-evac", survival = fleet === "survival-flight";
  const medical = Boolean(fleetName(fleet));
  const ink = "#0a1626", white = "#ffffff", red = "#ed2836", navy = "#103968";
  const base = arch || evac ? navy : survival ? "#131820" : medical ? "#0b666c" : "#53637a";
  const tail = survival ? red : base;
  const fan = ["EC30","EC35","EC45"].includes(model);
  const blades = "M24 7H121M69 5H80M75 7V18M63 49L60 57M101 49L104 57M49 57H110L116 54";
  // The common rotor and skid outline identifies the layer without repainting the fleet.
  path(blades, "none", markerColors.helicopters, 7);
  path(blades, "none", ink, 3);
  path("M29 7H36M109 7H116","none","#ffc747",3);
  path("M57 28L23 24L14 10H7L10 29L19 41H25L23 31L58 40Z",tail,white,3);
  if (evac || arch) path("M19 25L56 29V33L20 28Z",red);
  if (fan) {
    path("M15 15a10 10 0 1 1 0 20a10 10 0 1 1 0-20",ink,white,3);
    path("M9 25H21M15 19V31M11 21L19 29M11 29L19 21","none","#b6d8e7",1.8);
  } else {
    path("M5 31L19 17M5 17L19 31","none",white,5);
    path("M5 31L19 17M5 17L19 31","none",ink,2.5);
  }
  const hull = "M46 32L56 24L54 20L62 16H86L93 22Q107 23 113 30L122 39Q126 47 115 50L102 52H68Q58 51 54 44Z";
  path(hull,evac ? white : base,white,3.5);
  path("M47 31L58 23L56 20L63 16H86L94 23Q108 23 115 33L121 40L64 39Z",
    survival ? red : evac ? navy : white);
  path("M60 21L66 18H81L85 21Z",survival || evac ? white : base);
  if (survival) {
    path("M55 28L92 23L107 27L112 32L121 40L120 45L104 38L93 41L54 38Z",ink);
    path("M87 46L102 40L111 45L122 41L113 49H108L100 44Z",red,white,1.3);
    path("M19 27L56 30L61 33Z",white);
  } else if (evac) {
    path("M49 31L69 41L102 40L121 36L122 43L98 45H71Z",red);
    path("M99 46L122 41Q124 47 111 49Z",navy);
    for (const x of [61,69,77,85]) path("M"+x+" 22l1.2 2.2 2.8.4-2 1.7.5 2.4-2.5-1.2-2.5 1.2.5-2.4-2-1.7 2.8-.4Z",white);
  } else {
    path("M49 32L71 40L121 39L119 43H71Z",arch ? red : base);
  }
  const rim = survival || evac ? "#92b2ca" : ink;
  path("M72 28H82V38H71ZM86 28H95L97 38H86ZM99 27Q109 28 113 34L117 38H101Z","#142f45",rim,1.5);
  path("M73 29H80L73 35ZM87 29H94L87 35ZM101 29Q108 30 112 35L102 32Z","#91dcec");
  path("M98 43V49M84 43V49","none","#b9d7ea",1.3);
  if (medical) {
    const star = "M60 29H65V34L69 32L71 36L67 38L71 40L69 44L65 42V47H60V42L56 44L54 40L58 38L54 36L56 32L60 34Z";
    path(star,survival ? red : "#1258aa",white,1.6);
    path("M62.5 32V44","none",white,1.6);
  }
  return svg;
}

const legend = ["arch", "air-evac", "survival-flight", "air-methods", "other"];
function FleetLegend() {
  return <div className={styles.airLegend} aria-label="Helicopter color key">
    {legend.map(fleet => <span key={fleet}>
      <span aria-hidden ref={element => { if (element) element.replaceChildren(helicopterProfile(fleet)); }} />
      {fleetName(fleet) || "Other"}
    </span>)}
  </div>;
}

function popup(row: PublicHelicopter) {
  const node = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = [fleetName(row.fleet), row.label, row.type].filter(Boolean).join(" · ");
  node.append(title);
  const motion = [
    row.altitudeFt !== null && row.altitudeFt.toLocaleString("en-US") + " ft barometric",
    row.speedKt !== null && Math.round(row.speedKt) + " kt",
    row.trackDeg !== null && Math.round(row.trackDeg) % 360 + "° track",
  ].filter(Boolean).join(" · ");
  for (const line of [row.provider, "Last seen " + time(row.positionAt), motion, "Availability unconfirmed"]) {
    if (!line) continue;
    const text = document.createElement("div");
    text.textContent = line;
    node.append(text);
  }
  return node;
}

function useSnapshot(enabled: boolean) {
  const [snapshot, setSnapshot] = useState<HelicopterSnapshot | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let controller: AbortController | undefined;
    let poll: number;
    let expiry: number;

    async function refresh() {
      controller?.abort();
      window.clearTimeout(poll);
      if (document.hidden) {
        window.clearTimeout(expiry);
        setSnapshot(null);
        return;
      }
      controller = new AbortController();
      const { signal } = controller;
      let delay = interval;
      try {
        const response = await fetch("/api/public/helicopters", {
          credentials: "omit", signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
        });
        if (!response.ok) throw new Error();
        const data: HelicopterSnapshot = await response.json();
        if (signal.aborted) return;
        const age = Number(response.headers.get("Age") || 0) * 1000;
        const received = Math.max(Date.now(), data.now + age);
        if (!Number.isFinite(received) || !Number.isFinite(Date.parse(data.checkedAt)) ||
            !Array.isArray(data.aircraft) || !["ok", "limited", "unavailable"].includes(data.state)) throw new Error();

        // Cache hits must not extend the lifetime of positions. The monotonic
        // clock also prevents a device clock adjustment from delaying expiry.
        const start = performance.now();
        const rows = data.state === "ok" ? data.aircraft : [];
        function expire() {
          const now = Math.max(Date.now(), received + performance.now() - start);
          const aircraft = rows.filter(row => {
            const elapsed = now - Date.parse(row.positionAt);
            return elapsed >= 0 && elapsed < maxAge;
          });
          const stale = data.state === "ok" && now - data.now >= maxAge;
          setSnapshot({ ...data, aircraft, state: stale ? "unavailable" : data.state });
          if (data.state === "ok" && !stale) {
            const next = Math.min(data.now, ...aircraft.map(row => Date.parse(row.positionAt))) + maxAge;
            expiry = window.setTimeout(expire, Math.max(1, next - now));
          }
        }
        window.clearTimeout(expiry);
        expire();
        const retry = Date.parse(response.headers.get("Retry-After") || "");
        delay = Math.max(15_000, (Number.isFinite(retry) ? retry : data.now + interval) - received + 1000);
      } catch {
        if (signal.aborted) return;
        window.clearTimeout(expiry);
        setSnapshot({ state: "unavailable", now: Date.now(), checkedAt: new Date().toISOString(), aircraft: [] });
      }
      poll = window.setTimeout(refresh, delay);
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller?.abort();
      window.clearTimeout(poll);
      window.clearTimeout(expiry);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled]);
  return [enabled ? snapshot : null, () => setSnapshot(null)] as const;
}

export default function Helicopters({ map, L, open, setExpanded }: Props) {
  // Radar is client-only. Start with coverage visible and respect an explicit
  // opt-out for the rest of this tab's session. Never store aircraft positions.
  const [enabled, setEnabled] = useState(() => {
    try { return sessionStorage.getItem(visibilityKey) !== "off"; }
    catch { return true; }
  });
  const [medicalOnly, setMedicalOnly] = useState(false);
  const [snapshot, clear] = useSnapshot(enabled);
  const markers = useRef(new Map<string, Leaflet.Marker>());
  const control = useRef<HTMLDivElement>(null);

  function changeVisibility(visible: boolean) {
    setEnabled(visible);
    setMedicalOnly(false);
    try {
      if (visible) sessionStorage.removeItem(visibilityKey);
      else sessionStorage.setItem(visibilityKey, "off");
    } catch { /* Switching the layer still works without storage. */ }
  }

  useEffect(() => {
    function deepLink() {
      if (window.location.hash !== "#helicopters") return;
      changeVisibility(true);
      setExpanded("helicopters");
      control.current?.scrollIntoView({ block: "center" });
    }
    const frame = requestAnimationFrame(deepLink);
    window.addEventListener("hashchange", deepLink);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", deepLink);
    };
  }, [setExpanded]);

  useEffect(() => {
    if (!map || !L || !enabled) return;
    const group = L.layerGroup([], {
      attribution: '<a href="https://www.adsb.lol/docs/open-data/api">ADSB.lol</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>',
    }).addTo(map);
    const pins = markers.current;
    for (const row of snapshot?.aircraft || []) {
      if (medicalOnly && !row.provider) continue;
      const name = fleetName(row.fleet);
      const face = document.createElement("span");
      face.style.setProperty("--layer-color", markerColors.helicopters);
      face.append(helicopterProfile(row.fleet, row.type));
      if (name) {
        const badge = document.createElement("b");
        badge.textContent = name;
        face.append(badge);
      }
      const pin = L.marker([row.lat, row.lon], {
        title: [name, row.label, time(row.positionAt)].filter(Boolean).join(" · "), zIndexOffset: row.provider ? 900 : 600,
        icon: L.divIcon({
          html: face, className: styles.airPin,
          iconSize: [68, 44], iconAnchor: [34, 22], popupAnchor: [0, -21],
        }),
      }).bindPopup(popup(row)).addTo(group);
      pins.set(row.id, pin);
    }
    return () => { pins.clear(); group.remove(); };
  }, [map, L, enabled, snapshot, medicalOnly]);

  function toggle() {
    changeVisibility(!enabled);
    if (enabled) {
      clear();
      if (open) setExpanded(null);
      if (window.location.hash === "#helicopters") {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    } else setExpanded("helicopters");
  }
  function locate(row: PublicHelicopter) {
    if (!map) return;
    map.setView([row.lat, row.lon], Math.max(9, map.getZoom()), { animate: false });
    markers.current.get(row.id)?.openPopup();
    // Leave the whole popup below the fixed site header, including in winter.
    map.getContainer().scrollIntoView({ block: "start" });
    map.getContainer().focus({ preventScroll: true });
  }

  const all = snapshot?.aircraft ?? [];
  const aircraft = medicalOnly ? all.filter(row => row.provider) : all;
  function showOnMap() {
    if (!map || !aircraft.length) return;
    map.closePopup();
    map.fitBounds(aircraft.map(row => [row.lat, row.lon] as [number, number]), {
      paddingTopLeft: [52, 60], paddingBottomRight: [52, 76], maxZoom: 9, animate: false,
    });
    map.getContainer().scrollIntoView({ block: "start" });
    map.getContainer().focus({ preventScroll: true });
  }
  const status = !enabled ? "Off · Tap to show positions"
    : !snapshot ? "Checking positions…"
    : snapshot.state === "limited" ? "Feed limit reached · layer hidden"
    : snapshot.state !== "ok" ? "Feed unavailable · layer hidden"
    : (medicalOnly ? aircraft.length + " matched / " + all.length + " total" : all.length + " reported in 100 mi")
      + " · " + time(snapshot.checkedAt);

  return <>
    <div id="helicopters" ref={control} className={styles.layer} data-open={open} style={layerStyle(markerColors.helicopters)}>
      <button type="button" className={styles.detailsButton} aria-expanded={open} aria-controls="reports-helicopters"
        onClick={() => enabled ? setExpanded(open ? null : "helicopters") : toggle()}>
        <Helicopter size={24} strokeWidth={2} aria-hidden />
        <span>
          <strong>Helicopters<ChevronDown size={15} aria-hidden /></strong>
          <small id="helicopter-status" role="status" className={snapshot && snapshot.state !== "ok" ? styles.problem : undefined}>{status}</small>
        </span>
      </button>
      <button type="button" className={styles.toggle} role="switch" aria-label="Helicopters" aria-checked={enabled}
        aria-describedby="helicopter-status" onClick={toggle}><span aria-hidden /></button>
    </div>
    <section id="reports-helicopters" hidden={!open} className={styles.reports} style={layerStyle(markerColors.helicopters)} aria-label="Helicopter details">
      <div className={styles.reportHeader}>
        <h4>Helicopters within 100 miles</h4>
        <a href={sourceMap} target="_blank" rel="noopener noreferrer">Open ADSB.lol map<ArrowUpRight size={16} aria-hidden /></a>
      </div>
      {snapshot?.state === "ok" && !all.length &&
        <p role="status"><strong>No recent public helicopter positions within 100 miles of Millstadt.</strong> Coverage varies. New reports appear automatically.</p>}
      {snapshot?.state === "ok" && medicalOnly && !aircraft.length && all.length > 0 &&
        <p role="status">No air medical fleet matches. Clear the filter to see all reported helicopters.</p>}
      <p className={styles.timestamp}>
        {snapshot?.state === "ok" && <>Checked {time(snapshot.checkedAt)} · </>}
        Positions refresh about every 3 minutes and disappear after 4 minutes. Radar playback does not move aircraft.
      </p>
      <div className={styles.airActions}>
        <label className={styles.airFilter}>
          <input type="checkbox" checked={medicalOnly} onChange={e => setMedicalOnly(e.target.checked)} />
          Show only air medical fleet matches
        </label>
        {aircraft.length > 0 && <button type="button" disabled={!map} onClick={showOnMap}>
          <LocateFixed size={17} aria-hidden />Show {aircraft.length === 1 ? "helicopter" : "all " + aircraft.length} on map
        </button>}
      </div>
      {snapshot?.state === "ok" && aircraft.length > 0 ? <ul className={styles.points}>
        {aircraft.map(row => <li key={row.id}>
          <button type="button" onClick={() => locate(row)} disabled={!map}>
            <LocateFixed size={17} aria-hidden /><strong>{row.label}</strong>{row.type}
            {row.provider && " · " + row.provider}
            <span>Last seen {time(row.positionAt)}</span><span className="sr-only">Show on map</span>
          </button>
        </li>)}
      </ul> : snapshot?.state !== "ok" && <p>{status}</p>}
      <FleetLegend />
      <p>Colors show fleet matches. ARCH marks aircraft previously linked to that program.
        Paint, crew and assignments can change. Confirm flight availability with dispatch.</p>
      <p className={styles.timestamp}>Aircraft data from <a href="https://www.adsb.lol/docs/open-data/api">ADSB.lol</a> under{" "}
        <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a> · <a href="/api/public/helicopters">Regional data</a></p>
    </section>
  </>;
}
