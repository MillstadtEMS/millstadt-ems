"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * PCR-style signature box. Renders a white canvas the user signs with a
 * touchscreen, stylus, or mouse. Returns the signature as a base-64 PNG
 * data URL via `onChange` whenever a stroke ends. Clears with the
 * "Clear" button. Consumers should require a non-empty value before
 * allowing submit.
 *
 * Sized to feel like a paper-PCR signature line — wide and short.
 */
export default function SignaturePad({
  value,
  onChange,
  label = "Signature",
  height = 180,
  disabled,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
  height?: number;
  disabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stroke = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  // Keep the original bitmap separate from the responsive display. Repeated
  // rotations should never resample a previously scaled copy or emit a new signature.
  const saved = useRef<{ png: string; image: HTMLCanvasElement | HTMLImageElement } | null>(null);
  const hasInk = Boolean(value);

  const fitCanvas = useCallback((force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const w = Math.round(rect.width * ratio);
    const h = Math.round(rect.height * ratio);
    if (!force && canvas.width === w && canvas.height === h) return;
    stroke.current = null;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#111";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);
    const image = saved.current?.image;
    if (image) {
      const scale = Math.min(rect.width / image.width, rect.height / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      ctx.drawImage(image, (rect.width - width) / 2, (rect.height - height) / 2, width, height);
    }
  }, []);

  useEffect(() => {
    fitCanvas(true);
    const onResize = () => fitCanvas();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    if (canvasRef.current) observer?.observe(canvasRef.current);
    window.addEventListener("resize", onResize);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [fitCanvas]);

  useEffect(() => {
    // Existing signed forms can mount with an image. Never fetch a remote URL.
    if ((saved.current?.png ?? null) === value) return;
    saved.current = null;
    fitCanvas(true);
    if (!value?.startsWith("data:image/png;base64,")) return;
    const image = new Image();
    image.onload = () => {
      if (stroke.current || saved.current) return;
      saved.current = { png: value, image };
      fitCanvas(true);
    };
    image.src = value;
    return () => { image.onload = null; };
  }, [fitCanvas, value]);

  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled || stroke.current || e.button !== 0) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    stroke.current = { id: e.pointerId, x: e.clientX - rect.left, y: e.clientY - rect.top, moved: false };
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    const last = stroke.current;
    if (!last || last.id !== e.pointerId || disabled) return;
    e.preventDefault();
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x === last.x && y === last.y) return;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    stroke.current = { id: last.id, x, y, moved: true };
  }

  function end(e: React.PointerEvent<HTMLCanvasElement>) {
    const last = stroke.current;
    if (!last || last.id !== e.pointerId) return;
    stroke.current = null;
    if (!last.moved) return;
    if (disabled || e.type !== "pointerup") {
      fitCanvas(true);
      return;
    }
    const canvas = e.currentTarget;
    const image = document.createElement("canvas");
    image.width = canvas.width;
    image.height = canvas.height;
    const ctx = image.getContext("2d");
    if (!ctx) { fitCanvas(true); return; }
    ctx.drawImage(canvas, 0, 0);
    const png = canvas.toDataURL("image/png");
    saved.current = { image, png };
    onChange(png);
  }

  function clear() {
    saved.current = null;
    fitCanvas(true);
    onChange(null);
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ color: "#94a3b8", fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>
          {label}
        </span>
        <button
          type="button"
          onClick={clear}
          disabled={disabled || !hasInk}
          style={{
            background: "transparent",
            border: 0,
            color: !hasInk ? "#475569" : "#fca5a5",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            cursor: !hasInk ? "default" : "pointer",
            fontFamily: "inherit",
            padding: 0,
          }}
        >
          Clear
        </button>
      </div>
      <div
        style={{
          position: "relative",
          background: "white",
          border: hasInk ? "1px solid #f0b429" : "1px solid #cbd5e1",
          borderRadius: 12,
          boxShadow: "inset 0 2px 8px rgba(0,0,0,0.04)",
          overflow: "hidden",
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onLostPointerCapture={end}
          aria-label={label}
          onPointerCancel={end}
          style={{
            display: "block",
            width: "100%",
            height,
            touchAction: "none",
            cursor: disabled ? "not-allowed" : "crosshair",
            background: "white",
          }}
        />
        {/* Signature line, like a paper PCR */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 18,
            height: 1,
            background: "#94a3b8",
            opacity: 0.45,
            pointerEvents: "none",
          }}
        />
        {!hasInk && !disabled && (
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: 18,
              bottom: 22,
              color: "#94a3b8",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              pointerEvents: "none",
            }}
          >
            Sign above the line
          </span>
        )}
      </div>
    </div>
  );
}
