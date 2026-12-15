"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, Play as Start } from "lucide-react";
import { newGame } from "@/lib/lounge/games/medic-munch/engine";
import { cast } from "@/lib/lounge/games/medic-munch/rules";
import Brand from "./Brand";
import { fullTitle, presents, names, lines, script as s } from "@/lib/lounge/games/medic-munch/copy";
import { marquee, lineup, end } from "./marquee";
import { display } from "./display";
import { AudioButton, Play } from "./Play";
import { Sound } from "./sound";
import { Locker, leaderboard, post, type Board, type Period, type Run } from "./device";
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
    else display(canvas.current!)(g,[],previous,true);
  },[g,person,over,previous]);
  if(!over || !person) return <>
    <h2>{s.paused}</h2><p>{s.level} {g.level} · {s.score} {g.score} · {s.lives} {g.lives}</p>
    <canvas aria-hidden ref={canvas} className={styles.preview} width={672} height={864} />
  </>;
  return <>
    <h2 className={styles.sr}>{s.thanks} {names[person]}. {s.level} {g.level}. {s.score} {g.score}.</h2>
    <canvas aria-hidden ref={canvas} width={720} height={252} />
    <p className={styles.quote}>“{lines[person][(g.score/10+g.ticks)%lines[person].length]}”</p>
    <p>{g.score>previous?s.newBest:previous===g.score?s.tied:(previous-g.score)+" "+s.short}</p>
  </>;
}

type Screen="title"|"paused"|"playing"|"over";
type Props={owner:string;firstName:string;isAdmin:boolean};

