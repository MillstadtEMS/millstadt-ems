"use client";

import { Check, Download, Droplet, Paintbrush, Printer, Undo2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PaintRigScene from "./PaintRigScene";
import styles from "./PaintRig.module.css";

const palette = [
  ["Red", "#ff423b"], ["Orange", "#ff8b24"], ["Yellow", "#ffe125"],
  ["Lime", "#94e83b"], ["Green", "#00ab6c"], ["Teal", "#00d7ce"],
  ["Sky blue", "#35befa"], ["Blue", "#245be7"], ["Purple", "#9e56ed"],
  ["Pink", "#fe68ba"], ["Midnight", "#1d2b48"], ["White", "#fff"],
];

type Snapshot = { colors: Record<string, string>; note: string };
type Picture = { src: string; extension: string };

// The scene is self-contained. Export only its shapes, never the page or its controls.
async function makePicture(scene: SVGSVGElement): Promise<Picture> {
  const copy = scene.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "2400");
  copy.setAttribute("height", "1200");
  for (const node of [copy, ...copy.querySelectorAll("[role]")]) {
    for (const attr of ["role", "aria-label", "class", "tabindex"]) node.removeAttribute(attr);
  }
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  try {
    const image = new window.Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(image, 0, 0);
      return { src: canvas.toDataURL("image/png"), extension: "png" };
    }
  } catch {
    // Some browsers restrict exporting to a canvas. The vector copy still works.
  }
  return { src, extension: "svg" };
}

export default function PaintRig({ onWin, onResume }: { onWin: () => void; onResume?: () => void }) {
  const [history, setHistory] = useState<Snapshot[]>([{ colors: {}, note: "" }]);
  const [brush, setBrush] = useState(2);
  const [picture, setPicture] = useState<Picture>();
  const [preparing, setPreparing] = useState(false);
  const scene = useRef<SVGSVGElement>(null);
  const save = useRef<HTMLAnchorElement>(null);
  const swatches = useRef<HTMLDivElement>(null);
  const { colors, note } = history[history.length - 1];
  const drops = Object.values(colors);
  const count = drops.length;
  const ready = count >= 3;
  const [paintName, paintColor] = palette[brush];
  const directions = [
    "Pick a color. Tap 3 different spots!",
    "Nice! Paint 2 new spots.",
    "Paint one more new spot!",
    "Keep painting or tap Finish!",
  ];

  useEffect(() => {
    if (picture) save.current?.focus({ preventScroll: true });
  }, [picture]);

  function paint(name: string, base: string) {
    if (preparing || (colors[name] ?? base) === paintColor) return;
    const next = { ...colors, [name]: paintColor };
    if (paintColor === base) delete next[name];
    setHistory([...history.slice(-100), { colors: next, note: `Painted ${name} ${paintName.toLowerCase()}.` }]);
  }

  async function finish() {
    if (!scene.current || preparing || !ready) return;
    setPreparing(true);
    const result = await makePicture(scene.current);
    // The player may have closed the game or restarted it during export.
    if (!scene.current) return;
    setPicture(result);
    setPreparing(false);
    onWin();
  }

  return (
    <div className={styles.studio} aria-busy={preparing}>
      <div className={styles.head}>
        <span role="status">
          {picture ? "Your rig is ready to roll!" : directions[Math.min(count, 3)]}
          <span className="sr-only">{!picture && ` ${note} ${paintName} selected. ${count} painted.`}</span>
        </span>
        <div className={styles.drops} aria-hidden>
          {[0, 1, 2].map((n) => (
            <Droplet key={n} fill={drops[n] ?? "none"} strokeDasharray={drops[n] ? undefined : "4 3"} />
          ))}
        </div>
      </div>
      {picture ? (
        <>
          <Image unoptimized loading="eager" src={picture.src} alt="My finished Millstadt EMS ambulance 3935" width={2400} height={1200} className={styles.scene} />
          <div className={styles.actions}>
            <a className={styles.primary} href={picture.src} ref={save} download={`Millstadt-3935.${picture.extension}`}><Download aria-hidden /> Save picture</a>
            <button type="button" onClick={() => window.print()}><Printer aria-hidden /> Print</button>
            <button type="button" onClick={() => {
              onResume?.();
              setPicture(undefined);
              requestAnimationFrame(() => swatches.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus());
            }}><Paintbrush aria-hidden /> Keep painting</button>
          </div>
          {createPortal(
            <div className={styles.sheet}>
              <Image unoptimized loading="eager" src={picture.src} alt="" width={2400} height={1200} />
            </div>,
            document.body,
          )}
        </>
      ) : (
        <>
          <PaintRigScene
            canvasRef={scene}
            colors={colors}
            onPaint={paint}
            onCycle={(d) => setBrush((brush + d + palette.length) % palette.length)}
          />
          <div className={styles.palette} ref={swatches} role="group" aria-label="Paint colors">
            {palette.map(([name, color], index) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={brush === index}
                onClick={() => setBrush(index)}
                disabled={preparing}
              >
                <span style={{ backgroundColor: color }}>{brush === index && <Check aria-hidden strokeWidth={4} />}</span>
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={() => setHistory(history.slice(0, -1))} disabled={preparing || history.length <= 1}><Undo2 aria-hidden /> Undo</button>
            <button className={styles.primary} type="button" disabled={preparing || !ready} onClick={finish}>
              <Check aria-hidden /> {preparing ? "Finishing…" : "Finish"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
