"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { prefersReducedMotion, usePageVisible } from "@/lib/motion";
import { RinkSkaters } from "./winter/rink/RinkSkaters";
import styles from "./WinterStreet.module.css";
import WinterRinkRescue from "./WinterRinkRescue";
import EmergencyLights, { VehicleLightButton } from "./EmergencyLights";
import WinterMylieRink from "./WinterMylieRink";

type StreetProps = { active: boolean };

const CocoaContext = createContext<{
  pour: () => void;
  serving: number;
  stallButton: RefObject<HTMLButtonElement | null>;
} | null>(null);

export function WinterCocoaProvider({ children }: { children: ReactNode }) {
  const stallButton = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const pours = useRef(0);
  const [serving, setServing] = useState(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function pour() {
    const stand = stallButton.current;
    if (!stand) return;
    const viewport = stand.closest("#winter-village-picture");
    if (viewport instanceof HTMLElement) {
      const screen = viewport.getBoundingClientRect();
      const booth = stand.getBoundingClientRect();
      if (booth.left < screen.left || booth.right > screen.right) {
        const prefersStill = prefersReducedMotion();
        viewport.scrollBy({ left: booth.left - screen.left - screen.width * .15, behavior: prefersStill ? "instant" : "smooth" });
      }
    }
    window.clearTimeout(timer.current);
    setServing(++pours.current);
    timer.current = window.setTimeout(() => setServing(0), 4200);
  }

  return (
    <CocoaContext.Provider value={{ pour, serving, stallButton }}>
      {children}
      <span className={styles.announcement} role="status">
        {serving ? <span key={serving}>Enjoy your hot cocoa!</span> : null}
      </span>
    </CocoaContext.Provider>
  );
}

function CocoaStall() {
  const cocoa = useContext(CocoaContext);
  return (
    <div className={styles.stall} data-serving={Boolean(cocoa?.serving)}>
      <Image src="/images/winter/street/cocoa-stall.webp" alt=""
        width={398} height={500} sizes="(max-width: 720px) 100px, 13vw" unoptimized />
      <span className={styles.steam} aria-hidden="true"><i /><i /></span>
      {/* An easter egg, unmarked: click the mug she's holding out and it's yours. */}
      <button type="button" ref={cocoa?.stallButton} className={styles.mugButton} disabled={!cocoa} data-cocoa-mug=""
        aria-label="Take the mug of hot cocoa from the village stand" onClick={cocoa?.pour} />
      {cocoa?.serving ? (
        <div key={cocoa.serving} className={styles.delivery} aria-hidden="true">
          <span className={styles.cup}><i /></span>
          <span className={styles.speech}>Enjoy your hot cocoa!</span>
        </div>
      ) : null}
    </div>
  );
}

export default function WinterStreet({ active }: StreetProps) {
  const visible = usePageVisible();
  return (
    <div className={styles.street} data-active={active && visible}>
      <StreetCarolers />
      <OldNumberFive />
    </div>
  );
}

// Three carolers sing outside the corner store: the woman with her hymnal, the grandfather with the
// lantern (standing a step behind) and the boy. Each sways on their own beat and joins the snowball fight.
const carolers = [
  { id: "lantern", src: "/images/winter/street/caroler-lantern.webp", width: 163, height: 420, hand: "0.16,0.55",
    alt: "A white-bearded caroler in a camel overcoat holds a glowing lantern." },
  { id: "woman", src: "/images/winter/street/caroler-woman.webp", width: 150, height: 410, hand: "0.38,0.34",
    alt: "A caroler in a burgundy coat sings from an open hymnal." },
  { id: "boy", src: "/images/winter/street/caroler-boy.webp", width: 122, height: 380, hand: "0.1,0.57",
    alt: "A boy in a green coat and striped scarf sings along." },
] as const;

function StreetCarolers() {
  return (
    <div className={styles.carolers} role="group" aria-label="Carolers singing outside the corner store">
      {carolers.map(singer => (
        <div key={singer.id} className={styles.singer} data-singer={singer.id} data-snow-target=""
          data-snow-fighter={`caroler-${singer.id}`} data-snow-hand={singer.hand}>
          <div className={styles.voice}>
            <Image src={singer.src} alt={singer.alt} width={singer.width} height={singer.height}
              sizes="(max-width: 720px) 30px, 3vw" unoptimized draggable={false} />
            {singer.id === "lantern" && <i className={styles.lantern} aria-hidden="true" />}
          </div>
        </div>
      ))}
    </div>
  );
}

// Old No. 5's roof beacon runs red and blue when clicked.
function OldNumberFive() {
  const [lit, setLit] = useState(false);
  return (
    <div className={styles.fireEngine}>
      <Image src="/images/winter/street/fire-engine.webp" alt="" draggable={false}
        width={720} height={362} sizes="(max-width: 720px) 165px, 22vw" unoptimized />
      <span className={styles.lamps} aria-hidden="true"><i /><i /><i /><i /></span>
      <EmergencyLights unit="fire-engine" on={lit} />
      <VehicleLightButton unit="fire-engine" on={lit} onClick={() => setLit(on => !on)}
        label="Emergency light on Millstadt’s Old No. 5 parade fire engine, decorated with garland and Christmas lights" />
    </div>
  );
}
export function WinterStreetForeground({ active }: StreetProps) {
  const visible = usePageVisible();
  return (
    <div className={styles.rink} data-winter-rink="" data-active={active && visible} role="group" aria-label="The Christmas skating rink">
      <div className={styles.rinkLights} aria-hidden="true"><i /><i /><i /></div>
      <CocoaStall />
      <div className={styles.neighbors} data-snow-fighter="neighbors" data-snow-target="" data-snow-hand="0.53,0.43" data-snow-windup="0.57,0.11">
        <Image src="/images/winter/street/neighbors.webp" alt="Five neighbors with cocoa, wrapped presents and a lantern watch from the snowy edge of the rink."
          width={600} height={469} sizes="(max-width: 720px) 130px, 16vw" unoptimized />
      </div>
      <span id="rink-snowball-instructions" className={styles.announcement}>Land three snowballs on the same skater within a couple of seconds for a visit from the Millstadt medics.</span>
      <RinkSkaters active={active} />
      <WinterMylieRink active={active} />
      <WinterRinkRescue />
    </div>
  );
}