export default function MedicMunch({owner,firstName,isAdmin}:Props) {
  const [box]=useState(()=>new Locker(owner));
  const [sound]=useState(()=>new Sound());
  const [screen,show]=useState<Screen>("title");
  const [loaded,load]=useState(false);
  const [run,setRun]=useState<Run|null>(null);
  const [resuming,resume]=useState(false);
  const [muted,setMuted]=useState(false);
  const [classic,setClassic]=useState(false);
  const [period,setPeriod]=useState<Period>("week");
  const [boards,setBoards]=useState<Record<Period,Board|null>>({week:null,all:null});
  const [offline,setOffline]=useState(false);
  const [previous,setPrevious]=useState(0);
  const [name,setName]=useState("");
  const [draft,setDraft]=useState(firstName);
  const [editing,edit]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,notify]=useState("");
  const [warning,warn]=useState("");
  const [variant,cycle]=useState(0);
  const lock=useRef<null|(()=>void)>(null);
  const seq=useRef<symbol|null>(null);
  const starting=useRef(false);
  const panel=useRef<HTMLDivElement>(null);
  const board=boards[period];

  const refresh=useCallback(async()=>{
    const id=Symbol();
    seq.current=id;
    const [week,all]=await Promise.all([leaderboard(owner,"week"),leaderboard(owner,"all")]);
    if(seq.current!==id) return;
    const profile=all??week;
    setOffline(!profile);
    setBoards({week,all});
    if(profile) {
      setName(profile.myName??"");
      box.set("name",profile.myName);
      setDraft(profile.myName||profile.suggestion||firstName);
      if(!profile.myName && box.pending().length) edit(true);
      if(profile.myName && !box.pending().length) notify("");
    }
  },[owner,firstName,box]);

  const retry=useCallback(async()=>{
    if(box.pending().length) {
      const reply=await box.drain();
      if(reply.error==="name") {
        edit(true);
        setName("");
        setDraft(reply.suggestion||firstName);
      }
      notify(reply.ok?"":reply.error==="invalid"?s.check:s.pending);
    }
    await refresh();
  },[box,firstName,refresh]);

  useEffect(()=>{
    const saved=box.snapshot();
    if(saved){setRun(saved);show("paused");}
    const quiet=box.get("mute")==="1";
    setMuted(quiet);
    sound.mute(quiet);
    setClassic(box.get("crew")==="1");
    setName(box.get("name")||"");
    setPrevious(Number(box.get("best"))||0);
    load(true);
    void retry();
    function back(e:PageTransitionEvent){if(e.persisted) void retry();}
    window.addEventListener("online",retry);
    window.addEventListener("pageshow",back);
    return ()=>{
      seq.current=null;
      lock.current?.();
      sound.dispose();
      window.removeEventListener("online",retry);
      window.removeEventListener("pageshow",back);
    };
  },[box,sound,retry]);

  useEffect(()=>{
    if(screen!=="paused" && screen!=="over") return;
    // Re-anchor after rotation, including a switch back from a short landscape
    // viewport. The sticky mobile lounge bar remains above the entire cabinet.
    const rotation=matchMedia("(orientation: landscape)");
    const align=()=>panel.current?.scrollIntoView({block:"start",behavior:"instant"});
    rotation.addEventListener("change",align);
    return ()=>rotation.removeEventListener("change",align);
  },[screen]);

  function toggle() {
    sound.mute(!muted);
    if(muted) sound.wake();
    setMuted(!muted);
    box.set("mute",muted?"0":"1");
  }

  async function start() {
    if(!loaded || starting.current || lock.current) return;
    starting.current=true;
    sound.wake();
    const release=await box.claim().catch(()=>null);
    starting.current=false;
    if(!release){warn(s.otherTab);return;}
    if(document.hidden || !panel.current){release();return;}
    lock.current=release;
    // Read after claiming the exclusive lease. Another tab may have advanced
    // or finished this shift while the title screen was open.
    const saved=box.snapshot();
    if(!saved && screen==="paused" && !box.failed) {
      release();lock.current=null;show("title");setRun(null);return;
    }
    const current=saved??(screen==="paused"?run:null);
    const next=current || {id:crypto.randomUUID(), game:newGame(1,classic)};
    box.checkpoint(next);
    setPrevious(Math.max(Number(box.get("best"))||0,boards.all?.myBest??0));
    setRun(next);
    warn("");
    resume(!!current);
    if(!current) sound.opening();
    show("playing");
  }

  function stop(over:boolean) {
    if(!run || !lock.current) return;
    sound.silence();
    if(over) {
      box.finish(run);
      if(!name) {
        edit(true);
        setDraft(boards.all?.suggestion||boards.week?.suggestion||firstName);
      } else void retry();
      cycle(n=>n+1);
    } else box.checkpoint(run);
    lock.current();
    lock.current=null;
    show(over?"over":"paused");
    requestAnimationFrame(()=>panel.current?.scrollIntoView({block:"start",behavior:"instant"}));
  }

  useEffect(()=>{
    if(screen==="playing" || (editing && screen!=="paused")) return;
    function key(e:KeyboardEvent) {
      if(e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if(e.key.toLowerCase()==="m") toggle();
      else if((screen==="paused" && ["p","P","Escape"].includes(e.key)) ||
        (e.key==="Enter" && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement))) {
        e.preventDefault();void start();
      }
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  });

  async function change(reset?:string) {
    if(busy) return;
    setBusy(true);warn("");
    const reply=await post(owner,reset?{reset}:{name:draft});
    if(reply.ok) {
      seq.current=null;
      if(!reset) {
        const accepted=reply.name||draft;
        setName(accepted);
        box.set("name",accepted);
        edit(false);
      } else warn(s.resetDone);
      await retry();
    } else {
      warn(reply.error==="limited"?s.later:reply.error==="name"?s.reject:s.unavailable);
      if(reply.suggestion && !reset) setDraft(reply.suggestion);
    }
    setBusy(false);
  }

  if(screen==="playing" && run) {
    return createPortal(<Play run={run} box={box} sound={sound} muted={muted} resuming={resuming}
      rivals={boards.week?.scores??[]} best={previous} onStop={stop} onMute={toggle}/>,document.body);
  }

  return <div className={styles.lobby} ref={panel}>
    <header className={styles.nav}>
        <a href="/lounge/games"><ChevronLeft size={16}/>{s.arcade}</a>
        <div className={styles.signature}><Brand />{screen==="title" && <span>{presents}</span>}</div>
        <AudioButton muted={muted} onMute={toggle}/>
    </header>
    <section className={styles.cabinet}>
      {screen==="title" || !run ? <Intro variant={variant}/> : <Status run={run} previous={previous}/>}
      <div className={styles.pad}>
        {screen==="paused" && !box.failed && <small>{s.waiting}</small>}
        {editing && screen!=="paused" && <form onSubmit={e=>{e.preventDefault();void change();}}>
          <label htmlFor="munchName">{s.choose}</label>
          <div className={styles.row}>
            <input id="munchName" value={draft} required aria-label={s.label} aria-describedby="munch-hint"
              onChange={e=>setDraft(e.target.value)} autoComplete="off" spellCheck={false} />
            <button disabled={busy}>{busy?s.busy:s.save}</button>
          </div>
          <small id="munch-hint">{s.hint}</small>
          {name && <button type="button" onClick={()=>{edit(false);warn("");}}>{s.cancel}</button>}
        </form>}
        <div role="status">{[warning,message,loaded && box.failed?s.noStorage:""].filter(Boolean).join(" ")}</div>
        <button className={styles.start} disabled={!loaded || busy} onClick={start}>
          <Start size={22} fill="currentColor" />{screen==="paused"?s.resume:screen==="over"?s.retry:s.start}
        </button>
        {screen==="over" && <button onClick={()=>show("title")}>{s.home}</button>}
        {screen==="title" && <>
          <p>{s.how}</p><p>{s.steer} {s.keys}</p>
          <label className={styles.crew}><input type="checkbox" checked={classic} onChange={e=>{
            setClassic(e.target.checked);box.set("crew",e.target.checked?"1":"0");
          }}/>{s.crew}</label>
        </>}
      </div>
    </section>
    <aside className={styles.scores}>
      <h2>{s.board}</h2>
      <div className={styles.tabs}>{(["week","all"] as const).map(p=>
        <button key={p} aria-pressed={period===p} onClick={()=>setPeriod(p)}>{s[p]}</button>)}</div>
      <div className={styles.identity}>
        <span>{name && <strong>{name} · </strong>}{s.record} {board?.myBest??"—"}</span>
        {screen!=="paused" && <button onClick={()=>{
          setDraft(name||board?.suggestion||firstName);edit(true);warn("");
          requestAnimationFrame(()=>document.getElementById("munchName")?.focus());
        }}>{s.edit}</button>}
      </div>
      {!board?<p>{offline?s.unavailable:s.loading}</p>:!board.scores.length?<p>{s.empty}</p>:
        <ol>{board.scores.map((row,i)=><li key={row.name} data-own={row.me}>
          <span>{i+1}</span>
          <div><strong>{row.name}{row.me?" · "+s.you:""}</strong>
            <small>{s.level} {row.level}, {s.thanks.toLowerCase()} {names[row.heldBy]}</small>
            {isAdmin && row.playerId && <div className={styles.reset}>{row.realName}
              <button disabled={busy} onClick={()=>change(row.playerId)}>{s.reset}</button>
            </div>}
          </div>
          <b>{row.score}</b>
        </li>)}</ol>}
    </aside>
  </div>;
}
