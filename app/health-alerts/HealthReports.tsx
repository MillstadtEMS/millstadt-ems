"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, CircleAlert, RefreshCw, Search } from "lucide-react";
import type { HealthBoard, HealthFeed, HealthItem } from "@/lib/health-alerts";
import { isProduct, officialLink, parseBoard, productMatches, products, type Filter } from "./reports";
import styles from "./HealthReports.module.css";

const checkedAt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric",
  hour: "numeric", minute: "2-digit", timeZoneName: "short",
});
const day = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
const reports = "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/enforcement-reports";
const shortages = "https://www.fda.gov/drugs/drug-safety-and-availability/drug-shortages";
const pageSize = 8;
const filters = [{id: "all", label: "All recalls"}, ...products] as const;
const stateText = { available: "", partial: "Partial results", unavailable: "Unavailable", stale: "Older data" };

function DateLabel({ value, checked = false }: { value: string; checked?: boolean }) {
  const date = Date.parse(value);
  if (!Number.isFinite(date)) return null;
  return <time dateTime={value}>{(checked ? checkedAt : day).format(date)}</time>;
}

function Official({ href, children }: { href: string; children: ReactNode }) {
  const safe = officialLink(href);
  return safe ? (
    <a className={styles.link} href={safe} target="_blank" rel="noreferrer">
      {children} <ArrowUpRight size={16} aria-hidden />
    </a>
  ) : null;
}

function ProductReport({ row }: { row: ReturnType<typeof productMatches>[number] }) {
  const { item, feed, category } = row;
  const shortage = category.id === "shortages";
  return (
    <details className={styles.report}>
      <summary>
        <span>
          <span className={styles.metadata}>
            <strong>{category.label}</strong>
            {item.date && <DateLabel value={item.date} />}
            {item.classification && <span>{item.classification}</span>}
            {shortage && item.status && <span>{item.status}</span>}
          </span>
          <span className={styles.productName}>{item.title}</span>
          {item.firm && <span className={styles.firm}>{item.firm}</span>}
        </span>
        <ChevronDown size={20} aria-hidden />
      </summary>
      <div className={styles.expanded}>
        <dl>
          {item.reference && <div><dt>Reference</dt><dd>{item.reference}</dd></div>}
          <div>
            <dt>{shortage ? "Supply details" : "Reason for recall"}</dt>
            <dd>{item.detail || "See the FDA record for details."}</dd>
          </div>
          {(!shortage || item.codes) && <div>
            <dt>{shortage ? "Product codes" : "Lot and product codes"}</dt>
            <dd tabIndex={item.codes.length > 600 ? 0 : undefined}>{item.codes || "Verify the affected lots with the FDA or manufacturer."}</dd>
          </div>}
        </dl>
        <Official href={officialLink(item.url) ?? feed.source}>View FDA source</Official>
      </div>
    </details>
  );
}

function ProductSearch({ feeds }: { feeds: HealthFeed[] }) {
  const [filter, setFilter] = useState<Filter>("drug");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const search = useRef<HTMLInputElement>(null);
  const records = productMatches(feeds, filter, query);
  const selected = products.filter(({ id }) => filter === "all" ? id !== "shortages" : filter === id)
    .map(category => ({ category, feed: feeds.find(feed => feed.id === category.id) }));
  const shortage = filter === "shortages";
  const available = selected.some(({feed}) => feed && feed.state !== "unavailable");
  return (
    <>
      <div role="group" aria-label="FDA record type" className={styles.filters}>
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id}
            onClick={() => { setFilter(id); setLimit(pageSize); }}>{label}</button>
        ))}
      </div>
      <label className={styles.search}>
        <Search size={21} aria-hidden />
        <span className="sr-only">Search this sample by product, firm, lot number or reference</span>
        <input type="search" ref={search} value={query} maxLength={120} autoComplete="off" spellCheck={false}
          onChange={e => { setQuery(e.target.value); setLimit(pageSize); }}
          placeholder={shortage ? "Drug, manufacturer or code" : "Product, firm or lot number"} />
      </label>
      <p className={styles.muted}>Search stays on this device. {shortage
        ? "These are supply reports. Check availability with your pharmacy."
        : "The FDA publishes enforcement reports weekly. These records cannot confirm a product’s current recall status."}</p>
      {selected.map(({ category, feed }) => feed?.state === "available" ? null : (
        <p className={styles.notice} key={category.id}>
          <CircleAlert size={17} aria-hidden />{category.label} · {stateText[feed?.state ?? "unavailable"]}
          {feed?.updated && <> · <DateLabel value={feed.updated} /></>}
        </p>
      ))}
      <div className={styles.resultLine}>
        <span role="status">
          {!available ? "Reports unavailable. Check the FDA directly." : records.length
            ? `${Math.min(limit, records.length)} of ${records.length} recent ${records.length === 1 ? "record" : "records"}`
            : "No matches in this sample. Check the full FDA records."}
        </span>
        {query && <button type="button" onClick={() => { setQuery(""); setLimit(pageSize); search.current?.focus(); }}>Clear search</button>}
      </div>
      {records.slice(0, limit).map((row, index) => (
        <ProductReport key={[row.feed.id, row.item.reference, row.item.title, row.item.date, index].join("/")} row={row} />
      ))}
      {records.length > limit && (
        <button className={styles.more} type="button" onClick={() => setLimit(n => n + pageSize)}>
          Show {Math.min(pageSize, records.length - limit)} more <ChevronDown size={18} aria-hidden />
        </button>
      )}
      <Official href={shortage ? shortages : reports}>{shortage ? "FDA drug shortage database" : "Search all FDA enforcement reports"}</Official>
      <details className={styles.about}>
        <summary>About these records <ChevronDown size={16} aria-hidden /></summary>
        {selected.map(({feed, category}) => feed && <div key={category.id}>
          <strong>{feed.title}</strong>
          <p>{feed.note}</p>
          {feed.checked && <p>Checked <DateLabel value={feed.checked} checked /></p>}
          {feed.updated && <p>Source updated <DateLabel value={feed.updated} /></p>}
          <Official href={feed.source}>{category.label} source</Official>
        </div>)}
      </details>
    </>
  );
}

