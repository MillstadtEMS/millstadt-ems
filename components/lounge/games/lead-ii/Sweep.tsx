import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { ECG_PAPER_PX_PER_MM, LIVE_MONITOR_PX_PER_SECOND } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { ECG_GRID_STANDARD } from "@/lib/lounge/games/lead-ii/ecg/ecgMeasurementStandards";
import { beep, cancelSound } from "./MonitorAudio";
import {
  DX, SIZE, SHOCK, SYNC, SPIKE, SignalRing, scale, type Controls, type Source, type Strip,
} from "./monitorSignal";

export type { Strip } from "./monitorSignal";
export type SweepHandle = {
  frame(p: Source, controls: Controls): number | null;
  strip(seconds?: number, live?: boolean): Strip;
  recentQrs(): number[];
  hold(): void;
  reset(): void;
};

const small = ECG_PAPER_PX_PER_MM * ECG_GRID_STANDARD.smallBoxMm;
const large = ECG_PAPER_PX_PER_MM * ECG_GRID_STANDARD.largeBoxMm;
const divisions = Array.from({ length: large / small - 1 }, (_, n) => {
  const d = (n + 1) * small;
  return `M${d} 0V${large} M0 ${d}H${large}`;
}).join(" ");
const border = `M0 0H${large} M0 0V${large} M${large} 0V${large} M0 ${large}H${large}`;

// No viewBox: the tile and the sweep share CSS pixels, including fractional
// canvas widths, zoom and rotation. The two lower channels have no mV scale.
export function EcgGrid({ paper = false, height = "100%" }: {paper?:boolean; height?:string}) {
  const tile = useId();
  const ruler = useId();
  return <svg data-ecg-grid="live" aria-hidden="true" width="100%" height="100%"
    style={{position:"absolute",inset:0,height,display:"block",background:paper?"#fff6f3":"#020708"}}>
    <defs>
      <pattern id={tile} width={large} height={large} patternUnits="userSpaceOnUse">
        <path d={divisions} fill="none" stroke={paper?"#ebbbb9":"#0a191c"} strokeWidth=".7"/>
        <path d={border} fill="none" stroke={paper?"#cb797a":"#193238"} strokeWidth="1.15"/>
      </pattern>
      {/* A time base independent of heart rate. One long tick per second,
          anchored to the same scale as the canvas at any device pixel ratio. */}
      {!paper && <pattern id={ruler} width={LIVE_MONITOR_PX_PER_SECOND} height="6" patternUnits="userSpaceOnUse">
        <path d="M0.5 0V6" stroke="#90b3b6"/>
        {Array.from({length:LIVE_MONITOR_PX_PER_SECOND / large - 1}, (_, i) =>
          <path key={i} d={`M${(i+1)*large + 0.5} 4V6`} stroke="#4a6a6e"/>)}
      </pattern>}
    </defs>
    <rect width="100%" height="100%" fill={`url(#${tile})`}/>
    {!paper && <svg y="100%" style={{overflow:"visible"}}>
      <rect y="-6" width="100%" height="6" fill={`url(#${ruler})`}/>
    </svg>}
  </svg>;
}

const PHOSPHOR = ["#52f68e", "#40dffa", "#ffcf59"];
const HELD_MARGIN = 25;
const LIVE_GAP = 36;
const CHEVRON_ROOM = 6;
const LABEL = 16;
const ECG_MIN = 106, ECG_ROOM = 162, AUX_ROOM = 76;
const ecgBand = `max(${ECG_MIN}px, 44%, min(${ECG_ROOM}px, 100% - ${AUX_ROOM}px))`;

/** The backing store is persistent, like a sweep display. In steady state a
 * frame erases only the leading gap and extends three short polylines. */
export class Screen {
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

  private paper = false;
  setPaper(enabled: boolean) {
    if (this.paper === enabled) return;
    this.paper = enabled;
    if (this.last >= 0) this.paint(true);
  }

