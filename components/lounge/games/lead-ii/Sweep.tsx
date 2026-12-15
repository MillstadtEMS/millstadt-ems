import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { beep, cancelSound } from "./MonitorAudio";
import {
  DX, SIZE, SYNC, SPIKE, SignalRing, scale, type Controls, type Source, type Strip,
} from "./monitorSignal";

export type { Strip } from "./monitorSignal";
export type SweepHandle = {
  frame(p: Source, controls: Controls): number | null;
  strip(seconds?: number, live?: boolean): Strip;
  reset(): void;
};

const PHOSPHOR = ["#51f598", "#40dffa", "#ffcf59"];
const GAP = 25;

/** The backing store is persistent, like a sweep display. In steady state a
 * frame erases only the leading gap and extends three short polylines. */
class Screen {
  readonly ring = new SignalRing();
  private last = -1;
  private zero = 0;
  private width = 0;
  private height = 0;
  private gain = 10;
  private sync = false;
  private ctx: CanvasRenderingContext2D;
  private stale = true;
  private lead = "";
  private frozen?: SignalRing;

  constructor(canvas: HTMLCanvasElement, private ecgOnly: boolean) {
    this.ctx = canvas.getContext("2d")!;
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const canvas = this.ctx.canvas;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    this.width = width;
    this.height = height;
    this.ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    this.ctx.lineJoin = this.ctx.lineCap = "round";
    this.stale = true;
  }

