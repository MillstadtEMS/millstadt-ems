"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useLayoutEffect, useRef, type MouseEvent as ReactMouseEvent } from "react";
import { ChevronDown, ChevronRight, House, Search, X } from "lucide-react";
import brandStyles from "@/components/WinterBrandPlacement.module.css";
import dynamic from "next/dynamic";
import winterStyles from "@/components/WinterRoofline.module.css";
import "@/components/winter-weather-ribbon.css";
import WinterTimeoutNeon from "@/components/WinterTimeoutNeon";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import CommunityAlertTicker, { CommunityAlertProvider } from "@/components/CommunityAlertTicker";

const WinterRoofline = dynamic(() => import("./WinterRoofline"));

// ── Menu structure ──────────────────────────────────────────────────────────

const MENU_GROUPS = [
  {
    heading: "About Us",
    description: "Our agency, people, capabilities, and service.",
    color: "text-blue-400",
    links: [
      { href: "/about",               label: "Who We Are" },
      { href: "/statistics",          label: "Call Statistics" },
      { href: "/leadership",          label: "Leadership" },
      { href: "/fleet",               label: "Our Fleet" },
      { href: "/medical-control",     label: "Medical Control" },
      { href: "/community-education", label: "Community Education" },
      { href: "/ecg-challenge",        label: "ECG Challenge" },
      { href: "/testimonials",        label: "Testimonials" },
      { href: "/careers",             label: "Careers" },
      { href: "/gallery",             label: "Photo Gallery" },
    ],
  },
  {
    heading: "What's Happening",
    description: "Community programs, events, news, and notices.",
    color: "text-[#f0b429]",
    links: [
      { href: "/events",          label: "Events Calendar" },
      { href: "/kids-club",        label: "Kids Club" },
      { href: "/kids-club/games",  label: "Kids Club Games" },
      { href: "/senior-center",   label: "Senior Center" },
      { href: "/commercial-club", label: "Commercial Club" },
      { href: "/bulletin",        label: "Bulletin Board" },
      { href: "/news",            label: "Millstadt News" },
    ],
  },
  {
    heading: "Help & Resources",
    description: "Billing, forms, public information, and local resources.",
    color: "text-purple-400",
    links: [
      { href: "/weather",  label: "Weather" },
      { href: "/traffic",  label: "Traffic" },
      { href: "/donate",   label: "Donate" },
      { href: "/billing",  label: "Pay My Bill" },
      { href: "/financials-information-hub", label: "Financial & Information Transparency" },
      { href: "/election-information", label: "Election Results" },
      { href: "/forms",    label: "Forms" },
      { href: "/links",    label: "Important Links" },
      { href: "/movies",   label: "EMS in Crisis" },
      { href: "/contact",  label: "Contact Us" },
    ],
  },
];

