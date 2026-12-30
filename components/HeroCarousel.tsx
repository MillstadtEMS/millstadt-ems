"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView, usePageVisible, useReducedMotion } from "@/lib/motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { toPublicMediaItems } from "@/lib/public-media";
import styles from "./HeroCarousel.module.css";

interface HeroImage {
  src: string;
  alt: string;
  brightness?: number;
  position?: string;
}

const STATIC_IMAGES: HeroImage[] = [
  { src: "/images/millstadt-ems/IMG_7771.jpeg", alt: "Millstadt’s black and yellow paramedic unit by the water tower" },
  { src: "/images/millstadt-ems/hero/7A8662CA-9125-4252-8E4C-F029CE247079.jpeg", alt: "Millstadt ambulance with its lights on at night" },
  { src: "/images/millstadt-ems/hero/811D6F5D-4DD7-4E6C-B758-7B4167F03B38.jpeg", alt: "Northern lights over a Millstadt ambulance" },
  { src: "/images/millstadt-ems/hero/IMG_5333.jpeg", alt: "A Millstadt crew’s ambulance outside the hospital at night" },
  { src: "/images/millstadt-ems/hero/IMG_7773.jpeg", alt: "Millstadt EMS paramedic unit" },
  { src: "/images/millstadt-ems/hero/IMG_8392.jpeg", alt: "Fireworks over a Millstadt ambulance" },
  { src: "/images/millstadt-ems/hero/IMG_8467.JPG", alt: "Unit 3926 near the water tower" },
  { src: "/images/millstadt-ems/hero/IMG_8516.jpeg", alt: "Ambulance parked at the ball field", position: "65% center" },
  { src: "/images/millstadt-ems/hero/IMG_2072.JPG", alt: "An earlier Millstadt ambulance in a parade" },
  { src: "/images/millstadt-ems/hero/6A3DE69E-2C3E-4E0E-90FA-FF42A7320338.png", alt: "Ambulances outside the station" },
];

// The server can paint the photograph before there are any click handlers.
const subscribe = () => () => {};
const ready = () => true;
const onServer = () => false;

export default function HeroCarousel() {
  const interactive = useSyncExternalStore(subscribe, ready, onServer);
  const [images, setImages] = useState(STATIC_IMAGES);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(STATIC_IMAGES[0]);
  const [previous, setPrevious] = useState<HeroImage | null>(null);
  const [preference, setPaused] = useState<boolean | null>(null);
  const [lastTap, setLastTap] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const paused = preference ?? reduced;
  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame);
  const pageVisible = usePageVisible();
  const visible = pageVisible && inView;
  const current = images[index] ?? images[0];
  const multiple = images.length > 1;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/public/media?collection=hero", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((data: unknown) => {
        const managed = toPublicMediaItems(data);
        if (managed.length && !controller.signal.aborted) {
          setImages(managed.map(item => ({ src: item.url, brightness: item.brightness, alt: item.altText || "Millstadt EMS" })));
          setIndex(0);
        }
      })
      .catch(() => { /* The built-in photographs are available offline. */ });
    return () => controller.abort();
  }, []);

  // Explicit Play lasts until the next OS preference change.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => setPaused(null);
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, []);

  useEffect(() => {
    if (paused || !visible || images.length < 2) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % images.length), 9000);
    return () => window.clearTimeout(timer);
  }, [images, index, paused, visible]);

  // A tap reveals the controls on touchscreens without interrupting the slideshow.
  useEffect(() => {
    if (lastTap === null) return;
    const timer = window.setTimeout(() => setLastTap(null), 4500);
    return () => window.clearTimeout(timer);
  }, [lastTap]);

  function step(direction: number) {
    setIndex(i => (i + direction + images.length) % images.length);
  }

  // Keep the last photograph painted until its replacement has decoded, even on slow cellular.
  const pending = current && current.src !== shown.src;
  // React can reuse an already loaded outgoing image when the direction
  // reverses. It will never emit another load event on that same DOM node.
  // Give the outgoing layer its own identity, keeping the active layer stable.
  const slides = pending ? [shown, current] : previous && previous.src !== shown.src ? [previous, shown] : [shown];
  return (
    <div ref={frame} className={styles.frame} data-active={visible && !paused}
      onPointerUp={event => {
        if (!multiple || (event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches)) return;
        setLastTap(event.timeStamp);
      }}
      role="group" aria-roledescription="carousel" aria-label="Millstadt EMS photographs" data-no-trinkets="">
      {slides.map((slide, i) => (
        <Image key={!pending && slide !== shown ? "previous:" + slide.src : slide.src} src={slide.src} alt={slide === shown ? slide.alt : ""} fill
          sizes="(max-width: 760px) 100vw, 61vw" loading="eager"
          fetchPriority={slide === shown ? "high" : "auto"} unoptimized={slide.src.startsWith("https://")}
          className={pending && i === 1 ? styles.pending : styles.shown}
          onLoad={() => {
            if (pending && i === 1) {
              setPrevious(shown);
              setShown(slide);
            }
          }}
          onError={() => {
            setImages(list => list.filter(item => item.src !== slide.src));
            setIndex(0);
            if (slide === shown) { setPrevious(null); setShown(STATIC_IMAGES[1]); }
          }}
          style={{ objectPosition: slide.position ?? "center", filter: `brightness(${slide.brightness ?? 1})` }}
        />
      ))}
      {multiple && (
        <div className={styles.controls} data-revealed={paused || lastTap !== null}>
          <button type="button" disabled={!interactive} aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          </button>
          <button type="button" disabled={!interactive} aria-label="Previous photograph" onClick={() => step(-1)}><ChevronLeft /></button>
          <span aria-live={paused ? "polite" : "off"} aria-atomic="true">
            {String(index + 1).padStart(2, "0")} <i>/</i> {String(images.length).padStart(2, "0")}
          </span>
          <button type="button" disabled={!interactive} aria-label="Next photograph" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}
