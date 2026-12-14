import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";

export type MenuGroup = {
  heading: string;
  description: string;
  links: { href: string; label: string }[];
};

export function routeMatches(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

// Keep the regular header usable while the optional ribbon, styles and roofline load.
// The hook returns module exports together so no winter CSS is needed by the base header.
export type SeasonalNavigation = typeof import("./WinterNavigation");
export function useSeasonalNavigation() {
  const winter = useWinterTheme();
  const [loaded, setLoaded] = useState<SeasonalNavigation | null>(null);
  useEffect(() => {
    if (!winter || loaded) return;
    let active = true;
    import("./WinterNavigation")
      .then(module => { if (active) setLoaded(module); })
      .catch(() => { /* The regular navigation and weather remain available offline. */ });
    return () => { active = false; };
  }, [winter, loaded]);
  return winter ? loaded : null;
}

export function useMenuGroups(groups: MenuGroup[]) {
  const [showBoardMinutes, setShowBoardMinutes] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch("/api/public/board-minutes/has-published", { cache: "no-store" })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (alive) setShowBoardMinutes(data?.hasMinutes === true); })
      .catch(() => { if (alive) setShowBoardMinutes(false); });
    return () => { alive = false; };
  }, []);
  return showBoardMinutes ? groups.map(group => group.heading === "What's Happening"
    ? { ...group, links: [...group.links, { href: "/board-minutes", label: "Board Minutes" }] }
    : group) : groups;
}

export function useNavigation(pathname: string, winter: boolean) {
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (!returnFocus) return;
    const opener = openerRef.current;
    const target = opener?.isConnected && opener.getClientRects().length ? opener : menuButtonRef.current;
    target?.focus({ preventScroll: true });
  }, []);

  function toggle(event: MouseEvent<HTMLElement>) {
    if (open) return close();
    openerRef.current = event.currentTarget;
    setOpen(true);
  }

  // The desktop dropdown and the phone sheet share one disclosure. Allow Tab to
  // leave the header normally, closing the menu before it can conceal the next stop.
  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: Event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('#site-navigation-panel, [aria-controls="site-navigation-panel"], [data-menu-shade]')) return;
      close();
    }
    function dismissEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) close(true);
    }
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open, close]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => close());
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, close]);

  // Publish where the header bar ends (the menu sizes itself to the room left below it, and in
  // winter the page content starts there too, since the candy-cane ribbon makes the header taller)
  // and how far the Menu button sits from the right edge (the desktop dropdown lines up under it;
  // .wrap's side padding changes at every breakpoint, so it is measured rather than restated).
  useLayoutEffect(() => {
    const header = navRef.current;
    const bar = header?.querySelector(".mems-nav-bar");
    if (!header || !bar) return;
    const root = document.documentElement;
    const tabs = header.querySelector("[data-menu-tabs]");
    const syncHeight = () => {
      const end = `${Math.ceil(bar.getBoundingClientRect().bottom)}px`;
      header.style.setProperty("--mems-nav-end", end);
      header.style.setProperty("--mems-tabs-height", `${tabs?.getBoundingClientRect().height ?? 0}px`);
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
    if (tabs) observer.observe(tabs);
    window.addEventListener("resize", syncHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeight);
      root.style.removeProperty("--public-header-height");
      if (winter) root.style.removeProperty("--winter-public-header-end");
    };
  }, [winter]);

  // Mobile keyboards shrink the visual viewport independently of CSS viewport units.
  useLayoutEffect(() => {
    const header = navRef.current;
    const viewport = window.visualViewport;
    if (!open || !header || !viewport) return;
    const sync = () => {
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      header.toggleAttribute("data-menu-keyboard", covered > 100);
      header.style.setProperty("--menu-keyboard", `${covered}px`);
    };
    sync();
    viewport.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      header.removeAttribute("data-menu-keyboard");
      header.style.removeProperty("--menu-keyboard");
    };
  }, [open]);

  return { navRef, menuButtonRef, open, toggle, close };
}
