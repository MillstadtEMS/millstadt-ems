import Link from "next/link";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, ChevronRight, House, Search, X } from "lucide-react";
import type { MenuGroup } from "./useNavigation";
import styles from "./Navigation.module.css";

type Props = {
  groups: MenuGroup[];
  expandedGroup: string | null;
  onToggleGroup: (group: MenuGroup) => void;
  close: (returnFocus?: boolean) => void;
  activeHref?: string;
  directoryLabel?: string;
};

// Search only the entries that the navigation actually offers. This keeps
// unpublished board minutes out of results and preserves the canonical labels.
const terms: Record<string, string> = {
  "/billing": "billing pay my your a bill online payments run number",
  "/contact": "contact station address directions phone email non emergency",
  "/careers": "apply jobs employment application hiring join team",
  "/weather": "warnings alerts local forecast radar",
  "/health-alerts": "FDA drug medicine medication shortage device food safety lot CDC Illinois respiratory HHS WHO health alerts",
  "/forms": "requests application ride along birthday equipment",
  "/community-education": "safety classes cpr visit training",
  "/financials-information-hub": "financials finances transparency budget reports audits",
};

const shortcuts = ["/billing", "/forms", "/contact"];

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** DOM id stem for a category's disclosure button and link region ("What's Happening" → "what-s-happening"). */
function groupSlug(heading: string) {
  return heading.replace(/[^a-z]+/gi, "-").toLowerCase();
}

function MenuLinks({ links, activeHref, close }: Pick<Props, "activeHref" | "close"> & Pick<MenuGroup, "links">) {
  return (
    <ul className="grid gap-1.5">
      {links.map(link => (
        <li key={link.href}>
          <Link href={link.href} onClick={() => close()}
            aria-current={activeHref === link.href ? "page" : undefined}
            className={styles.pageLink}>
            <span>{link.label}</span>
            <ChevronRight aria-hidden size={18} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function NavigationPanel({ groups, expandedGroup, onToggleGroup, close, activeHref, directoryLabel }: Props) {
  const [query, setQuery] = useState("");
  const home = useRef<HTMLAnchorElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const search = normalize(query);
  const entries = groups.flatMap(group => group.links);
  const matches = search ? entries.filter(link => {
    const text = normalize(`${link.label} ${link.href} ${terms[link.href] ?? ""}`);
    return search.split(" ").every(word => text.includes(word));
  }) : [];

  useLayoutEffect(() => {
    home.current?.focus({ preventScroll: true });
  }, []);

  // Opening a category closes the one before it, which can shift the list under the visitor.
  // Bring the newly opened heading and as many of its links as fit into view (plus the top of the
  // next category, so it's clear there is more below), without scrolling the heading off the top.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || !expandedGroup || search) return;
    const scroller = getComputedStyle(container).overflowY === "visible" ? container.parentElement : container;
    if (!scroller) return;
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
  }, [search, expandedGroup]);

  function moveHeading(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = groups.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last
      : event.key === "ArrowDown" ? (index + 1) % groups.length
      : event.key === "ArrowUp" ? (index + last) % groups.length : null;
    if (next === null) return;
    event.preventDefault();
    scrollRef.current?.querySelectorAll<HTMLButtonElement>("[data-menu-group]")[next]?.focus();
  }

  return (
    <>
      <div data-menu-part="header" className={styles.panelHeading}>
        <Link ref={home} href="/" data-menu-part="home" onClick={() => close()} aria-label="Home"
          aria-current={activeHref === "/" ? "page" : undefined}>
          <House aria-hidden size={22} />
        </Link>
        <p className="min-w-0 flex-1 text-lg font-black leading-6 text-white">
          <span className={directoryLabel}>Explore</span>
        </p>
        <button type="button" onClick={() => close(true)} aria-label="Close menu">
          <X aria-hidden size={20} />
          <span className="lg:hidden">Close</span>
        </button>
      </div>
      <div className={styles.scroller} ref={scrollRef}>
        <label className="mems-menu-search">
          <Search size={18} aria-hidden />
          <input type="search" placeholder="Find a page" aria-label="Find a page" value={query}
            onChange={event => setQuery(event.currentTarget.value)}
            onKeyDown={event => {
              if (event.key !== "ArrowDown") return;
              event.preventDefault();
              scrollRef.current?.querySelector<HTMLElement>("[data-menu-group], a")?.focus();
            }} />
        </label>
        {!search && (
          <div className={styles.shortcuts}>
            {shortcuts.map(href => {
              const link = entries.find(entry => entry.href === href);
              return link && (
                <Link key={href} href={href} onClick={() => close()}
                  aria-current={activeHref === href ? "page" : undefined}>
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
        {search ? (
          <div className="mems-menu-results">
            <span role="status">
              {matches.length ? `${matches.length} ${matches.length === 1 ? "page" : "pages"} found` : "No pages found. Try a shorter search."}
            </span>
            <MenuLinks links={matches} activeHref={activeHref} close={close} />
          </div>
        ) : (
          <ul className="divide-y divide-white/8">
            {groups.map((group, index) => {
              const slug = groupSlug(group.heading);
              const expanded = expandedGroup === group.heading;
              const here = group.links.some(link => link.href === activeHref);
              return (
                <li key={group.heading}>
                  <button id={`site-navigation-${slug}-button`} type="button" data-menu-group={slug}
                    onClick={() => onToggleGroup(group)} onKeyDown={event => moveHeading(event, index)}
                    aria-expanded={expanded} aria-controls={`site-navigation-${slug}`} className={styles.category}>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span id={`site-navigation-${slug}-label`} className="text-lg font-extrabold leading-6 lg:text-[17px]">
                          <span className={directoryLabel}>{group.heading}</span>
                        </span>
                        {here && (
                          <span data-menu-here="" className="rounded-full border border-[#f0b429]/50 px-2 py-0.5 text-xs font-bold leading-4 text-[#f0b429]">
                            You&rsquo;re here
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[15px] leading-5 text-slate-400 lg:text-sm">{group.description}</span>
                    </span>
                    <ChevronDown aria-hidden size={20} />
                  </button>
                  <div id={`site-navigation-${slug}`} role="region" aria-labelledby={`site-navigation-${slug}-label`}
                    data-menu-region="" hidden={!expanded} className={styles.region}>
                    {expanded && <MenuLinks links={group.links} activeHref={activeHref} close={close} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
