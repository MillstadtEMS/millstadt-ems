"use client";
import { useEffect, useRef } from "react";
import { expirationStatus, type ExpirationEntry } from "@/lib/truckcheck/expiration";
import styles from "./checks.module.css";

export type LogLine = ExpirationEntry & { id: string };

export default function ExpirationLog({ lines, today, add, change }: {
  lines: LogLine[];
  today: string;
  add: () => void;
  change: (lines: LogLine[]) => void;
}) {
  const end = useRef<HTMLFieldSetElement>(null);
  const previous = useRef(0);
  useEffect(() => {
    if (lines.length > previous.current) end.current?.scrollIntoView({ block: "center" });
    previous.current = lines.length;
  }, [lines.length]);

  function patch(id: string, values: Partial<ExpirationEntry>) {
    change(lines.map(line => line.id === id ? { ...line, ...values } : line));
  }

  return (
    <section className={styles.log} id="expiration-log">
      <h2>Expiration log</h2>
      <p>Read the label on the truck. Enter each lot separately. Dates in the past show as expired. Today through the next 30 days show as due soon.</p>
      {lines.map((line, index) => {
        const status = expirationStatus(line, today);
        return (
          <fieldset key={line.id} ref={index === lines.length - 1 ? end : undefined}>
            <legend>Item {index + 1}</legend>
            <div className={styles.line}>
              <strong role="status" data-flag={status}>{status}</strong>
              <button type="button" onClick={() => change(lines.filter(row => row.id !== line.id))}>Remove entry</button>
            </div>
            <label>Item name<input required maxLength={180} value={line.item} onChange={e => patch(line.id, { item: e.target.value })} /></label>
            <label>Location<input required maxLength={180} value={line.location} onChange={e => patch(line.id, { location: e.target.value })} /></label>
            <div className={styles.pair}>
              <label>Lot, if available<input maxLength={90} value={line.lot} onChange={e => patch(line.id, { lot: e.target.value })} /></label>
              <label>Quantity<input required type="number" min={1} max={100000} step={1} inputMode="numeric" value={line.quantity || ""} onChange={e => patch(line.id, { quantity: Number(e.target.value) })} /></label>
            </div>
            <label>Expiration date<input type="date" required={!line.unknown} disabled={line.unknown} max="9999-12-31" value={line.expiresOn} onChange={e => patch(line.id, { expiresOn: e.target.value })} /></label>
            <label className={styles.unknown}><input type="checkbox" checked={line.unknown} onChange={e => patch(line.id, { unknown: e.target.checked, expiresOn: "" })} /> Date missing or unreadable</label>
            <label>Action taken or follow-up{status === "Current" ? " (optional)" : ""}
              <textarea required={status !== "Current"} rows={2} maxLength={1000} value={line.action} onChange={e => patch(line.id, { action: e.target.value })} />
            </label>
          </fieldset>
        );
      })}
      <button type="button" onClick={add}>Add item or lot</button>
    </section>
  );
}
