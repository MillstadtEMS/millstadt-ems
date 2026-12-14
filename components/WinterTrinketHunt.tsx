"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { usePageVisible } from "@/lib/motion";
import { useLaneTuck, type LaneRect } from "@/lib/seasonal/driveLane";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { artOf, bySlug, nothingFound, readFound, rememberFound, skippedRoutes, subscribeFound, today, total, trinkets } from "./winter/trinkets/catalog";
import { flyToStocking } from "./winter/trinkets/effects";
import type { Placement } from "./winter/trinkets/geometry";
import { StockingArt } from "./winter/trinkets/StockingArt";
import { usePlacements } from "./winter/trinkets/usePlacements";
import styles from "./WinterTrinketHunt.module.css";

// Where's Waldo for the holidays: sixteen little figurines hide on the public pages until the
// Christmas season ends. Each page view tucks one or two the visitor hasn't found into the real
// layout (peeking over a photo or card, leaning out from behind a section, sitting on the end of a
// heading, dangling under an edge), chosen by season, page and Chicago date so a trinket stays put
// all day and moves overnight. A found trinket morphs into the Christmas stocking in the corner,
// which appears with the first find and opens to show the collection. Finds are kept per season.

const subscribeNothing = () => () => {};

export default function WinterTrinketHunt({ pathname }: { pathname: string }) {
  const winter = useWinterTheme();
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  if (!winter || !mounted || skippedRoutes.test(pathname)) return null;
  return <TrinketHunt pathname={pathname} />;
}

type Toast = { slug: string; count: number; id: number };

