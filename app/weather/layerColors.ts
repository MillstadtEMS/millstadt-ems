import type { CSSProperties } from "react";
import type { Alert, Gauge, GaugeReading, HazardData } from "@/lib/weather/hazards-model";

// Leaflet paths and the layer controls use the same colors in every season.
export const markerColors = {
  alerts: "#fbbf24",
  warning: "#ef4444",
  gauges: "#38bdf8",
  stale: "#94a3b8",
  fires: "#fb923c",
  quakes: "#c084fc",
  helicopters: "#5eead4",
} as const;

export function layerStyle(color: string) {
  return { "--layer-color": color } as CSSProperties;
}

export function alertColor(alert: Pick<Alert, "event">) {
  return /warning/i.test(alert.event) ? markerColors.warning : markerColors.alerts;
}

export function freshReading(reading: GaugeReading | null, now: number) {
  if (!reading?.validTime) return false;
  const age = now - Date.parse(reading.validTime);
  return age >= -120_000 && age < 3 * 3600_000;
}

// currentGauges has already removed expired USGS observations.
export function gaugeColor(gauge: Gauge, now: number) {
  return gauge.usgs || freshReading(gauge.observed, now) ? markerColors.gauges : markerColors.stale;
}

export function layerColor(key: keyof HazardData, alerts: Pick<Alert, "event">[], gauges: Gauge[], now: number) {
  if (key === "alerts" && alerts.some(a => alertColor(a) === markerColors.warning)) return markerColors.warning;
  if (key === "gauges" && gauges.length && gauges.every(g => gaugeColor(g, now) === markerColors.stale)) return markerColors.stale;
  return markerColors[key];
}
