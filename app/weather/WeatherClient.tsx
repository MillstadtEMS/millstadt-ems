"use client";

import { Fragment, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Moon, Sun, Tornado, ChevronDown } from "lucide-react";
import styles from "./Weather.module.css";
// The data fetch and the medical-helicopter flight-acceptance estimate are shared with the station TV.
import {
  currentConditionText,
  degToCompass,
  fetchMillstadtWeather,
  flightAcceptance,
  getMetarCeilingFt,
  FLYABILITY_DISCLAIMER,
  type FlyabilityResult,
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

// ── Helicopter Flyability ──────────────────────────────────────────────────
// The estimate itself (thresholds, hazards, minimums) is shared with the station TV: lib/weather/millstadt.

const FLIGHT_CAT_CONFIG = {
  VFR:  { label: "VFR",  color: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/30", desc: "Visual Flight Rules — Favorable for helicopter operations" },
  MVFR: { label: "MVFR", color: "text-blue-400",    bg: "bg-blue-500/15",    border: "border-blue-500/30",    desc: "Marginal VFR — Helicopter may operate with caution" },
  IFR:  { label: "IFR",  color: "text-red-400",     bg: "bg-red-500/15",     border: "border-red-500/30",     desc: "Instrument Flight Rules — Helicopters unlikely to fly" },
  LIFR: { label: "LIFR", color: "text-fuchsia-400", bg: "bg-fuchsia-500/15", border: "border-fuchsia-500/30", desc: "Low IFR — Helicopter operations not expected" },
};

function AviationCeilingCard({ metar }: { metar: MetarData | null }) {
  if (!metar) return null;

  const cat = metar.flightCategory ? FLIGHT_CAT_CONFIG[metar.flightCategory] : null;
  const ceilingFt = getMetarCeilingFt(metar);

  // Build cloud layer string
  const significantLayers = (metar.clouds ?? []).filter(
    l => l.cover && l.cover !== "CLR" && l.cover !== "SKC" && l.cover !== "CAVOK"
  );
  const hasClearSky = (metar.clouds ?? []).some(l => l.cover === "CLR" || l.cover === "SKC");

  const layerStr = significantLayers.length > 0
    ? significantLayers.map(l => `${l.cover}${l.base != null ? ` ${(l.base * 100).toLocaleString()} ft` : ""}`).join("  ·  ")
    : (hasClearSky || !metar.clouds?.length ? "Sky Clear" : "No cloud data");

  // Parse report time to local
  const reportedAt = metar.reportTime
    ? new Date(metar.reportTime + "Z").toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" })
    : null;

  return (
    <section className="wrap mb-12 md:mb-16">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="h-px w-8 bg-[#f0b429]" />
        <h2 className="text-[#f0b429] text-sm font-bold tracking-widest uppercase">Aviation Ceiling & Flight Category</h2>
        <span className="text-slate-300 text-xs ml-auto">{metar.icaoId} METAR{reportedAt ? ` · ${reportedAt}` : ""}</span>
      </div>

      <div className="rounded-lg bg-[#071428] border border-white/8 overflow-hidden">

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
          <div className="bg-[#040d1a] rounded-xl p-5 border border-white/5">
            <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Ceiling</div>
            <div className={`font-black text-2xl ${
              ceilingFt == null ? "text-slate-500" :
              ceilingFt < 500  ? "text-fuchsia-400" :
              ceilingFt < 1000 ? "text-red-400" :
              ceilingFt < 3000 ? "text-blue-400" : "text-emerald-400"
            }`}>
              {ceilingFt != null ? `${ceilingFt.toLocaleString()} ft` : "Unlimited"}
            </div>
            <div className="text-slate-300 text-xs mt-1">AGL</div>
          </div>

          {/* Cloud layers */}
          <div className="bg-[#040d1a] rounded-xl p-5 border border-white/5">
            <div className="text-slate-300 text-xs uppercase tracking-wider mb-2">Cloud Layers</div>
            <div className="text-white font-bold text-sm leading-relaxed">{layerStr}</div>
          </div>

          {/* Visibility from METAR */}
          <div className="bg-[#040d1a] rounded-xl p-5 border border-white/5">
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
            Source: KALN (Southwestern Illinois Airport, Cahokia) — ~5 miles from Millstadt. BKN/OVC layers establish the ceiling. CLR/SKC indicates no ceiling. Ceiling and visibility determine flight category.
          </p>
        </div>
      </div>
    </section>
  );
}

function HelicopterFlyabilityCard({ result }: { result: FlyabilityResult }) {
  const flying = result.status === "flying";

  return (
    <section className="wrap mb-12 md:mb-16">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="h-px w-8 bg-[#f0b429]" />
        <h2 className="text-[#f0b429] text-sm font-bold tracking-widest uppercase">Medical Helicopter Flyability</h2>
      </div>

      <div className="rounded-lg bg-[#071428] border border-white/8 p-4 sm:p-6 md:p-8">
        <p className="text-slate-300 text-xs mb-8 leading-relaxed max-w-2xl">
          Weather-based estimate for likely helicopter operations in the Millstadt area.
        </p>

        {/* Status */}
        <div className="flex items-center gap-5 mb-8">
          {flying ? (
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-emerald-400">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            </div>
          ) : (
            <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-red-400">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11H7v-2h10v2z" />
              </svg>
            </div>
          )}
          <div>
            <div className={`font-black text-2xl tracking-wide ${flying ? "text-emerald-400" : "text-red-400"}`}>
              {result.title}
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mt-1">{result.reason}</p>
          </div>
        </div>

        {/* Minimums (shown only when not flying) */}
        {!flying && result.minimums.length > 0 && (
          <div className="mb-8">
            <div className="text-slate-300 text-xs font-black tracking-[0.15em] uppercase mb-3">Flight Minimums</div>
            <div className="flex flex-wrap gap-2">
              {result.minimums.map((m, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-red-500/8 border border-red-500/20 text-red-300 text-xs font-medium">
                  {m}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Detail chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {result.details.map((d, i) => (
            <span key={i} className="px-3 py-1.5 rounded-lg bg-[#040d1a] border border-white/8 text-slate-400 text-xs font-medium">
              {d}
            </span>
          ))}
        </div>

        {/* Disclaimer */}
        <p className="text-slate-300 text-xs leading-relaxed border-t border-white/5 pt-6">
          {FLYABILITY_DISCLAIMER}
        </p>
      </div>
    </section>
  );
}

export default function WeatherClient() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [expanded, setExpanded] = useState<number | null>(null);

  const fetchAll = async () => {
    try {
      setData(await fetchMillstadtWeather());
      setStatus("ok");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    fetchAll();
    const id = setInterval(fetchAll, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  if (status === "loading") return (
    <div className="flex items-center justify-center gap-3 px-4 py-10 md:py-16" role="status">
      <div className="w-6 h-6 shrink-0 rounded-full border-2 border-[#f0b429] border-t-transparent motion-safe:animate-spin" />
      <span className="text-slate-300 text-sm uppercase tracking-widest">Fetching weather data…</span>
    </div>
  );

  if (status === "error") return (<>
    <div className="wrap py-10 md:py-16 text-center">
      <p role="status" className="text-slate-200 text-lg">The local forecast is temporarily unavailable.</p>
      <button onClick={fetchAll} className="mt-6 px-8 py-4 bg-[#071428] border border-white/8 hover:border-[#f0b429]/40 text-white rounded-lg font-bold transition-colors">
        Try Again
      </button>
    </div>
    <WeatherMap />
  </>);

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

      <WeatherMap />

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

      {/* ── Helicopter Flyability ── */}
      <HelicopterFlyabilityCard result={flightAcceptance(data)} />

    </div>
  );
}
