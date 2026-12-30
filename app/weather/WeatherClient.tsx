"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Moon, Sun, Tornado, ChevronDown, Helicopter, ArrowUpRight } from "lucide-react";
import styles from "./Weather.module.css";
// The forecast and observation feeds are shared with the station TV.
import {
  currentConditionText,
  degToCompass,
  fetchMillstadtWeather,
  getMetarCeilingFt,
  type MetarData,
  type WeatherData,
} from "@/lib/weather/millstadt";

const RadarMap = dynamic(() => import("./RadarMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full rounded-lg bg-[#071428] border border-white/8 flex items-center justify-center h-[520px]">
      <span className="text-slate-300 text-sm uppercase tracking-widest">Loading radar…</span>
    </div>
  ),
});

function alertColor(severity: string, event: string) {
  const e = event.toLowerCase();
  // Event name takes priority — "Tornado Watch" has severity="Severe" from NWS
  if (e.includes("warning"))
    return { bar: "bg-red-950 border-red-800/60", text: "text-red-200", badge: "bg-red-700" };
  if (e.includes("watch") || e.includes("advisory"))
    return { bar: "bg-yellow-950 border-yellow-700/50", text: "text-yellow-200", badge: "bg-yellow-600" };
  if (severity === "Extreme" || severity === "Severe")
    return { bar: "bg-red-950 border-red-800/60", text: "text-red-200", badge: "bg-red-700" };
  if (severity === "Moderate")
    return { bar: "bg-yellow-950 border-yellow-700/50", text: "text-yellow-200", badge: "bg-yellow-600" };
  return { bar: "bg-[#071428] border-[#2563eb]/25", text: "text-blue-200", badge: "bg-[#1d4ed8]" };
}

function ConditionIcon({ desc, size = 32, night = false }: { desc: string; size?: number; night?: boolean }) {
  const icon = { size, strokeWidth: 1.7, "aria-hidden": true } as const;
  if (/tornado/i.test(desc)) return <Tornado {...icon} />;
  if (/thunder|t-storm|lightning/i.test(desc)) return <CloudLightning {...icon} />;
  if (/snow|flurr|sleet/i.test(desc)) return <CloudSnow {...icon} />;
  if (/drizzle/i.test(desc)) return <CloudDrizzle {...icon} />;
  if (/showers?|rain|precip/i.test(desc)) return <CloudRain {...icon} />;
  if (/fog|mist|haze|smoke/i.test(desc)) return <CloudFog {...icon} />;
  if (/partly|mostly sunny/i.test(desc) && !night) return <CloudSun {...icon} />;
  if (/cloud|overcast/i.test(desc)) return <Cloud {...icon} />;
  if (/sun|clear|fair/i.test(desc)) return night ? <Moon {...icon} /> : <Sun {...icon} />;
  return null;
}

function WeatherMap() {
  return (
    <section className="wrap mb-12 md:mb-16" id="radar" aria-labelledby="radar-heading">
      <div className={styles.heading}>
        <h2 id="radar-heading">Regional radar</h2>
        <span>Millstadt, IL · Central time</span>
      </div>
      <RadarMap />
    </section>
  );
}