function routeMatches(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function linksForMenuGroup(heading: string, showBoardMinutes: boolean) {
  const group = MENU_GROUPS.find(item => item.heading === heading) ?? MENU_GROUPS[0];
  return group.heading === "What's Happening" && showBoardMinutes
    ? [...group.links, { href: "/board-minutes", label: "Board Minutes" }]
    : group.links;
}

/** DOM id stem for a category's disclosure button and link region ("What's Happening" → "what-s-happening"). */
function groupSlug(heading: string) {
  return heading.replace(/[^a-z]+/gi, "-").toLowerCase();
}

/** Hand focus back to the control that opened the menu (the header Menu button or the phone tab
 * bar's More), or to the Menu button when that control is gone or hidden at this screen size. */
function focusMenuOpener(opener: HTMLElement | null, fallback: HTMLElement | null) {
  const target = opener?.isConnected && opener.getClientRects().length ? opener : fallback;
  target?.focus();
}

// Inset so the ring isn't clipped by the menu's scroll area.
const menuFocusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#f0b429]";

// ── Component ───────────────────────────────────────────────────────────────

export default function Nav() {
  const pathname = usePathname();
  const winter = useWinterTheme();
  const [open, setOpen]               = useState(false);
  // One category open at a time; null means all collapsed, which is how the menu always opens.
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [dispatchFlash, setDispatchFlash] = useState(false);
  const [showBoardMinutes, setShowBoardMinutes] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const search = query.trim().toLowerCase();
  const matches = search ? MENU_GROUPS.flatMap(group => linksForMenuGroup(group.heading, showBoardMinutes))
    .filter(link => `${link.label} ${link.href}`.toLowerCase().replaceAll("-", " ").includes(search)) : [];
  const activeHref = MENU_GROUPS
    .flatMap((group) => linksForMenuGroup(group.heading, showBoardMinutes))
    .filter((link) => routeMatches(pathname, link.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const isActive = (href: string) => activeHref === href;
  const onHome = pathname === "/";
  // The category holding the current page is flagged on its heading, so visitors can see where
  // they are without the menu opening a long list for them.
  const currentGroup = activeHref
    ? MENU_GROUPS.find(group => linksForMenuGroup(group.heading, showBoardMinutes).some(link => link.href === activeHref))?.heading
    : undefined;

  useEffect(() => {
    let timer: number;
    function onNewDispatch() {
      setDispatchFlash(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setDispatchFlash(false), 5000);
    }
    window.addEventListener("new-dispatch", onNewDispatch);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("new-dispatch", onNewDispatch);
    };
  }, []);

  // Close on route change (menu links also close it on click, which covers the current page).
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOpen(false));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      focusMenuOpener(openerRef.current, menuButtonRef.current);
    }
    document.addEventListener("pointerdown", closeOnOutsidePress, true);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress, true);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  // Opening a category closes the one before it, which can shift the list under the visitor.
  // Bring the newly opened heading and as many of its links as fit into view (plus the top of the
  // next category, so it's clear there is more below), without scrolling the heading off the top.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!open || !expandedGroup || !scroller) return;
    const slug = groupSlug(expandedGroup);
    const heading = document.getElementById(`site-navigation-${slug}-button`);
    const region = document.getElementById(`site-navigation-${slug}`);
    if (!heading || !region) return;
    const next = heading.closest("li")?.nextElementSibling;
    const peek = next ? Math.min(28, next.getBoundingClientRect().height) : 0;
    const view = scroller.getBoundingClientRect();
    const headroom = heading.getBoundingClientRect().top - view.top;
    const overflow = region.getBoundingClientRect().bottom + peek - view.bottom;
    const shift = Math.min(Math.max(overflow, 0), headroom);
    if (shift) scroller.scrollTop += shift;
  }, [open, expandedGroup]);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/board-minutes/has-published", { cache: "no-store" })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (alive) setShowBoardMinutes(data?.hasMinutes === true); })
      .catch(() => { if (alive) setShowBoardMinutes(false); });
    return () => { alive = false; };
  }, []);

  // Publish where the header bar ends (the menu sizes itself to the room left below it, and in
  // winter the page content starts there too, since the candy-cane ribbon makes the header taller)
  // and how far the Menu button sits from the right edge (the desktop dropdown lines up under it;
  // .wrap's side padding changes at every breakpoint, so it is measured rather than restated).
  useEffect(() => {
    const header = navRef.current;
    const bar = header?.querySelector(".mems-nav-bar");
    if (!header || !bar) return;
    const root = document.documentElement;
    const syncHeight = () => {
      const end = `${Math.ceil(bar.getBoundingClientRect().bottom)}px`;
      header.style.setProperty("--mems-nav-end", end);
      const menuButton = menuButtonRef.current;
      if (menuButton) {
        const inset = header.getBoundingClientRect().right - menuButton.getBoundingClientRect().right;
        header.style.setProperty("--mems-menu-right", `${Math.max(0, Math.round(inset))}px`);
      }
      root.style.setProperty("--public-header-height", end);
      if (winter) root.style.setProperty("--winter-public-header-end", end);
    };
    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(bar);
    window.addEventListener("resize", syncHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeight);
      root.style.removeProperty("--public-header-height");
      if (winter) root.style.removeProperty("--winter-public-header-end");
    };
  }, [winter]);

  function closeMenu(returnFocus = false) {
    setOpen(false);
    if (returnFocus) focusMenuOpener(openerRef.current, menuButtonRef.current);
  }

  function toggleMenu(event: ReactMouseEvent<HTMLElement>) {
    if (open) {
      setOpen(false);
      return;
    }
    const opener = event.currentTarget;
    openerRef.current = opener;
    setExpandedGroup(null);
    setQuery("");
    setOpen(true);
    // The phone tab bar sits after the menu in reading order, so screen reader and keyboard users
    // who open it from More are moved to the top of the menu.
    if (opener.dataset.menuOpener === "tabbar") {
      window.requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));
    }
  }

  return (
    <header ref={navRef} className="mems-site-nav fixed top-[46px] left-0 right-0 z-50">

      {/* Phones and tablets: dim the page behind the menu sheet; tapping it closes the menu. It
          paints beneath everything else in the header (bar, sheet and tab bar stay bright), and
          touch-none keeps a drag on it from scrolling the page underneath. */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => closeMenu()}
          className="fixed inset-0 -z-10 touch-none bg-[#020912]/60 lg:hidden motion-safe:transition-opacity motion-safe:duration-200 starting:opacity-0"
        />
      )}

      {/* ── Nav bar ── */}
      <CommunityAlertProvider>
      <div className={`mems-nav-bar bg-[#020912] border-b border-white/8 ${winter ? winterStyles.bar : ""}`} style={{ overflow: "visible" }}>
        {/* The candy-cane ribbon: the weather readout, and the neon Time Out sign for the snowball fight. */}
        {winter && <div className="mems-weather-ribbon"><WeatherTicker ribbon /><WinterTimeoutNeon /></div>}
        <div className="mems-nav-content wrap flex items-center gap-4 py-3" style={{ overflow: "visible" }}>

          {/* Left group (flex-1) — balances the right group so the weather
              ticker in the middle sits at the TRUE center of the bar. */}
          <div className={`mems-nav-alert-group flex-1 flex items-center justify-start min-w-0 ${brandStyles.brandGroup}`}>
            {/* Logo */}
            <Link href="/" className={`shrink-0 group ${brandStyles.home}`}>
              <Image
                src="/images/millstadt-ems/logo.png"
                alt="Millstadt EMS"
                width={140}
                height={140}
                sizes="56px"
                className="h-14 w-auto object-contain group-hover:opacity-80 transition-opacity"
              />
            </Link>
            {!winter && <div className="mems-quick-nav">
              <Link href="/about" aria-current={isActive("/about") ? "page" : undefined}>About</Link>
              <Link href="/forms" aria-current={isActive("/forms") ? "page" : undefined}>Forms</Link>
              <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined}>Contact</Link>
            </div>}
            <CommunityAlertTicker placement="left" />
          </div>

          {/* Center group (flex-1) — weather ticker. Wrapper must NOT clip;
              the hover popup drops below the bar. Truncation handled inside. */}
          <div className="mems-nav-weather flex-1 flex items-center justify-center min-w-0">
            {!winter && <WeatherTicker />}
          </div>

          {/* Right group (flex-1) — mirrors the left group's width. */}
          <div className="mems-nav-actions flex-1 flex items-center justify-end gap-2 min-w-0">
            <CommunityAlertTicker placement="right" />
            {/* Employee Lounge button (left of menu) */}
            <Link
              href="/lounge"
              aria-label="Employee Lounge"
              className="lounge-hover-expand shrink-0 flex flex-col items-center group relative"
              style={{ marginRight: 6 }}
            >
              <span className={brandStyles.lounge}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/lounge/lounge-button.png"
                  alt=""
                  className="lounge-hover-expand-img"
                  style={{ height: "clamp(36px, 4.6vw, 52px)", width: "auto", display: "block", transition: "transform 0.22s cubic-bezier(0.22,1.2,0.36,1), filter 0.22s" }}
                />
              </span>
              <div className={`text-[9px] text-[#f0b429] uppercase tracking-widest font-black mt-0.5 ${winter ? winterStyles.label : ""}`}>Lounge</div>
            </Link>

          {/* Ambulance menu button */}
          <div className="flex shrink-0 flex-col items-center">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              className="ambo-menu-btn relative flex flex-col items-center rounded-md outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b429]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-navigation-panel"
            >
              {/* A single restrained lift marks menu open/new dispatch states.
                  Touch devices never retain a hover treatment. */}
              <span className={`${brandStyles.menu} ambo-menu-img ${open || dispatchFlash ? "ambo-img-active" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/millstadt-ems/cartoon-ambo.png"
                  alt=""
                  style={{ height: "clamp(30px, 4vw, 44px)", width: "auto", display: "block" }}
                />
              </span>
              <div className={`text-[9px] text-slate-300 uppercase tracking-widest font-black mt-0.5 ${winter ? winterStyles.label : ""}`}>menu</div>
            </button>
          </div>
          </div>

        </div>
        {winter && <WinterRoofline menuOpen={open} />}
      </div>
      </CommunityAlertProvider>

      {/* ── Menu ──
          Phones and tablets: a sheet under the header, sized to the room above the tab bar.
          Desktop: a compact dropdown anchored under the Menu button.
          Both open on the three categories, collapsed; opening one closes the others. */}
      <nav
        ref={panelRef}
        id="site-navigation-panel"
        aria-label="Primary navigation"
        tabIndex={-1}
        hidden={!open}
        className="mems-nav-panel absolute top-full flex max-h-[calc(100dvh-var(--mems-nav-end,8rem)-4rem-env(safe-area-inset-bottom))] flex-col overflow-hidden border-b border-white/10 bg-[#030c1a] outline-none backdrop-blur-md max-md:inset-x-0 md:right-0 md:w-[28rem] md:max-h-[calc(100dvh-var(--mems-nav-end,8rem)-1rem)] md:rounded-bl-xl md:border-l lg:right-[var(--mems-menu-right,3.5rem)] lg:top-[calc(100%+0.5rem)] lg:w-[420px] lg:max-h-[min(70vh,calc(100dvh-var(--mems-nav-end,8rem)-1.5rem))] lg:rounded-xl lg:border motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out starting:-translate-y-2 starting:opacity-0"
      >
        {/* Positioning note: globals.css re-declares inset-x-0, right-0, h-12, py-3 and friends
            outside Tailwind's layers, which beats any md:/lg: override of the same property.
            Hence max-md:inset-x-0, size-*, min-h-* and no lg:py-* here. */}
        <div data-menu-part="header" className="flex flex-none items-center gap-3 border-b border-white/10 bg-[#020912] px-3 py-2">
          <Link
            href="/"
            data-menu-part="home"
            onClick={() => closeMenu()}
            aria-label="Home"
            aria-current={onHome ? "page" : undefined}
            className={`grid size-12 shrink-0 place-items-center rounded-lg border transition-colors lg:size-11 ${menuFocusRing} ${
              onHome
                ? "border-[#f0b429]/50 bg-[#f0b429]/15 text-[#f0b429]"
                : "border-white/10 text-slate-300 hover:border-white/20 hover:bg-white/5 hover:text-[#f0b429]"
            }`}
          >
            <House aria-hidden size={22} />
          </Link>
          <p className="min-w-0 flex-1 text-lg font-black leading-6 text-white">
            <span className={winter ? winterStyles.directoryLabel : undefined}>Explore</span>
          </p>
          <button
            type="button"
            onClick={() => closeMenu(true)}
            aria-label="Close menu"
            className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3.5 text-base font-bold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white lg:min-h-11 lg:w-11 lg:px-0 ${menuFocusRing}`}
          >
            <X aria-hidden size={20} />
            <span className="lg:hidden">Close</span>
          </button>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]">
          <label className="mems-menu-search">
            <Search size={18} aria-hidden />
            <input type="search" placeholder="Find a page" aria-label="Find a page"
              value={query} onChange={event => setQuery(event.currentTarget.value)} />
          </label>
          {search ? (
            <div className="mems-menu-results">
              <span role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "page" : "pages"} found` : "No pages found. Try a shorter search."}</span>
              {matches.map(link => (
                <Link key={link.href} href={link.href} onClick={() => closeMenu()}
                  aria-current={isActive(link.href) ? "page" : undefined}>
                  {link.label}<ChevronRight size={18} aria-hidden />
                </Link>
              ))}
            </div>
          ) : (
          <ul className="divide-y divide-white/8">
            {MENU_GROUPS.map(group => {
              const slug = groupSlug(group.heading);
              const expanded = expandedGroup === group.heading;
              return (
                <li key={group.heading}>
                  <button
                    id={`site-navigation-${slug}-button`}
                    type="button"
                    data-menu-group={slug}
                    onClick={() => setExpandedGroup(current => current === group.heading ? null : group.heading)}
                    aria-expanded={expanded}
                    aria-controls={`site-navigation-${slug}`}
                    className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors lg:min-h-14 ${menuFocusRing} ${
                      expanded ? "bg-white/5 text-white" : "text-slate-200 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span id={`site-navigation-${slug}-label`} className="text-lg font-extrabold leading-6 lg:text-[17px]">
                          <span className={winter ? winterStyles.directoryLabel : undefined}>{group.heading}</span>
                        </span>
                        {group.heading === currentGroup ? (
                          <span data-menu-here="" className="rounded-full border border-[#f0b429]/50 px-2 py-0.5 text-xs font-bold leading-4 text-[#f0b429]">
                            You&rsquo;re here
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-[15px] leading-5 text-slate-400 lg:text-sm">{group.description}</span>
                    </span>
                    <ChevronDown
                      aria-hidden
                      size={20}
                      className={`shrink-0 motion-safe:transition-transform motion-safe:duration-200 ${expanded ? "rotate-180 text-[#f0b429]" : "text-slate-500"}`}
                    />
                  </button>
                  <div
                    id={`site-navigation-${slug}`}
                    role="region"
                    aria-labelledby={`site-navigation-${slug}-label`}
                    data-menu-region=""
                    hidden={!expanded}
                    className="border-t border-white/8 bg-[#020912]/55 px-3 py-3 motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out starting:-translate-y-1 starting:opacity-0"
                  >
                    <ul className="grid gap-1.5">
                      {linksForMenuGroup(group.heading, showBoardMinutes).map(link => {
                        const current = isActive(link.href);
                        return (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => closeMenu()}
                              aria-current={current ? "page" : undefined}
                              className={`group flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-[17px] font-bold leading-6 transition-colors lg:min-h-11 lg:text-base ${menuFocusRing} ${
                                current
                                  ? "border-[#f0b429]/30 bg-[#f0b429]/10 text-[#f0b429] shadow-[inset_4px_0_0_#f0b429]"
                                  : "border-transparent text-slate-200 hover:border-white/10 hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              <span className="min-w-0">{link.label}</span>
                              <ChevronRight
                                aria-hidden
                                size={18}
                                className={`shrink-0 ${current ? "text-[#f0b429]" : "text-slate-500 group-hover:text-[#f0b429]"}`}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          )}
        </div>
      </nav>

      {/* ── Mobile bottom tab bar ── */}
      <MobileBottomNav pathname={pathname} open={open} onToggle={toggleMenu} />

    </header>
  );
}