  private latestClip = -Infinity;
  private clipping = false;

  constructor(canvas: HTMLCanvasElement, private ecgOnly: boolean, private warn?: (on: boolean) => void,
    private moveEdge?: (center: number | null) => void, private silent = false) {
    this.ctx = canvas.getContext("2d")!;
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const canvas = this.ctx.canvas;
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (this.width === width && this.height === height && canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    this.width = width;
    this.height = height;
    this.ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    this.ctx.lineJoin = this.ctx.lineCap = "round";
    this.stale = true;
    // A held Lab trace or paused quiz will not get another animation frame.
    // Repaint the retained samples without advancing the clock or scheduling audio.
    if (this.last >= 0) this.paint(true);
  }

  reset() {
    cancelSound("beat");
    this.ring.reset();
    this.latestClip = -Infinity;
    if (this.clipping) this.warn?.(false);
    this.clipping = false;
    this.frozen = undefined;
    this.moveEdge?.(null);
    this.last = -1;
    this.stale = true;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  strip(seconds?: number, live = false) {
    const data = live ? this.ring : this.frozen ?? this.ring;
    return data.strip(this.gain, seconds);
  }

  // A held study has no further frames until the learner presses Live.
  hold() {
    if (this.last < 0 || this.frozen) return;
    this.frozen = this.ring.snapshot();
    this.paint(true);
  }

  frame(p: Source, c: Controls) {
    const rate = this.ring.update(p, c.lead, this.silent ? () => {} : beep, () => { if (!this.silent) cancelSound("beat"); });
    if (this.ring.head < 0) {
      if (this.last >= 0) this.reset();
      return rate;
    }
    // Freeze affects only this screen and manual paper strips. Continue
    // acquiring real-time data, updating numerics and triggering alarms.
    if (c.frozen && this.frozen && !this.stale) return rate;
    const changedHold = !!this.frozen !== c.frozen;
    if (c.frozen) this.frozen ??= this.ring.snapshot();
    else this.frozen = undefined;
    const data = this.frozen ?? this.ring;
    const restart = this.last < data.start || this.last > data.head || this.lead !== c.lead;
    if (restart) this.zero = data.start;
    const redraw = restart || changedHold || c.gain !== this.gain || p.sync !== this.sync;
    this.gain = c.gain;
    this.lead = c.lead;
    this.sync = p.sync;
    this.paint(redraw);
    return rate;
  }

  private paint(redraw: boolean) {
    const ring = this.frozen ?? this.ring;
    const head = ring.head;
    if (this.width <= LIVE_GAP || head < 0) return;
    const samples = Math.floor(this.width / DX);
    const gap = Math.ceil((this.frozen ? HELD_MARGIN : LIVE_GAP) / DX);
    const full = this.stale || redraw || this.last > head || head - this.last > gap;
    this.stale = false;
    const from = full ? Math.max(ring.start, head - samples + gap + 1) : this.last + 1;
    if (full) {
      this.latestClip = -Infinity;
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
    if (this.frozen) {
      // Present one uninterrupted strip on freeze. A static view must
      // never put the oldest samples just to the right of the newest.
      this.moveEdge?.(null);
      this.trace(from, head, from, true);
    } else if (from <= head) {
      const end = (head - this.zero) % samples;
      const span = samples * DX;
      if (!full) {
        // Erase from the *previous* writing edge through the new gap.
        // Clearing only ahead of the new pen leaves old ECG under the
        // fresh samples after a delayed frame. Wrap at the sample span,
        // which may differ slightly from the CSS width. Never erase the
        // right half of a newly drawn sync marker.
        const delta = head - this.last;
        const left = ((end - delta + samples) * DX + CHEVRON_ROOM) % span;
        const length = (delta + gap + 1) * DX - CHEVRON_ROOM;
        this.ctx.clearRect(left, 0, length, this.height);
        if (left + length > span) this.ctx.clearRect(0, 0, left + length - span, this.height);
      }
      const origin = head - end;
      if (from < origin) this.trace(from, origin - 1, origin - samples, full);
      this.trace(Math.max(origin, from), head, origin, full);
      this.moveEdge?.(((end + gap / 2) * DX) % span);
    }
    // Keep the warning as long as a clipped ECG peak is visible. Changing
    // gain or resizing recomputes it from the original, unclipped samples.
    const clipped = this.latestClip > head - samples + gap;
    if (this.clipping !== clipped) this.warn?.(clipped);
    this.clipping = clipped;
    this.last = head;
  }

  private trace(first: number, last: number, origin: number, full: boolean) {
    const { ctx, height } = this;
    const ring = this.frozen ?? this.ring;
    const ecgH = this.ecgOnly ? height : Math.max(ECG_MIN, height * 0.44, Math.min(ECG_ROOM, height - AUX_ROOM));
    const auxH = (height - ecgH) / 2;
    const start = first === origin || full || first <= ring.start ? first : first - 1;
    const inverted = this.lead === "aVR" || this.lead === "V1";
    // Reserve a label band on every channel. Never scale mV to fit a
    // shorter window or draw names over the returning complexes.
    const offset = ecgH >= 150 ? 0.5 : inverted ? 0.39 : 0.61;
    const baseline = LABEL + (ecgH - LABEL) * offset;
    const pixels = scale(this.gain);
    for (let channel = 0; channel < (this.ecgOnly ? 1 : 3); channel++) {
      const data = channel === 0 ? ring.mv : channel === 1 ? ring.pleth : ring.capno;
      const top = channel === 0 ? 0 : ecgH + (channel - 1) * auxH;
      const bottom = top + (channel === 0 ? ecgH : auxH);
      const usable = auxH - LABEL;
      const zero = channel === 0 ? baseline : top + LABEL + usable * 0.85;
      const amplitude = channel === 0 ? pixels : usable * (channel === 1 ? 0.56 : 0.79);
      ctx.beginPath();
      for (let i = start; i <= last; i++) {
        const raw = zero - data[i % SIZE] * amplitude;
        const y = Math.max(top + LABEL + 2, Math.min(bottom - 3, raw));
        if (channel === 0 && y !== raw) this.latestClip = i;
        ctx.lineTo((i - origin) * DX, y);
      }
      ctx.strokeStyle = this.paper ? "#102338" : PHOSPHOR[channel];
      // A single solid stroke keeps the baseline crisp and avoids a
      // doubled halo wherever consecutive sweep segments meet.
      ctx.lineWidth = this.paper ? 1.85 : channel === 0 ? 1.9 : 1.7;
      ctx.stroke();
    }
    for (let i = first; i <= last; i++) {
      const flags = ring.flags[i % SIZE];
      if (!flags) continue;
      const x = (i - origin) * DX;
      if (flags & SPIKE) {
        ctx.fillStyle = this.paper ? "#372345" : "#fbf5c8";
        ctx.fillRect(x - 0.65, Math.max(LABEL + 1, baseline - 70), 1.3, Math.min(70, baseline - LABEL - 1));
      }
      if ((this.sync || (flags & SHOCK)) && (flags & SYNC)) {
        ctx.fillStyle = this.paper ? "#6c2951" : "#fff6b0";
        ctx.beginPath();
        ctx.moveTo(x - 5, LABEL);
        ctx.lineTo(x, LABEL + 7);
        ctx.lineTo(x + 5, LABEL);
        ctx.fill();
      }
    }
  }
}

const Sweep = forwardRef<SweepHandle, { mode?: "ecg" | "monitor"; paper?: boolean }>(function Sweep({ mode, paper=false }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const limit = useRef<HTMLSpanElement>(null);
  const edge = useRef<HTMLSpanElement>(null);
  const direction = useId();
  const device = useRef<Screen | null>(null);
  const single = mode === "ecg";

  useLayoutEffect(() => {
    const element = canvas.current!;
    const screen = new Screen(element, single, on => {
      if (limit.current) limit.current.textContent = on ? "Off scale" : "";
    }, center => {
      if (edge.current) edge.current.style.transform = `translateX(${center == null ? -24 : center - 10}px)`;
    });
    device.current = screen;
    const observer = new ResizeObserver(([entry]) => screen.resize(entry.contentRect.width, entry.contentRect.height));
    observer.observe(element);
    const resize = () => {
      const box = element.getBoundingClientRect();
      screen.resize(box.width, box.height);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      observer.disconnect();
      screen.reset();
      device.current = null;
    };
  }, [single]);

  useLayoutEffect(() => { device.current?.setPaper(paper && single); }, [paper, single]);
  useImperativeHandle(ref, () => ({
    recentQrs() { return device.current?.ring.recentQrs() ?? []; },
    hold() { device.current?.hold(); },
    frame(p, controls) {
      if (title.current && !controls.frozen) {
        const settings = controls.lead + "   ·   25 mm/s   ·   " + controls.gain + " mm/mV →";
        if (title.current.textContent !== settings) title.current.textContent = settings;
      }
      return device.current?.frame(p, controls) ?? null;
    },
    strip(seconds, live) {
      return device.current?.strip(seconds, live) ?? { lead: "II", gain: 10, points: [], spikes: [] };
    },
    reset() { device.current?.reset(); },
  }), []);

  const tag = {
    position: "absolute" as const, left: 8, marginTop: 2,
    font: "700 11px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace", letterSpacing: ".065em",
  };
  return <div style={{
    width: "100%", height: "100%", position: "relative", overflow: "hidden", pointerEvents: "none", containerType:"inline-size",
    backgroundColor: "#020708",
  }}>
    <EcgGrid paper={paper && single} height={single?"100%":ecgBand}/>
    <span hidden id={direction}>Time runs left to right. The moving arrow separates the newest trace on its left from older data on its right. Frozen strips run oldest to newest. {!paper && "Long ticks mark one second, short ticks one fifth of a second."}</span>
    <canvas ref={canvas} role="img" aria-label={single ? "Live ECG trace" : "Live ECG, plethysmogram and capnogram"} aria-describedby={direction}
      style={{ display: "block", position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    <span ref={edge} aria-hidden="true" style={{
      position:"absolute", top:LABEL, bottom:0, left:0, width:20, transform:"translateX(-24px)",
      color:paper?"#14405d":"#92b9bd", display:"flex", flexDirection:"column", alignItems:"center",
    }}>
      <svg width="16" height="13" viewBox="0 0 16 13" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M2 6.5H13 M8 2L13 6.5 8 11"/>
      </svg>
      <i style={{height:"100%", borderLeft:"1px solid currentColor", opacity:.27}}/>
    </span>
    <span style={{ ...tag, top: 0, right: 5, display:"flex", whiteSpace:"nowrap", justifyContent:"space-between", letterSpacing:0, fontSize:"clamp(9px,4cqw,11px)" }}>
      <span ref={title} style={{ color: paper ? "#183141" : PHOSPHOR[0], background:paper?"#fff6f3eb":"#061116e6", paddingInline:3 }}>II · 25 mm/s · 10 mm/mV →</span>
      <span ref={limit} role="status" style={{ color: paper ? "#83203c" : PHOSPHOR[2] }}/>
    </span>
    {!single && <>
      {["PLETH", "CO₂"].map((name,i) =>
        <span key={name} style={{ ...tag, left:0, right:0, marginTop:0, padding:"2px 8px 0",
          top:i === 0 ? ecgBand : `calc((100% + ${ecgBand}) / 2)`,
          color: PHOSPHOR[i+1], borderTop:"1px solid #203135", backgroundColor:"#020708" }}>{name}</span>)}
    </>}
  </div>;
});

export default Sweep;
