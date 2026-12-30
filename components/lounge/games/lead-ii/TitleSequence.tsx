import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, Power, RotateCcw } from "lucide-react";
import { DEFAULT_ARTIFACT } from "@/lib/lounge/games/lead-ii/ecg/artifacts";
import { DEFAULT_SAMPLE_RATE_HZ as hz } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { simulateMonitorWindow } from "@/lib/lounge/games/lead-ii/ecg/monitorInterventions";
import { isBeepableQrsEvent } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { resolveHrFor } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import { SETTINGS } from "@/lib/lounge/games/lead-ii/clinical";
import { beep, charge, discharge, stopAudio, unlockAudio } from "./MonitorAudio";
import Crest from "./Crest";
import Sound from "./Sound";
import { revealAt } from "./titleTiming";
import s from "./Opening.module.css";

const onset = SETTINGS.chargeSec;
const end = onset + 2.49;

// Title artwork uses a single authored cut of the real engine. Its duration
// is cinematic. Only the instrument in Console is measurement-calibrated.
function titleSignal() {
  return simulateMonitorWindow({
    rhythmId:"vent.vfib", heartRate:0, sampleRateHz:hz, artifact:DEFAULT_ARTIFACT, variantSeed:23,
  },0,end + 0.1,{
    kind:"defib-conversion", startSec:onset,
    postRhythmId:"sinus.normal", postHeartRate:resolveHrFor("sinus.normal",NaN),
  }).signal!;
}

type Phase = "ready"|"charging"|"shock"|"return"|"hold";

