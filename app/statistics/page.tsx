"use client";

/**
 * Public year-to-date call statistics. Aggregate counts/percentages, with
 * each category expandable on hover/tap to list its individual ticker
 * calls (the same calls already public on the live ticker). Refreshes when
 * opened and then once daily. No patient detail beyond the dispatch line, no age
 * bands. Reads /api/cad/stats which mirrors the internal report grouping.
 */

import { useEffect, useState } from "react";
import styles from "./Statistics.module.css";
import PeakActivity, { type MonthPeak } from "@/components/PeakActivity";
import { PLATFORM_ORIGIN_DISCLAIMER } from "@/lib/cad/disclaimers";

interface GroupCat { name: string; count: number; pct: number }
interface ClassGroup { count: number; pct: number; categories: GroupCat[] }
interface FireStat { count: number; pct: number }
interface PubCall { date: string; time: string; nature: string; category: string; classification: string; fireType: string | null }
interface Stats {
  year: number;
  total: number;
  groups: { trauma: ClassGroup; medical: ClassGroup; uncategorized: ClassGroup };
  fire: { count: number; pct: number; still: FireStat; first: FireStat; other: FireStat };
  cardiac: { count: number; pct: number; medical: number; trauma: number };
  months: MonthPeak[];
  calls: PubCall[];
}

