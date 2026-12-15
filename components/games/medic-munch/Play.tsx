"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pause, Volume2, VolumeX } from "lucide-react";
import { step, type Dir } from "@/lib/games/medic-munch/engine";
import Brand from "./Brand";
import { script as s, fullTitle, lines, names, comeback } from "@/lib/games/medic-munch/copy";
import type { Gamepads, PadUI } from "./gamepads";
import { steer } from "./controls";
import { display, type Rival } from "./display";
import type { Sound } from "./sound";
import type { Locker, Run } from "./device";
import styles from "./game.module.css";

type Props = {
  reader:Gamepads; pad:PadUI;
  run:Run; box:Locker; sound:Sound; blocked:boolean; muted:boolean; resuming:boolean;
  rivals:Rival[]; best:number; onStop:(over:boolean)=>void; onMute:()=>void;
};

export function AudioButton({muted,blocked,onMute}:Pick<Props,"muted"|"blocked"|"onMute">) {
  return <button type="button" onClick={onMute}>
    {muted || blocked?<VolumeX size={19}/>:<Volume2 size={19}/>}
    {muted?s.unmute:blocked?s.retrySound:s.mute}
  </button>;
}

export function Play({reader,pad,run,box,sound,blocked,muted,resuming,rivals,best,onStop,onMute}:Props) {
  const stage=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const mute=useEffectEvent(onMute);
  const stop=useEffectEvent(onStop);
  const blockedAudio=useEffectEvent(()=>blocked);
  const standings=useEffectEvent(()=>({rivals,best}));
  const [announcement,announce]=useState("");
  useEffect(()=>{
    const el=stage.current!;
    const draw=display(canvas.current!);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const game=run.game;
    let raf=0, prev=0, elapsed=0, countdown=resuming?180:0;
    let dir:Dir|undefined, skip=false, done=false;
    const root=document.documentElement;
    const old=[root.style.overflow,root.style.overscrollBehavior,document.body.style.overflow];
    root.style.overflow=document.body.style.overflow="hidden";
    root.style.overscrollBehavior="none";
    el.focus({preventScroll:true});
    function leave() {
      if(done) return;
      done=true;
      sound.silence();
      if(game.phase!=="over") box.checkpoint(run);
      stop(game.phase==="over");
    }
    function hide() { if(document.hidden) leave(); }
    function focusButtons(e:KeyboardEvent) {
      if(e.key!=="Tab") return;
      const buttons=el.querySelectorAll("button");
      e.preventDefault();
      const [pause,audio]=buttons;
      if(document.activeElement===pause) audio.focus();
      else if(document.activeElement===audio || !e.shiftKey) pause.focus();
      else audio.focus();
    }
    const recover=()=>sound.wake();
    const tap=()=>{if(!countdown) skip=true;};
    function confirm() {
      if(!countdown && ["ready","caught","clear","scene"].includes(game.phase)) tap();
      else leave();
    }
    const release=steer(el,d=>{dir=d;},tap,leave,()=>mute(),recover,confirm);
    el.addEventListener("keydown",focusButtons);
    window.addEventListener("blur",leave);
    window.addEventListener("pagehide",leave);
    document.addEventListener("visibilitychange",hide);
    function frame(ms:number) {
      if(done) return;
      const input=reader.poll(true);
      if(input.action==="lost" || input.action==="start" || input.action==="back") return leave();
      if(input.action==="confirm") confirm();
      if(done) return;
      if(input.action==="mute") mute();
      if(input.turn) {
        if(!blockedAudio()) sound.wake();
        dir=input.turn;
      }
      const delta=ms-prev;
      prev=ms;
      // Keep fractional ticks at high refresh rates. A long interruption
      // drops wall time, never plays a backlog of unsafe turns.
      elapsed+=delta>50?1000/60:delta;
      let dirty=false;
      while(elapsed>=1000/60-0.0001) {
        elapsed-=1000/60;
        dirty=true;
        if(countdown) {
          if(countdown%60===0) announce(String(countdown/60));
          countdown--;
          continue;
        }
        step(game,dir,skip);
        skip=false;dir=undefined;
        sound.tick(game);
        if(game.phase==="over"){leave();return;}
        if(game.events.includes("caught") && game.heldBy) {
          // Rotate separately for each character. Save the index alongside the
          // run so a pause or the final results never changes the punchline.
          const who=game.heldBy;
          const key="line:"+who;
          const last=Number(box.get(key));
          const n=Number.isSafeInteger(last) && last>=0 ? last%lines[who].length : 0;
          run.quip=n;
          box.set(key,String((n+1)%lines[who].length));
          const answer=comeback(who,n);
          announce([names[who],lines[who][n],answer && s.medic,answer].filter(Boolean).join(" "));
        } else if(game.phase!=="caught" && (game.ticks%180===1 || game.events.includes("gulp"))) {
          announce([s.level,game.level,s.score,game.score,s.lives,game.lives].join(" "));
        }
        if(game.ticks%60===0 || game.events.includes("caught")) box.checkpoint(run);
      }
      if(dirty) {
        const board=standings();
        draw(game,board.rivals,board.best,reduced.matches,Math.ceil(countdown/60),run.quip);
      }
      raf=requestAnimationFrame(frame);
    }
    if(document.hidden) leave();
    else raf=requestAnimationFrame(frame);
    return ()=>{
      cancelAnimationFrame(raf);
      release();
      el.removeEventListener("keydown",focusButtons);
      window.removeEventListener("blur",leave);
      window.removeEventListener("pagehide",leave);
      document.removeEventListener("visibilitychange",hide);
      if(!done) box.checkpoint(run);
      [root.style.overflow,root.style.overscrollBehavior,document.body.style.overflow]=old;
    };
  },[box,run,sound,resuming,reader]);
  return <div className={styles.stage} ref={stage} tabIndex={-1} role="dialog" aria-modal="true" aria-label={fullTitle}>
    <div className={styles.actions}>
      <button type="button" onClick={()=>onStop(false)}><Pause fill="currentColor" size={18}/> {s.pause}</button>
      <Brand/>
      <AudioButton blocked={blocked} muted={muted} onMute={onMute}/>
    </div>
    <canvas ref={canvas} width={672} height={864} aria-label={s.how+" "+s.steer+" "+s.keys+" "+s.remote+" "+s.controllerHelp.ready}/>
    <div className={styles.hint}>
      {pad.status==="custom"?s.customHint:pad.status==="ready"?s.padHint:
        <><span>{s.touch}</span><span>{s.keyboard}</span></>}
    </div>
    <span className={styles.sr} role="status">{announcement}</span>
  </div>;
}