// ── Mobile bottom tab bar ──────────────────────────────────────────────────

function MobileBottomNav({
  pathname, open, onToggle,
}: {
  pathname: string;
  open: boolean;
  onToggle: (event: ReactMouseEvent<HTMLElement>) => void;
}) {
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const tabs = [
    { href: "/", label: "Home", icon: <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg> },
    { href: "/weather", label: "Weather", icon: <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg> },
    { href: "/whats-happening", label: "Community", icon: <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg> },
    { href: "/lounge", label: "Lounge", icon: <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M4 18v-2a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2h1v2H3v-2h1zm2 0h12v-2a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v2zm1-7V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v4h-2V7a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v4H7z"/></svg> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-[#020912]/95 backdrop-blur-md border-t border-white/8">
        <div className="flex items-stretch" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {tabs.map(tab => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive(tab.href) ? "page" : undefined}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
                isActive(tab.href) ? "text-[#f0b429]" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{tab.label}</span>
            </Link>
          ))}
          <button
            type="button"
            data-menu-opener="tabbar"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="site-navigation-panel"
            aria-label={open ? "Close more menu" : "Open more menu"}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
              open ? "text-[#f0b429]" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">More</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Weather ticker ─────────────────────────────────────────────────────────

interface NWSAlert {
  properties: { event: string; headline: string; description: string; severity: string };
}
interface ProcessedAlert {
  text: string;
  level: "red" | "yellow" | "green";
  rank: number;
  headline: string;
  description: string;
}

const WEATHER_CLEAR: ProcessedAlert = {
  text: "NO ACTIVE WEATHER ALERTS — MILLSTADT, ILLINOIS",
  level: "green",
  rank: 0,
  headline: "No active weather alerts for Millstadt, Illinois.",
  description: "",
};

/** Split an NWS alert description into its "* WHAT... * WHERE..." sections
 * so the hover popup can render them as neat labeled blocks. Returns [] when
 * the text isn't in that bulleted format (caller falls back to raw text). */
function parseAlertSections(description: string): { label: string; text: string }[] {
  if (!description) return [];
  const re = /\*\s*([A-Z][A-Z0-9 /&-]*?)\.\.\.\s*([\s\S]*?)(?=\*\s*[A-Z][A-Z0-9 /&-]*?\.\.\.|$)/g;
  const out: { label: string; text: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(description)) !== null) {
    const raw = m[1].trim();
    const label = raw.charAt(0) + raw.slice(1).toLowerCase(); // WHAT → What
    const text = m[2].replace(/\s+/g, " ").trim();
    if (text) out.push({ label, text });
  }
  return out;
}

