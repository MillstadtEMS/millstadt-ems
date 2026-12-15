"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, Gamepad2, Play as Start, Volume2 } from "lucide-react";
import { newGame } from "@/lib/games/medic-munch/engine";
import { cast } from "@/lib/games/medic-munch/rules";
import Brand from "./Brand";
import { fullTitle, presents, names, lines, callsigns, comeback, script as s } from "@/lib/games/medic-munch/copy";
import { marquee, lineup, end } from "./marquee";
import { display } from "./display";
import { AudioButton, Play } from "./Play";
import { Gamepads, type PadUI } from "./gamepads";
import { remoteAction } from "./controls";
import { Sound } from "./sound";
import { Locker, type Board, type Period, type Run } from "./device";
import styles from "./game.module.css";

function Intro({variant}:{variant:number}) {
  const art=useRef<HTMLCanvasElement>(null);
  const people=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const c=art.current!.getContext("2d")!;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=6;
    marquee(c,frame);
    lineup(people.current!.getContext("2d")!,variant);
    const id=setInterval(()=>{
      if(!reduced.matches && !document.hidden) marquee(c,frame+=5);
    },100);
    return ()=>clearInterval(id);
  },[variant]);
  return <>
    <h1 className={styles.sr}>{fullTitle}</h1>
    <canvas width={720} height={404} aria-hidden ref={art} />
    <canvas className={styles.lineup} width={720} height={384} ref={people} role="img"
      aria-label={cast(1).map(p=>names[p]+". "+lines[p][variant%lines[p].length]).join(" ")} />
  </>;
}

function Status({run,previous}:{run:Run;previous:number}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const g=run.game, person=g.heldBy;
  const over=g.phase==="over";
  useEffect(()=>{
    if(over && person) end(canvas.current!.getContext("2d")!,person,g.score,g.level);
    else display(canvas.current!)(g,[],previous,true,0,run.quip);
  },[g,person,over,previous,run.quip]);
  if(!over || !person) return <>
    <h2>{s.paused}</h2><p>{s.level} {g.level} · {s.score} {g.score} · {s.lives} {g.lives}</p>
    <canvas aria-hidden ref={canvas} className={styles.preview} width={672} height={864} />
  </>;
  const index=(run.quip??0)%lines[person].length;
  const answer=comeback(person,index);
  return <>
    <h2 className={styles.sr}>{s.thanks} {names[person]}. {s.level} {g.level}. {s.score} {g.score}.</h2>
    <canvas aria-hidden ref={canvas} width={720} height={220} />
    <p className={styles.quote}>“{lines[person][index]}”</p>
    {answer && <p className={styles.reply}><b>{s.medic}</b> “{answer}”</p>}
    <p>{g.score>previous?s.newBest:previous===g.score?s.tied:(previous-g.score)+" "+s.short}</p>
  </>;
}

function ControllerPanel({reader,ui}:{reader:Gamepads;ui:PadUI}) {
  const {status,step,release}=ui;
  const connected=status==="ready" || status==="custom";
  return <section className={styles.controller}>
    <div className={styles.row}>
      <h2><Gamepad2 size={21} aria-hidden/>{s.controller}</h2>
      {connected && <strong>{status==="custom"?s.mapped:s.connected}</strong>}
    </div>
    <div role="status" aria-live="polite">
      {step!==undefined ? <>
        <small>{s.setupStep} {step+1} / {s.setupMoves.length}</small>
        <p className={styles.prompt}>{release?s.release:s.setupMoves[step]}</p>
      </> : <p>{s.controllerHelp[status]}</p>}
    </div>
    {step!==undefined ? <button onClick={()=>reader.cancel()}>{s.cancel}</button> : <>
      <p>{s.remote}</p>
      {connected && <>
        <small>{s.rest}</small>
        <div className={styles.row}>
          <button onClick={()=>reader.configure()}>{s.configure}</button>
          {status==="custom" && <button onClick={()=>reader.cancel(true)}>{s.defaults}</button>}
        </div>
      </>}
    </>}
  </section>;
}

