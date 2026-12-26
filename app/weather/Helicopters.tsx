"use client";

import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { ArrowUpRight, ChevronDown, Helicopter, LocateFixed } from "lucide-react";
import type { HelicopterSnapshot, PublicHelicopter } from "@/lib/weather/helicopters";
import styles from "./Weather.module.css";

const interval = 180_000;
const maxAge = 240_000;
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

function popup(row: PublicHelicopter) {
  const node = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = row.label + " · " + row.type;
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
  const [enabled, setEnabled] = useState(false);
  const [medicalOnly, setMedicalOnly] = useState(false);
  const [snapshot, clear] = useSnapshot(enabled);
  const markers = useRef(new Map<string, Leaflet.Marker>());
  const icon = useRef<SVGSVGElement>(null);
  const control = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function deepLink() {
      if (window.location.hash !== "#helicopters") return;
      setEnabled(true);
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
    if (!map || !L || !enabled || !icon.current) return;
    const group = L.layerGroup([], {
      attribution: '<a href="https://www.adsb.lol/docs/open-data/api">ADSB.lol</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>',
    }).addTo(map);
    const pins = markers.current;
    for (const row of snapshot?.aircraft || []) {
      if (medicalOnly && !row.provider) continue;
      const graphic = icon.current.cloneNode(true) as SVGSVGElement;
      graphic.setAttribute("stroke", "currentColor");
      graphic.setAttribute("width", "21");
      graphic.setAttribute("height", "21");
      const face = document.createElement("span");
      face.append(graphic);
      const pin = L.marker([row.lat, row.lon], {
        title: row.label + " · " + time(row.positionAt), zIndexOffset: row.provider ? 900 : 600,
        icon: L.divIcon({
          html: face, className: row.provider ? styles.airPin + " " + styles.medicalPin : styles.airPin,
          iconSize: [34, 34], popupAnchor: [0, -18],
        }),
      }).bindPopup(popup(row)).addTo(group);
      pins.set(row.id, pin);
    }
    return () => { pins.clear(); group.remove(); };
  }, [map, L, enabled, snapshot, medicalOnly]);

  function toggle() {
    setEnabled(!enabled);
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

  const aircraft = (snapshot?.aircraft ?? []).filter(row => !medicalOnly || row.provider);
  const status = !enabled ? "Air medical & other helicopters · 100 mi"
    : !snapshot ? "Checking positions…"
    : snapshot.state === "limited" ? "Feed limit reached · layer hidden"
    : snapshot.state !== "ok" ? "Feed unavailable · layer hidden"
    : !aircraft.length ? medicalOnly ? "No recent registration matches" : "No recent positions reported"
    : aircraft.length + (medicalOnly ? (aircraft.length === 1 ? " match" : " matches") : " reported") + " · " + time(snapshot.checkedAt);

  return <>
    <div id="helicopters" ref={control} className={styles.layer} data-open={open}>
      <button type="button" className={styles.detailsButton} aria-expanded={open} aria-controls="reports-helicopters"
        onClick={() => enabled ? setExpanded(open ? null : "helicopters") : toggle()}>
        <Helicopter ref={icon} color="var(--gold)" size={24} strokeWidth={1.85} aria-hidden />
        <span>
          <strong>Helicopters<ChevronDown size={15} aria-hidden /></strong>
          <small id="helicopter-status" role="status" className={snapshot && snapshot.state !== "ok" ? styles.problem : undefined}>{status}</small>
        </span>
      </button>
      <button type="button" className={styles.toggle} role="switch" aria-label="Helicopters" aria-checked={enabled}
        aria-describedby="helicopter-status" onClick={toggle}><span aria-hidden /></button>
    </div>
    <section id="reports-helicopters" hidden={!open} className={styles.reports} aria-label="Helicopter details">
      <div className={styles.reportHeader}>
        <h4>Helicopters within 100 miles</h4>
        <a href={sourceMap} target="_blank" rel="noopener noreferrer">Open ADSB.lol map<ArrowUpRight size={16} aria-hidden /></a>
      </div>
      <p>Gold pins match known Air Evac or Air Methods registrations. White pins show other reported helicopters.
        Registration does not confirm a mission or whether the service is accepting flights. Confirm with dispatch.</p>
      <p className={styles.timestamp}>
        {snapshot?.state === "ok" && <>Checked {time(snapshot.checkedAt)} · </>}
        Positions refresh about every 3 minutes and disappear after 4 minutes. Coverage varies. Radar playback does not move aircraft.
      </p>
      <label className={styles.airFilter}>
        <input type="checkbox" checked={medicalOnly} onChange={e => setMedicalOnly(e.target.checked)} />
        Show only known air medical registrations
      </label>
      {snapshot?.state === "ok" && aircraft.length > 0 ? <ul className={styles.points}>
        {aircraft.map(row => <li key={row.id}>
          <button type="button" onClick={() => locate(row)} disabled={!map}>
            <LocateFixed size={17} aria-hidden /><strong>{row.label}</strong>{row.type}
            {row.provider && " · " + row.provider}
            <span>Last seen {time(row.positionAt)}</span><span className="sr-only">Show on map</span>
          </button>
        </li>)}
      </ul> : <p>{status}</p>}
      <p className={styles.timestamp}>Aircraft data from <a href="https://www.adsb.lol/docs/open-data/api">ADSB.lol</a> under{" "}
        <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a> · <a href="/api/public/helicopters">Regional data</a></p>
    </section>
  </>;
}
