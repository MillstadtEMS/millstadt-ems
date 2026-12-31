"use client";

import { TriangleAlert } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { useReducedMotion } from "@/lib/motion";
import NavigationBar from "./nav/NavigationBar";
import NavigationPanel from "./nav/NavigationPanel";
import MobileBottomNav from "./nav/MobileBottomNav";
import WeatherDisclosure from "./nav/WeatherDisclosure";
import { levelColor, useNavWeather } from "./nav/useNavWeather";
import { routeMatches, useMenuGroups, useNavigation, useSeasonalNavigation, type MenuGroup, type SeasonalNavigation } from "./nav/useNavigation";
import styles from "./nav/Navigation.module.css";

const MENU_GROUPS: MenuGroup[] = [
  {
    heading: "About Us",
    description: "Our agency, people, capabilities, and service.",
    links: [
      { href: "/about",               label: "Who We Are" },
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
    links: [
      { href: "/events",          label: "Events Calendar" },
      { href: "/games",           label: "Games – EMS Arcade" },
      { href: "/epi-route",       label: "Epi Route" },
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
    links: [
      { href: "/weather",  label: "Weather" },
      { href: "/traffic",  label: "Traffic" },
      { href: "/health-alerts", label: "Recalls & Public Health" },
      { href: "/donate",   label: "Donate" },
      { href: "/billing",  label: "Pay My Bill" },
      { href: "/financials-information-hub", label: "Financial & Information Transparency" },
      { href: "/forms",    label: "Forms" },
      { href: "/links",    label: "Important Links" },
      { href: "/movies",   label: "EMS in Crisis" },
      { href: "/contact",  label: "Contact Us" },
    ],
  },
];

export default function Nav({ showTransparency = false }: { showTransparency?: boolean }) {
  const pathname = usePathname();
  const winter = useSeasonalNavigation();
  const { navRef, menuButtonRef, open, toggle, close } = useNavigation(pathname, Boolean(winter));
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const allGroups = useMenuGroups(MENU_GROUPS);
  const groups = showTransparency ? allGroups : allGroups.map(group => ({
    ...group, links: group.links.filter(link => link.href !== "/financials-information-hub"),
  }));
  // Mount the feed once, even when the ribbon moves its readout above the bar.
  const weather = useNavWeather();
  // On nested pages, only the most specific match is current.
  const activeHref = pathname === "/" ? "/" : groups.flatMap(group => group.links)
    .filter(link => routeMatches(pathname, link.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  function toggleMenu(event: MouseEvent<HTMLElement>) {
    if (!open) setExpandedGroup(null);
    toggle(event);
  }

  return (
    <header ref={navRef} className="mems-site-nav fixed top-0 left-0 right-0 z-50">
      {open && <div data-menu-shade="" aria-hidden="true" onClick={() => close(true)} className={styles.shade} />}
      <NavigationBar menuButtonRef={menuButtonRef} open={open} toggleMenu={toggleMenu}
        activeHref={activeHref} winter={winter} showRoofline={pathname !== "/games"}>
        <WeatherTicker pathname={pathname} winter={winter} menuOpen={open} weather={weather} />
      </NavigationBar>

      <nav id="site-navigation-panel" aria-label="Primary navigation"
        hidden={!open} className={`mems-nav-panel ${styles.panel}`}>
        {open && (
          <NavigationPanel
            groups={groups} expandedGroup={expandedGroup} activeHref={activeHref}
            onToggleGroup={group => setExpandedGroup(current => current === group.heading ? null : group.heading)}
            close={close} directoryLabel={winter?.styles.directoryLabel}
          />
        )}
      </nav>
      <MobileBottomNav pathname={pathname} open={open} onToggle={toggleMenu} />
    </header>
  );
}

function WeatherTicker({ pathname, winter, menuOpen, weather }: {
  pathname: string;
  winter: SeasonalNavigation | null;
  menuOpen: boolean;
  weather: ReturnType<typeof useNavWeather>;
}) {
  const { alerts, current, unavailable } = weather;
  const reduced = useReducedMotion();
  const realAlerts = alerts.filter(alert => alert.rank > 0);
  const eventLabel = current.text.split(" — ")[0];
  const color = levelColor(current.level);

  if (!winter && !alerts.length) {
    return (
      <span role="status" className="text-center text-xs font-semibold leading-tight text-slate-200">
        {unavailable ? "Weather alerts unavailable" : "Checking alerts…"}
      </span>
    );
  }
  return (
    <WeatherDisclosure key={`${pathname}-${realAlerts.length > 0}`} alerts={realAlerts}
      ribbon={Boolean(winter)} menuOpen={menuOpen}>
      {winter ? (
        <winter.Readout current={current} count={realAlerts.length} unavailable={unavailable} ready={alerts.length > 0} />
      ) : realAlerts.length ? (
        <>
          <span className={`weather-status-chip ${styles.compactAlert}`}
            style={{ color, borderColor: `${color}70`, background: `${color}16`,
              animation: reduced ? undefined : `weather-pulse-${current.level} 2.5s ease-in-out infinite` }}>
            <TriangleAlert aria-hidden size={18} /> {realAlerts.length}
          </span>
          <span key={current.text}
            className={`weather-status-chip ${styles.event} ${realAlerts.length > 1 && !reduced ? "weather-alert-swap" : ""}`}
            style={{ color, borderColor: `${color}59`, background: `${color}14` }}>
            <TriangleAlert aria-hidden size={18} className="shrink-0" />
            <span>{eventLabel}</span>
          </span>
        </>
      ) : (
        // Desktop, all-clear. Keep the normal readout quiet when there are no active alerts.
        <span className={styles.clearText} style={{ color }}>
          <span>{eventLabel}</span>
        </span>
      )}
    </WeatherDisclosure>
  );
}