function getAlertLevel(event: string, severity: string, headline = "", description = ""): "red" | "yellow" | "green" {
  const e = event.toLowerCase();
  const h = (headline + " " + description).toLowerCase();
  if (e.includes("warning") && h.includes("tornado emergency")) return "red";
  if (e.includes("warning")) return "red";
  if (e.includes("watch") || e.includes("advisory")) return "yellow";
  if (severity === "Extreme" || severity === "Severe") return "red";
  if (severity === "Moderate") return "yellow";
  return "green";
}

/** Higher = more life-threatening. Drives the alert ordering so the worst
 * alert leads the rotation and tops the hover list. Placeholder = 0. */
function getAlertRank(event: string, severity: string, headline = "", description = ""): number {
  const e = event.toLowerCase();
  const h = (headline + " " + description).toLowerCase();
  if (e.includes("warning") && h.includes("tornado emergency")) return 100;
  if (e.includes("tornado") && e.includes("warning")) return 95;
  if (e.includes("flash flood") && e.includes("warning")) return 88;
  if (e.includes("severe thunderstorm") && e.includes("warning")) return 82;
  if (e.includes("warning")) return 72;
  if (e.includes("watch") && (h.includes("particularly dangerous") || h.includes("pds"))) return 67;
  if (e.includes("tornado") && e.includes("watch")) return 63;
  if (e.includes("watch")) return 55;
  if (e.includes("advisory")) return 42;
  if (severity === "Extreme") return 78;
  if (severity === "Severe") return 66;
  if (severity === "Moderate") return 46;
  return 12;
}

