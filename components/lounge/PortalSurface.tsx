import "@/app/crew.css";
import { loungeMono } from "@/app/fonts";

/** Keep crew and admin typography, interaction states and touch targets in sync. */
export default function PortalSurface({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  return (
    <div className={`lounge-root ${loungeMono.variable}`} data-admin={admin || undefined}>
      <style>{LOUNGE_TOKENS}</style>
      {children}
    </div>
  );
}

const LOUNGE_TOKENS = `
.lounge-root {
  --mas-font-body: var(--font-inter), system-ui, sans-serif;
  --mas-font-display: var(--mas-font-body);
  --font-mas-display: var(--mas-font-body);
  --mas-font-mono: var(--font-mas-mono), ui-monospace, monospace;
  --mas-ink: #ffffff;
  --mas-ink-muted: #c7c7c7;
  --mas-ink-soft: #b9b9b9;
  --mas-ink-faint: #ababab;
  --mas-ink-on-light: #000000;
  --mas-surface: #000000;
  --mas-surface-1: #101010;
  --mas-surface-2: #1b1b1b;
  --mas-surface-well: #000000;
  --mas-paper: #f8f7f2;
  --mas-border: #343434;
  --mas-border-strong: #787878;
  --mas-border-focus: #f5bf46;
  --mas-brand-navy: #000000;
  --mas-brand-gold: #f5bf46;
  --mas-brand-gold-2: #e1a316;

  /* Semantic */
  --mas-positive: #34d399;
  --mas-warn:     #fbbf24;
  --mas-critical: #f87171;
  --mas-info:     #7dd3fc;

  /* Wall subject tints — kept here so any widget can render the same chip. */
  --mas-subj-announcements: #f5bf46;
  --mas-subj-new-hires:     #86efac;
  --mas-subj-promotions:    #a78bfa;
  --mas-subj-saves:         #fb7185;
  --mas-subj-training:      #7dd3fc;
  --mas-subj-community:     #fcd34d;
  --mas-subj-equipment:     #fdba74;
  --mas-subj-chief:         #fecaca;
  --mas-subj-shift:         #a5f3fc;
  --mas-subj-recognition:   #fef3c7;

  /* Radius */
  --mas-r-1: 6px;
  --mas-r-2: 6px;
  --mas-r-3: 6px;
  --mas-r-4: 6px;
  --mas-r-5: 6px;
  --mas-r-pill: 999px;

  /* Spacing — 4-px rhythm */
  --mas-s-1: 4px;
  --mas-s-2: 8px;
  --mas-s-3: 12px;
  --mas-s-4: 16px;
  --mas-s-5: 20px;
  --mas-s-6: 24px;
  --mas-s-7: 32px;
  --mas-s-8: 40px;
  --mas-s-9: 56px;
  --mas-s-10: 72px;
  --mas-s-11: 96px;

  /* Border-separated surfaces */
  --mas-shadow-1: none;
  --mas-shadow-2: none;
  --mas-shadow-3: none;

  /* Motion */
  --mas-ease:  cubic-bezier(0.22, 1, 0.36, 1);
  --mas-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --mas-fast:  120ms;
  --mas-base:  220ms;
  --mas-slow:  360ms;
}

/* Body face for everything inside the lounge root. */
.lounge-root {
  background: var(--mas-surface);
  font-family: var(--mas-font-body);
  color: var(--mas-ink);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Headings reach for the display face by default; opt out with a class. */
.lounge-root h1,
.lounge-root h2,
.lounge-root h3,
.lounge-root h4,
.lounge-root .mas-display {
  font-family: var(--mas-font-display);
  letter-spacing: -0.012em;
  font-feature-settings: "ss01", "cv11";
}

/* Numeric / monospaced surfaces — counts, timestamps, scoreboards. */
.lounge-root .mas-mono,
.lounge-root .mas-numeric {
  font-family: var(--mas-font-mono);
  font-feature-settings: "tnum", "zero";
  letter-spacing: 0;
}

/* Hard mobile guardrails. Lounge sections are app-like on phones (bottom
   tab bar via LoungeShell, single-pane Messenger, etc.), so we cap content
   to the viewport and forbid any accidental horizontal overflow. The
   "View desktop site" toggle in the More drawer flips a data-attribute
   that disables these rules. */
html:has(.lounge-root), body:has(.lounge-root) { max-width: 100vw; }
@media (max-width: 899px) {
  html:not([data-lounge-view="desktop"]) body { overflow-x: hidden; }
  html:not([data-lounge-view="desktop"]) main img,
  html:not([data-lounge-view="desktop"]) main video {
    max-width: 100%;
    height: auto;
  }
  html:not([data-lounge-view="desktop"]) main {
    max-width: 100vw;
    overflow-x: hidden;
  }
  html:not([data-lounge-view="desktop"]) main *,
  html:not([data-lounge-view="desktop"]) main *::before,
  html:not([data-lounge-view="desktop"]) main *::after {
    box-sizing: border-box;
  }
}
html[data-lounge-view="desktop"] body {
  min-width: 1100px;
}

.lounge-root :is(a,button,input,select,textarea,summary,[tabindex]):focus-visible {
  outline: 3px solid var(--mas-brand-gold, #f5bf46);
  outline-offset: 3px;
  scroll-margin-block: 6rem;
}
@media (max-width: 899px) {
  .lounge-root .lounge-shell-main :is(input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea,select) {
    font-size: max(16px, 1rem) !important;
    max-width: 100%;
  }
}

.lounge-root :where(button, input, textarea, select) { font-family: inherit; }
.lounge-root :where(button, select, input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=color])) { min-height: 44px; }
.lounge-root button:disabled { opacity: .68; cursor: not-allowed; }
.lounge-root .lounge-shell-main :where(table) { font-variant-numeric: tabular-nums; }
.lounge-root .lounge-shell-main :where(th) { color: var(--mas-ink-muted); font-weight: 650; }
.lounge-root .lounge-shell-main :where(td,th) { padding: 12px 10px; }
.lounge-root :where(a, button, input, select, textarea) { scroll-margin-block: 5rem 6rem; }
.lounge-root :where(main) { min-width: 0; }
@media (max-width: 899px) {
  html[data-lounge-view="desktop"] .lounge-shell-grid { grid-template-columns: 264px minmax(0,1fr) !important; }
  html[data-lounge-view="desktop"] .lounge-sidebar-desktop { display: block !important; }
}

/* Text-only admin actions, including inline back and source links. Keep
   large block links and custom button layouts intact. */
@media screen {
  .lounge-root[data-admin] .lounge-shell-main :where(a[href],summary,button) { min-height: 44px; }
  .lounge-root[data-admin] .lounge-shell-main :where(a[href]:not(.flex,.grid,.hidden,.block,.admin-queue,:has(div,section,article,figure,img))) {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  .lounge-root[data-admin] .lounge-shell-main summary { padding-block: 10px; }
  .lounge-root:not([data-admin]) .lounge-shell-main :where(a[href="/lounge"],a[href*="fda.gov"]) {
    display: inline-flex; align-items: center; min-height: 44px;
  }
  .lounge-root .lounge-shell-main :where(label:has(input[type=checkbox],input[type=radio])) {
    min-height: 44px;
    align-items: center;
  }
  .lounge-root .lounge-shell-main :where(input[type=checkbox],input[type=radio]):not(.sr-only,[hidden]) {
    min-width: 24px;
    min-height: 24px;
    flex-shrink: 0;
    accent-color: var(--mas-brand-gold);
  }
  .lounge-root[data-admin] .lounge-shell-main :where(.text-slate-500,.text-slate-600) { color: var(--mas-ink-soft); }
  .lounge-root[data-admin] .lounge-shell-main a[href$="/blank-pdf"] {
    display: inline-flex; align-items: center; padding: 8px 12px;
    color: var(--mas-brand-gold); border: 1px solid var(--mas-border-strong);
    border-radius: 6px; font-size: .875rem; letter-spacing: 0; text-transform: none; font-weight: 650;
  }
}

/* Honor reduced-motion preferences across the lounge. */
@media (prefers-reduced-motion: reduce) {
  .lounge-root * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
