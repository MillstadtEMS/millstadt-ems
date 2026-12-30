import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { TriangleAlert, X } from "lucide-react";
import { levelColor, parseAlertSections, type ProcessedAlert } from "./useNavWeather";
import styles from "./Navigation.module.css";

type Props = {
  alerts: ProcessedAlert[];
  ribbon: boolean;
  menuOpen: boolean;
  children: ReactNode;
};

export default function WeatherDisclosure({ alerts, ribbon, menuOpen, children }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const detailsId = useId();
  const available = alerts.length > 0;

  // The ribbon can put the trigger off-center. Keep the full list inside the screen
  // and below the trigger even when the header grows or the phone rotates.
  useLayoutEffect(() => {
    const anchor = root.current;
    const panel = popup.current;
    if (!open || !anchor || !panel) return;
    const align = () => {
      const rect = anchor.getBoundingClientRect();
      const margin = 10;
      const left = Math.min(Math.max(margin, rect.left + (rect.width - panel.offsetWidth) / 2),
        window.innerWidth - panel.offsetWidth - margin);
      panel.style.left = `${left - rect.left}px`;
      panel.style.setProperty("--details-top", `${Math.ceil(rect.bottom)}px`);
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(anchor);
    window.addEventListener("resize", align);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", align);
    };
  }, [open, ribbon]);

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (popup.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
      setOpen(false);
    }
    document.addEventListener("keydown", dismissOnEscape);
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("focusin", dismissOutside);
    return () => {
      document.removeEventListener("keydown", dismissOnEscape);
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("focusin", dismissOutside);
    };
  }, [open]);

  if (!available) return <div className={styles.weatherClear}>{children}</div>;

  return (
    <div ref={root} className={styles.weather}
      onMouseEnter={() => { if (!menuOpen && window.innerWidth >= 768) setOpen(true); }}
      onMouseLeave={() => {
        if (window.innerWidth >= 768 && !popup.current?.contains(document.activeElement)) setOpen(false);
      }}
    >
      <button ref={trigger} type="button" className={styles.weatherTrigger}
        aria-label={`${alerts.length} active weather ${alerts.length === 1 ? "alert" : "alerts"}. Show details.`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? detailsId : undefined}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={event => {
          if (event.key === "ArrowDown" && open) {
            event.preventDefault();
            popup.current?.focus({ preventScroll: true });
          }
        }}
      >
        {children}
      </button>
      {open && (
        <div ref={popup} role="dialog" id={detailsId} tabIndex={0} aria-label="Active weather alerts"
          className={`${styles.details} ${ribbon ? "mems-weather-details" : ""}`}
          style={{ borderTopColor: levelColor(alerts[0].level) }}
        >
          <div className={styles.detailsHeading}
            style={{ background: `linear-gradient(90deg, ${levelColor(alerts[0].level)}24 0%, transparent 78%)` }}>
            <TriangleAlert aria-hidden size={20} className="shrink-0" />
            <span>{alerts.length} Active Alert{alerts.length === 1 ? "" : "s"}</span>
            <button type="button" aria-label="Close" onClick={() => {
              trigger.current?.focus({ preventScroll: true });
              setOpen(false);
            }}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className={styles.alerts}>
            {alerts.map((alert, index) => {
              const sections = parseAlertSections(alert.description);
              const color = levelColor(alert.level);
              return (
                <div key={index} className={styles.alert}>
                  <span aria-hidden style={{ background: color }} />
                  <div>
                    <strong style={{ color }}>{alert.text.split(" — ")[0]}</strong>
                    {alert.headline && <p>{alert.headline}</p>}
                    {sections.length ? sections.map(({ label, text }, i) => (
                      <div key={i}><b>{label}</b> — {text}</div>
                    )) : alert.description && <div>{alert.description}</div>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className={styles.source}>
            Source: National Weather Service (api.weather.gov), zone ILC163. Always follow official guidance and local emergency instructions.
          </div>
        </div>
      )}
    </div>
  );
}