function WeatherTicker({ ribbon = false }: { ribbon?: boolean }) {
  const pathname = usePathname();
  const [alerts, setAlerts] = useState<ProcessedAlert[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const [idx, setIdx]       = useState(0);
  const [hover, setHover]   = useState(false);
  const [compact, setCompact] = useState(false);
  const weatherRootRef = useRef<HTMLDivElement>(null);

  // On phones/tablets the full alert headline is too wide and spills over the
  // logos — collapse it to a short "tap for details" chip instead.
  useEffect(() => {
    const check = () => setCompact(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setHover(false));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (!hover || !compact) return;

    function closeOnOutsideClick(event: MouseEvent) {
      if (weatherRootRef.current && !weatherRootRef.current.contains(event.target as Node)) setHover(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setHover(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [compact, hover]);

  useEffect(() => {
    if (alerts.length <= 1) return;
    const id = setInterval(() => setIdx(i => (i + 1) % alerts.length), 5000);
    return () => clearInterval(id);
  }, [alerts.length]);

  useEffect(() => {
    function processAlerts(raw: NWSAlert[]): ProcessedAlert[] {
      if (raw.length === 0) return [WEATHER_CLEAR];
      return raw.map(a => {
        const desc = (a.properties.description ?? "").trim();
        const h = (a.properties.headline + " " + desc).toLowerCase();
        const e = a.properties.event.toLowerCase();
        const level = getAlertLevel(a.properties.event, a.properties.severity, a.properties.headline, a.properties.description);
        const rank = getAlertRank(a.properties.event, a.properties.severity, a.properties.headline, a.properties.description);
        let label = a.properties.event.toUpperCase();
        if (e.includes("warning") && h.includes("tornado emergency")) label = "⚠ TORNADO EMERGENCY";
        else if (e.includes("watch") && (h.includes("particularly dangerous situation") || h.includes("pds"))) label = "⚠ PDS TORNADO WATCH";
        return { text: `${label} — ${a.properties.headline.toUpperCase()}`, level, rank, headline: a.properties.headline, description: desc };
      })
      // Most life-threatening first → leads the rotation and tops the list.
      .sort((x, y) => y.rank - x.rank);
    }
    async function fetchAlerts() {
      try {
        const res  = await fetch("https://api.weather.gov/alerts/active?zone=ILC163", { headers: { "User-Agent": "(millstadtems.org, millstadtems@gmail.com)", Accept: "application/geo+json" } });
        if (!res.ok) throw new Error(`Weather source returned ${res.status}`);
        const data = await res.json();
        setUnavailable(false);
        setAlerts(processAlerts(data.features ?? []));
        setIdx(0);
      } catch {
        setUnavailable(true);
        setAlerts([]);
        setIdx(0);
      }
    }
    fetchAlerts();
    const id = setInterval(fetchAlerts, 5 * 60 * 1000);
    const MOCK: Record<string, NWSAlert[]> = {
      thunderstorm_watch:   [{ properties: { event: "Severe Thunderstorm Watch",   headline: "Severe Thunderstorm Watch issued for St. Clair County until 10:00 PM CDT.", description: "", severity: "Moderate" } }],
      thunderstorm_warning: [{ properties: { event: "Severe Thunderstorm Warning", headline: "Severe Thunderstorm Warning issued for St. Clair County.", description: "", severity: "Severe" } }],
      tornado_watch:        [{ properties: { event: "Tornado Watch",               headline: "Tornado Watch issued for St. Clair County until midnight CDT.", description: "", severity: "Severe" } }],
      tornado_pds_watch:    [{ properties: { event: "Tornado Watch",               headline: "Particularly Dangerous Situation — Tornado Watch for St. Clair County.", description: "THIS IS A PARTICULARLY DANGEROUS SITUATION", severity: "Extreme" } }],
      tornado_warning:      [{ properties: { event: "Tornado Warning",             headline: "Tornado Warning issued for St. Clair County. TAKE SHELTER IMMEDIATELY.", description: "", severity: "Extreme" } }],
      tornado_emergency:    [{ properties: { event: "Tornado Warning",             headline: "Tornado Emergency for Millstadt. CONFIRMED LARGE TORNADO. SEEK SHELTER NOW.", description: "THIS IS A TORNADO EMERGENCY", severity: "Extreme" } }],
      multi: [
        { properties: { event: "Tornado Warning", headline: "Tornado Warning for St. Clair County.", description: "", severity: "Extreme" } },
        { properties: { event: "Severe Thunderstorm Warning", headline: "Severe Thunderstorm Warning until 9:00 PM.", description: "", severity: "Severe" } },
      ],
      clear: [],
    };
    function handleTest(e: Event) { const s = (e as CustomEvent<string>).detail; setAlerts(processAlerts(MOCK[s] ?? [])); setIdx(0); }
    window.addEventListener("weather-test-scenario", handleTest);
    return () => { clearInterval(id); window.removeEventListener("weather-test-scenario", handleTest); };
  }, []);

  const current = alerts[idx] ?? WEATHER_CLEAR;
  const color   = current.level === "red" ? "#f87171" : current.level === "yellow" ? "#facc15" : "#34d399";
  const levelColor = (lvl: "red" | "yellow" | "green") => lvl === "red" ? "#f87171" : lvl === "yellow" ? "#facc15" : "#34d399";

  const realAlerts = alerts.filter(a => a.rank > 0);
  const canExpand = realAlerts.length >= 1;

  // Phone/tablet: collapse the long headline to a short tappable chip so it
  // never spills over the logos. Desktop shows just the event name as a clean
  // pill (e.g. "EXTREME HEAT WARNING") — full details live in the hover popup,
  // so the bar never carries the long redundant headline string.
  const eventLabel = current.text.split(" — ")[0];
  const displayText = compact
    ? (canExpand ? `⚠ ${realAlerts.length}` : "")
    : eventLabel;

  if (!ribbon && (alerts.length === 0 || (compact && !canExpand))) return null;
  const ribbonText = alerts.length ? eventLabel : unavailable ? "Weather alerts unavailable" : "Checking weather alerts";
  const ribbonIcon = !alerts.length ? "☁" : canExpand ? "⚠" : "✓";

  return (
    <div
      ref={weatherRootRef}
      role={canExpand ? "button" : undefined}
      tabIndex={canExpand ? 0 : undefined}
      aria-label={canExpand ? `${realAlerts.length} active weather ${realAlerts.length === 1 ? "alert" : "alerts"}. Show details.` : undefined}
      aria-expanded={canExpand ? hover : undefined}
      aria-haspopup={canExpand ? "dialog" : undefined}
      style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
      onMouseEnter={() => { if (!compact) setHover(true); }}
      onMouseLeave={() => { if (!compact) setHover(false); }}
      onFocus={() => { if (canExpand) setHover(true); }}
      onBlur={(event) => {
        if (!compact && !event.currentTarget.contains(event.relatedTarget as Node | null)) setHover(false);
      }}
      onClick={() => { if (compact && canExpand) setHover(true); }}
      onKeyDown={(event) => {
        if (!canExpand || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        setHover(true);
      }}
    >
      {/* ── Rotating ticker line — must stay constrained so the long text
          truncates with an ellipsis and never spills over the nav buttons. ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden", padding: "0 28px", minWidth: 0, cursor: canExpand ? "pointer" : "default" }}>
        {ribbon ? (
          <span className="mems-weather-readout" data-level={alerts.length ? current.level : "unknown"}>
            <span aria-hidden="true">{ribbonIcon}</span>
            <span>{ribbonText}</span>
            {realAlerts.length > 1 && <span aria-label={`${realAlerts.length} active alerts`}>({realAlerts.length})</span>}
          </span>
        ) : compact ? (
          // Mobile/tablet: single compact chip (unchanged).
          <span key={current.level} className="weather-status-chip text-[10px]" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 32, height: 32, padding: "0 7px", border: `1px solid ${color}70`, borderRadius: 6, background: `${color}16`, color, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: "100%", animation: `weather-pulse-${current.level} 2.5s ease-in-out infinite` }}>
            {displayText}
          </span>
        ) : canExpand ? (
          // Desktop rotates one warning at a time. Hover reveals the complete list.
          <span
            key={current.text}
            className={`weather-status-chip text-[13px] ${realAlerts.length > 1 ? "weather-alert-swap" : ""}`}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, color, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap", padding: "3px 12px", border: `1px solid ${color}59`, borderRadius: 999, background: `${color}14`, boxShadow: `0 0 0 1px ${color}1a` }}
          >
            <span style={{ fontSize: "0.95em", flexShrink: 0, lineHeight: 1 }}>⚠</span>
            {eventLabel}
          </span>
        ) : (
          // Desktop, all-clear: subtle green "no alerts" pill.
          <span key="clear" className="text-[13px]" style={{ display: "inline-flex", alignItems: "center", gap: 6, color, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap", maxWidth: "100%" }}>
            {eventLabel}
          </span>
        )}
      </div>


      {/* ── Hover / tap popup: full text of every active alert ── */}
      {hover && canExpand && (
        <div
          role="dialog"
          aria-label="Active weather alerts"
          className={ribbon ? "mems-weather-details" : undefined}
          style={{
            position: compact ? "fixed" : "absolute",
            top: compact ? 124 : "calc(100% + 7px)",
            left: compact ? "3vw" : "50%",
            transform: compact ? "none" : "translateX(-50%)",
            width: "min(620px, 94vw)", maxHeight: "60vh", overflowY: "auto", textAlign: "left",
            background: "linear-gradient(165deg, rgba(10,22,40,0.985) 0%, rgba(2,9,18,0.985) 60%)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.10)", borderTop: `3px solid ${levelColor(realAlerts[0]?.level ?? "yellow")}`,
            borderRadius: 14, boxShadow: `0 20px 55px rgba(0,0,0,0.65), 0 0 0 1px ${levelColor(realAlerts[0]?.level ?? "yellow")}22`,
            padding: "0 0 12px", zIndex: 80,
          }}
        >
          <div style={{
            display: "flex", alignItems: "center", gap: 8, padding: "11px 16px 10px",
            background: `linear-gradient(90deg, ${levelColor(realAlerts[0]?.level ?? "yellow")}24 0%, transparent 78%)`,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}>
            <span style={{ fontSize: 13 }}>⚠</span>
            <span style={{ color: "#cbd5e1", fontSize: 10.5, fontWeight: 900, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              {realAlerts.length} Active Alert{realAlerts.length === 1 ? "" : "s"}
            </span>
          </div>
          <div style={{ display: "grid", gap: 16, padding: "13px 16px 0" }}>
            {realAlerts.map((a, i) => {
              const sections = parseAlertSections(a.description);
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "10px 1fr", gap: 10, alignItems: "start", paddingBottom: i < realAlerts.length - 1 ? 14 : 0, borderBottom: i < realAlerts.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: levelColor(a.level), marginTop: 6, boxShadow: `0 0 8px ${levelColor(a.level)}` }} />
                  <div style={{ minWidth: 0 }}>
                    {/* Event label */}
                    <div style={{ color: levelColor(a.level), fontSize: 11.5, fontWeight: 900, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>
                      {a.text.split(" — ")[0]}
                    </div>
                    {/* Issued / headline line */}
                    {a.headline && (
                      <div style={{ color: "#94a3b8", fontSize: 11.5, lineHeight: 1.5, marginBottom: sections.length ? 8 : 0 }}>{a.headline}</div>
                    )}
                    {/* Neat WHAT / WHERE / WHEN / IMPACTS sections */}
                    {sections.length > 0 ? (
                      <div style={{ display: "grid", gap: 7 }}>
                        {sections.map((s, j) => (
                          <div key={j} style={{ lineHeight: 1.5 }}>
                            <span style={{ color: "#e2e8f0", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>{s.label}</span>
                            <span style={{ color: "#cbd5e1", fontSize: 12.5 }}> — {s.text}</span>
                          </div>
                        ))}
                      </div>
                    ) : a.description ? (
                      <div style={{ color: "#cbd5e1", fontSize: 12.5, lineHeight: 1.5 }}>{a.description}</div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ color: "#5b6675", fontSize: 9.5, lineHeight: 1.5, margin: "11px 16px 0", paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
            Source: National Weather Service (api.weather.gov), zone ILC163. Always follow official guidance and local emergency instructions.
          </div>
        </div>
      )}
    </div>
  );
}