  reset() {
    cancelSound("beat");
    this.ring.reset();
    this.frozen = undefined;
    this.last = -1;
    this.stale = true;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  strip(seconds?: number, live = false) {
    const data = live ? this.ring : this.frozen ?? this.ring;
    return data.strip(this.gain, seconds);
  }

  frame(p: Source, c: Controls) {
    const rate = this.ring.update(p, c.lead, beep, () => cancelSound("beat"));
    if (this.ring.head < 0) {
      if (this.last >= 0) this.reset();
      return rate;
    }
    // Freeze affects only this screen and manual paper strips. Continue
    // acquiring real-time data, updating numerics and triggering alarms.
    if (c.frozen && this.frozen && !this.stale) return rate;
    const thaw = !!this.frozen && !c.frozen;
    if (c.frozen) this.frozen ??= this.ring.snapshot();
    else this.frozen = undefined;
    const ring = this.frozen ?? this.ring;
    const head = ring.head;
    if (this.width <= GAP) return rate;
    const samples = Math.floor(this.width / DX);
    const gap = Math.ceil(GAP / DX);
    if (this.last < 0 || this.lead !== c.lead) this.zero = ring.start;
    const full = this.stale || thaw || c.gain !== this.gain || p.sync !== this.sync ||
      this.lead !== c.lead || this.last > head || head - this.last > gap;
    this.stale = false;
    this.gain = c.gain;
    this.lead = c.lead;
    this.sync = p.sync;
    const from = full ? Math.max(ring.start, head - samples + gap + 1) : this.last + 1;
    if (full) this.ctx.clearRect(0, 0, this.width, this.height);
    if (from <= head) {
      const end = (head - this.zero) % samples;
      if (!full) {
        // Leave room for sync chevrons. The gap wraps independently of the pen.
        const x = end * DX;
        this.ctx.clearRect(x + 6, 0, GAP, this.height);
        if (x + GAP > this.width) this.ctx.clearRect(0, 0, x + GAP - this.width + 2, this.height);
      }
      const origin = head - end;
      if (from < origin) this.trace(from, origin - 1, origin - samples, full);
      this.trace(Math.max(origin, from), head, origin, full);
    }
    this.last = head;
    return rate;
  }

  private trace(first: number, last: number, origin: number, full: boolean) {
    const { ctx, height } = this;
    const ring = this.frozen ?? this.ring;
    const ecgH = this.ecgOnly ? height : Math.max(92, height * 0.44);
    const auxH = (height - ecgH) / 2;
    const start = first === origin || full || first <= ring.start ? first : first - 1;
    const inverted = this.lead === "aVR" || this.lead === "V1";
    const baseline = ecgH * (inverted ? 0.39 : 0.61);
    const pixels = scale(this.gain);
    for (let channel = 0; channel < (this.ecgOnly ? 1 : 3); channel++) {
      const data = channel === 0 ? ring.mv : channel === 1 ? ring.pleth : ring.capno;
      const top = channel === 0 ? 0 : ecgH + (channel - 1) * auxH;
      const bottom = top + (channel === 0 ? ecgH : auxH);
      const zero = channel === 0 ? baseline : top + auxH * 0.85;
      const amplitude = channel === 0 ? pixels : auxH * (channel === 1 ? 0.56 : 0.79);
      ctx.beginPath();
      for (let i = start; i <= last; i++) {
        const y = Math.max(top + 3, Math.min(bottom - 3, zero - data[i % SIZE] * amplitude));
        ctx.lineTo((i - origin) * DX, y);
      }
      ctx.strokeStyle = PHOSPHOR[channel];
      ctx.globalAlpha = 0.1;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.85;
      ctx.stroke();
    }
    for (let i = first; i <= last; i++) {
      const flags = ring.flags[i % SIZE];
      if (!flags) continue;
      const x = (i - origin) * DX;
      if (flags & SPIKE) {
        ctx.fillStyle = "#fbf5c8";
        ctx.fillRect(x - 0.65, Math.max(4, baseline - 70), 1.3, Math.min(70, baseline - 4));
      }
      if (this.sync && flags & SYNC) {
        ctx.fillStyle = "#fff6b0";
        ctx.beginPath();
        ctx.moveTo(x - 5, 4);
        ctx.lineTo(x, 12);
        ctx.lineTo(x + 5, 4);
        ctx.fill();
      }
    }
  }
}

const Sweep = forwardRef<SweepHandle, { mode?: "ecg" | "monitor" }>(function Sweep({ mode }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const device = useRef<Screen | null>(null);
  const single = mode === "ecg";

  useLayoutEffect(() => {
    const element = canvas.current!;
    const screen = new Screen(element, single);
    device.current = screen;
    const observer = new ResizeObserver(([entry]) => screen.resize(entry.contentRect.width, entry.contentRect.height));
    observer.observe(element);
    screen.resize(element.clientWidth, element.clientHeight);
    return () => {
      observer.disconnect();
      screen.reset();
      device.current = null;
    };
  }, [single]);

  useImperativeHandle(ref, () => ({
    frame(p, controls) {
      if (title.current && !controls.frozen) {
        const settings = controls.lead + "   ·   25 mm/s   ·   " + controls.gain + " mm/mV";
        if (title.current.textContent !== settings) title.current.textContent = settings;
      }
      return device.current?.frame(p, controls) ?? null;
    },
    strip(seconds, live) {
      return device.current?.strip(seconds, live) ?? { lead: "II", gain: 10, points: [], spikes: [] };
    },
    reset() { device.current?.reset(); },
  }), []);

  const grid = "rgba(108,193,178,.065) 1px, transparent 1px";
  const tag = {
    position: "absolute" as const, left: 9, marginTop: 5,
    textShadow: "0 0 4px #04110c, 0 0 3px #04110c",
    font: "600 11px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace", letterSpacing: ".06em",
  };
  return <div style={{
    width: "100%", height: "100%", position: "relative", overflow: "hidden", pointerEvents: "none",
    backgroundColor: "#030b0e",
    backgroundImage: "linear-gradient(to right," + grid + "),linear-gradient(to bottom," + grid + ")",
    backgroundSize: "20px 20px",
  }}>
    <canvas ref={canvas} role="img" aria-label={single ? "Live ECG trace" : "Live ECG, plethysmogram and capnogram"}
      style={{ display: "block", position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    <span ref={title} style={{ ...tag, top: 0, color: PHOSPHOR[0] }}>II · 25 mm/s · 10 mm/mV</span>
    {!single && <>
      <span style={{ ...tag, top: "max(92px,44%)", color: PHOSPHOR[1] }}>PLETH</span>
      <span style={{ ...tag, top: "max(50% + 46px,72%)", color: PHOSPHOR[2] }}>CO₂</span>
    </>}
  </div>;
});

export default Sweep;
