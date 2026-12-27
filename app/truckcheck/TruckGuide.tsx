"use client";

import { useState } from "react";
import type { GuideItem } from "./guide";
import styles from "./TruckGuide.module.css";

export default function TruckGuide({ catalog, onLog }: {
  catalog: GuideItem[];
  onLog: (name: string, location: string) => void;
}) {
  const [search, setSearch] = useState("");
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.length ? catalog.filter(item => {
    const text = [item.name, item.location, item.id].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  }) : [];

  return (
    <section aria-label="M3935 equipment guide" className={styles.guide}>
      <a className={styles.open} href="/lounge/m3935" target="_blank" rel="noopener noreferrer">
        Open M3935 walkthrough <span aria-hidden="true">↗</span>
      </a>
      <p>Opens in a new tab. Confirm equipment, counts and dates on the truck.</p>
      {catalog.length === 0 ? (
        <p>Equipment search is unavailable. You can still record items manually.</p>
      ) : (
        <>
          <label>
            Find equipment or a compartment
            <input type="search" autoComplete="off" value={search} maxLength={100}
              onChange={event => setSearch(event.target.value)}
              onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
          </label>
          <div role="status">
            {terms.length > 0 && (matches.length === 0
              ? "No match. Try another name or enter the item manually."
              : matches.length > 6 ? `Showing 6 of ${matches.length}. Type more to narrow the results.`
              : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`)}
          </div>
          {matches.slice(0, 6).map(item => {
            // The walkthrough combines both backboards. The checklist has each strap set separately.
            const straps = /^w126-straps-[12]$/.test(item.id);
            const href = straps ? "/inventory/m3935/index.html#item-" : "/inventory/m3935/viewer/index.html#inspect-";
            return (
              <div key={item.id} className={styles.result}>
                <strong>{item.name}</strong>
                <p>{item.location}</p>
                {item.flag && <p className={styles.flag}>{item.flag}</p>}
                <div className={styles.actions}>
                  <a href={href + encodeURIComponent(item.id)} target="_blank" rel="noopener noreferrer"
                    aria-label={`View ${item.name} in the ${straps ? "checklist" : "walkthrough"}`}>
                    {straps ? "View checklist" : "View in truck"} <span aria-hidden="true">↗</span>
                  </a>
                  <button type="button" onClick={() => onLog(item.name, item.location)}
                    aria-label={`Log expiration for ${item.name}`}>Log expiration</button>
                </div>
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}
