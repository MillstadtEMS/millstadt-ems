"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Count = number | null;
interface Stats {
  testimonials: Count;
  pendingBulletin: Count;
  activeAnnouncements: Count;
  callsThisYear: Count;
  unreadSubmissions: Count;
  inventoryItems: Count;
  lowStock: Count;
  expiredItems: Count;
  newApplicants: Count;
  pendingBirthdays: Count;
  pendingRideAlong: Count;
  pendingEventAppearances: Count;
}

type ArcadeWaiting = number | null | "unavailable" | "loading";

const directories = [
  {
    title: "People and operations",
    links: [
      ["Employee Records", "/admin/employees", "Employee accounts and personnel files"],
      ["Applicants", "/admin/applicants", "Review applications and hiring progress"],
      ["Form Submissions", "/admin/submissions", "Requests received through the website"],
      ["Truck Checks", "/admin/truck-checks", "Daily ambulance inspections"],
      ["Call Log", "/admin/calls", "Review and manage CAD dispatch entries"],
      ["Inventory Reports", "/admin/inventory-reports", "PDF reports, audit log and history"],
      ["Inventory Settings", "/admin/inventory-settings", "Password, QR codes and inventory setup"],
      ["Station TV", "/admin/station-tv", "Set the station display password"],
    ],
  },
  {
    title: "Website and community",
    links: [
      ["Financial Transparency", "/admin/website-config#financial-transparency", "Choose whether to show the page and its public links"],
      ["Announcements", "/admin/announcements", "Banners shown across the public site"],
      ["Bulletin Board", "/admin/bulletin", "Review community posts"],
      ["Testimonials", "/admin/testimonials", "Review or hide community feedback"],
      ["Game Scores", "/admin/game-scores", "Review names and scores"],
      ["Image Manager", "/admin/media", "Upload and replace site photos"],
      ["Visual Editor", "/admin/visual-editor", "Update public page content"],
      ["Senior Center", "/admin/senior-center", "Monthly menu, activities and newsletter"],
      ["Commercial Club", "/admin/commercial-club", "Newsletters and PDFs"],
    ],
  },
] as const;

async function readList<T>(path: string, signal: AbortSignal): Promise<T[] | null> {
  try {
    const response = await fetch(path, { cache: "no-store", signal });
    if (!response.ok) return null;
    const result = await response.json();
    return Array.isArray(result) ? result : null;
  } catch { return null; }
}

async function readApplicantCount(signal: AbortSignal): Promise<Count> {
  try {
    const response = await fetch("/api/admin/applicants", { cache: "no-store", signal });
    if (!response.ok) return null;
    const total = (await response.json())?.counts?.Applied;
    return Number.isSafeInteger(total) && total >= 0 ? total : null;
  } catch { return null; }
}

async function loadStats(signal: AbortSignal): Promise<Stats> {
  const [reviews, posts, banners, calls, submissions, items, newApplicants] = await Promise.all([
    readList("/api/admin/testimonials", signal),
    readList<{ approved: boolean }>("/api/admin/bulletin", signal),
    readList<{ active: boolean }>("/api/admin/announcements", signal),
    readList("/api/cad/log", signal),
    readList<{ formType: string; unread: number }>("/api/admin/submissions", signal),
    readList<{ qtyToOrder: number; skipOrder: boolean; expiredQty: number }>("/api/inventory/items", signal),
    readApplicantCount(signal),
  ]);

  const unread = (...types: string[]) => {
    if (!submissions || submissions.some(row => !Number.isSafeInteger(row?.unread) || row.unread < 0)) return null;
    return submissions.reduce((sum, row) => sum + (!types.length || types.includes(row.formType) ? row.unread : 0), 0);
  };
  return {
    testimonials: reviews?.length ?? null,
    pendingBulletin: posts?.filter(post => !post.approved).length ?? null,
    activeAnnouncements: banners?.filter(banner => banner.active).length ?? null,
    callsThisYear: calls?.length ?? null,
    unreadSubmissions: unread(),
    inventoryItems: items?.length ?? null,
    lowStock: items?.filter(item => item.qtyToOrder > 0 && !item.skipOrder).length ?? null,
    expiredItems: items?.filter(item => item.expiredQty > 0).length ?? null,
    newApplicants,
    pendingBirthdays: unread("Birthday Party Appearance Request", "Birthday Party at Station Request"),
    pendingRideAlong: unread("Ride Along Request"),
    pendingEventAppearances: unread("Event Appearance Request"),
  };
}

function Inbox({ stats, arcade }: { stats: Stats; arcade: ArcadeWaiting }) {
  const { unreadSubmissions, pendingBirthdays, pendingRideAlong, pendingEventAppearances } = stats;
  const other = unreadSubmissions === null || pendingBirthdays === null || pendingRideAlong === null || pendingEventAppearances === null
    ? null : Math.max(0, unreadSubmissions - pendingBirthdays - pendingRideAlong - pendingEventAppearances);
  const items: [string, Count, string][] = [
    ["New applicants", stats.newApplicants, "/admin/applicants?status=Applied"],
    ["Birthday requests", pendingBirthdays, "/admin/submissions"],
    ["Ride-along requests", pendingRideAlong, "/admin/submissions"],
    ["Event appearances", pendingEventAppearances, "/admin/submissions"],
    ["Pending bulletin", stats.pendingBulletin, "/admin/bulletin"],
    ["Other unread forms", other, "/admin/submissions"],
  ];
  if (typeof arcade === "number") items.push(["Game reviews", arcade, "/admin/game-scores"]);
  const complete = items.every(item => item[1] !== null) && typeof arcade !== "string";
  const total = items.reduce((n, [,value]) => n + (value ?? 0), 0);

  return (
    <section className="admin-inbox">
      <h2>Awaiting review</h2>
      {complete && <p>{total ? `${total} item${total === 1 ? "" : "s"} waiting` : "No items waiting."}</p>}
      {items.map(([label, count, href]) => (
        <Link key={label} href={href} className="admin-queue">
          <span>{label}</span><strong data-pending={!!count}>{count ?? "Unavailable"}</strong>
        </Link>
      ))}
      {arcade === "loading" && <p role="status">Checking game reviews…</p>}
      {arcade === "unavailable" && (
        <Link className="admin-queue" href="/admin/game-scores">Game review count unavailable. Open game scores</Link>
      )}
    </section>
  );
}

