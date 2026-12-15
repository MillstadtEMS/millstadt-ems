import type { CSSProperties } from "react";
import { AmbulanceBar } from "./AmbulanceBar";
import styles from "./EmergencyLights.module.css";

// Only the parked village vehicles have switches. Keep the full-size light
// masks separate so the rest of the artwork stays open to snowball throws.
export function VehicleLightButton({ unit, label, on, onClick }: {
  unit: "3925" | "3935" | "3926" | "fire-engine";
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className={styles.switchButton} data-vehicle-light={unit} data-lit={on}
      aria-label={label} aria-pressed={on} onClick={onClick} />
  );
}

// Red and blue emergency lighting for a piece of vehicle art. Each unit has two lens masks cut from
// its own painting (public/images/winter/fleet/beacons/<unit>-red|blue.webp), so the flash covers
// the real light bar, corner lights and grille lights and nothing else.
export default function EmergencyLights({ unit, on }: { unit: string; on: boolean }) {
  const lens = (color: "red" | "blue") =>
    ({ "--lens": `url("/images/winter/fleet/beacons/${unit}-${color}.webp")` }) as CSSProperties;
  return (
    <span className={styles.beacons} data-on={on} data-unit={unit} aria-hidden="true">
      <span className={styles.bloom}>
        <i className={styles.red} style={lens("red")} />
        <i className={styles.blue} style={lens("blue")} />
      </span>
      <i className={`${styles.red} ${styles.lens}`} style={lens("red")} />
      <i className={`${styles.blue} ${styles.lens}`} style={lens("blue")} />
      {unit === "driveby-chaos" && <AmbulanceBar art="chaos" />}
      {unit === "3925" && <AmbulanceBar art="3925" />}
    </span>
  );
}