function TrinketHunt({ pathname }: { pathname: string }) {
  const found = useSyncExternalStore(subscribeFound, readFound, () => nothingFound);
  const { placements, layer, engine, taken } = usePlacements(pathname);
  const visible = usePageVisible();
  const [flying, setFlying] = useState(0);
  const [landed, setLanded] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const [message, setMessage] = useState("");
  const fx = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLButtonElement>(null);
  const mouth = useRef<HTMLSpanElement>(null);
  const book = useRef<HTMLDialogElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const toasts = useRef(0);
  const focusBadge = useRef(false);
  const note = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  // A drive-by coming through the corner: the stocking and its note duck below the edge just before
  // it gets there and pop back up once it has gone by (lib/seasonal/driveLane). A find on its way in
  // keeps the stocking up to catch it.
  const tucked = useLaneTuck(() => {
    if (flying > 0) return null;
    let rect: LaneRect | null = null;
    // Resting boxes: a fixed element's offsets ignore the tuck's own translate.
    for (const el of [badge.current, note.current]) {
      if (!el) continue;
      const box = { left: el.offsetLeft, top: el.offsetTop, right: el.offsetLeft + el.offsetWidth, bottom: el.offsetTop + el.offsetHeight };
      rect = rect ? { left: Math.min(rect.left, box.left), top: Math.min(rect.top, box.top), right: Math.max(rect.right, box.right), bottom: Math.max(rect.bottom, box.bottom) } : box;
    }
    return rect;
  }, { recheck: `${found.length > 0}|${toast?.id ?? 0}|${flying}` });

  // The note's time only runs while it shows (not while it's tucked away for a drive-by).
  useEffect(() => {
    if (!toast || tucked || !visible) return;
    const timer = window.setTimeout(() => setToast(null), 5600);
    return () => window.clearTimeout(timer);
  }, [toast, tucked, visible]);

  useEffect(() => {
    if (!focusBadge.current) return;
    focusBadge.current = false;
    badge.current?.focus({ preventScroll: true });
  }, [landed]);

  async function celebrate(placement: Placement, art: HTMLImageElement | null, count: number, keyboard: boolean) {
    const page = engine.current;
    if (page) await flyToStocking(placement, art, { fx, sky, mouth }, page);
    setFlying((n) => Math.max(0, n - 1));
    if (!page || page.signal.aborted) return;
    page.drop(placement.slug);
    // Keyboard players lose focus with the trinket; it moves to the stocking once that lands.
    if (keyboard) focusBadge.current = true;
    setLanded((n) => n + 1);
    toasts.current += 1;
    setToast({ slug: placement.slug, count, id: toasts.current });
  }

  function collect(placement: Placement, event: MouseEvent<HTMLButtonElement>) {
    const trinket = bySlug.get(placement.slug);
    if (!trinket || taken.current.has(trinket.slug)) return;
    taken.current.add(trinket.slug);
    const count = rememberFound(trinket.slug).length;
    setMessage(count === total
      ? `Collected ${count} of ${total}: ${trinket.name}. Your stocking is full. Merry Christmas!`
      : `Collected ${count} of ${total}: ${trinket.name}.`);
    setFlying((n) => n + 1);
    void celebrate(placement, event.currentTarget.querySelector("img"), count, event.detail === 0);
  }

  function openBook() {
    const dialog = book.current;
    if (!dialog || dialog.open) return;
    setToast(null);
    dialog.showModal();
    // Start on Close rather than the scrollable sheet (Chrome makes overflowing boxes focusable).
    closer.current?.focus();
  }

  function bookClosed() {
    const active = document.activeElement;
    if (!active || active === document.body) badge.current?.focus({ preventScroll: true });
  }

  const have = new Set(found);
  const shown = Math.max(0, found.length - flying);
  const complete = found.length >= total;
  const toastTrinket = toast ? bySlug.get(toast.slug) : undefined;
  const season = today().season;

  return createPortal(
    <>
      <div ref={layer} className={styles.layer} data-winter-trinkets="">
        {placements.map((p) => (
          <button key={p.slug} type="button" className={styles.trinket} data-pose={p.pose}
            aria-label={`Hidden Christmas trinket: ${bySlug.get(p.slug)?.name ?? "a little friend"}`} onClick={(event) => collect(p, event)}
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }}>
            <span className={styles.figure}
              style={{ left: p.art.x, top: p.art.y, width: p.art.w, height: p.art.h, clipPath: p.clip ?? undefined }}>
              <Image src={`/images/winter/trinkets/${p.slug}.webp`} width={bySlug.get(p.slug)?.w ?? 160} height={bySlug.get(p.slug)?.h ?? 160}
                alt="" className={styles.art} draggable={false} loading="eager" unoptimized
                style={{ transform: `scale(${p.flipX ? -1 : 1}, ${p.flipY ? -1 : 1})` }} />
            </span>
          </button>
        ))}
        <div ref={fx} className={styles.fx} />
      </div>
      <div ref={sky} className={styles.sky} aria-hidden="true" data-winter-trinkets="" />

      {/* The stocking hangs in the corner from the first find; the count rides on its gold tag. */}
      {found.length > 0 && (
        <button ref={badge} type="button" className={styles.stocking} data-complete={complete}
          data-enter={found.length === 1 && flying > 0 && landed === 0 ? "" : undefined} data-lane-away={tucked || undefined}
          aria-haspopup="dialog" aria-label={`Peek in your stocking: ${shown} of ${total} Christmas trinkets collected`}
          title="Peek in your stocking" onClick={openBook} data-winter-trinkets="">
          <span key={landed} className={styles.sway} data-bump={landed > 0 ? "" : undefined}>
            <span className={styles.bulge}>
              <StockingArt id="mems-stocking" />
              <span ref={mouth} className={styles.mouth} />
              <span className={styles.tag} aria-hidden="true">
                <b key={shown} data-tick={landed > 0 ? "" : undefined}>{shown}</b><small>/{total}</small>
              </span>
            </span>
          </span>
        </button>
      )}

      {toast && toastTrinket && (
        <button ref={note} key={toast.id} type="button" className={styles.toast} data-complete={toast.count >= total} data-lane-away={tucked || undefined}
          aria-haspopup="dialog" aria-label={`Collected ${toast.count} of ${total}: ${toastTrinket.name}. Peek in your stocking`}
          onClick={openBook} data-winter-trinkets="">
          <span className={styles.toastArt}>
            <Image src={artOf(toastTrinket)} width={toastTrinket.w} height={toastTrinket.h} alt="" unoptimized />
          </span>
          <span className={styles.toastText}>
            <strong><b>Collected {toast.count}/{total}</b> · {toastTrinket.name}</strong>
            <span>{toast.count >= total ? `All ${total} found · Merry Christmas!` : "Peek in your stocking"}</span>
          </span>
        </button>
      )}

      <p className={styles.sr} role="status" data-winter-trinkets="">{message}</p>

      <dialog ref={book} className={styles.book} aria-labelledby={titleId} onClose={bookClosed}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        data-winter-trinkets="">
        <div className={styles.sheet}>
          <div className={styles.bookHead}>
            <span className={styles.bookIcon}><StockingArt id="mems-stocking-book" tag={false} /></span>
            <div className={styles.bookTitles}>
              <p className={styles.kicker}>Millstadt EMS · Christmas {season}</p>
              <h2 id={titleId} className={styles.bookTitle}>Your stocking</h2>
              <p className={styles.bookTally}><b>{found.length}</b> of {total} collected</p>
            </div>
            <button ref={closer} type="button" className={styles.close} aria-label="Close your stocking" onClick={() => book.current?.close()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="m6 6 12 12m0-12L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {complete ? (
            <p className={styles.cheer}>
              <strong>All {total} found. Merry Christmas!</strong>
              <span>Trash the Dragon and every Ned are tucked in your stocking. Thank you for exploring with the Millstadt EMS crew.</span>
            </p>
          ) : (
            <p className={styles.lede}>
              Trash the Dragon and Ned are hiding all over the website. One or two tuck into each page, peeking over
              photos, cards and the footer, and they move every day until the Christmas decorations come down.
            </p>
          )}
          <ul className={styles.grid}>
            {trinkets.map((trinket) => {
              const got = have.has(trinket.slug);
              return (
                <li key={trinket.slug} className={styles.tile} data-found={got}>
                  <span className={styles.tileArt} aria-hidden="true">
                    {got ? (
                      <Image src={artOf(trinket)} width={trinket.w} height={trinket.h} alt="" unoptimized />
                    ) : (
                      <span className={styles.shadow} style={{ WebkitMaskImage: `url(${artOf(trinket)})`, maskImage: `url(${artOf(trinket)})` }} />
                    )}
                  </span>
                  <span className={styles.tileName}>{got ? trinket.name : "Still hiding"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </>,
    document.body,
  );
}