type Screen="title"|"paused"|"playing"|"over";
export default function MedicMunch() {
  const [box]=useState(()=>new Locker());
  const [pad,setPad]=useState<PadUI>({status:"waiting"});
  const [reader]=useState(()=>new Gamepads(box,setPad));
  const [blocked,setBlocked]=useState(false);
  const [sound]=useState(()=>new Sound(setBlocked));
  const [screen,show]=useState<Screen>("title");
  const [loaded,load]=useState(false);
  const [run,setRun]=useState<Run|null>(null);
  const [resuming,resume]=useState(false);
  const [muted,setMuted]=useState(false);
  const [classic,setClassic]=useState(false);
  const [period,setPeriod]=useState<Period>("week");
  const [boards,setBoards]=useState<Record<Period,Board>|null>(null);
  const [previous,setPrevious]=useState(0);
  const [name,setName]=useState(callsigns[0]);
  const [warning,warn]=useState("");
  const [variant,cycle]=useState(0);
  const lock=useRef<null|(()=>void)>(null);
  const starting=useRef(false);
  const panel=useRef<HTMLDivElement>(null);
  const board=boards?.[period];

  useEffect(()=>{
    const saved=box.snapshot();
    if(saved){setRun(saved);show("paused");}
    const quiet=box.get("mute")==="1";
    const selected=saved?.name??box.get("name")??callsigns[0];
    const records=box.boards(selected);
    setName(selected);
    setBoards(records);
    setPrevious(records.all.myBest);
    setMuted(quiet);
    sound.mute(quiet);
    setClassic(box.get("crew")==="1");
    load(true);
    return ()=>{
      lock.current?.();
      sound.dispose();
    };
  },[box,sound]);

  useEffect(()=>{
    if(screen==="playing") return;
    const refresh=()=>setBoards(box.boards(name));
    window.addEventListener("focus",refresh);
    window.addEventListener("storage",refresh);
    const interval=setInterval(refresh,60000);
    return ()=>{
      window.removeEventListener("focus",refresh);
      window.removeEventListener("storage",refresh);
      clearInterval(interval);
    };
  },[box,name,screen]);

  useEffect(()=>{
    if(screen!=="paused" && screen!=="over") return;
    const rotation=matchMedia("(orientation: landscape)");
    const align=()=>window.scrollTo({top:0,behavior:"instant"});
    align();
    rotation.addEventListener("change",align);
    return ()=>rotation.removeEventListener("change",align);
  },[screen]);

  function enableSound() {
    sound.mute(false);
    sound.preview();
    setMuted(false);
    box.set("mute","0");
  }

  function toggle() {
    if(muted || blocked) { enableSound(); return; }
    sound.mute(true);
    setMuted(true);
    box.set("mute","1");
  }

  async function start() {
    if(!loaded || pad.step!==undefined || starting.current || lock.current) return;
    starting.current=true;
    // Start the actual audio in the click/keypress, before the async tab lock.
    if(screen==="paused") sound.preview();
    else { sound.wake(); sound.opening(); }
    const release=await box.claim().catch(()=>null);
    starting.current=false;
    if(!release){sound.silence();warn(s.otherTab);return;}
    if(document.hidden || !panel.current){sound.silence();release();return;}
    // Re-read after acquiring the lock. A different tab may have finished
    // or paused this run while this title screen was open.
    const saved=box.snapshot();
    if(!saved && screen==="paused" && !box.failed) {
      sound.silence();release();show("title");setRun(null);return;
    }
    lock.current=release;
    const current=saved??(screen==="paused"?run:null);
    const next=current || {id:crypto.randomUUID(),name,game:newGame(1,classic)};
    box.checkpoint(next);
    box.set("name",next.name);
    const records=box.boards(next.name);
    setName(next.name);
    setBoards(records);
    setPrevious(records.all.myBest);
    setRun(next);
    warn("");
    resume(!!current);
    show("playing");
  }

  function stop(over:boolean) {
    if(!run || !lock.current) return;
    sound.silence();
    if(over) {
      box.finish(run);
      cycle(n=>n+1);
    } else box.checkpoint(run);
    setBoards(box.boards(run.name));
    lock.current();
    lock.current=null;
    show(over?"over":"paused");
  }

  const menuInput=useEffectEvent((action:string)=>{
    if(screen==="playing") return false;
    if(pad.step!==undefined) {
      if(action==="back") reader.cancel();
      return true;
    }
    if(action==="confirm" || action==="start" ||
       (screen==="paused" && (action==="back" || action==="pause"))) void start();
    else if(action==="mute") toggle();
    else if(action==="back" && screen==="over") show("title");
    else return false;
    return true;
  });

  useEffect(()=>{
    const blur=()=>reader.blur();
    window.addEventListener("blur",blur);
    return ()=>window.removeEventListener("blur",blur);
  },[reader]);

  useEffect(()=>{
    if(!loaded || screen==="playing") return;
    function key(e:KeyboardEvent) {
      if(e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.defaultPrevented ||
          e.target instanceof HTMLSelectElement) return;
      const action=e.key?.toLowerCase()==="m"?"mute":remoteAction(e);
      if(action && menuInput(action)) e.preventDefault();
    }
    let id=0;
    function poll() {
      const input=reader.poll(false);
      if(input.action) menuInput(input.action);
      id=requestAnimationFrame(poll);
    }
    id=requestAnimationFrame(poll);
    window.addEventListener("keydown",key);
    return ()=>{
      cancelAnimationFrame(id);
      window.removeEventListener("keydown",key);
    };
  },[reader,loaded,screen]);

  if(screen==="playing" && run) {
    return createPortal(<Play reader={reader} pad={pad} run={run} box={box} sound={sound} blocked={blocked} muted={muted} resuming={resuming}
      rivals={boards?.week.scores??[]} best={previous} onStop={stop} onMute={toggle}/>,document.body);
  }

  return <div className={styles.lobby} ref={panel}>
    <header className={styles.nav}>
      <a href="/games"><ChevronLeft size={16}/>{s.arcade}</a>
      <div className={styles.signature}><Brand />{screen==="title" && <span>{presents}</span>}</div>
      <AudioButton blocked={blocked} muted={muted} onMute={toggle}/>
    </header>
    <section className={styles.cabinet}>
      {screen==="title" || !run ? <Intro variant={variant}/> : <Status run={run} previous={previous}/>}
      <div className={styles.pad}>
        {screen==="paused" && !box.failed && <small>{s.waiting}</small>}
        <div role="status">{[warning,loaded && box.failed?s.noStorage:""].filter(Boolean).join(" ")}</div>
        {(pad.status==="ready" || pad.status==="custom") && pad.step===undefined &&
          <small className={styles.padReady}><Gamepad2 size={17} aria-hidden/>
            {pad.status==="custom"?s.customStart:s.padStart}
          </small>}
        {pad.status==="lost" && screen==="paused" && <small>{s.controllerHelp.lost}</small>}
        <button className={styles.start} disabled={!loaded || pad.step!==undefined} onClick={start}>
          <Start size={22} fill="currentColor" />{screen==="paused"?s.resume:screen==="over"?s.retry:s.start}
        </button>
        {screen==="title" && !muted && !blocked && <button className={styles.listen} onClick={enableSound}>
          <Volume2 size={16} />{s.testSound}
        </button>}
        {screen==="over" && <button onClick={()=>show("title")}>{s.home}</button>}
        {screen==="title" && <>
          <label className={styles.row}>{s.label}
            <select value={name} disabled={!loaded} onChange={e=>{
              const selected=e.target.value;
              box.set("name",selected);
              setName(selected);
              setBoards(box.boards(selected));
            }}>
              {callsigns.map(label=><option key={label}>{label}</option>)}
            </select>
          </label>
          <p>{s.how}</p><p>{s.steer} {s.keys}</p>
          <label className={styles.crew}><input type="checkbox" checked={classic} onChange={e=>{
            setClassic(e.target.checked);box.set("crew",e.target.checked?"1":"0");
          }}/>{s.crew}</label>
        </>}
      </div>
    </section>
    <aside className={styles.rail}>
      <ControllerPanel reader={reader} ui={pad}/>
      <section className={styles.scores}>
        <h2>{s.board}</h2>
        <small>{s.local}</small>
        <div className={styles.tabs}>{(["week","all"] as const).map(p=>
          <button key={p} aria-pressed={period===p} onClick={()=>{setPeriod(p);setBoards(box.boards(name));}}>{s[p]}</button>)}</div>
        <div className={styles.identity}>
          <strong>{name}</strong><span>{s.record} {board?.myBest??"—"}</span>
        </div>
        {!board?<p>{s.loading}</p>:!board.scores.length?<p>{s.empty}</p>:
          <ol>{board.scores.map((row,i)=><li key={row.name} data-own={row.me}>
            <span>{i+1}</span>
            <div><strong>{row.name}{row.me?" · "+s.you:""}</strong>
              <small>{s.level} {row.level}, {s.thanks.toLowerCase()} {names[row.heldBy]}</small>
            </div>
            <b>{row.score}</b>
          </li>)}</ol>}
      </section>
    </aside>
  </div>;
}
