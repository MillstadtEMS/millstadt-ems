import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentEmployeeForPasswordChange } from "@/lib/lounge/auth";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";
import { getEmployee } from "@/lib/lounge/employees";
import { expiringCertsForEmployee, type EmployeeCert } from "@/lib/lounge/certs";
import { listAcksForViewer, type Ack } from "@/lib/lounge/acks";
import LoungeShell, { LoungeIcon } from "@/components/lounge/LoungeShell";
import Wall from "@/components/lounge/Wall";
import PasskeyPrompt from "@/components/lounge/PasskeyPrompt";
import PendingFormsWidget from "@/components/lounge/PendingFormsWidget";
import BirthdayBanner from "@/components/lounge/BirthdayBanner";
import PollsWidget from "@/components/lounge/PollsWidget";
import OpsInboxCard from "@/components/lounge/OpsInboxCard";
import { listTodaysBirthdays } from "@/lib/lounge/birthdays";
import WelcomeOverlay from "@/components/lounge/WelcomeOverlay";
import CoffeePrankOverlay from "@/components/lounge/CoffeePrankOverlay";

const PRANK_USERNAMES = new Set(["kwetzel", "jgoetz"]);

const WELCOME_IMAGE_OVERRIDES: Record<string, string> = {
  dspencer: "/lounge/welcome-overrides/dylan-spencer.png",
};
function welcomeOverrideFor(username: string): string | null {
  return WELCOME_IMAGE_OVERRIDES[username] ?? null;
}

export const dynamic = "force-dynamic";

