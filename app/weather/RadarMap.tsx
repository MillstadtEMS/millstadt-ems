"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, TileLayer as LeafletTileLayer } from "leaflet";
// `leaflet` is loaded dynamically below so we don't pay for it on first paint;
// we still pull in the type namespace to keep the refs honest.
import type * as L from "leaflet";
import { LocateFixed, Pause, Play, SkipBack, StepBack, StepForward } from "lucide-react";
import styles from "./Weather.module.css";
import HazardLayers from "./HazardLayers";

interface RadarFrame { time: number; path: string; }

// Village of Millstadt, USGS GNIS 2399363.
const MILLSTADT: L.LatLngTuple = [38.45795, -90.08333];

const LEGEND = [
  { color: "#04e9e7", label: "15" },
  { color: "#019ff4", label: "20" },
  { color: "#0300f4", label: "25" },
  { color: "#02fd02", label: "30" },
  { color: "#01c501", label: "35" },
  { color: "#008e00", label: "40" },
  { color: "#fdf802", label: "45" },
  { color: "#e5bc00", label: "50" },
  { color: "#fd9500", label: "55" },
  { color: "#fd0000", label: "60" },
  { color: "#d40000", label: "65" },
  { color: "#bc0000", label: "70" },
  { color: "#f800fd", label: "75+" },
];

function formatTime(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/Chicago",
  });
}