function UpdateItem({ item, source }: { item: HealthItem; source: string }) {
  const link = officialLink(item.url);
  return (
    <li>
      {item.date && <DateLabel value={item.date} />}
      {link && link !== source ? (
        <a href={link} target="_blank" rel="noreferrer">{item.title} <ArrowUpRight size={16} aria-hidden /></a>
      ) : <strong>{item.title}</strong>}
      {item.detail && <p>{item.detail}</p>}
    </li>
  );
}

function Updates({ feed }: { feed: HealthFeed }) {
  const [showAll, setShowAll] = useState(false);
  const pageSize = feed.id === "hhs" ? 3 : 2;
  const limit = showAll ? feed.items.length : pageSize;
  return (
    <article className={styles.update}>
      <div className={styles.metadata}>
        <strong>{feed.agency}</strong>
        {feed.updated && <DateLabel value={feed.updated} />}
        {feed.state !== "available" && <span className={styles.notice}>{stateText[feed.state]}</span>}
      </div>
      <h3>{feed.title}</h3>
      <p className={styles.muted}>{feed.note}</p>
      {!!feed.items.length && (
        <ul>{feed.items.slice(0, limit).map((item, i) => <UpdateItem key={i} item={item} source={feed.source} />)}</ul>
      )}
      <div className={styles.resultLine}>
        <Official href={feed.source}>{feed.agency} source</Official>
        {feed.items.length > pageSize && (
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer" : `Show all ${feed.items.length}`}
          </button>
        )}
      </div>
    </article>
  );
}

export default function HealthReports() {
  const [board, setBoard] = useState<HealthBoard | null>(null);
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20_000);
    fetch("/api/public/health-alerts", { signal: controller.signal, credentials: "omit", cache: "no-store" })
      .then(response => {
        if (!response.ok) throw Error("Health data unavailable");
        return response.json();
      })
      .then(parseBoard)
      .then(data => { if (live) { setBoard(data); setFailed(false); } })
      .catch(() => { if (live) { setFailed(true); setBoard(null); } })
      .finally(() => { window.clearTimeout(timer); if (live) setPending(false); });
    return () => { live = false; window.clearTimeout(timer); controller.abort(); };
  }, [refresh]);

  const updates = board?.feeds.filter(feed => !isProduct(feed)) ?? [];
  return (
    <>
      <div className={styles.toolbar}>
        <div role="status">
          {pending ? "Checking public sources…" : failed ? "Couldn’t refresh. Check the official sources below." : null}
          {board && <p>Latest check <DateLabel value={board.checked} checked /></p>}
        </div>
        <button type="button" disabled={pending} onClick={() => { setPending(true); setRefresh(n => n + 1); }}>
          <RefreshCw size={16} aria-hidden /> Refresh
        </button>
      </div>
      <div className={styles.layout}>
        <section id="products" aria-labelledby="product-heading" className={styles.products}>
          <h2 id="product-heading">FDA product search</h2>
          <p className={styles.advice}>
            Check the lot number on your package against the official notice. Ask your pharmacist or prescriber about medication changes.{" "}
            <a href="https://www.fda.gov/drugs/drug-recalls/understanding-drug-recalls-what-know-and-what-do" rel="noreferrer">FDA guidance</a>
          </p>
          {board ? <ProductSearch feeds={board.feeds} /> : (
            <div className={styles.fallback}>
              <Official href={reports}>FDA enforcement reports</Official>
              <Official href={shortages}>Drug shortages</Official>
            </div>
          )}
        </section>
        <section id="updates" aria-labelledby="updates-heading" className={styles.updates}>
          <h2 id="updates-heading">Health updates</h2>
          {updates.length ? updates.map(feed => <Updates key={feed.id} feed={feed} />) : (
            <div className={styles.fallback}>
              <Official href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts">FDA safety notices</Official>
              <Official href="https://www.fda.gov/safety/medwatch-fda-safety-information-and-adverse-event-reporting-program">FDA MedWatch</Official>
              <Official href="https://www.cdc.gov/respiratory-viruses/data/index.html">CDC respiratory data</Official>
              <Official href="https://empowerprogram.hhs.gov/">HHS emPOWER</Official>
              <Official href="https://www.who.int/emergencies/disease-outbreak-news">WHO outbreak news</Official>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
