"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Figure } from "./winter/ambush/Figure";
import { runCast } from "./winter/ambush/runCast";
import type { View } from "./winter/ambush/actor";
import styles from "./WinterSnowballAmbush.module.css";

export { FieldBag, crewNames, crewRig, loadArt, paintedAt, type Crew, type Frame, type Rig, type XY } from "./winter/ambush/art";

// Holiday pop-ups. Every 5-9 s someone who is free pops up from the bottom of the screen (or out
// of a snowdrift) for one of several acts: a classic snowball throw, a wave hello and then a throw,
// Braeden's mariachi serenade, Dylan's backflip, a peek that ends in a real throw (Audrey, Debbie,
// Mylie, Gabby and the crew), a peek from either Joyride officer, a caroler, or the whole caroler trio. Nobody is in two acts at once
// (lib/seasonal/cast); the crew hanging on the Christmas lights stay up there until a visitor knocks
// them down. Visitors throw back by clicking the character (or Alt+Shift+S); some take two or three
// hits before giving up, and Mylie and Gabby get snowed in a little more with every hit.
// Every throw is a throw: the snowball is up in the thrower's hand first (wind-up), then it leaves
// that hand at the size it was held. Call Time Out and nothing appears or throws on its own.
// Preview one act: ?preview=ve&pop-preview=classic|wave|serenade|backflip|peek|caroler|trio|duet
// (optional: pop-edge=drift|floor|corner-left|corner-right, pop-tough=1-3, pop-person=<id>, where
// <id> is a crew member, audrey, debbie, mylie, gabby, lead, partner or a caroler).

const noSubscription = () => () => {};
const clientBody = () => document.body;
const serverBody = () => null;

export default function WinterSnowballAmbush({ pathname }: { pathname: string }) {
  const body = useSyncExternalStore<HTMLElement | null>(noSubscription, clientBody, serverBody);
  const [views, setViews] = useState<View[]>([]);
  const [notice, setNotice] = useState("");
  const [dismissed, setDismissed] = useState("");
  const [history, setHistory] = useState("");
  const host = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const shoot = useRef<(id?: number) => void>(() => {});

  useEffect(() => {
    const show = runCast({
      host: () => host.current, fx: () => fx.current,
      render: setViews, say: setNotice, dismissed: setDismissed,
      history: entry => setHistory(list => (list ? list + " " : "") + entry),
    });
    shoot.current = show.shoot;
    return () => { shoot.current = () => {}; show.stop(); };
  }, []);

  if (!body) return null;
  return createPortal(
    <div ref={host} className={styles.overlay} data-snow-ambush-host="" data-route={pathname}
      data-dismissed={dismissed || undefined} data-history={history || undefined}>
      {views.map(view => <Figure key={view.id} view={view} onShoot={id => shoot.current(id)} />)}
      <div ref={fx} />
      <span role="status" className={styles.sr}>{notice}</span>
    </div>,
    body,
  );
}
