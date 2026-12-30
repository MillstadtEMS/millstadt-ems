"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
}

export default function SignaturePad({ label, value, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<number | null>(null);
  const moved = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);

  function getCtx(): CanvasRenderingContext2D | null {
    const c = canvasRef.current;
    if (!c) return null;
    return c.getContext("2d");
  }

  function resizeAndRestore() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cssWidth = canvas.clientWidth;
    const cssHeight = 180;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(cssWidth * dpr);
    const targetH = Math.round(cssHeight * dpr);

    // Preserve any existing pixels if the canvas was already drawn on.
    const prev = (canvas.width || 0) > 0 && (canvas.height || 0) > 0
      ? canvas.toDataURL()
      : null;

    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.height = `${cssHeight}px`;

    const ctx = getCtx();
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#0b1220";

    if (prev) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
      img.src = prev;
    } else if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
      img.src = value;
    }
  }

  useEffect(() => {
    resizeAndRestore();
    const handler = () => resizeAndRestore();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pointFromEvent(e: PointerEvent | React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0 || drawingRef.current !== null) return;
    moved.current = false;
    e.preventDefault();
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    drawingRef.current = e.pointerId;
    lastPointRef.current = pointFromEvent(e);
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawingRef.current !== e.pointerId) return;
    e.preventDefault();
    const p = pointFromEvent(e);
    const last = lastPointRef.current;
    const ctx = getCtx();
    if (!ctx || !last || (last.x === p.x && last.y === p.y)) return;
    moved.current = true;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastPointRef.current = p;
    if (!hasInk) setHasInk(true);
  }
  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawingRef.current !== e.pointerId) return;
    drawingRef.current = null;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas || !moved.current) return;
    if (e.type !== "pointerup") {
      getCtx()?.clearRect(0, 0, canvas.width, canvas.height);
      setHasInk(Boolean(value));
      if (value) {
        const saved = new Image();
        saved.onload = () => getCtx()?.drawImage(saved, 0, 0, canvas.clientWidth, 180);
        saved.src = value;
      }
      return;
    }
    onChange(canvas.toDataURL("image/png"));
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    drawingRef.current = null;
    setHasInk(false);
    onChange("");
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2" style={{ marginBottom: 8 }}>
        <span className="min-w-0 [overflow-wrap:anywhere] text-[#f5bf46] text-sm font-black uppercase tracking-widest">{label}</span>
        <button
          type="button"
          onClick={clear}
          aria-label={`Clear signature for ${label}`}
          className="min-h-11 shrink-0 px-2 text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider"
        >
          Clear
        </button>
      </div>
      <div
        className="rounded-xl border border-white/15 bg-white"
        style={{ touchAction: "none" }}
      >
        <canvas
          ref={canvasRef}
          aria-label={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          style={{ width: "100%", display: "block", borderRadius: 6, touchAction: "none", cursor: "crosshair" }}
        />
      </div>
      {!hasInk && !value && (
        <p className="text-slate-500 text-xs mt-2">Sign with your finger or stylus.</p>
      )}
    </div>
  );
}
