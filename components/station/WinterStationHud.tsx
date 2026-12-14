"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { useStationSecond, holidayAt } from "./stationTime";
import styles from "./WinterStationHud.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** The countdown to Christmas morning; "Merry Christmas" on the day, then on to the New Year. */
export function StationCountdown() {
  const now = useStationSecond();
  if (!now) return <div className={styles.countdown} aria-hidden="true" />;
  const holiday = holidayAt(now);
  if (holiday.kind === "christmas") return <div className={styles.countdown} data-greeting=""><span className={styles.greeting}>Merry Christmas!</span><small>from Millstadt EMS</small></div>;
  if (holiday.kind === "happy-new-year") return <div className={styles.countdown} data-greeting=""><span className={styles.greeting}>Happy New Year!</span><small>from Millstadt EMS</small></div>;
  if (holiday.kind === "new-year") return <div className={styles.countdown} data-greeting=""><span className={styles.greeting}>Happy Holidays</span><small>{holiday.days} {holiday.days === 1 ? "day" : "days"} to the New Year</small></div>;
  const tiles: Array<[number, string]> = [[holiday.days, holiday.days === 1 ? "Day" : "Days"], [holiday.hours, "Hrs"], [holiday.minutes, "Min"], [holiday.seconds, "Sec"]];
  return (
    <div className={styles.countdown} role="timer" aria-label={`${holiday.days} days, ${holiday.hours} hours and ${holiday.minutes} minutes until Christmas`}>
      <span className={styles.caption} aria-hidden="true">Christmas in</span>
      <span className={styles.tiles} aria-hidden="true">
        {tiles.map(([value, unit], i) => (
          <span key={unit} className={styles.tile}><b>{i ? pad(value) : value}</b><small>{unit}</small></span>
        ))}
      </span>
    </div>
  );
}

/** The big Sound on/off button for the living-room TV. It drives the player's own toggle, so the
 *  music, its mute state and the site's player stay one and the same. Remote-friendly: any arrow
 *  key brings focus here, Enter or OK toggles it, and so do M and the remote's play/pause key. */
export function StationSoundButton() {
  const [on, setOn] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let watch: MutationObserver | null = null;
    let poll = 0;
    const find = () => {
      const toggle = document.getElementById("winter-sound-toggle");
      if (!toggle) return false;
      const sync = () => setOn(toggle.getAttribute("aria-pressed") === "true");
      sync();
      watch = new MutationObserver(sync);
      watch.observe(toggle, { attributes: true, attributeFilter: ["aria-pressed"] });
      return true;
    };
    if (!find()) poll = window.setInterval(() => { if (find()) window.clearInterval(poll); }, 400);
    return () => { window.clearInterval(poll); watch?.disconnect(); };
  }, []);

  useEffect(() => {
    const arrows = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (arrows.has(event.key) && document.activeElement !== button.current) {
        event.preventDefault();
        button.current?.focus();
      } else if (event.key === "m" || event.key === "M" || event.key === "MediaPlayPause") {
        event.preventDefault();
        document.getElementById("winter-sound-toggle")?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const label = on ? "Turn the Christmas music off" : "Turn the Christmas music on";
  // data-snow-own-click: the snowball fight leaves this button's presses alone (it takes clicks
  // elsewhere on the page as throws, and Time Out never pauses it on the station).
  return (
    <button ref={button} type="button" className={styles.sound} data-on={on || undefined} aria-pressed={on} aria-label={label} title={label}
      data-snow-own-click="" onClick={() => document.getElementById("winter-sound-toggle")?.click()}>
      {on ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
      <span>{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
