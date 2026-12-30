"use client";

/**
 * Admin Ops Inbox — pulled out of the left sidebar and re-hosted on
 * the right rail of /lounge (The Wall) so the sidebar can stay tight.
 * Same data + visual language as the old SidebarPulse — just lives
 * next to the daily-ops widgets instead of competing with the nav.
 *
 * Polls the same admin endpoints LoungeShell already uses every 30s
 * (and on tab-visibility flips) so the counts stay in sync with
 * SidebarPulse / nav badges without any shared state.
 */

import { useEffect, useState } from "react";
import Link from "next/link";

interface SubmissionCategory {
  formType: string;
  unread?: number;
}

interface OpsBadges {
  submissions: number;
  applications: number;
  visits: number;
  birthdayRequests: number;
  formRequests: number;
  profileRequests: number;
  birthdays: number;
}

const EMPTY: OpsBadges = {
  submissions: 0, applications: 0, visits: 0, birthdayRequests: 0,
  formRequests: 0, profileRequests: 0, birthdays: 0,
};

function isApplicationSubmission(t: string) {
  return /(?:employment|application|job|hiring)/i.test(t);
}
function isVisitSubmission(t: string) {
  return /(?:visit|ride[-_ ]?along|tour|event|appearance)/i.test(t);
}
function isBirthdaySubmission(t: string) {
  return /birthday/i.test(t);
}

export default function OpsInboxCard() {
  const [badges, setBadges] = useState<OpsBadges>(EMPTY);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {

    let cancelled = false;
    async function getJson<T>(url: string): Promise<T | null> {
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) return null;
        return (await r.json()) as T;
      } catch { return null; }
    }
    async function refresh() {
      const [sData, frData, prData, bData] = await Promise.all([
        getJson<SubmissionCategory[] | { categories?: SubmissionCategory[] }>("/api/admin/submissions"),
        getJson<{ requests?: unknown[] }>("/api/admin/form-requests?status=pending"),
        getJson<{ requests?: unknown[] }>("/api/admin/profile-change-requests"),
        getJson<{ count?: number; people?: unknown[] }>("/api/lounge/birthdays/today"),
      ]);
      if (cancelled) return;
      setState(sData && frData && prData && bData ? "ready" : "error");
      const categories = Array.isArray(sData)
        ? sData
        : !Array.isArray(sData) && Array.isArray(sData?.categories) ? sData.categories : [];
      setBadges({
        submissions:      categories.reduce((s, c) => s + (Number(c.unread) || 0), 0),
        applications:     categories.filter((c) => isApplicationSubmission(c.formType)).reduce((s, c) => s + (Number(c.unread) || 0), 0),
        visits:           categories.filter((c) => isVisitSubmission(c.formType)).reduce((s, c) => s + (Number(c.unread) || 0), 0),
        birthdayRequests: categories.filter((c) => isBirthdaySubmission(c.formType)).reduce((s, c) => s + (Number(c.unread) || 0), 0),
        formRequests:     Array.isArray(frData?.requests) ? frData.requests.length : 0,
        profileRequests:  Array.isArray(prData?.requests) ? prData.requests.length : 0,
        birthdays:        typeof bData?.count === "number" ? bData.count : Array.isArray(bData?.people) ? bData.people.length : 0,
      });
    }
    refresh();
    const id = setInterval(refresh, 30_000);
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  if (state === "loading") return <p role="status">Checking the operations inbox…</p>;

  const items: { label: string; value: number; href: string }[] = [
    { label: "New submissions",   value: badges.submissions,       href: "/admin/submissions" },
    { label: "Applications",      value: badges.applications,      href: "/admin/submissions?type=Employment%20Application" },
    { label: "Visit requests",    value: badges.visits,            href: "/admin/submissions" },
    { label: "Birthday requests", value: badges.birthdayRequests,  href: "/admin/submissions" },
    { label: "Form approvals",    value: badges.formRequests,      href: "/admin/forms" },
    { label: "Profile edits",     value: badges.profileRequests,   href: "/admin/employees" },
    { label: "Birthdays today",   value: badges.birthdays,         href: "/lounge" },
  ];

  const pulseTotal = badges.submissions + badges.formRequests + badges.profileRequests + badges.birthdays;
  return (
    <section aria-label="Operations inbox" className="mas-rail-card">
      <h3 className="mas-rail-card-title">Operations inbox{state === "ready" ? ` (${pulseTotal})` : ""}</h3>
      {state === "error" && <p role="alert">Some counts are unavailable. Open a queue to check it.</p>}
      {items.map(({ label, value, href }) => (
        <Link key={label} href={href} className={`mas-rail-metric ${value > 0 ? "tone-warn" : ""}`}>
          <span>{label}</span>
          <strong className="mas-numeric">{state === "ready" || value ? value : "—"}</strong>
        </Link>
      ))}
    </section>
  );
}
