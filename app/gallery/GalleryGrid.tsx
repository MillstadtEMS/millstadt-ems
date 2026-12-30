"use client";

import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { flushSync } from "react-dom";
import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import { toPublicMediaItems } from "@/lib/public-media";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { crewPhotoSource } from "@/lib/seasonal/crew-photo";
import { fallbackPhotos } from "./fallback-photos";
import styles from "./GalleryGrid.module.css";

const descriptions = new Map(fallbackPhotos.map(({ url, altText }) => [url, altText]));
// The first tile occupies four cells. Subsequent batches fill two, three or four columns.
const initialCount = 21;
const batchSize = 24;

export default function GalleryGrid({ initialWinter }: { initialWinter: boolean }) {
  const winter = useWinterTheme(initialWinter);
  const transition = useRef<ViewTransition | null>(null);
  const viewerSession = useRef(0);
  const modal = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);
  const [photos, setPhotos] = useState(fallbackPhotos);
  const [limit, setLimit] = useState(initialCount);
  const [active, setActive] = useState<number | null>(null);
  // Keep the selection stable if managed photos arrive while the viewer is open.
  const [collection, setCollection] = useState(photos);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/public/media?collection=gallery", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => {
        const published = toPublicMediaItems(data);
        if (controller.signal.aborted || !published.length) return;
        setPhotos(published.map(({ url, altText }) => ({
          url,
          altText: altText || descriptions.get(url) || "Millstadt Ambulance Service",
        })));
      })
      .catch(() => { /* Keep the bundled collection available offline. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (limit > initialCount) {
      grid.current?.querySelectorAll("button")[limit - batchSize]?.focus();
    }
  }, [limit]);

  const current = active === null ? null : collection[active];
  const items = current ? collection : photos;

  function open(index: number) {
    viewerSession.current++;
    setCollection(photos);
    setActive(index);
    modal.current?.showModal();
  }

  function step(direction: number) {
    const advance = () => setActive((index) => index === null ? null : (index + direction + collection.length) % collection.length);
    if (!document.startViewTransition || prefersReducedMotion()) return advance();
    const session = viewerSession.current;
    transition.current?.skipTransition();
    const next = document.startViewTransition(() => {
      if (session === viewerSession.current && modal.current?.open) flushSync(advance);
    });
    transition.current = next;
    // Fast taps and Close skip the animation. The browser still runs the
    // update callback, but rejects ready even when the photo changed.
    void next.ready.catch(() => { /* No animation snapshot available. */ });
    const release = () => {
      if (transition.current === next) transition.current = null;
    };
    void next.finished.then(release, (error) => {
      release();
      console.error("Unable to change gallery photo", error);
    });
  }

  return (
    <>
      <div ref={grid} className={styles.grid}>
        {items.slice(0, limit).map(({ url, altText }, index) => (
          <button
            key={`${url}-${index}`}
            type="button"
            className={styles.tile}
            aria-label={`Open photo ${index + 1} of ${items.length}. ${altText}`}
            aria-haspopup="dialog"
            onClick={() => open(index)}
          >
            <Image
              src={crewPhotoSource(url, winter)}
              alt=""
              fill
              sizes={index === 0
                ? "(max-width: 639px) 100vw, (max-width: 1023px) 66vw, (max-width: 1440px) 50vw, 655px"
                : "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, (max-width: 1440px) 25vw, 325px"}
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover"
            />
            <Expand size={20} aria-hidden />
          </button>
        ))}
      </div>
      {items.length > limit && (
        <button className={styles.more} type="button" onClick={() => setLimit(limit + batchSize)}>
          Show {Math.min(batchSize, items.length - limit)} more photos
        </button>
      )}
      <dialog
        ref={modal}
        data-photo-viewer=""
        className={styles.viewer}
        aria-label="Photo viewer"
        onClose={() => {
          if (modal.current?.open) return;
          viewerSession.current++;
          transition.current?.skipTransition();
          setActive(null);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button className={styles.close} type="button" aria-label="Close" onClick={() => modal.current?.close()}>
          <X aria-hidden />
        </button>
        {current && active !== null && (
          <>
            <div
              className={styles.frame}
              onTouchStart={({ touches }) => {
                touchOrigin.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
              }}
              onTouchEnd={({ changedTouches }) => {
                const origin = touchOrigin.current;
                touchOrigin.current = null;
                if (!origin) return;
                const dx = changedTouches[0].clientX - origin.x;
                const dy = changedTouches[0].clientY - origin.y;
                if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
              }}
            >
              <Image
                key={current.url}
                src={crewPhotoSource(current.url, winter)}
                alt={current.altText}
                fill
                sizes="(max-width: 1440px) 100vw, 1440px"
                className="object-contain"
                loading="eager"
              />
            </div>
            <div className={styles.controls}>
              <button type="button" aria-label="Previous photo" aria-keyshortcuts="ArrowLeft" onClick={() => step(-1)} disabled={collection.length === 1}>
                <ArrowLeft aria-hidden />
              </button>
              <p aria-live="polite" aria-atomic="true">
                <strong>{active + 1} / {collection.length}</strong> {current.altText}
              </p>
              <button type="button" aria-label="Next photo" aria-keyshortcuts="ArrowRight" onClick={() => step(1)} disabled={collection.length === 1}>
                <ArrowRight aria-hidden />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