const FLIGHT_CAT_CONFIG = {
  VFR:  { label: "VFR",  color: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/30", desc: "Visual Flight Rules" },
  MVFR: { label: "MVFR", color: "text-blue-400",    bg: "bg-blue-500/15",    border: "border-blue-500/30",    desc: "Marginal VFR" },
  IFR:  { label: "IFR",  color: "text-red-400",     bg: "bg-red-500/15",     border: "border-red-500/30",     desc: "Instrument Flight Rules" },
  LIFR: { label: "LIFR", color: "text-fuchsia-400", bg: "bg-fuchsia-500/15", border: "border-fuchsia-500/30", desc: "Low IFR" },
};

function AviationCeilingCard({ metar }: { metar: MetarData | null }) {
  if (!metar) return null;

  const cat = metar.flightCategory ? FLIGHT_CAT_CONFIG[metar.flightCategory] : null;
  const ceilingFt = getMetarCeilingFt(metar);

  // Build cloud layer string
  const significantLayers = (metar.clouds ?? []).filter(
    l => l.cover && l.cover !== "CLR" && l.cover !== "SKC" && l.cover !== "CAVOK"
  );
  // The raw METAR parser omits clear-sky tokens from the cloud layer list.
  const hasClearSky = /\b(?:CLR|SKC)\b/.test(metar.rawOb.split(" RMK ")[0]) ||
    (metar.clouds ?? []).some(l => l.cover === "CLR" || l.cover === "SKC");
  const noCeiling = hasClearSky || (significantLayers.length > 0 &&
    significantLayers.every(l => l.cover === "FEW" || l.cover === "SCT"));

  const layerStr = significantLayers.length > 0
    ? significantLayers.map(l => `${l.cover}${l.base != null ? ` ${(l.base * 100).toLocaleString()} ft` : ""}`).join("  ·  ")
    : (hasClearSky ? "Sky Clear" : "No cloud data");

  // Parse report time to local
  const reportedAt = metar.reportTime
    ? new Date(metar.reportTime + "Z").toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" })
    : null;

  return (
    <section className="wrap mb-12 md:mb-16">
      <div className={styles.heading}>
        <h2>Aviation Ceiling & Flight Category</h2>
        <span className="text-slate-300 text-xs ml-auto">{metar.icaoId} METAR{reportedAt ? ` · ${reportedAt}` : ""}</span>
      </div>

      <div className={`${styles.airPanel} overflow-hidden`}>

        {/* Flight category banner */}
        {cat && (
          <div className={`${cat.bg} border-b ${cat.border} px-4 sm:px-8 py-5 flex flex-wrap sm:flex-nowrap items-center gap-3`}>
            <span className={`${cat.color} font-black text-3xl tracking-widest`}>{cat.label}</span>
            <div className="hidden sm:block h-6 w-px bg-white/10" />
            <span className="text-slate-300 text-sm leading-snug">{cat.desc}</span>
          </div>
        )}

        <div className="p-4 md:p-8 grid sm:grid-cols-3 gap-3 md:gap-6">

          {/* Ceiling */}
          <div className={`${styles.well} rounded-lg p-5 border border-white/10`}>
            <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Ceiling</div>
            <div className={`font-black text-2xl ${
              ceilingFt == null ? "text-slate-500" :
              ceilingFt < 500  ? "text-fuchsia-400" :
              ceilingFt < 1000 ? "text-red-400" :
              ceilingFt < 3000 ? "text-blue-400" : "text-emerald-400"
            }`}>
              {ceilingFt != null ? `${ceilingFt.toLocaleString()} ft` : noCeiling ? "None reported" : "Unknown"}
            </div>
            <div className="text-slate-300 text-xs mt-1">AGL</div>
          </div>

          {/* Cloud layers */}
          <div className={`${styles.well} rounded-lg p-5 border border-white/10`}>
            <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Cloud Layers</div>
            <div className="text-white font-bold text-sm leading-relaxed">{layerStr}</div>
          </div>

          {/* Visibility from METAR */}
          <div className={`${styles.well} rounded-lg p-5 border border-white/10`}>
            <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Visibility (METAR)</div>
            <div className={`font-black text-2xl ${
              metar.visib == null ? "text-slate-500" :
              metar.visib < 1   ? "text-fuchsia-400" :
              metar.visib < 3   ? "text-red-400" :
              metar.visib < 5   ? "text-blue-400" : "text-emerald-400"
            }`}>
              {metar.visib != null ? `${metar.visib} mi` : "—"}
            </div>
          </div>

        </div>

        {/* Raw METAR */}
        <div className="px-8 pb-6">
          <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Raw METAR</div>
          <code className="text-slate-400 text-xs font-mono break-all">{metar.rawOb || "—"}</code>
        </div>

        <div className="px-8 pb-6">
          <p className="text-slate-300 text-xs">
            The {metar.icaoId} report describes conditions at the airport. Conditions at a landing site or along a route may differ.
          </p>
        </div>
      </div>
    </section>
  );
}

function AirMedicalCard({ data }: { data: WeatherData }) {
  const { current, metar } = data;
  const ceiling = metar && getMetarCeilingFt(metar);
  return (
    <section className="wrap mb-12 md:mb-16" aria-labelledby="air-medical-heading">
      <div className={styles.heading}>
        <h2 id="air-medical-heading">Air medical helicopters</h2>
        <span>Millstadt area</span>
      </div>
      <div className={`${styles.airPanel} p-5 md:p-8`}>
        <h3 className="text-xl font-bold mb-2">Confirm flight availability with dispatch</h3>
        <p>Only the flight service can confirm whether it is accepting requests. Weather and helicopter locations alone cannot establish availability.</p>
        <div className="flex flex-wrap gap-2 my-5">
          {[
            current.visibilityMiles != null && `Visibility ${current.visibilityMiles} mi`,
            current.windMph != null && `Wind ${current.windMph} mph`,
            current.gustMph != null && `Gusts ${current.gustMph} mph`,
            ceiling != null && `${metar?.icaoId} ceiling ${ceiling.toLocaleString()} ft`,
          ].map(value => value && <span key={value} className={`${styles.well} px-3 py-2 rounded-lg text-sm`}>{value}</span>)}
        </div>
        <div className={styles.airLinks}>
          <a href="#helicopters"><Helicopter size={19} aria-hidden />Show helicopters on radar</a>
          <a href="https://www.millstadtems.org/ten-eight/dispatch" rel="noreferrer">Ten-Eight staff sign-in<ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}

export default function WeatherClient() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [expanded, setExpanded] = useState<number | null>(null);

  const inFlight = useRef(false);
  const fetchAll = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    // Show progress on manual retries without hiding a forecast during a scheduled refresh.
    setStatus(previous => previous === "error" ? "loading" : previous);
    try {
      setData(await fetchMillstadtWeather());
      setStatus("ok");
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const id = setInterval(fetchAll, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [fetchAll]);

  // Start the independent map immediately and preserve its layers when
  // the forecast finishes loading, fails or recovers.
  if (status === "loading" || status === "error") return (
    <div className={`${styles.page} py-6 md:py-9`}>
      {status === "loading" ? (
        <div className="flex items-center justify-center gap-3 px-4 py-10 md:py-16" role="status">
          <div className="w-6 h-6 shrink-0 rounded-full border-2 border-[#f0b429] border-t-transparent motion-safe:animate-spin" />
          <span className="text-slate-300 text-sm uppercase tracking-widest">Fetching weather data…</span>
        </div>
      ) : (
        <div className="wrap py-10 md:py-16 text-center">
          <p role="status" className="text-slate-200 text-lg">The local forecast is temporarily unavailable.</p>
          <button onClick={fetchAll} className="mt-6 px-8 py-4 bg-[#071428] border border-white/8 hover:border-[#f0b429]/40 text-white rounded-lg font-bold transition-colors">
            Try Again
          </button>
        </div>
      )}
      <WeatherMap key="regional-radar" />
    </div>
  );

  if (!data) return null;

  const { alerts, current, metar, periods } = data;
  const tempF        = current.tempF         != null ? Math.round(current.tempF)        : null;
  const feelsLikeF   = current.feelsLikeF    != null ? Math.round(current.feelsLikeF)   : null;
  const dewF         = current.dewpointF      != null ? Math.round(current.dewpointF)    : null;
  const windMph      = current.windMph;
  const gustMph      = current.gustMph;
  const visibMiles   = current.visibilityMiles;
  const pressInHg    = current.pressureInHg;
  const humidity     = current.humidity       != null ? Math.round(current.humidity)     : null;
  const windDir      = degToCompass(current.windDeg);
  const condition    = currentConditionText(data);


  const days = periods.filter(period => period.isDaytime).slice(0, 7);
  const readings = [
    ["Feels like", feelsLikeF != null ? `${feelsLikeF}°F` : null],
    ["Wind", windMph != null ? `${windDir} ${windMph} mph${gustMph ? ` (gust ${gustMph})` : ""}` : null],
    ["Humidity", humidity != null ? `${humidity}%` : null],
    ["Visibility", visibMiles != null ? `${visibMiles} mi` : null],
    ["Pressure", pressInHg != null ? `${pressInHg} inHg` : null],
    ["Dew point", dewF != null ? `${dewF}°F` : null],
  ].filter(([, value]) => value != null);
  const forecastOnly = tempF == null && readings.length === 0 && current.wmoCode == null;
  const firstPeriod = periods[0];

  return (
    <div className={`${styles.page} py-6 md:py-9`}>

      {/* ── Active Alerts ── */}
      {alerts.length > 0 && (
        <section className="wrap mb-7" aria-label="Active weather alerts">
          <div className="space-y-3">
            {alerts.map((a, i) => {
              const c = alertColor(a.properties.severity, a.properties.event);
              return (
                <div key={i} className={`${c.bar} border rounded-lg p-4 md:p-5 flex flex-col md:flex-row items-start gap-3 md:gap-5`}>
                  <span className={`${c.badge} text-white text-xs font-extrabold tracking-wide uppercase px-3 py-1 rounded-md md:max-w-[40%] shrink-0 mt-0.5`}>
                    {a.properties.event}
                  </span>
                  <span className={`${c.text} text-base leading-relaxed [overflow-wrap:anywhere]`}>{a.properties.headline}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="wrap mb-8 md:mb-10" aria-label="Millstadt weather summary">
        <div className={styles.current}>
          <div className={styles.summary}>
            <ConditionIcon desc={condition} size={46} night={firstPeriod?.isDaytime === false} />
            {tempF !== null && <strong>{tempF}°<small>F</small></strong>}
            <div>
              <h2>{forecastOnly ? `${firstPeriod?.name ?? "Local"} forecast` : "Current conditions"}</h2>
              <p>{condition === "—" ? "Conditions unavailable" : condition}</p>
              <span>Updated {data.fetchedAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" })} CT</span>
            </div>
          </div>
          {readings.length > 0 && <dl className={styles.readings}>
            {readings.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
          {forecastOnly && firstPeriod && <div className={styles.fallback}>
            <p>{firstPeriod.detailedForecast}</p>
            <span>Current measurements unavailable</span>
          </div>}
        </div>
      </section>

      <WeatherMap key="regional-radar" />

      <section className="wrap mb-12 md:mb-16" id="forecast" aria-labelledby="forecast-heading">
        <div className={styles.heading}>
          <h2 id="forecast-heading">7-day forecast</h2>
          <span>National Weather Service</span>
        </div>
        {!days.length ? <p>Forecast unavailable.</p> : (
          <div className={styles.days}>
            {days.map((period, i) => (
              <Fragment key={period.name}>
                <button type="button" aria-expanded={expanded === i}
                  aria-controls={`outlook-${i}`} onClick={() => setExpanded(expanded === i ? null : i)}>
                  <strong>{period.name}</strong>
                  <ConditionIcon desc={period.shortForecast} />
                  <b>{period.temperature}°</b>
                  <span>{period.shortForecast}</span>
                  <ChevronDown aria-hidden size={16} />
                </button>
                <div id={`outlook-${i}`} hidden={expanded !== i} className={styles.outlook}>
                  <strong>{period.name}</strong>
                  <p>{period.detailedForecast}</p>
                  <span>Wind {period.windDirection} {period.windSpeed}</span>
                </div>
              </Fragment>
            ))}
          </div>
        )}
      </section>

      {/* ── Aviation Ceiling ── */}
      <AviationCeilingCard metar={metar} />

      <AirMedicalCard data={data} />

    </div>
  );
}
