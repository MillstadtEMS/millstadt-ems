import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, CirclePause, Printer, Settings2, Zap } from "lucide-react";
import { act, advance, controls, guide, IMPRESSIONS, SETTINGS, type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { MONITOR_RULES as presets } from "@/lib/lounge/games/lead-ii/clinical";
import { decideAlarm, type AlarmSeverity } from "@/lib/lounge/games/lead-ii/ecg/monitorAlarms";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { getRateControl } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import { ECG_LEADS, type ECGLead } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import Sweep, { type SweepHandle } from "./Sweep";
import { alarm, cancelSound, charge, printSound, shockCue, stopAudio } from "./MonitorAudio";
import Paper from "./Paper";
import { acquireStrip, acquire12, type PaperSheet } from "./paperData";
import Layer from "./Layer";
import s from "./Panel.module.css";

const catalog = listLiveMonitorRhythms().sort((a,b) => a.displayName.localeCompare(b.displayName));
const banks = ["Patient","Defib","Pacer","Drugs","Monitor","Source"] as const;
type Bank = typeof banks[number];
export type Result = { patient: Patient; sheets: { title: string; sheet: PaperSheet }[] };
export const clock = (t: number) => [Math.floor(t / 60), Math.floor(t % 60)].map(x => String(x).padStart(2,"0")).join(":");

function Stepper({ name, value, min, max, step, unit, set }: {
  name: string; value: number; min: number; max: number; step: number; unit: string; set(n: number): void;
}) {
  return <div className={s.step}>
    <button aria-label={"Decrease " + name} disabled={value <= min} onClick={() => set(value-step)}>−</button>
    <label><span>{name}</span><strong>{value} {unit}</strong>
      <span aria-hidden="true" className={s.bar}><i style={{width:((value-min)/(max-min)*100)+"%"}}/></span>
      <input aria-label={name} type="range" min={min} max={max} step={step} value={value} onChange={e => set(+e.target.value)}/>
    </label>
    <button aria-label={"Increase " + name} disabled={value >= max} onClick={() => set(value+step)}>+</button>
  </div>;
}

export default function Console({initial, paused, guided, finish, quit}: {
  initial: Patient; paused: boolean; guided: boolean; finish(r: Result): void; quit(): void;
}) {
  const free = !initial.caseId;
  const live = useRef(initial);
  const scope = useRef<SweepHandle>(null);
  const archive = useRef<Result["sheets"]>([]);
  const lastFiredMs = useRef<Partial<Record<AlarmSeverity,number>>>({});
  const [p, show] = useState(initial);
  const [bank, switchTo] = useState<Bank>(free ? "Source" : "Patient");
  const [overlay, open] = useState<"impression"|"limits"|"care"|"clear"|PaperSheet|null>(null);
  const [lead, setLead] = useState<ECGLead>("II");
  const [gain, setGain] = useState(10);
  const [frozen, freeze] = useState(false);
  const [quiet, silence] = useState(0);
  const [limits, change] = useState<{ hrLow: number; hrHigh: number; spo2Low: number }>({
    hrLow: presets.hrLow, hrHigh: presets.hrHigh, spo2Low: presets.spo2Low,
  });
  const [hr, measure] = useState<number|null>(null);
  const [lastPaper, remember] = useState<PaperSheet>();
  const [notice, inform] = useState("");
  const [pending, queue] = useState<Action|null>(null);
  const finished = useRef(false);
  const handover = useRef(0);

  // One monotonic clock for the patient, screen and tones. React only needs
  // occasional numeric updates. No patient or strip data crosses the network.
  useEffect(() => {
    if (paused) return;
    let previous = performance.now(), displayAt = 0, request = 0;
    function frame(now: number) {
      if (finished.current || document.hidden) return;
      const before = live.current;
      const dt = Math.max(0, (now - previous) / 1000);
      previous = now;
      const next = advance(before, dt);
      if (before.charge === "pending" && before.effect && next.charge === "off") shockCue();
      live.current = next;
      const display = scope.current!;
      // Hold the final observation on the live screen long enough to see
      // the pulse response. The score clock has already stopped.
      if (next.outcome !== "playing") handover.current += dt;
      const rate = display.frame(handover.current ? {...next, time:next.time + handover.current} : next,
        {lead, gain, frozen:frozen && !handover.current});
      if (!free && next.connected && !archive.current.length && next.time - (next.connectedAt ?? 0) >= 4) {
        archive.current.push({title:"First tracing", sheet:acquireStrip(display.strip(6,true))});
      }
      if (next.twelve && !before.twelve) {
        const sheet = acquire12(next);
        remember(sheet);
        archive.current.push({ title:"12-lead · " + clock(next.time), sheet });
        if (archive.current.length > 5) archive.current.splice(1,1);
        printSound();
        open(sheet);
      }
      if (handover.current >= 3) {
        finished.current = true;
        stopAudio();
        const strip = display.strip(8,true);
        if (strip.points.length) archive.current.push({title:"Final tracing", sheet:acquireStrip(strip)});
        finish({patient:next, sheets:archive.current});
        return;
      }
      if (now >= displayAt) {
        displayAt = now + 200;
        show(next);
        measure(rate);
        const decision = decideAlarm({ heartRate:rate, ...limits,
          spo2:next.connected && next.pulse ? next.spo2 : null,
          artifactActive:next.connected && (next.motion || next.cpr),
          lastFiredMs:lastFiredMs.current, nowMs:next.time*1000 });
        inform(decision.message ?? "");
        if (next.time >= quiet && decision.shouldFireTone && decision.severity) {
          alarm(decision.severity);
          lastFiredMs.current[decision.severity] = next.time*1000;
        }
      }
      request = requestAnimationFrame(frame);
    }
    request = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(request);
  }, [paused, lead, gain, frozen, limits, quiet, finish, free]);

  useEffect(() => {
    if (paused || overlay) return;
    function shortcuts(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const tab = banks[Number(e.key)-1];
      if (tab && (free || tab !== "Source")) {
        e.preventDefault();
        selectBank(tab);
      }
    }
    window.addEventListener("keydown",shortcuts);
    return () => window.removeEventListener("keydown",shortcuts);
  },[free,paused,overlay]);
  function selectBank(tab: Bank) {
    if (tab === "Defib" || tab === "Pacer" || tab === "Drugs") freeze(false);
    switchTo(tab);
  }
  function dismiss() {
    if (overlay && typeof overlay !== "string" && overlay.kind === "12-lead") send("reviewed");
    else open(null);
  }

  const menu = controls(p);
  const rate = getRateControl(p.rhythm);
  function send(id: Action, value?: number|RhythmId) {
    const before = live.current;
    if (id === "shock" && !free) {
      const strip = scope.current?.strip(6,true);
      if (strip?.points.length && archive.current.length < 5) archive.current.push({title:"Before shock · " + clock(before.time), sheet:acquireStrip(strip)});
    }
    const after = act(before, id, value);
    if (id === "shock" && before.charge === "ready" && after.charge === "off" && after.effect) shockCue();
    if (after.charge === "charging" && before.charge !== "charging") charge(SETTINGS.chargeSec);
    if (before.charge === "charging" && after.charge !== "charging") cancelSound("charge");
    if (id === "rhythm") {
      scope.current?.reset();
      freeze(false);
      remember(undefined);
      silence(0);
      lastFiredMs.current = {};
    }
    live.current = after;
    show(after);
    open(null);
    if (id === "shock") switchTo("Patient");
  }

  function key(id: Action, text?: string, style?: string) {
    const entry = menu.find(x => x.id === id);
    if (!entry) return null;
    return <button key={id} disabled={entry.disabled} className={style} onClick={() => {
      if (id === "shock" || entry.group === "drugs") { queue(id); open("clear"); }
      else send(id);
    }}>{text ?? entry.label}</button>;
  }
  const off = !p.connected;
  const silenced = p.time < quiet;
  const count = (until: number) => Math.max(0, Math.ceil(until - p.time)) + "s";
  const running = p.charge === "charging";
  const armed = p.charge === "ready";
  const wait = p.charge === "pending";
  const instruction = p.outcome !== "playing" ? p.reason : guided ? guide(p) : "";
  const state = [
    frozen && "TRACE FROZEN", p.cpr && ("CPR " + clock(Math.ceil(p.cycleLeft))), p.sync && "SYNC",
    p.pacing && ("PACE " + p.pacerRate + "/" + p.current + " mA"), p.oxygen && "O₂",
    running && ("Charging " + count(p.chargeAt)), armed && ("READY " + p.energy + " J"),
    wait && "Stand clear", p.twelveAt > 0 && ("12-lead " + count(p.twelveAt)),
  ].filter(Boolean).join(" · ");

  function read(label: string, value: number|string|null, unit: string) {
    return <div><span>{label} <small>{unit}</small></span><b>{off || value == null ? "—" : value}</b></div>;
  }

  return <div className={s.console}>
    <div className={s.status}>
      <time>{clock(p.time - initial.time)}</time>
      <strong role="status" data-alert={!!notice}>{off ? "Leads off" : notice || "Monitoring"}</strong>
      <span>{state}</span>
      <button onClick={() => { cancelSound("alarm"); silence(silenced ? 0 : p.time + presets.silenceSec); }}
        aria-label={silenced ? "Restore alarms" : "Silence alarms"} aria-pressed={silenced}>
        {silenced ? <BellOff size={17}/> : <Bell size={17}/>}<span>{silenced ? count(quiet) : "Silence"}</span>
      </button>
    </div>
    <div className={s.display}>
      <div className={s.scope}>
        <Sweep ref={scope}/>
        {off && <div className={s.disconnected}>{key("connect",undefined,s.go)}</div>}
      </div>
      <div className={s.vitals}>
        {read("HR", hr, "bpm")}
        {read("SpO₂", p.pulse && p.spo2 ? p.spo2 : null, "%")}
        {read("EtCO₂", p.etco2, "mmHg")}
        {read("RR", p.rr, "/min")}
        {read("NIBP", p.bpAt ? count(p.bpAt) : p.nibp, "mmHg")}
      </div>
    </div>
    <div className={s.logline}><div className={s.report} role="status">
      <span>{p.message}</span>{instruction && <strong>{instruction}</strong>}
    </div>
      {!free && <button disabled={off || p.outcome !== "playing"} onClick={() => open("impression")}
        aria-label="Initial impression">{p.impression == null ? "Impression" : "Impression ✓"}</button>}
    </div>
    <div className={s.dock}>
      <div className={s.tabs}>
        {banks.filter(b => free || b !== "Source").map((b,i) =>
          <button key={b} aria-keyshortcuts={String(i+1)} title={b+" ("+(i+1)+")"} aria-pressed={bank === b} onClick={() => selectBank(b)}>{b}</button>)}
      </div>
      <div className={s.buttons} data-bank={bank}>
        {bank === "Source" && free && <>
          <select aria-label="Rhythm" value={p.rhythm} onChange={e => send("rhythm",e.target.value as RhythmId)}>
            {catalog.map(r => <option key={r.id} value={r.id}>{r.displayName}</option>)}
          </select>
          {rate?.kind === "adjustable"
            ? <Stepper name="Rate" value={p.rate} unit="bpm" min={rate.minBpm} max={rate.maxBpm} step={1} set={n => send("rate",n)}/>
            : <span className={s.lock}>Rate set by pattern</span>}
          {key("motion")}{key("noOutput")}
        </>}
        {bank === "Patient" && <>
          {key("assess")}{key("pulse")}{key("oxygen")}{key("cpr",undefined,p.cpr ? s.warn : undefined)}
          {p.cpr && p.cycleLeft > 0 ? key("cycle") : key("bp",p.bpAt ? count(p.bpAt) : "NIBP")}
          <button onClick={() => open("care")}>More care</button>
        </>}
        {bank === "Defib" && <>
          <select aria-label="Energy" disabled={p.charge !== "off"} value={p.energy} onChange={e => send("energy",+e.target.value)}>
            {SETTINGS.energies.map(j => <option key={j} value={j}>{j} J</option>)}
          </select>
          {key("sync",undefined,p.sync ? s.go : undefined)}
          {key("charge",undefined,s.warn)}
          {key("cpr",undefined,p.cpr ? s.warn : undefined)}
          {key("pulse")}
          {key("shock",wait ? "Pending" : "Shock",s.shock)}
        </>}
        {bank === "Pacer" && <>
          <Stepper {...SETTINGS.pacerRate} name="Pace rate" value={p.pacerRate} unit="/min" set={n => send("pacerRate",n)}/>
          <Stepper {...SETTINGS.current} name="Current" value={p.current} unit="mA" set={n => send("current",n)}/>
          {key("pace",undefined,s.go)}{key("pulse")}{key("bp")}
        </>}
        {bank === "Drugs" && menu.filter(x => x.group === "drugs").map(x => key(x.id))}
        {bank === "Monitor" && <>
          <select value={lead} aria-label="Lead" disabled={frozen} onChange={e => setLead(e.target.value as ECGLead)}>
            {ECG_LEADS.map(l => <option key={l} value={l}>Lead {l}</option>)}
          </select>
          <select value={gain} aria-label="Gain in mm per mV" disabled={frozen} onChange={e => setGain(+e.target.value)}>
            {[5,10,20].map(g => <option key={g} value={g}>Gain {g}</option>)}
          </select>
          <button aria-pressed={frozen} onClick={() => freeze(!frozen)}><CirclePause size={16}/>{frozen ? "Live" : "Freeze"}</button>
          <button onClick={() => open("limits")}><Settings2 size={16}/>Limits</button>
          {key("bp")}{key("twelve")}
          <button disabled={off} onClick={() => {
            const strip = scope.current?.strip();
            if (strip?.points.length) { printSound(); open(acquireStrip(strip)); }
          }}><Printer size={16}/>Strip</button>
          <button disabled={!lastPaper} onClick={() => lastPaper && open(lastPaper)}>Review</button>
        </>}
      </div>
    </div>
    {overlay && <Layer title={typeof overlay !== "string" ? (overlay.kind === "strip" ? "Rhythm strip" : "12-lead ECG")
      : overlay === "impression" ? "Initial impression" : overlay === "limits" ? "Alarm limits" : overlay === "care" ? "Patient care"
      : pending === "shock" ? "Confirm shock" : "Confirm medication"}
      close={dismiss} quit={quit} wide={typeof overlay !== "string"}>
      {typeof overlay !== "string" ? <Paper sheet={overlay}/> : overlay === "impression" ?
        <div className={s.stack}>
          <p>Choose the initial finding. The clock keeps running. Revisions reduce recognition credit.</p>
          {IMPRESSIONS.map((label,i) => <button key={label} aria-pressed={p.impression === i}
            onClick={() => send("impression",i)}>{label}</button>)}
        </div> : overlay === "limits" ?
        <div className={s.stack}>
          {(["hrLow","hrHigh","spo2Low"] as const).map((field,i) =>
            <Stepper key={field} {...presets.limits[field]} name={["HR low","HR high","SpO₂ low"][i]}
              value={limits[field]} unit={i < 2 ? "bpm" : "%"} set={v => change({...limits,[field]:v})}/>)}
        </div> : overlay === "care" ? <div className={s.stack}>
          {key("leads")}{key("vagal")}{key("consult")}{key("pci")}{key("twelve")}
        </div> : pending && <div className={s.stack}>
          <p>{pending === "shock" ? (p.sync ? "Check R-wave markers. Sedate when feasible. " : "Unsynchronized. ") + "Confirm everyone is clear."
            : "Verify indication, access, allergies and contraindications before administration."}</p>
          <button className={pending === "shock" ? s.shock : s.go}
            disabled={menu.find(x => x.id === pending)?.disabled} onClick={() => send(pending)}>
            {pending === "shock" ? <><Zap size={18}/>Clear · deliver {p.energy} J</> : menu.find(x => x.id === pending)?.label}</button>
        </div>}
    </Layer>}
  </div>;
}
