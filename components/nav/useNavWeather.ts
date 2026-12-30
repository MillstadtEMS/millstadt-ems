import { useEffect, useState } from "react";
import { usePageVisible } from "@/lib/motion";

interface NWSAlert {
  properties: { event: string; headline?: string | null; description?: string | null; severity: string };
}
export interface ProcessedAlert {
  text: string;
  level: "red" | "yellow" | "green";
  rank: number;
  headline: string;
  description: string;
}

const WEATHER_CLEAR: ProcessedAlert = {
  text: "NO ACTIVE WEATHER ALERTS — MILLSTADT, ILLINOIS",
  level: "green",
  rank: 0,
  headline: "No active weather alerts for Millstadt, Illinois.",
  description: "",
};

/** Split an NWS alert description into its "* WHAT... * WHERE..." sections
 * so the hover popup can render them as neat labeled blocks. Returns [] when
 * the text isn't in that bulleted format (caller falls back to raw text). */
export function parseAlertSections(description: string): { label: string; text: string }[] {
  if (!description) return [];
  const re = /\*\s*([A-Z][A-Z0-9 /&-]*?)\.\.\.\s*([\s\S]*?)(?=\*\s*[A-Z][A-Z0-9 /&-]*?\.\.\.|$)/g;
  const out: { label: string; text: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(description)) !== null) {
    const raw = m[1].trim();
    const label = raw.charAt(0) + raw.slice(1).toLowerCase(); // WHAT → What
    const text = m[2].replace(/\s+/g, " ").trim();
    if (text) out.push({ label, text });
  }
  return out;
}

function getAlertLevel(event: string, severity: string, headline = "", description = ""): "red" | "yellow" | "green" {
  const e = event.toLowerCase();
  const h = (headline + " " + description).toLowerCase();
  if (e.includes("warning") && h.includes("tornado emergency")) return "red";
  if (e.includes("warning")) return "red";
  if (e.includes("watch") || e.includes("advisory")) return "yellow";
  if (severity === "Extreme" || severity === "Severe") return "red";
  if (severity === "Moderate") return "yellow";
  return "green";
}

/** Higher = more life-threatening. Drives the alert ordering so the worst
 * alert leads the rotation and tops the hover list. Placeholder = 0. */
function getAlertRank(event: string, severity: string, headline = "", description = ""): number {
  const e = event.toLowerCase();
  const h = (headline + " " + description).toLowerCase();
  if (e.includes("warning") && h.includes("tornado emergency")) return 100;
  if (e.includes("tornado") && e.includes("warning")) return 95;
  if (e.includes("flash flood") && e.includes("warning")) return 88;
  if (e.includes("severe thunderstorm") && e.includes("warning")) return 82;
  if (e.includes("warning")) return 72;
  if (e.includes("watch") && (h.includes("particularly dangerous") || h.includes("pds"))) return 67;
  if (e.includes("tornado") && e.includes("watch")) return 63;
  if (e.includes("watch")) return 55;
  if (e.includes("advisory")) return 42;
  if (severity === "Extreme") return 78;
  if (severity === "Severe") return 66;
  if (severity === "Moderate") return 46;
  return 12;
}

export const levelColor = (lvl: "red" | "yellow" | "green") => lvl === "red" ? "#f87171" : lvl === "yellow" ? "#facc15" : "#34d399";

