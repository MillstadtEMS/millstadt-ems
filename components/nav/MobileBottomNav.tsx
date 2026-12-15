import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { routeMatches } from "./useNavigation";
import styles from "./Navigation.module.css";

const tabs = [
  { href: "/", label: "Home", icon: <svg aria-hidden viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg> },
  { href: "/weather", label: "Weather", icon: <svg aria-hidden viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg> },
  { href: "/whats-happening", label: "Community", icon: <svg aria-hidden viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg> },
  { href: "/games", label: "Games", icon: <Gamepad2 aria-hidden /> },
  { href: "/lounge", label: "Lounge", icon: <svg aria-hidden viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M4 18v-2a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2h1v2H3v-2h1zm2 0h12v-2a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v2zm1-7V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v4h-2V7a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v4H7z"/></svg> },
];

export default function MobileBottomNav({
  pathname, open, onToggle,
}: {
  pathname: string;
  open: boolean;
  onToggle: (event: ReactMouseEvent<HTMLElement>) => void;
}) {
  const isActive = (href: string) => routeMatches(pathname, href);
  return (
    <div data-menu-tabs="" className={`fixed bottom-0 left-0 right-0 z-50 md:hidden ${styles.tabs}`}>
      <div className="bg-[#020912]/95 backdrop-blur-md border-t border-white/8">
        <div className="flex items-stretch" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {tabs.map(tab => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive(tab.href) ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-3 ${
                isActive(tab.href) ? "text-[#f0b429]" : "text-slate-300 hover:text-white"
              }`}
            >
              {tab.icon}
              <span className="font-bold leading-none">{tab.label}</span>
            </Link>
          ))}
          <button
            type="button"
            data-menu-opener="tabbar"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="site-navigation-panel"
            aria-label={open ? "Close more menu" : "Open more menu"}
            className={`flex flex-col items-center justify-center gap-1 py-3 ${
              open ? "text-[#f0b429]" : "text-slate-300 hover:text-white"
            }`}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>
            <span className="font-bold leading-none">More</span>
          </button>
        </div>
      </div>
    </div>
  );
}