export default function RadarMap() {
  const [frames, setFrames] = useState<RadarFrame[]>([]);
  const [rvHost, setRvHost] = useState("https://tilecache.rainviewer.com");
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [hazardMap, setHazardMap] = useState<{ map: LeafletMap; leaflet: typeof L } | null>(null);
  const [framesReady, setFramesReady] = useState(false);

  const boundaries = useRef<LeafletTileLayer[]>([]);
  const [missingTiles, setMissingTiles] = useState(false);
  const [retry, setRetry] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const lRef = useRef<typeof L | null>(null);
  const layersRef = useRef<LeafletTileLayer[]>([]);
  const playTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Init map ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let alive = true;
    let resize: ResizeObserver | undefined;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (!alive || !containerRef.current || mapRef.current) return;

      lRef.current = L;
      const map = L.map(containerRef.current, {
        center: MILLSTADT,
        zoom: 7,
        maxZoom: 12,
        zoomControl: true,
        attributionControl: true,
      });
      mapRef.current = map;
      // Preserve the geographic center when a phone rotates or the sidebar changes width.
      resize = new ResizeObserver(() => map.invalidateSize({ animate: false, debounceMoveend: true }));
      resize.observe(containerRef.current);
      map.getContainer().setAttribute("aria-label", "Millstadt regional radar map");

      // The base map: CARTO's free dark tiles now need an API key (every tile came back as an "API
      // KEY REQUIRED" picture), so the radar sits on a dark night map drawn from the Iowa
      // Environmental Mesonet's county and state lines (already allowed by the site's image policy),
      // turned light on dark, with the area's towns labelled.
      const lines = map.createPane("lines");
      lines.style.zIndex = "250";
      lines.style.filter = "invert(1)";
      lines.style.pointerEvents = "none";
      const counties = L.tileLayer(
        "https://mesonet.agron.iastate.edu/c/tile.py/1.0.0/uscounties/{z}/{x}/{y}.png",
        { pane: "lines", opacity: 0.22, maxZoom: 12, attribution: "Boundaries: Iowa Environmental Mesonet" }
      );
      const states = L.tileLayer(
        "https://mesonet.agron.iastate.edu/c/tile.py/1.0.0/usstates/{z}/{x}/{y}.png",
        { pane: "lines", opacity: 0.55, maxZoom: 12 }
      );
      boundaries.current = [counties, states];
      for (const layer of boundaries.current) {
        layer.on("tileerror", () => { if (alive) setMissingTiles(true); });
        layer.addTo(map);
      }
      // [name, lat, lon, the zoom it appears from]: the nearby towns crowd each other zoomed out.
      const towns: Array<[string, number, number, number]> = [
        ["St. Louis", 38.627, -90.199, 0], ["Alton", 38.891, -90.184, 0], ["Sparta", 38.123, -89.702, 0],
        ["Belleville", 38.520, -89.984, 9], ["Columbia", 38.443, -90.201, 9], ["Waterloo", 38.336, -90.150, 9],
        ["Mascoutah", 38.490, -89.793, 9], ["Collinsville", 38.670, -89.985, 9], ["Red Bud", 38.212, -89.994, 9],
      ];
      const labels = towns.map(([name, lat, lon, from]) => {
        const label = document.createElement("span");
        label.textContent = name;
        return { from, marker: L.marker([lat, lon], {
          interactive: false, keyboard: false,
          icon: L.divIcon({ className: styles.city, html: label, iconSize: [0, 0] }),
        }) };
      });
      const showLabels = () => labels.forEach(({ from, marker }) => {
        if (map.getZoom() >= from) marker.addTo(map); else marker.remove();
      });
      map.on("zoomend", showLabels);
      showLabels();

      const home = document.createElement("span");
      home.textContent = "Millstadt";
      L.marker(MILLSTADT, {
        title: "Millstadt, Illinois",
        icon: L.divIcon({ html: home, className: styles.home, iconSize: [44, 44], iconAnchor: [22, 22] }),
      }).addTo(map).bindPopup("Millstadt, IL");

      setHazardMap({ map, leaflet: L });
      setMapReady(true);
    })();

    return () => {
      alive = false;
      resize?.disconnect();
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  // Refresh the radar independently of the latest point observations.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    const update = async () => {
      try {
        const response = await fetch("https://api.rainviewer.com/public/weather-maps.json", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
        });
        if (!response.ok) throw new Error("Radar unavailable");
        const data = await response.json();
        if (controller.signal.aborted) return;
        const past: RadarFrame[] = Array.isArray(data.radar?.past) ? data.radar.past : [];
        setRvHost(data.host ?? "https://tilecache.rainviewer.com");
        setFrames(past);
        setFrameIdx(Math.max(0, past.length - 1));
      } catch {
        if (!controller.signal.aborted) { setPlaying(false); setFrames([]); }
      } finally {
        if (!controller.signal.aborted) {
          setFramesReady(true);
          timer = setTimeout(update, 10 * 60_000);
        }
      }
    };
    void update();
    return () => { clearTimeout(timer); controller.abort(); };
  }, [retry]);

  // ── Pre-load ALL frames as tile layers (no remove/add during animation) ────
  // RainViewer caps tile requests at zoom 7. Leaflet scales those tiles when
  // focusing an aircraft or gauge instead of requesting unsupported imagery.
  useEffect(() => {
    const L = lRef.current;
    const map = mapRef.current;
    if (!mapReady || !L || !map) return;

    // Clear any existing radar layers
    layersRef.current.forEach(l => { try { map.removeLayer(l); } catch { /* noop */ } });
    layersRef.current = [];

    // Create one tile layer per frame — all loaded upfront, most hidden
    frames.forEach((frame, i) => {
      const layer = L.tileLayer(
        `${rvHost}${frame.path}/256/{z}/{x}/{y}/5/1_1.png`,
        {
          opacity: i === frames.length - 1 ? 0.8 : 0,
          zIndex: 2,
          tileSize: 256,
          maxNativeZoom: 7,
        }
      );
      layer.on("tileerror", () => {
        if (layersRef.current.includes(layer)) setMissingTiles(true);
      });
      layersRef.current.push(layer);
      layer.addTo(map);
    });
  }, [mapReady, frames, rvHost]);

  // ── Frame switch — just toggle opacity (tiles already loaded, no skip) ─────
  useEffect(() => {
    layersRef.current.forEach((layer, i) => {
      layer.setOpacity(i === frameIdx ? 0.8 : 0);
    });
  }, [frameIdx]);

  // ── Play / pause ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (playing && frames.length > 0) {
      playTimer.current = setInterval(() => {
        setFrameIdx(i => (i + 1) % frames.length);
      }, 400);
    } else {
      if (playTimer.current) { clearInterval(playTimer.current); playTimer.current = null; }
    }
    return () => { if (playTimer.current) { clearInterval(playTimer.current); playTimer.current = null; } };
  }, [playing, frames.length]);

  const frame = frames[frameIdx];
  const last = frames.length - 1;
  const progress = last > 0 ? frameIdx / last * 100 : 100;
  const select = (index: number) => { setPlaying(false); setFrameIdx(index); };

  return (
    <HazardLayers map={hazardMap?.map ?? null} L={hazardMap?.leaflet ?? null}>
      <div className={styles.mapSide}>
        <div className={styles.viewport}>
          <div ref={containerRef} className={styles.map} id="regional-map" />
          <button className={styles.reset} type="button" aria-label="Recenter on Millstadt" title="Recenter on Millstadt"
            onClick={() => { mapRef.current?.closePopup(); mapRef.current?.setView(MILLSTADT, 7, { animate: false }); }}>
            <LocateFixed size={20} aria-hidden />
          </button>
        </div>
        {missingTiles && <div className={styles.tileWarning} role="status">
          Some map tiles did not load. Boundaries or radar may be incomplete.
          <button type="button" onClick={() => {
            setMissingTiles(false);
            for (const layer of [...boundaries.current, ...layersRef.current]) layer.redraw();
          }}>Retry map</button>
        </div>}
        <div className={styles.playback}>
          {frame ? (
            <>
              <div className={styles.transport}>
                <button type="button" title="Oldest frame" onClick={() => select(0)}><SkipBack size={17} /></button>
                <button type="button" title="Previous frame" onClick={() => select(Math.max(0, frameIdx - 1))}><StepBack size={18} /></button>
                <button type="button" title={playing ? "Pause" : "Play loop"} className={styles.play} onClick={() => setPlaying(v => !v)}>
                  {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                </button>
                <button type="button" title="Next frame" onClick={() => select(Math.min(last, frameIdx + 1))}><StepForward size={18} /></button>
                <button type="button" title="Jump to latest" className={styles.latest} aria-current={frameIdx === last} onClick={() => select(last)}>Latest</button>
              </div>
              <div className={styles.timeline}>
                <div><span>{formatTime(frames[0].time)}</span><strong>{formatTime(frame.time)} CT</strong><span>{formatTime(frames[last].time)}</span></div>
                <input type="range" data-radar-time="" aria-label="Radar time" aria-valuetext={formatTime(frame.time) + " CT"}
                  min={0} max={last} value={frameIdx} onChange={event => select(Number(event.target.value))}
                  style={{ backgroundImage: `linear-gradient(to right, var(--gold) ${progress}%, var(--track) ${progress}%)` }} />
              </div>
            </>
          ) : <div role="status">{framesReady ? <>Radar unavailable. <button type="button" onClick={() => { setFramesReady(false); setRetry(v => v + 1); }}>Try again</button></> : "Loading radar…"}</div>}
        </div>
        <div className={styles.scale} aria-label="Radar reflectivity in decibels of reflectivity">
          <span>Reflectivity <b>dBZ</b></span>
          <div>{LEGEND.map(({ color, label }) => <span key={label} style={{ borderColor: color }}>{label}</span>)}</div>
          <span>RainViewer</span>
        </div>
      </div>
    </HazardLayers>
  );
}