function Activity({ stats }: { stats: Stats }) {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric" }).format(new Date());
  const values: [string, Count][] = [
    [`Calls in ${year}`, stats.callsThisYear], ["Active alerts", stats.activeAnnouncements],
    ["Unread forms", stats.unreadSubmissions], ["Pending posts", stats.pendingBulletin],
    ["Testimonials", stats.testimonials], ["Inventory items", stats.inventoryItems],
    ["Low stock", stats.lowStock], ["Expired", stats.expiredItems],
  ];
  return (
    <section className="admin-activity">
      <h2>Site activity</h2>
      <dl>
        {values.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ?? <span>Unavailable</span>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [arcade, setArcade] = useState<ArcadeWaiting>("loading");
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    // Fetch only the pending count. Proposed names belong on the review page.
    fetch("/api/admin/game-scores?count=1", { cache: "no-store", mode: "same-origin", signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const { waiting } = await response.json();
        if (waiting !== null && (!Number.isSafeInteger(waiting) || waiting < 0)) throw new Error();
        if (!signal.aborted) setArcade(waiting);
      })
      .catch(() => { if (!signal.aborted) setArcade("unavailable"); });
    loadStats(signal).then(data => {
      if (!signal.aborted) setStats(data);
    }).catch(() => { if (!signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setStats(null);
    setFailed(false);
    setArcade("loading");
    setAttempt(previous => previous + 1);
  }
  const partial = stats && Object.values(stats).some(value => value === null);

  return (
    <div className="admin-home">
      <style>{dashboardStyles}</style>
      <header>
        <p>Millstadt EMS</p>
        <h1>Admin dashboard</h1>
      </header>
      {!stats && !failed && <p role="status">Loading requests and activity…</p>}
      {(failed || partial || arcade === "unavailable") && (
        <div className="admin-problem" role="alert">
          Some counts couldn’t load. Open a section for details.
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
      {stats && (
        <div className="admin-summary">
          <Inbox stats={stats} arcade={arcade} />
          <Activity stats={stats} />
        </div>
      )}
      <div className="admin-directory">
        {directories.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            {links.filter(([,href]) => href !== "/admin/game-scores" || typeof arcade === "number" || arcade === "unavailable")
              .map(([label, href, desc]) => (
                <Link href={href} key={href} prefetch={false}>
                  <span><strong>{label}</strong><small>{desc}</small></span>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M7 4l6 6-6 6" />
                  </svg>
                </Link>
              ))}
          </nav>
        ))}
      </div>
    </div>
  );
}

const dashboardStyles = `
.admin-home { max-width: 1180px; margin-inline: auto; display: grid; gap: 22px; color: var(--mas-ink); }
.admin-home header { border-bottom: 1px solid var(--mas-border-strong); padding-bottom: 16px; }
.admin-home header p { font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--mas-brand-gold); }
.admin-home h1 { margin: .25rem 0 0; font-size: clamp(1.8rem, 3vw, 2.7rem); font-weight: 750; line-height: 1.08; letter-spacing: -.04em; }
.admin-home h2 { margin: 0 0 10px; font-size: 1.25rem; font-weight: 700; }
.admin-summary, .admin-directory { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 28px; }
.admin-inbox { background: var(--mas-surface-1); border-top: 3px solid var(--mas-brand-gold); padding: 16px 18px; }
.admin-inbox p { margin: 0 0 10px; color: var(--mas-ink-muted); }
.admin-home a { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 46px; text-decoration: none; color: inherit; border-top: 1px solid var(--mas-border); }
.admin-home a:hover { color: var(--mas-brand-gold); text-decoration: underline; text-underline-offset: 3px; }
.admin-queue { font-size: .95rem; }
.admin-queue strong { color: var(--mas-ink-muted); font-variant-numeric: tabular-nums; }
.admin-queue strong[data-pending="true"] { color: var(--mas-brand-gold); }
.admin-activity { background: var(--mas-surface-1); border-top: 3px solid var(--mas-border-strong); padding: 16px 20px; }
.admin-activity dl { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 0 20px; }
.admin-activity dl div { border-top: 1px solid var(--mas-border); padding: 11px 0; }
.admin-activity dt { color: var(--mas-ink-muted); font-size: .85rem; font-weight: 600; }
.admin-activity dd { font-size: 1.55rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.admin-activity dd span { font-size: .85rem; }
.admin-directory a { padding-block: 11px; }
.admin-directory a small { display: block; color: var(--mas-ink-muted); font-size: .875rem; margin-top: 2px; }
.admin-directory svg { flex-shrink: 0; color: var(--mas-brand-gold); }
.admin-problem { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; color: #ffdb81; }
.admin-problem button { min-height: 44px; padding: 6px 12px; border: 1px solid currentColor; border-radius: 6px; }
@media (max-width: 780px), (min-width: 900px) and (max-width: 1080px) {
  .admin-summary, .admin-directory { grid-template-columns: minmax(0,1fr); gap: 20px; }
  .admin-inbox, .admin-activity { padding: 14px; }
  .admin-activity dl { gap: 0 12px; }
}
`;
