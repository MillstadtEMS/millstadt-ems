import { memo, useId, useRef, useState } from "react";
import { PAPER_SPEED_MM_PER_S } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { ECG_PAPER_PX_PER_MM } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { mmToMs, timeToMm, type PaperSheet } from "./paperData";
import styles from "./Paper.module.css";

const gutter = 15;
const markerNames = ["A", "B"] as const;
const ink = "#17232c";
const widthMm = (sheet: PaperSheet) => gutter + timeToMm(sheet.duration) + 5;

// One SVG unit is one paper millimeter. Zoom changes both axes together.
// The paths never need to be recalculated while the calipers move.
const Graph = memo(function Graph({ sheet }: { sheet: PaperSheet }) {
  const id = useId();
  const width = widthMm(sheet);
  const twelve = sheet.kind === "12-lead";
  const height = twelve ? 150 : 60;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={styles.graph} data-format={sheet.kind} aria-hidden="true">
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1H5 M0 2H5 M0 3H5 M0 4H5 M1 0V5 M2 0V5 M3 0V5 M4 0V5"
            stroke="#e7aba9" strokeWidth=".14" />
          <rect width="5" height="5" fill="none" stroke="#cc7478" strokeWidth=".24" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {Array.from({ length: Math.floor(sheet.duration) + 1 }, (_, second) => (
        <path key={second} d={`M${gutter + timeToMm(second)} 0v2 M${gutter + timeToMm(second)} ${height}v-2`}
          stroke={ink} strokeWidth=".32" />
      ))}
      {sheet.traces.map(({ row, lead, offset, points, spikes }) => {
        const baseline = twelve ? 25 + row * 35 : 30;
        const x = gutter + timeToMm(offset);
        const path = points.map(({ t, mv }, i) =>
          `${i ? "L" : "M"}${(gutter + timeToMm(t)).toFixed(2)} ${(baseline - mv * sheet.gain).toFixed(2)}`,
        ).join("");
        return (
          <g key={row + lead}>
            {offset === 0
              ? <path d={`M3 ${baseline}h2v-${sheet.gain}h5v${sheet.gain}h2`} stroke={ink} strokeWidth=".38" fill="none" />
              : <path d={`M${x} ${baseline - 5}v10`} stroke={ink} strokeWidth=".25" strokeDasharray="1 1" />}
            <path d={path} fill="none" stroke={ink} strokeWidth=".32" strokeLinejoin="round" />
            {spikes.length > 0 && <path d={spikes.map(t => `M${gutter + timeToMm(t)} ${baseline}v-12`).join("")}
              stroke={ink} strokeWidth=".3" fill="none" />}
            <text x={x + 1} y={baseline - (twelve ? 15 : 22)} fill={ink} fontSize="4" fontWeight="700"
              stroke="#fff9f3" strokeWidth="1" paintOrder="stroke">{lead}</text>
          </g>
        );
      })}
      <text x="3" y={height - 3} fontSize="3.2" fill={ink}>SIM • {PAPER_SPEED_MM_PER_S} mm/s • {sheet.gain} mm/mV</text>
    </svg>
  );
});

export default function Paper({ sheet, initialMarks, cycles = false }: { sheet: PaperSheet; initialMarks?: number[]; cycles?: boolean }) {
  const [zoom, setZoom] = useState(0);
  const [measuring, setMeasuring] = useState(!!initialMarks);
  const [active, setActive] = useState(0);
  const [marks, setMarks] = useState(initialMarks ?? [Math.round(sheet.duration * 100), Math.round(sheet.duration * 200)]);
  const page = useRef<HTMLDivElement>(null);
  const limit = Math.round(1000 * sheet.duration);
  const delta = Math.abs(marks[1] - marks[0]);
  const width = widthMm(sheet);
  const caption = sheet.kind === "12-lead" ? "12-lead ECG" : "Lead " + sheet.traces[0]?.lead;
  if (!sheet.traces.length) return <p role="status">No usable signal. Check the leads and repeat the capture.</p>;

  function move(which: number, ms: number) {
    const next = Math.max(0, Math.min(limit, ms));
    setMarks(previous => previous.map((value, i) => i === which ? next : value));
  }

  function place(which: number, clientX: number) {
    const rect = page.current?.getBoundingClientRect();
    if (rect?.width) move(which, mmToMs((clientX - rect.left) * width / rect.width - gutter));
  }

  return (
    <section className={styles.paper} aria-label={caption}>
      <div className={styles.tools}>
        <span>{caption} · {Number(sheet.duration.toFixed(2))} s · {PAPER_SPEED_MM_PER_S} mm/s · {sheet.gain} mm/mV</span>
        <div>
          {["Fit", "1×", "2×"].map((label, i) => (
            <button type="button" key={label} aria-pressed={zoom === i} onClick={() => setZoom(i)}>{label}</button>
          ))}
          <button type="button" aria-pressed={measuring} onClick={() => setMeasuring(!measuring)}>Calipers</button>
        </div>
      </div>
      {measuring && (
        <div className={styles.tools}>
          <div>
            {markerNames.map((name, i) => (
              <button type="button" key={name} aria-pressed={active === i}
                aria-label={`Caliper ${name}, ${marks[i]} milliseconds`}
                onClick={() => setActive(i)}
                onKeyDown={event => {
                  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                  event.preventDefault();
                  setActive(i);
                  move(i, marks[i] + (event.key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? mmToMs(1) : 1));
                }}>{name}</button>
            ))}
            <button type="button" aria-label="Move earlier by one millisecond" onClick={() => move(active, marks[active] - 1)}>−</button>
            <button type="button" aria-label="Move later by one millisecond" onClick={() => move(active, marks[active] + 1)}>+</button>
          </div>
          <output>{delta} ms{delta > 0 && ` · If ${cycles ? "one cycle" : "R–R"}, ${Math.round(60000 / delta)} ${cycles ? "cycles/min" : "bpm"}`}</output>
        </div>
      )}
      <div className={styles.scroller} tabIndex={0} role="region" aria-label={caption + ". " + sheet.traces.map(t => t.lead).join(", ") + ". Scroll when enlarged."}>
        <div className={styles.page} style={{ width: zoom ? width * ECG_PAPER_PX_PER_MM * zoom : "100%", maxWidth: zoom ? 2 * width * ECG_PAPER_PX_PER_MM : `min(${width * ECG_PAPER_PX_PER_MM * 2}px, ${Math.min(62 * width / (sheet.kind === "12-lead" ? 150 : 60), 185)}cqh)` }}
          ref={page} aria-hidden="true" onClick={event => {
            if (measuring) {
              place(active, event.clientX);
              setActive(1 - active);
            }
          }}>
          <Graph sheet={sheet} />
          {measuring && marks.map((ms, i) => (
            <div key={i} className={styles.marker}
              style={{ left: (gutter + timeToMm(ms / 1000)) * 100 / width + "%", zIndex: active === i ? 2 : 1 }}
              onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setActive(i);
              }}
              onPointerMove={event => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) place(i, event.clientX);
              }}
              onClick={event => event.stopPropagation()}>
              <span>{markerNames[i]}</span>
            </div>
          ))}
        </div>
      </div>
      {measuring && <small>Tap to place {markerNames[active]} or drag a line. Use − and + or arrow keys to refine. Shift + arrow moves one small box.</small>}
    </section>
  );
}
