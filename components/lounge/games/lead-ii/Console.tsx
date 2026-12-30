import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { disarmOnPause } from "./interruption";
import { Activity, Monitor, Settings2, SlidersHorizontal, Syringe, UserRound, Zap, Droplet, Bell, BellOff, CirclePause, Printer } from "lucide-react";
import { act, advance, createPatient, requireVascularAccess, controls, guide, IMPRESSIONS, SETTINGS, type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { defaultSeed } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { medicationStatus, medicationWarning, calciumOrderAvailable, calciumOrderText } from "@/lib/lounge/games/lead-ii/medications";
import { supportWarning, supportStatus, needsAccess, readyAccess } from "@/lib/lounge/games/lead-ii/support";
import { SimLabAssessment } from "./SimLab";
import { MONITOR_RULES as presets, physiology } from "@/lib/lounge/games/lead-ii/clinical";
import { decideAlarm, type AlarmSeverity } from "@/lib/lounge/games/lead-ii/ecg/monitorAlarms";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { getRateControl } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import { ECG_LEADS, type ECGLead } from "@/lib/lounge/games/lead-ii/ecg/leadTypes";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import Sweep, { type SweepHandle } from "./Sweep";
import { alarm, cancelSound, charge, endMonitorTones, printSound, shockCue, stopAudio } from "./MonitorAudio";
import Paper from "./Paper";
import { acquireStrip, acquire12, type PaperSheet } from "./paperData";
import Layer from "./Layer";
import s from "./Panel.module.css";

const catalog = listLiveMonitorRhythms().sort((a,b) => a.displayName.localeCompare(b.displayName));
const bankIcons = {
  Patient: UserRound, Defib: Zap, Pacer: Activity, Drugs: Syringe,
  Monitor, Source: SlidersHorizontal, "IV/IO": Droplet,
};
const freePanels = ["Patient","Defib","Pacer","Drugs","Monitor","Source","IV/IO"] as const;
export const callPanels = freePanels.filter(panel => panel !== "Source");
type Bank = typeof freePanels[number];
export type Result = { patient: Patient; sheets: { title: string; sheet: PaperSheet }[] };
export const clock = (t: number) => [Math.floor(t / 60), Math.floor(t % 60)].map(x => String(x).padStart(2,"0")).join(":");

function Stepper({ name, value, min, max, step, unit, set }: {
  name: string; value: number; min: number; max: number; step: number; unit: string; set(n: number): void;
}) {
  // Switch input and gamepads can send several presses before React paints.
  // Accumulate against the most recent request, then reconcile on commit.
  const requested = useRef(value);
  useLayoutEffect(() => { requested.current = value; });
  function update(next:number) {
    const bounded = Math.max(min, Math.min(max, next));
    if (requested.current === bounded) return;
    requested.current = bounded;
    set(bounded);
  }
  return <div className={s.step}>
    <button aria-label={"Decrease " + name} disabled={value <= min} onClick={() => update(requested.current-step)}>−</button>
    <label><span>{name}</span><strong>{value} {unit}</strong>
      <span aria-hidden="true" className={s.bar}><i style={{width:((value-min)/(max-min)*100)+"%"}}/></span>
      <input aria-label={name} type="range" min={min} max={max} step={step} value={value} onChange={e => update(+e.target.value)}/>
    </label>
    <button aria-label={"Increase " + name} disabled={value >= max} onClick={() => update(requested.current+step)}>+</button>
  </div>;
}

export default function Console({initial, paused, guided, finish, quit}: {
  initial: Patient; paused: boolean; guided: boolean; finish(r: Result): void; quit(): void;
}) {
  const free = !initial.caseId;
  const panels = free ? freePanels : callPanels;
  const [p, show] = useState(() => requireVascularAccess(initial));
  const live = useRef(p);
  const [variation,setVariation]=useState(0);
  const scope = useRef<SweepHandle>(null);
  const archive = useRef<Result["sheets"]>([]);
  const lastFiredMs = useRef<Partial<Record<AlarmSeverity,number>>>({});

  const [bank, switchTo] = useState<Bank>(free ? "Source" : "Patient");
  const [overlay, open] = useState<"impression"|"limits"|"care"|"clear"|"review"|"meds"|"chart"|PaperSheet|null>(null);
  const [lead, setLead] = useState<ECGLead>("II");
  const [gain, setGain] = useState(10);
  const [frozen, freeze] = useState(false);
  const [quiet, silence] = useState(0);
  const [limits, change] = useState<{ hrLow: number; hrHigh: number; spo2Low: number }>({
    hrLow: presets.hrLow, hrHigh: presets.hrHigh, spo2Low: presets.spo2Low,
  });
  const [hr, measure] = useState<number|null>(null);
  const [lastPaper, remember] = useState<PaperSheet>();
  const [alertLevel, setAlertLevel] = useState<AlarmSeverity|null>(null);
  const [notice, inform] = useState("");
  const [pending, queue] = useState<Action|null>(null);
  const finished = useRef(false);
  const handover = useRef(0);
  const lastFrame = useRef<number|null>(null);
  const consumed = useRef(false);
  useLayoutEffect(() => { consumed.current = false; });

  // A running free monitor already has samples. Prepare them before a first
  // tap on Strip or Freeze, even on devices with a delayed animation frame.
  useLayoutEffect(() => {
    if (!paused && live.current.connected) {
      scope.current?.frame(live.current,{lead,gain,frozen});
    }
  }, [paused,lead,gain,frozen]);

  // One monotonic clock for the patient, screen and tones. React only needs
  // occasional numeric updates. No patient or strip data crosses the network.
  useLayoutEffect(() => {
    if (paused) {
      lastFrame.current = null;
      live.current = disarmOnPause(live.current);
      show(live.current);
      queue(null);
      open(current => current === "clear" ? null : current);
      return;
    }
    // Swapping a lead, gain or alarm limit must not restart the patient clock.
    lastFrame.current ??= performance.now();
    let displayAt = 0, request = 0;
    function frame(now: number) {
      if (finished.current || document.hidden) return;
      const before = live.current;
      const dt = Math.max(0, (now - (lastFrame.current ?? now)) / 1000);
      lastFrame.current = now;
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
        endMonitorTones();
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
        setAlertLevel(decision.severity);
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
      const tab = panels[Number(e.key)-1];
      if (tab) {
        e.preventDefault();
        selectBank(tab);
      }
    }
    window.addEventListener("keydown",shortcuts);
    return () => window.removeEventListener("keydown",shortcuts);
  },[panels,paused,overlay]);
  function selectBank(tab: Bank) {
    if (tab === "Defib" || tab === "Pacer" || tab === "Drugs" || tab === "IV/IO") freeze(false);
    switchTo(tab);
  }
  function handOff() {
    const next=live.current;
    if (paused || document.hidden || finished.current || !next.simLab || next.charge!=="off" || next.effect) return;
    finished.current=true;
    stopAudio();
    const strip=scope.current?.strip(8,true);
    if(strip?.points.length) archive.current.push({title:"Handover · "+clock(next.time),sheet:acquireStrip(strip)});
    finish({patient:next,sheets:archive.current});
  }
  function dismiss() {
    queue(null);
    if (overlay && typeof overlay !== "string" && overlay.kind === "12-lead") send("reviewed");
    else open(null);
  }

  const menu = controls(p);
  const rate = getRateControl(p.rhythm);
  const needsLine = !!pending && needsAccess(pending) && !readyAccess(p,pending);
  const awaitingOrder = pending==="calcium" && !calciumOrderText(p);
  const pressor = pending==="norepi" || pending==="increaseNorepi";
  const held = needsLine || awaitingOrder || (pressor && !p.support.order);
  const drugs=menu.filter(x=>x.group==="drugs");
  const drugPrimary=drugs.filter(x=>x.id!=="lidocaine" && x.id!=="aspirin" &&
    !(x.id==="amiodarone" && drugs.some(v=>v.id==="stopInfusion")));
  function send(id: Action, value?: number|RhythmId, stay=false) {
    if (paused || document.hidden || finished.current) return;
    // A second activation of the same painted treatment or confirmation
    // must not administer it twice, disarm a charge, or flip CPR back off.
    if (consumed.current) return;
    if (id !== "rate" && id !== "pacerRate" && id !== "current" && id !== "energy") {
      consumed.current = true;
    }
    const before = live.current;
    if ((id === "shock" || id==="calcium") && !free) {
      const strip = scope.current?.strip(6,true);
      if (strip?.points.length && archive.current.length < 5) archive.current.push({title:(id==="shock"?"Before shock":"Before calcium")+" · " + clock(before.time), sheet:acquireStrip(strip)});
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
    if (stay) return;
    queue(null);
    open(null);
    if (id === "shock") switchTo("Patient");
  }

  // Fast-forward only unranked observation. Discard the pre-jump sweep so
  // the screen never fabricates the skipped interval from the last state.
  function canSkip(patient: Patient) {
    return free && !paused && !frozen && !patient.cpr && !patient.effect && patient.charge==="off" && !patient.bpAt && !patient.twelveAt && !patient.pacing;
  }
  function replay(seconds?:number) {
    if(!free || paused || document.hidden || finished.current) return;
    const before=live.current;
    if(seconds && !canSkip(before)) return;
    if(before.charge!=="off" || before.effect || consumed.current) return;
    consumed.current=true;
    const next=seconds ? advance(before,seconds) :
      advance(requireVascularAccess(createPatient(variation||defaultSeed(),undefined,before.baselineRhythm)),initial.time);
    if(seconds) next.connectedAt=next.time;
    else {silence(0);remember(undefined);}
    scope.current?.reset();
    lastFiredMs.current={};
    live.current=next;
    freeze(false);
    measure(null);
    show(next);
    open(null);
  }
  function key(id: Action, text?: string, style?: string, stay=false) {
    const entry = menu.find(x => x.id === id);
    if (!entry) return null;
    return <button key={id} disabled={entry.disabled} className={style} onClick={() => {
      if (id === "shock" || entry.group==="drugs" && id!=="stopInfusion" || (entry.group==="support" && supportWarning(p,id))) {
        queue(id); open("clear");
      } else send(id,undefined,stay);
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
    frozen && "TRACE FROZEN · VITALS LIVE",
    p.support.norepiLevel>0 && "NOREPI "+p.support.norepiLevel,
    p.support.fluidAt!=null && "IV fluid", p.support.patent && p.support.access.toUpperCase(),
    p.cpr && ("CPR " + clock(Math.ceil(p.cycleLeft))), p.sync && "SYNC",
    p.pacing && ("PACE " + p.pacerRate + "/" + p.current + " mA"), p.oxygen && "O₂",
    running && ("Charging " + count(p.chargeAt)), armed && ("READY " + p.energy + " J"),
    wait && "Stand clear", p.twelveAt > 0 && ("12-lead " + count(p.twelveAt)),
  ].filter(Boolean).join(" · ");

  const severity = off ? "advisory" : alertLevel;
  const cuffAge = p.nibpAt != null && !p.bpAt ? clock(p.time - p.nibpAt) : "";
  const repeat = p.nibpStale && !p.bpAt;
  function read(label: string, value: number|string|null, unit: string, detail: string, warning = false) {
    return <div data-warning={warning}>
      <span>{label} <small>{unit}</small></span>
      <b>{off || value == null ? "—" : value}</b>
      <em>{off ? "Offline" : detail}</em>
    </div>;
  }

  return <main className={s.console} aria-label="Patient monitor" data-focus tabIndex={-1}>
    <div className={s.status}>
      <time aria-label="Simulation time"><b>SIM</b>{clock(p.time - initial.time)}</time>
      <strong role="status" data-level={severity}>{off ? "Leads off" : notice || "Monitoring"}</strong>
      <span>{state}</span>
      <button onClick={() => { cancelSound("alarm"); silence(until => until > p.time ? 0 : p.time + presets.silenceSec); }}
        aria-label={silenced ? "Restore alarms" : "Silence alarms"} aria-pressed={silenced}>
        {silenced ? <BellOff size={17}/> : <Bell size={17}/>}<span>{silenced ? count(quiet) : "Silence"}</span>
      </button>
    </div>
    <div className={s.display} data-frozen={frozen}>
      <div className={s.scope}>
        <Sweep ref={scope}/>
        {off && <div className={s.disconnected}>{key("connect",undefined,s.go)}</div>}
      </div>
      <div className={s.vitals} role="group" aria-label="Live measurements">
        {read("HR", hr, "bpm", hr == null ? "Acquiring" : "ECG " + lead + " · " + limits.hrLow + "–" + limits.hrHigh)}
        {read("SpO₂", p.pulse && p.spo2 ? p.spo2 : null, "%", p.pulse && p.spo2 ? "Low " + limits.spo2Low + "%" : "No signal")}
        {read("EtCO₂", p.etco2, "mmHg", "Capnography")}
        {read("RR", p.rr, "/min", "Respiration")}
        {read(repeat ? "NIBP*" : "NIBP", p.bpAt ? count(p.bpAt) : p.nibp, "mmHg",
          p.bpAt ? "Measuring" : repeat ? "Repeat " + cuffAge : cuffAge ? cuffAge + " ago" : p.nibp === "Failed" ? "Retry" : "Standby", !!repeat)}
      </div>
    </div>
    <div className={s.logline}><div className={s.report} role="status" aria-label="Patient updates" tabIndex={0}>
      <span>{p.message}</span>{instruction && <strong>{instruction}</strong>}
    </div>
      {free && <button onClick={()=>open("review")}>Patient log</button>}
      {p.simLab && <button onClick={()=>open("chart")}>Chart</button>}
      {!free && !p.simLab && <button disabled={off || p.outcome !== "playing"} onClick={() => open("impression")}
        aria-label="Initial impression">{p.impression == null ? "Impression" : "Impression ✓"}</button>}
    </div>
    <div className={s.dock}>
      <div className={s.tabs} data-free={free} role="group" aria-label="Monitor panels">
        {panels.map((b,i) => {
          const Icon = bankIcons[b];
          return <button key={b} aria-keyshortcuts={String(i+1)} title={b+" ("+(i+1)+")"} aria-pressed={bank === b} onClick={() => selectBank(b)}>
            <Icon size={18} aria-hidden/>{b}<kbd aria-hidden>{i+1}</kbd>
          </button>;
        })}
      </div>
      <div className={s.buttons} data-bank={bank} role="group" aria-label={bank + " controls"}>
        {bank === "Source" && free && <>
          <select aria-label="Rhythm" value={p.rhythm} onChange={e => send("rhythm",e.target.value as RhythmId)}>
            {catalog.map(r => <option key={r.id} value={r.id}>{r.displayName}</option>)}
          </select>
          {rate?.kind === "adjustable" && !p.effect
            ? <Stepper name="Rate" value={p.rate} unit="bpm" min={rate.minBpm} max={rate.maxBpm} step={1} set={n => send("rate",n)}/>
            : <span className={s.lock}>{p.effect ? "Rate locked during response" : "Rate set by pattern"}</span>}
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
        {bank === "Drugs" && <>
          {drugPrimary.map(x=>key(x.id))}
          <button onClick={()=>open("meds")}>More drugs</button>
        </>}
        {bank==="IV/IO" && <>
          {p.support.norepiLevel>0 ? <>
            {key("increaseNorepi")}{key("weanNorepi")}{key("stopNorepi",undefined,s.warn)}
          </> : <>
            {key("iv")}{key("io")}{key("norepi")}
          </>}
          {key("checkLine")}
          {p.support.fluidAt!=null?key("stopFluid",undefined,s.warn):key("fluid")}
          <button onClick={()=>open("review")}>Care record</button>
        </>}
        {bank === "Monitor" && <>
          <select value={lead} aria-label="Lead" disabled={frozen} onChange={e => setLead(e.target.value as ECGLead)}>
            {ECG_LEADS.map(l => <option key={l} value={l}>Lead {l}</option>)}
          </select>
          <select value={gain} aria-label="Gain in mm per mV" disabled={frozen} onChange={e => setGain(+e.target.value)}>
            {[5,10,20].map(g => <option key={g} value={g}>Gain {g}</option>)}
          </select>
          <button aria-pressed={frozen} onClick={() => freeze(previous => !previous)}><CirclePause size={16}/>{frozen ? "Live" : "Freeze"}</button>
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
    {overlay && <Layer key={typeof overlay==="string"?overlay:overlay.kind} title={typeof overlay !== "string" ? (overlay.kind === "strip" ? "Rhythm strip" : "12-lead ECG")
      : overlay === "impression" ? "Initial impression" : overlay === "limits" ? "Alarm limits" : overlay === "care" ? "Patient care"
      : overlay==="chart" ? "Clinical chart" : overlay==="review" ? "Care record" : overlay==="meds" ? "Medications"
      : pending === "shock" ? "Confirm shock" : pending==="fluid" ? "Fluid challenge" : "Confirm medication"}
      close={dismiss} quit={quit} wide={typeof overlay !== "string" || overlay==="chart"}>
      {typeof overlay !== "string" ? <Paper sheet={overlay}/> : overlay === "impression" ?
        <div className={s.stack}>
          <p>Choose the initial finding. The clock keeps running. Revisions reduce recognition credit.</p>
          {IMPRESSIONS.map((label,i) => <button key={label} aria-pressed={p.impression === i}
            onClick={() => send("impression",i)}>{label}</button>)}
        </div> : overlay === "limits" ?
        <div className={s.stack}>
          {(["hrLow","hrHigh","spo2Low"] as const).map((field,i) =>
            <Stepper key={field} {...presets.limits[field]} name={["HR low","HR high","SpO₂ low"][i]}
              value={limits[field]} unit={i < 2 ? "bpm" : "%"} set={v => change(previous=>({...previous,[field]:v}))}/>)}
        </div> : overlay === "care" ? <div className={s.stack}>
          <button onClick={()=>{dismiss();selectBank("IV/IO");}}>IV / IO · Fluids · Pressor</button>
          <button onClick={()=>open("review")}>Care record</button>
          {key("leads")}{key("vagal")}{key("consult")}{key("pci")}{key("twelve")}
        </div> : overlay==="chart" && p.simLab ?
        <SimLabAssessment p={p} close={dismiss} finish={handOff}/> : overlay==="meds" ?
        <div className={s.stack}>
          <p>Check route, indication, access, allergies and contraindications.</p>
          {drugs.map(item=>key(item.id))}
          <button onClick={()=>open("review")}>Review treatments</button>
        </div> : overlay==="review" ?
        <div className={s.stack}>
          <p className={s.kicker}>At {clock(p.time-initial.time)} · Patient clock running</p>
          <p role="status">{p.message}</p>
          {free && <p>Model pressure · {physiology(p).pressure} {p.pulse && !p.cpr && "mmHg"} · Free practice only</p>}
          <p>{p.nibpAt!=null?"Cuff "+p.nibp+" mmHg · "+clock(p.time-p.nibpAt)+" ago"+(p.nibpStale?" · Repeat after change":""):"No current cuff pressure"}</p>
          <div className={s.row}>{key("bp",p.bpAt?"Cuff "+count(p.bpAt):"Cycle NIBP")}{key("pulse")}{key("assess")}</div>
          <h3>Line and infusions</h3>
          {supportStatus(p).map((entry,i)=><p key={i}>{entry}</p>)}
          <div className={s.row}>{key("iv")}{key("io")}{key("checkLine")}{key("consult")}</div>
          {menu.filter(x=>x.group==="support" && !["iv","io","checkLine"].includes(x.id)).map(x=>key(x.id))}
          {p.shockReview && <section className={s.careEntry}><h3>Last discharge</h3><p>{p.shockReview}</p></section>}
          {medicationStatus(p).slice().reverse().map((m,i)=>
            <section key={i} className={s.careEntry} data-risk={free && m.risk}>
              <strong>{m.label} · {m.phase} · {clock(m.elapsed)}</strong><p>{m.observation}</p>
              {m.running && m.id!=="oxygen" && key("stopInfusion")}
            </section>)}
          {free && <>
            <h3>Observe a later response</h3>
            <p>The live sweep restarts at the new time. Check circulation again.</p>
            <div className={s.row}>{[10,60].map(t=><button key={t} disabled={!canSkip(p)} onClick={()=>replay(t)}>Advance {t} s</button>)}</div>
            <h3>New patient · Same initial rhythm</h3>
            <p>Current variation {p.seed}. Restarting clears all treatment and monitoring history.</p>
            <select aria-label="Patient variation" value={variation} onChange={e=>setVariation(+e.target.value)}>
              <option value={0}>Random variation</option>
              {[1001,1002,1003,1004,1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Variation {n}</option>)}
            </select>
            <button disabled={!!p.effect || p.charge!=="off"} onClick={()=>replay()}>Restart with new patient</button>
          </>}
          <h3>Recent events</h3>
          {p.events.slice(-20).reverse().map((e,i)=><p key={i}>{clock(Math.max(0,e.at-initial.time))} · {e.label}</p>)}
        </div> : pending && <div className={s.stack}>
          {pending==="shock" ? <p>{p.sync ? "Check every R-wave marker. A marker on T risks VF. Sedate when feasible. " : "Unsynchronized. "}Confirm everyone is clear.</p> : <>
            <h3>{menu.find(x=>x.id===pending)?.label}</h3>
            <p>{supportWarning(p,pending) || medicationWarning(p,pending)}</p>
            <div className={s.careEntry} data-risk={held}>
              <strong>{held?"Held · Nothing given":"Ready for your decision"}</strong>
              <p role="status">{p.message}</p>
            </div>
            {needsLine && <>
              <p>{p.support.access==="none"?"Establish access before administration.":"Verify site and patency before administration."}</p>
              <div className={s.row}>{key("iv",undefined,undefined,true)}{key("io",undefined,undefined,true)}{key("checkLine",undefined,undefined,true)}</div>
            </>}
            {pending==="calcium" && awaitingOrder && <p>{calciumOrderAvailable(p)?"Request the available lab result and an order.":"No active calcium order."}</p>}
            {((pending==="calcium" && calciumOrderAvailable(p)) || (pressor && !p.support.order)) &&
              key("consult",pending==="calcium"?"Request lab & order":"Request pressor order",undefined,true)}
            {pressor && !p.support.order && <p>Assess perfusion and cycle NIBP. A pressor requires a current order.</p>}
          </>}
          <button className={pending === "shock" ? s.shock : s.go}
            disabled={paused || held || !menu.some(x=>x.id===pending && !x.disabled)} onClick={() => send(pending)}>
            {pending === "shock" ? <><Zap size={18}/>Clear · deliver {p.energy} J</> : "Confirm · "+menu.find(x => x.id === pending)?.label}</button>
          <button onClick={dismiss}>Cancel</button>
        </div>}
    </Layer>}
  </main>;
}
