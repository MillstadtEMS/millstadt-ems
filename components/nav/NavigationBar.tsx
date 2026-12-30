import Image from "next/image";
import Link from "next/link";
import { Gamepad2, KeyRound, Menu, X } from "lucide-react";
import { useEffect, useState, type MouseEventHandler, type ReactNode, type Ref } from "react";
import CommunityAlertTicker, { CommunityAlertProvider } from "../CommunityAlertTicker";
import brandStyles from "../BrandPlacement.module.css";
import type { SeasonalNavigation } from "./useNavigation";
import styles from "./Navigation.module.css";

type Props = {
  menuButtonRef: Ref<HTMLButtonElement>;
  open: boolean;
  toggleMenu: MouseEventHandler<HTMLButtonElement>;
  activeHref?: string;
  winter: SeasonalNavigation | null;
  showRoofline: boolean;
  children: ReactNode;
};

export default function NavigationBar({ menuButtonRef, open, toggleMenu, activeHref, winter, showRoofline, children }: Props) {
  const [dispatchFlash, setDispatchFlash] = useState(false);
  const isActive = (href: string) => activeHref === href;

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

  return (
    <CommunityAlertProvider>
      <div className={`mems-nav-bar relative overflow-visible border-b border-white/8 bg-[#020912] ${styles.bar}`}>
        {winter && <winter.Ribbon>{children}</winter.Ribbon>}
        <div className="mems-nav-content wrap flex items-center gap-4 overflow-visible py-3">
          <div data-mems-brand="group" className={`mems-nav-alert-group flex-1 flex items-center justify-start min-w-0 ${brandStyles.brandGroup}`}>
            <Link href="/" data-mems-brand="home" className={`shrink-0 group ${brandStyles.home}`}>
              <Image
                src="/images/millstadt-ems/logo.png"
                alt="Millstadt EMS"
                width={140}
                height={140}
                sizes="56px"
                className="h-14 w-auto object-contain group-hover:opacity-80 motion-safe:transition-opacity"
              />
            </Link>
            {!winter && <div className="mems-quick-nav">
              <Link href="/about" aria-current={isActive("/about") ? "page" : undefined}>About</Link>
              <Link href="/forms" aria-current={isActive("/forms") ? "page" : undefined}>Forms</Link>
              <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined}>Contact</Link>
            </div>}
            <CommunityAlertTicker placement="left" />
          </div>

          <div className="mems-nav-weather flex-1 flex items-center justify-center min-w-0">
            {!winter && children}
          </div>

          <div className="mems-nav-actions flex-1 flex items-center justify-end gap-2 min-w-0">
            <CommunityAlertTicker placement="right" />
            <Link href="/games" aria-current={isActive("/games") ? "page" : undefined}
              className="flex flex-col items-center justify-center shrink-0 md:mr-1.5 text-slate-200 hover:text-[#ffca54] aria-[current=page]:text-[#ffca54]">
              <Gamepad2 aria-hidden className="size-8 md:size-[clamp(36px,4.6vw,52px)]" strokeWidth={1.8} />
              <span className={`${styles.label} ${winter?.styles.label ?? ""}`}>Games</span>
            </Link>
            <Link href="/lounge" aria-label="Employee Lounge"
              className="lounge-hover-expand shrink-0 flex flex-col items-center group relative md:mr-1.5">
              {!winter && <KeyRound aria-hidden size={20} />}
              <span data-mems-brand="lounge" className={brandStyles.lounge}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/lounge/lounge-button.png" alt="" className="lounge-hover-expand-img" />
              </span>
              <span className={`text-[#f0b429] ${styles.label} ${winter?.styles.label ?? ""}`}>Lounge</span>
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              className="ambo-menu-btn relative flex flex-col items-center rounded-md shrink-0"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-navigation-panel"
            >
              {!winter && !dispatchFlash && (open ? <X aria-hidden size={21} /> : <Menu aria-hidden size={21} />)}
              <span data-mems-brand="menu" data-dispatch={dispatchFlash}
                className={`${brandStyles.menu} ambo-menu-img ${open || dispatchFlash ? "ambo-img-active" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/millstadt-ems/cartoon-ambo.png" alt="" />
              </span>
              <span className={`text-slate-300 ${styles.label} ${winter?.styles.label ?? ""}`}>{open ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
        {/* Keep the hanging crew clear of the arcade without changing the navigation. */}
        {winter && showRoofline && <winter.Roofline menuOpen={open} />}
      </div>
    </CommunityAlertProvider>
  );
}