export function useNavWeather() {
  const [alerts, setAlerts] = useState<ProcessedAlert[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const [idx, setIdx] = useState(0);
  const visible = usePageVisible();

  useEffect(() => {
    if (!visible || alerts.length <= 1) return;
    const id = setInterval(() => setIdx(i => (i + 1) % alerts.length), 5000);
    return () => clearInterval(id);
  }, [alerts.length, visible]);

  useEffect(() => {
    const controller = new AbortController();
    function processAlerts(raw: NWSAlert[]): ProcessedAlert[] {
      // A missing or malformed feed is not a verified all-clear.
      if (!Array.isArray(raw)) throw new Error("Weather alerts unavailable");
      if (raw.length === 0) return [WEATHER_CLEAR];
      return raw.map(a => {
        const { event, severity } = a.properties;
        if (typeof event !== "string" || !event.trim()) throw new Error("Missing weather event");
        const headline = a.properties.headline?.trim() || event;
        const desc = a.properties.description?.trim() ?? "";
        const h = (headline + " " + desc).toLowerCase();
        const e = event.toLowerCase();
        const level = getAlertLevel(event, severity, headline, desc);
        const rank = getAlertRank(event, severity, headline, desc);
        let label = event.toUpperCase();
        if (e.includes("warning") && h.includes("tornado emergency")) label = "⚠ TORNADO EMERGENCY";
        else if (e.includes("tornado watch") && (h.includes("particularly dangerous situation") || h.includes("pds"))) label = "⚠ PDS TORNADO WATCH";
        return { text: `${label} — ${headline.toUpperCase()}`, level, rank, headline, description: desc };
      })
      // Most life-threatening first → leads the rotation and tops the list.
      .sort((x, y) => y.rank - x.rank);
    }
    async function fetchAlerts() {
      try {
        const res = await fetch("https://api.weather.gov/alerts/active?zone=ILC163", {
          headers: { "User-Agent": "(millstadtems.org, millstadtems@gmail.com)", Accept: "application/geo+json" },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        });
        if (!res.ok) throw new Error(`Weather source returned ${res.status}`);
        const data = await res.json();
        if (controller.signal.aborted) return;
        setAlerts(processAlerts(data.features));
        setUnavailable(false);
        setIdx(0);
      } catch {
        if (controller.signal.aborted) return;
        setUnavailable(true);
        setAlerts([]);
        setIdx(0);
      }
    }
    fetchAlerts();
    const id = setInterval(fetchAlerts, 5 * 60 * 1000);
    const MOCK: Record<string, NWSAlert[]> = {
      thunderstorm_watch:   [{ properties: { event: "Severe Thunderstorm Watch",   headline: "Severe Thunderstorm Watch issued for St. Clair County until 10:00 PM CDT.", description: "", severity: "Moderate" } }],
      thunderstorm_warning: [{ properties: { event: "Severe Thunderstorm Warning", headline: "Severe Thunderstorm Warning issued for St. Clair County.", description: "", severity: "Severe" } }],
      tornado_watch:        [{ properties: { event: "Tornado Watch",               headline: "Tornado Watch issued for St. Clair County until midnight CDT.", description: "", severity: "Severe" } }],
      tornado_pds_watch:    [{ properties: { event: "Tornado Watch",               headline: "Particularly Dangerous Situation — Tornado Watch for St. Clair County.", description: "THIS IS A PARTICULARLY DANGEROUS SITUATION", severity: "Extreme" } }],
      tornado_warning:      [{ properties: { event: "Tornado Warning",             headline: "Tornado Warning issued for St. Clair County. TAKE SHELTER IMMEDIATELY.", description: "", severity: "Extreme" } }],
      tornado_emergency:    [{ properties: { event: "Tornado Warning",             headline: "Tornado Emergency for Millstadt. CONFIRMED LARGE TORNADO. SEEK SHELTER NOW.", description: "THIS IS A TORNADO EMERGENCY", severity: "Extreme" } }],
      multi: [
        { properties: { event: "Tornado Warning", headline: "Tornado Warning for St. Clair County.", description: "", severity: "Extreme" } },
        { properties: { event: "Severe Thunderstorm Warning", headline: "Severe Thunderstorm Warning until 9:00 PM.", description: "", severity: "Severe" } },
      ],
      clear: [],
    };
    function handleTest(e: Event) { const s = (e as CustomEvent<string>).detail; setAlerts(processAlerts(MOCK[s] ?? [])); setUnavailable(false); setIdx(0); }
    window.addEventListener("weather-test-scenario", handleTest);
    return () => { controller.abort(); clearInterval(id); window.removeEventListener("weather-test-scenario", handleTest); };
  }, []);

  const current = alerts[idx] ?? WEATHER_CLEAR;
  return { current, alerts, unavailable };
}
