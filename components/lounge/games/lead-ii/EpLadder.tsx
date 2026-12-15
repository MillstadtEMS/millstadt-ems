import { epEvidence, type Timing } from "@/lib/lounge/games/lead-ii/clinical";

const green = "#51f598";
const cyan = "#40dffa";
const amber = "#ffcf59";
const muted = "#afc6d2";
const background = "#071219";
const row = 72;

/** Synthetic event times only. Vertical alignment shares a clock across lanes.
 * Horizontal brackets indicate elapsed time without specifying conduction. */
export default function EpLadder({ timing }: { timing: Timing }) {
  const { cycle, ah, ha, hv } = timing;
  if (!epEvidence(timing).coherent) {
    return <p role="status">Check the simulated intervals. Each must be positive, AH plus HA must equal the cycle length and HV must be shorter than one cycle.</p>;
  }

  // The first V can fall before, at, or after the second A. Never wrap V to
  // the start of the next cycle or reorder the events to fit an assumed circuit.
  const last = cycle + ah + hv;
  const x = (ms: number) => (6 + 88 * ms / last) + "%";
  const lanes = [
    { code: "A", name: "Atrium", at: 0, color: green },
    { code: "H", name: "His", at: ah, color: amber },
    { code: "V", name: "Ventricle", at: ah + hv, color: cyan },
  ];
  const intervals = [
    { label: "AH", detail: "A to H", start: 0, duration: ah, color: green, y: 55 },
    { label: "HA", detail: "H to next A", start: ah, duration: ha, color: amber, y: 55 },
    { label: "HV", detail: "H to V", start: ah, duration: hv, color: cyan, y: 55 + row },
  ];
  const description = lanes.map(({ name, at }) => name + " at " + at + " and " + (cycle + at) + " milliseconds.").join(" ");

  return <figure style={{
    margin: 0, width: "100%", minWidth: 0, overflow: "hidden", borderRadius: 12,
    border: "1px solid #2a404c", background, color: "#e8f2f8", fontVariantNumeric: "tabular-nums",
  }}>
    <div style={{
      display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
      gap: "4px 12px", padding: "10px 12px", background: "#10232e", fontSize: 14,
    }}>
      <strong>Example timing</strong>
      <span style={{ color: muted }}>Cycle <b style={{ color: "#fff" }}>{cycle} ms</b></span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "64px minmax(0,1fr)", padding: "5px 8px 0" }}>
      <div aria-hidden="true">
        {lanes.map(lane => <div key={lane.code} style={{ height: row, paddingTop: 3 }}>
          <div style={{ color: lane.color, fontSize: 19, fontWeight: 750, lineHeight: "26px" }}>{lane.code}</div>
          <div style={{ color: muted, fontSize: 12, lineHeight: "16px" }}>{lane.name}</div>
        </div>)}
      </div>
      {/* Percentage x positions preserve the time scale. Fixed text and stroke
          sizes keep the labels legible when the panel narrows on a phone. */}
      <svg width="100%" height={3 * row} role="img" aria-label={"Illustrative activation times. " + description}
        style={{ display: "block", minWidth: 0, fontFamily: "system-ui, sans-serif" }}>
        {Array.from({ length: 9 }, (_, i) => {
          const at = i * cycle / 4;
          if (at > last) return null;
          return <line key={i} x1={x(at)} x2={x(at)} y1={9} y2={199}
            stroke={i % 4 ? "#172932" : "#426071"} strokeDasharray={i % 4 ? undefined : "3 4"}/>;
        })}
        {lanes.map(({ code, at, color }, index) => {
          const y = 16 + row * index;
          return <g key={code}>
            <line x1="0" x2="100%" y1={y} y2={y} stroke="#3a535f" strokeWidth={1.5}/>
            {[at, at + cycle].map((ms, beat) => <g key={beat}>
              <line x1={x(ms)} x2={x(ms)} y1={y - 10} y2={y + 10} stroke={color} strokeWidth={2.5}/>
              <circle cx={x(ms)} cy={y} r={4.5} fill={beat ? background : color} stroke={color} strokeWidth={2}/>
              <text x={x(ms)} y={y + 26} textAnchor={ms / last < .12 ? "start" : ms / last > .88 ? "end" : "middle"}
                stroke={background} strokeWidth={4} paintOrder="stroke" fill="#ebf6fa" fontSize={13} fontWeight={650}>{ms}</text>
            </g>)}
          </g>;
        })}
        {intervals.map(({ label, color, start, duration, y }) => <g key={label}>
          <line x1={x(start)} x2={x(start + duration)} y1={y} y2={y} stroke={color}
            strokeDasharray={label === "HA" ? "4 3" : undefined} strokeWidth={1.6}/>
          {[start, start + duration].map(at => <line key={at} x1={x(at)} x2={x(at)}
            y1={y - 4} y2={y + 4} stroke={color} strokeWidth={1.5}/>)}
          {duration / last >= .19 && <text x={x(start + duration / 2)} y={y + 4} textAnchor="middle"
            stroke={background} strokeWidth={6} paintOrder="stroke" fill={color} fontSize={12} fontWeight={750}>{label}</text>}
        </g>)}
        <text x="100%" y={208} textAnchor="end" fontSize={12} fill={muted}>Time (ms)</text>
      </svg>
    </div>
    <dl style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", margin: 0, borderBlock: "1px solid #253c48" }}>
      {intervals.map(({ label, detail, duration, color }, index) => <div key={label} style={{
        textAlign: "center", padding: "8px 1px", borderLeft: index ? "1px solid #253c48" : undefined,
      }}>
        <dt style={{ fontSize: 13, lineHeight: 1.4 }}>
          <b style={{ color }}>{label}</b>
          <span style={{ display: "block", color: muted, fontSize: 12 }}>{detail}</span>
        </dt>
        <dd style={{ margin: 0, fontWeight: 700, fontSize: 17 }}>{duration} <span style={{ fontSize: 13 }}>ms</span></dd>
      </div>)}
    </dl>
    <figcaption style={{ padding: "9px 12px", color: muted, fontSize: 13, lineHeight: 1.4 }}>
      Times are simulated. The marks show when each activation occurs. They do not establish a conduction pathway or a diagnosis from a surface ECG.
    </figcaption>
  </figure>;
}
