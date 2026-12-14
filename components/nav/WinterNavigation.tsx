import type { ReactNode } from "react";
import WinterTimeoutNeon from "../WinterTimeoutNeon";
import "../winter-weather-ribbon.css";
import type { ProcessedAlert } from "./useNavWeather";

export { default as Roofline } from "../WinterRoofline";
export { default as styles } from "../WinterRoofline.module.css";

export function Ribbon({ children }: { children: ReactNode }) {
  return <div className="mems-weather-ribbon">{children}<WinterTimeoutNeon /></div>;
}

export function Readout({ current, count, unavailable, ready }: {
  current: ProcessedAlert;
  count: number;
  unavailable: boolean;
  ready: boolean;
}) {
  const text = ready ? current.text.split(" — ")[0]
    : unavailable ? "Weather alerts unavailable" : "Checking weather alerts";
  return (
    <span className="mems-weather-readout" data-level={ready ? current.level : "unknown"}>
      <span aria-hidden="true">{!ready ? "☁" : count ? "⚠" : "✓"}</span>
      <span>{text}</span>
      {count > 1 && <span aria-label={`${count} active alerts`}>({count})</span>}
    </span>
  );
}