export default async function LoungeHome() {
  const session = await currentEmployeeForPasswordChange();
  if (!session) redirect("/lounge/login");
  if (session.mustChangePassword) redirect("/lounge/change-password");

  const [emp, expiring, acks, birthdays, canEditTicker] = await Promise.all([
    getEmployee(session.id),
    expiringCertsForEmployee(session.id),
    listAcksForViewer(session.id),
    listTodaysBirthdays(),
    tickerAccessFor(session).catch(() => false),
  ]);

  const me = {
    firstName: session.firstName,
    lastName: session.lastName,
    certification: emp?.certification ?? null,
    photoUrl: emp?.photoUrl ?? null,
    isAdmin: session.isAdmin,
    canEditTicker,
  };

  const pendingAcks = acks.filter((ack) => ack.requiresAcknowledgment && !ack.acknowledgedAt);
  const latestNotice = acks[0] ?? null;
  const blockingCerts = expiring.filter((c) => c.status === "expired" || c.status === "final_7");

  return (
    <LoungeShell me={me}>
      <style>{LANDING_CSS}</style>
      <div className="mas-home">
        <HomeHero
          firstName={session.firstName}
          rank={emp?.position ?? emp?.certification ?? "Crew"}
          pendingAcks={pendingAcks.length}
          accessLabel={session.isAdmin ? "Admin" : "User"}
        />

        <nav className="mas-station-links" aria-label="Crew shortcuts">
          {/* These two links must make a full same-origin request to establish
              each tool’s secure session. Never prefetch an SSO endpoint. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="mas-dispatch" href="/api/lounge/sso/truckcheck">
            <LoungeIcon name="ambulance" size={24} /> Truck Check
          </a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="mas-stock" href="/api/lounge/sso/inventory">
            <LoungeIcon name="box" size={22} /> Inventory
          </a>
          <Link href="/lounge/messages"><LoungeIcon name="message" /> Messages</Link>
          <Link href="/lounge/acks">
            <LoungeIcon name="checkCircle" /> Notices
            {pendingAcks.length > 0 && <strong>{pendingAcks.length}</strong>}
          </Link>
          <Link href="/lounge/forms"><LoungeIcon name="inbox" /> My forms</Link>
          <Link href="/lounge/certs"><LoungeIcon name="certificate" /> Credentials</Link>
          <a href="#station-wall"><LoungeIcon name="newspaper" /> Station Wall</a>
          <a href="#station-today"><LoungeIcon name="calendar" /> Today &amp; polls</a>
          {canEditTicker && <>
            <Link href="/lounge/ticker-control"><LoungeIcon name="ticker" /> Ticker control</Link>
            <Link href="/admin/calls"><LoungeIcon name="folder" /> Full editor</Link>
            <Link href="/lounge/ticker-control/reports"><LoungeIcon name="newspaper" /> Call reports</Link>
            <Link href="/lounge/ticker-control/statistics"><LoungeIcon name="chart" /> Call statistics</Link>
          </>}
        </nav>
        {blockingCerts.length > 0 && <CertAlertsBanner certs={expiring} />}
        <PendingFormsWidget />
        <BirthdayBanner people={birthdays} />

        <div className="mas-home-grid">
          <div className="mas-home-main" id="station-wall" tabIndex={-1}>
            <Wall
              me={{
                id: session.id,
                firstName: session.firstName,
                lastName: session.lastName,
                photoUrl: emp?.photoUrl ?? null,
                isAdmin: session.isAdmin,
              }}
            />
          </div>

          <aside className="mas-home-rail" id="station-today" aria-label="Today and polls" tabIndex={-1}>
            <AtAGlanceCard pendingAcks={pendingAcks.length} dueCerts={expiring.length} />
            {/* Ops Inbox lives here for admins (used to be in the
                sidebar — moved per request so the left nav stays
                tight). Polls its own data, never re-renders the
                shell. */}
            {session.isAdmin && <OpsInboxCard />}
            <LatestNoticeCard notice={latestNotice} />
            <PollsWidget />
            {session.isAdmin && <AdminQuickCard />}
            <PasskeyPrompt />
          </aside>
        </div>
      </div>

      {PRANK_USERNAMES.has(session.username)
        ? <CoffeePrankOverlay name={session.firstName} username={session.username} />
        : <WelcomeOverlay name={session.firstName} username={session.username} customImage={welcomeOverrideFor(session.username)} />}
    </LoungeShell>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────
function HomeHero({
  firstName,
  rank,
  pendingAcks,
  accessLabel,
}: {
  firstName: string;
  rank: string;
  pendingAcks: number;
  accessLabel: string;
}) {
  const now = new Date();
  const dateLine = now.toLocaleDateString("en-US", {
    timeZone: "America/Chicago",
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="mas-hero">
      <div className="mas-hero-copy">
        <span className="mas-hero-eyebrow">{dateLine}</span>
        <h1>Employee Lounge</h1>
        <p>Welcome back, {firstName}.</p>
        <dl>
          <div><dt>Rank</dt><dd>{rank}</dd></div>
          <div><dt>Access</dt><dd>{accessLabel}</dd></div>
          <div><dt>Notices due</dt><dd>{pendingAcks}</dd></div>
        </dl>
      </div>
      <div className="mas-hero-photo">
        <Image
          src="/lounge/brand/hero-3926.jpg"
          alt="Millstadt EMS ambulance 3926"
          fill
          sizes="(max-width: 600px) 30vw, (max-width: 900px) 40vw, 500px"
          priority
        />
      </div>
    </header>
  );
}

// ── Cert banner ──────────────────────────────────────────────────────────
function CertAlertsBanner({ certs }: { certs: EmployeeCert[] }) {
  const expired = certs.filter((c) => c.status === "expired");
  const final7 = certs.filter((c) => c.status === "final_7");
  const blocking = expired.length > 0;

  return (
    <section className={blocking ? "mas-cert-strip is-critical" : "mas-cert-strip is-warn"}>
      <div className="mas-cert-strip-head">
        <span className="mas-cert-strip-kicker">
          {blocking ? "Action required" : "Heads up"}
        </span>
        <h2 className="mas-cert-strip-title">
          {blocking
            ? `${expired.length} ${expired.length === 1 ? "credential is" : "credentials are"} expired.`
            : `${final7.length} ${final7.length === 1 ? "credential expires" : "credentials expire"} this week.`}
        </h2>
      </div>
      <ul className="mas-cert-strip-list">
        {[...expired, ...final7].slice(0, 3).map((cert) => (
          <li key={cert.id}>
            <span>{cert.certTypeName}</span>
            <span className="mas-numeric">
              {cert.status === "expired" ? "Expired" : cert.daysLeft === 0 ? "Today" : `${cert.daysLeft}d`}
            </span>
          </li>
        ))}
      </ul>
      <Link href="/lounge/certs" className="mas-cert-strip-cta">
        Open certifications
      </Link>
    </section>
  );
}

// ── Sidebar widgets ──────────────────────────────────────────────────────
function AtAGlanceCard({ pendingAcks, dueCerts }: { pendingAcks: number; dueCerts: number }) {
  return (
    <RailCard title="Today">
      <RailMetric label="Pending acknowledgments" value={pendingAcks} href="/lounge/acks" tone={pendingAcks > 0 ? "warn" : "neutral"} />
      <RailMetric label="Credentials due" value={dueCerts} href="/lounge/certs" tone={dueCerts > 0 ? "warn" : "neutral"} />
    </RailCard>
  );
}

function LatestNoticeCard({ notice }: { notice: Ack | null }) {
  return (
    <RailCard title="Latest notice">
      {notice ? (
        <Link href="/lounge/acks" className="mas-rail-notice">
          <span className="mas-rail-notice-cat">{notice.category}</span>
          <strong>{notice.title}</strong>
          <small>{timeAgo(notice.createdAt)}</small>
        </Link>
      ) : (
        <p className="mas-rail-empty">No notices posted.</p>
      )}
    </RailCard>
  );
}

function AdminQuickCard() {
  return (
    <RailCard title="Admin">
      <div className="mas-rail-admin">
        <Link href="/lounge/acks">Post a notice</Link>
        <Link href="/admin/employees">Employee records</Link>
        <Link href="/admin/polls">Polls &amp; surveys</Link>
        <Link href="/admin/grants">Grants &amp; compliance</Link>
      </div>
    </RailCard>
  );
}

function RailCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mas-rail-card">
      <h3 className="mas-rail-card-title">{title}</h3>
      {children}
    </section>
  );
}

function RailMetric({
  label,
  value,
  href,
  tone = "neutral",
}: {
  label: string;
  value: number;
  href: string;
  tone?: "neutral" | "warn";
}) {
  return (
    <Link href={href} className={`mas-rail-metric tone-${tone}`}>
      <span>{label}</span>
      <strong className="mas-numeric">{value}</strong>
    </Link>
  );
}

function timeAgo(input: string) {
  const then = new Date(input).getTime();
  const diff = Math.max(0, Date.now() - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ── CSS ──────────────────────────────────────────────────────────────────
const LANDING_CSS = `
.mas-home { display: grid; grid-template-columns: minmax(0,1fr); gap: 18px; }
.mas-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 42%;
  align-items: stretch;
  color: var(--mas-ink);
  border-bottom: 1px solid var(--mas-border-strong);
  padding-bottom: 18px;
}
.mas-hero-copy { align-self: center; padding: 8px 16px 8px 0; min-width: 0; overflow-wrap: anywhere; }
.mas-hero-eyebrow, .mas-cert-strip-kicker, .mas-rail-notice-cat {
  font-size: .75rem; font-weight: 700; line-height: 1.3;
  letter-spacing: .09em; text-transform: uppercase; color: var(--mas-brand-gold);
}
.mas-home .mas-hero h1 {
  font-weight: 750; margin: .3rem 0; line-height: 1.08;
  letter-spacing: -.045em; font-size: clamp(1.8rem, 3.2vw, 2.75rem);
}
.mas-hero p { margin: 0; font-size: 1rem; font-weight: 550; }
.mas-hero dl { margin: 12px 0 0; display: flex; flex-wrap: wrap; gap: 4px 16px; }
.mas-hero dl div { display: flex; gap: 5px; align-items: baseline; font-size: .825rem; }
.mas-hero dt { color: var(--mas-ink-muted); }
.mas-hero dd { margin: 0; font-weight: 650; }
.mas-hero-photo { position: relative; overflow: hidden; border-radius: 6px; }
.mas-hero-photo img { object-fit: cover; object-position: 50% 53%; height: 100% !important; }

.mas-station-links {
  display: grid; grid-template-columns: repeat(4,minmax(0, 1fr));
  align-items: stretch; gap: 6px 10px;
}
.mas-station-links a {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; min-height: 50px;
  font-size: .95rem; font-weight: 650; line-height: 1.3;
  text-decoration: none; color: var(--mas-ink);
  border-radius: 6px; background: var(--mas-surface-1);
  border: 1px solid var(--mas-border);
}
.mas-station-links a svg { flex-shrink: 0; color: var(--mas-ink-muted); }
.mas-station-links .mas-dispatch { color: var(--mas-brand-navy); background: var(--mas-brand-gold); border-color: var(--mas-brand-gold); }
.mas-station-links .mas-stock { color: var(--mas-brand-gold); background: var(--mas-surface-1); border-color: var(--mas-brand-gold); }
.mas-station-links :is(.mas-dispatch,.mas-stock) svg { color: currentColor; }
.mas-station-links a:hover { text-decoration: underline; text-underline-offset: 3px; }
.mas-station-links a:not(.mas-dispatch,.mas-stock):hover { background: var(--mas-surface-2); }
.mas-station-links strong { color: var(--mas-brand-gold); margin-left: auto; }
.mas-home :is(#station-wall,#station-today) { scroll-margin-block: 5rem; min-width: 0; }
.mas-cert-strip {
  display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr) auto;
  align-items: center; gap: 12px; padding: 14px 16px;
  border-left: 4px solid var(--mas-warn); background: var(--mas-surface-1);
}
.mas-cert-strip.is-critical { border-color: var(--mas-critical); }
.mas-cert-strip.is-critical .mas-cert-strip-kicker { color: #ffaaaa; }
.mas-cert-strip-title { margin: 4px 0 0; font-weight: 650; font-size: 1rem; }
.mas-cert-strip-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.mas-cert-strip-list li { display: flex; justify-content: space-between; gap: 12px; color: var(--mas-ink-muted); font-size: .9rem; }
.mas-cert-strip-cta {
  display: inline-flex; justify-content: center; align-items: center; min-height: 44px;
  padding: 0 14px; border-radius: 6px; text-decoration: none;
  background: var(--mas-brand-gold); color: var(--mas-ink-on-light);
  font-size: .9rem; font-weight: 700;
}
.mas-cert-strip-cta:hover { text-decoration: underline; }
.mas-home-grid { display: grid; grid-template-columns: minmax(0,1fr) 310px; gap: 20px; align-items: start; }
.mas-home-main { min-width: 0; display: grid; gap: 16px; }
.mas-home-rail { display: grid; align-self: start; gap: 18px; }
.mas-rail-card { border-top: 2px solid var(--mas-border-strong); padding-top: 12px; }
.mas-rail-card-title { margin: 0 0 8px; font-size: 1.1rem; font-weight: 700; }
.mas-rail-card a {
  min-height: 44px; text-decoration: none;
  color: var(--mas-ink-muted); font-size: .925rem; font-weight: 550;
}
.mas-rail-card a:hover { color: var(--mas-brand-gold); text-decoration: underline; }
.mas-rail-metric { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid var(--mas-border); }
.mas-rail-metric strong { font-size: 1.25rem; color: var(--mas-ink); }
.mas-rail-metric.tone-warn strong { color: var(--mas-warn); }
.mas-rail-notice { display: grid; gap: 4px; }
.mas-rail-notice strong { color: var(--mas-ink); font-weight: 650; }
.mas-rail-notice small, .mas-rail-empty { color: var(--mas-ink-soft); font-size: .9rem; margin: 0; }
.mas-rail-admin a { display: flex; align-items: center; border-top: 1px solid var(--mas-border); }
@media (max-width: 1100px) {
  .mas-home-grid { grid-template-columns: minmax(0,1fr); }
  .mas-station-links a { font-size: .9rem; gap: 7px; padding-inline: 10px; }
}
@media (max-width: 720px), (min-width: 900px) and (max-width: 1030px) {
  .mas-station-links { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 6px; }
  .mas-cert-strip { grid-template-columns: minmax(0,1fr); }
  .mas-home { gap: 14px; }
  .mas-hero { grid-template-columns: minmax(0,1fr) 30%; padding-bottom: 14px; }
  .mas-hero-photo img { object-position: 57% 55%; }
  .mas-hero-copy { padding: 0 10px 0 0; }
  .mas-hero-eyebrow { font-size: .6875rem; letter-spacing: .05em; }
  .mas-home .mas-hero h1 { font-size: clamp(1.28rem,5.7vw,1.8rem); }
  .mas-hero p { font-size: .9rem; }
  .mas-hero dl { gap: 2px 8px; margin-top: 6px; }
  .mas-hero dl div { font-size: .775rem; gap: 4px; }
  .mas-hero dl dt { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  .mas-hero dl div + div { padding-left: 8px; border-left: 1px solid var(--mas-border-strong); }
  .mas-hero dl div:last-child dt { position: static; clip-path: none; width: auto; height: auto; }
}
@media (max-width: 370px) {
  .mas-hero { grid-template-columns: minmax(0,1fr) 24%; }
  .mas-station-links a { font-size: .85rem; gap: 5px; padding-inline: 7px; overflow-wrap: anywhere; }
}
`;