export default function StatisticsPage() {
  const [data, setData] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/cad/stats", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive) setData(d); })
        .catch(() => {})
        .finally(() => { if (alive) setLoading(false); });
    load();
    const id = setInterval(load, 86_400_000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const calls = data?.calls ?? [];

  return (
    <section className={`public-call-stats ${styles.page}`}>
      <div className={styles.kicker}>
        {data?.year ?? new Date().getFullYear()} Year to Date · Updated Daily
      </div>
      <h1 className={styles.title}>Call Statistics</h1>
      <p className={styles.description}>
        Millstadt EMS call volume by classification. Hover or tap any category to see its calls. Figures refresh when this page opens and then once daily; the live CAD ticker is unaffected.
      </p>

      {loading && !data ? (
        <p className={styles.note} role="status">Loading…</p>
      ) : !data || data.total === 0 ? (
        <p className={styles.note} role="status">No calls recorded yet for this year.</p>
      ) : (
        <>
          <div className={`call-stats-totals ${styles.totals}`}>
            <Tile label="Total calls" value={data.total.toLocaleString()} tone="#f0b429" />
            <Tile label="Trauma" value={`${data.groups.trauma.pct.toFixed(1)}%`} sub={`${data.groups.trauma.count} calls`} tone="#fca5a5" />
            <Tile label="Medical" value={`${data.groups.medical.pct.toFixed(1)}%`} sub={`${data.groups.medical.count} calls`} tone="#86efac" />
            <Tile label="Fire Response" value={`${data.fire.pct.toFixed(1)}%`} sub={`${data.fire.count} calls`} tone="#fdba74" />
          </div>

          <div className={`call-stats-categories ${styles.categories}`}>
            <GroupCard title="Trauma" group={data.groups.trauma} accent="#fca5a5" total={data.total} calls={calls} classification="trauma" />
            <GroupCard title="Medical" group={data.groups.medical} accent="#86efac" total={data.total} calls={calls} classification="medical" />
            <GroupCard title="Uncategorized" group={data.groups.uncategorized} accent="#94a3b8" total={data.total} calls={calls} classification="uncategorized" />

            <CollapsibleCard title="Fire Response" pct={data.fire.pct} accent="#fdba74" sub={`${data.fire.count} of ${data.total}`}>
              <Row label="Still Alarm" count={data.fire.still.count} pct={data.fire.still.pct} accent="#fdba74" calls={calls.filter((c) => c.fireType === "still")} />
              <Row label="1st Alarm" count={data.fire.first.count} pct={data.fire.first.pct} accent="#fdba74" calls={calls.filter((c) => c.fireType === "first")} />
              {data.fire.other.count > 0 && <Row label="Other" count={data.fire.other.count} pct={data.fire.other.pct} accent="#fdba74" calls={calls.filter((c) => c.fireType === "other")} />}
            </CollapsibleCard>

            <CollapsibleCard title="Cardiac Arrest" pct={data.cardiac.pct} accent="#f0b429" sub={`${data.cardiac.count} total`}>
              <Row label="Medical" count={data.cardiac.medical} pct={data.cardiac.count ? (data.cardiac.medical / data.cardiac.count) * 100 : 0} accent="#86efac" calls={calls.filter((c) => c.category === "Cardiac Arrest" && c.classification === "medical")} />
              <Row label="Traumatic" count={data.cardiac.trauma} pct={data.cardiac.count ? (data.cardiac.trauma / data.cardiac.count) * 100 : 0} accent="#fca5a5" calls={calls.filter((c) => c.category === "Cardiac Arrest" && c.classification === "trauma")} />
              <p className={styles.note}>{data.cardiac.count} total cardiac arrests this year.</p>
            </CollapsibleCard>
          </div>

          <div className={styles.activity}>
            <h2>When calls happen</h2>
            <PeakActivity months={data.months} accent="#f0b429" />
          </div>

          <section className={`call-stats-notice ${styles.notice}`}>
            <h2 className={styles.noticeTitle}>Disclaimer</h2>
            <p>
              {PLATFORM_ORIGIN_DISCLAIMER}
            </p>
          </section>
        </>
      )}
    </section>
  );
}

/** A stat card whose body collapses behind its header, so the page stays
 * compact. Tap the header to expand; children (category rows) then show, and
 * each row still reveals its individual calls on hover/tap. */
function CollapsibleCard({ title, pct, accent, sub, children }: { title: string; pct: number; accent: string; sub?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    // Collapsed cards keep their place in the 3-column grid; an OPEN card spans
    // the full grid width AND orders to the top of the grid (order:-1) so the
    // one you expanded isn't stuck below the collapsed cards above it.
    <section
      className={`call-stat-card ${styles.card}`}
      data-stat-family={title}
      data-open={open}
      style={{ "--family-accent": accent } as React.CSSProperties}
    >
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={styles.button}
        >
          <span className={styles.summary}>
            <span className={styles.family}>
              {title}
              {sub && <span className={styles.note}>{sub}</span>}
            </span>
            <span className={styles.percentage}>{pct.toFixed(1)}%</span>
            <span aria-hidden className={styles.chevron}>▶</span>
          </span>
        </button>
      </h2>
      {open && <div className={styles.rows}>{children}</div>}
    </section>
  );
}

function GroupCard({ title, group, accent, total, calls, classification }: { title: string; group: ClassGroup; accent: string; total: number; calls: PubCall[]; classification: string }) {
  return (
    <CollapsibleCard title={title} pct={group.pct} accent={accent} sub={`${group.count} of ${total}`}>
      {group.categories.length === 0
        ? <span className={styles.note}>None.</span>
        : group.categories.map((c) => <Row key={c.name} label={c.name} count={c.count} pct={c.pct} accent={accent} calls={calls.filter((x) => x.category === c.name && x.classification === classification)} />)}
    </CollapsibleCard>
  );
}

function Row({ label, count, pct, accent, calls }: { label: string; count: number; pct: number; accent: string; calls: PubCall[] }) {
  const [show, setShow] = useState(false);
  const hasCalls = calls.length > 0;
  return (
    <div className={`call-stat-row ${styles.row}`}
      onPointerEnter={event => { if (event.pointerType === "mouse") setShow(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setShow(false); }}
    >
      <button
        type="button"
        aria-expanded={hasCalls ? show : undefined}
        onClick={() => setShow((s) => !s)}
        className={styles.button}
      >
        <span className={styles.rowDetail}>
          <span>{label}</span>
          <span className={styles.count}>{count} · {pct.toFixed(1)}%</span>
        </span>
        <span className={styles.track}>
          <span className={styles.meter} style={{ width: `${Math.min(100, pct)}%`, "--family-accent": accent } as React.CSSProperties} />
        </span>
      </button>
      {show && hasCalls && (
        <div className={`call-stat-records ${styles.records}`} role="region" aria-label={label} tabIndex={0}>
          {calls.map((c, i) => (
            <div key={i} className={styles.record}>
              <span className={styles.recordDate}>{c.date} {c.time}</span>
              <span className={styles.nature}>{c.nature}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone: string }) {
  return (
    <div
      className={`call-stat-card ${styles.card}`}
      data-stat-family={label}
      style={{ "--family-accent": tone } as React.CSSProperties}
    >
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{value}</div>
      {sub && <div className={styles.note}>{sub}</div>}
    </div>
  );
}