export default function TitleSequence({ enter }: { enter(): void }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [take, replay] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const artwork = useRef<HTMLImageElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const signal = useRef<ReturnType<typeof titleSignal> | null>(null);
  const running = useRef(false);
  const begun = useRef(0);
  const reducedMotion = useRef(false);

  function power() {
    if (running.current || !loaded) return;
    unlockAudio();
    begun.current = performance.now();
    running.current = true;
    if (reducedMotion.current) {
      setPhase("hold");
      running.current = false;
    } else {
      charge(onset);
      setPhase("charging");
    }
    replay(t => t+1);
  }

  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d")!;
    const source = signal.current ??= titleSignal();
    const beats = source.events.filter(isBeepableQrsEvent).map(e => e.tSec).slice(0,2);
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, head = 0, position = 0, fired = false, beat = 0;
    let w = 0, h = 0;
    function draw(t:number) {
      if (t >= onset) {
        const edge = (100 * revealAt(t,onset,beats)).toFixed(2) + "%";
        artwork.current?.style.setProperty("--edge",edge);
      }
      if (!w || !h) return;
      ctx.clearRect(0,0,w,h);
      // Sweep the charge onto the left half of the screen and leave the
      // conversion spike in the center of the frozen title.
      const center = h * 0.53;
      const k = w / end;
      const point = Math.min(end, t);
      const xEnd = point*k;
      const stroke = ctx.createLinearGradient(0,0,w,0);
      const pivot = onset / end;
      stroke.addColorStop(0,"#ff333f");
      stroke.addColorStop(pivot-.02,"#ff6451");
      stroke.addColorStop(pivot,"#fff");
      stroke.addColorStop(pivot+.028,"#70ffb8");
      stroke.addColorStop(1,"#37efaf");
      ctx.beginPath();
      const last = Math.floor(point*hz);
      for (let i = 0; i <= last; i++) {
        const sample = source.points[i];
        const y = center - h * .43 * Math.tanh(sample.mv * (sample.t < onset ? 1.65 : .82));
        ctx.lineTo(sample.t*k, y);
      }
      ctx.strokeStyle="#000d18"; ctx.lineWidth=6; ctx.stroke();
      ctx.strokeStyle=stroke;
      ctx.shadowColor=point < onset ? "#ff2933" : "#21ffa9";
      ctx.shadowBlur=11; ctx.lineWidth=2.4; ctx.stroke();
      ctx.shadowBlur=0; ctx.lineWidth=1.65; ctx.stroke();
      if (point < end) {
        ctx.beginPath();
        const lastMv = source.points[last]?.mv ?? 0;
        ctx.arc(xEnd,center-h*.43*Math.tanh(lastMv*(point < onset ? 1.65 : .82)),3,0,2*Math.PI);
        ctx.fillStyle="#fff"; ctx.fill();
      }
    }
    function resize() {
      const ratio = Math.min(window.devicePixelRatio, 3);
      w = element.clientWidth; h = element.clientHeight;
      element.width=Math.round(w*ratio); element.height=Math.round(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.lineCap="round"; ctx.lineJoin="round";
      draw(position);
    }
    function hold() {
      running.current = false;
      position = end;
      cancelAnimationFrame(raf);
      draw(end); setPhase("hold");
    }
    function interrupt() {
      stopAudio();
      if (running.current) hold();
    }
    function motion() {
      reducedMotion.current = pref.matches;
      if (pref.matches) interrupt();
    }
    function frame(now:number) {
      const t = Math.max(0,(now-begun.current)/1000);
      position=t;
      if (t >= end) { hold(); return; }
      if (t >= onset && !fired) {
        fired = true;
        discharge(); setPhase("shock");
      }
      if (t > onset+.32 && head <= onset+.32) setPhase("return");
      while (beat < beats.length && beats[beat] < t+.08) {
        if (beats[beat] >= t-.04) beep(undefined,beats[beat]-t);
        beat++;
      }
      if (progress.current) progress.current.style.transform="scaleX("+Math.min(1,t/onset)+")";
      head=t;
      draw(t);
      raf=requestAnimationFrame(frame);
    }
    motion();
    position = pref.matches ? end : running.current ? 0 : onset-.01;
    const ro = new ResizeObserver(resize);
    ro.observe(element);
    resize();
    if (running.current) raf=requestAnimationFrame(frame);
    window.addEventListener("blur",interrupt);
    window.addEventListener("lead-ii-audio-interruption",interrupt);
    window.addEventListener("pagehide",interrupt);
    document.addEventListener("visibilitychange",interrupt);
    pref.addEventListener("change",motion);
    return () => {
      ro.disconnect(); cancelAnimationFrame(raf);
      window.removeEventListener("blur",interrupt);
      window.removeEventListener("lead-ii-audio-interruption",interrupt);
      window.removeEventListener("pagehide",interrupt);
      document.removeEventListener("visibilitychange",interrupt);
      pref.removeEventListener("change",motion);
    };
  }, [take]);

  const revealed = phase === "shock" || phase === "return" || phase === "hold";
  return <section className={s.scene} data-revealed={revealed} data-phase={phase} aria-label="Lead II by Ten Eight opening">
    <div className={s.byline}>Lead II <span>by Ten Eight</span></div>
    <div className={s.top}>{revealed && <Crest/>}<Sound/><button onClick={enter}>Skip</button></div>
    <div className={s.art} aria-hidden={revealed}>
      <div className={s.credit}>Millstadt EMS presents</div>
      <div className={s.brand}>
        <Image src="/images/millstadt-ems/logo.png" alt="Millstadt EMS" width={1417} height={1417} unoptimized priority/>
      </div>
      <canvas ref={canvas} className={s.trace} aria-hidden="true"/>

    </div>
    <div className={s.title} aria-hidden={revealed}>
      <h1>LEAD <em>II</em></h1>
      <p>Cardiac monitor simulator</p>
    </div>
    <div className={s.poster} aria-hidden={!revealed}>
      <Image ref={artwork} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} src="/lounge/games/lead-ii-pads.png"
        width={1536} height={1024} unoptimized priority alt="Lead II by Ten Eight · Millstadt EMS"/>
    </div>
    <div className={s.flash} aria-hidden="true"/>
    <div className={s.launch}>
      {phase === "ready" ? <button disabled={!loaded && !failed} onClick={failed ? enter : power}><Power size={19}/>{failed ? "Continue" : loaded ? "Power on" : "Loading…"}</button> :
        phase === "hold" ? <><button onClick={enter}><Play size={18} fill="currentColor"/>Start</button>
          <button className={s.replay} onClick={power} aria-label="Replay opening"><RotateCcw size={16}/></button></> :
        <div className={s.meter} role="status">
          {phase === "charging" ? "Charging" : phase === "shock" ? "Shock" : "Signal restored"}
          <div><div ref={progress}/></div>
        </div>}
    </div>
    <small>Training simulation only. Not a medical device or a substitute for protocol.</small>
  </section>;
}
