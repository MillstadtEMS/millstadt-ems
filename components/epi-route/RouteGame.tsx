"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowUpLeft, ArrowUpRight, ArrowRight, Gamepad2, ArrowLeft, BookOpen, ChevronRight, Pause, Play, Volume2, VolumeX, X, RotateCcw, Check } from "lucide-react";

import { STREETS } from "@/lib/epi-route/config";
import { createPad, type PadAction } from "./gamepad";
import { drive, read, save, type Dashboard, type Review } from "./drive";
import { RouteSound } from "./audio";
import { lessons, safety, words as w, districts, districtAt, rideLength } from "./words";
import { BoardButton } from "@/components/ems-arcade/BoardAccess";
import Poster from "./Poster";
import Report, { Landmark } from "./Report";
import s from "./RouteGame.module.css";

function Instructions(){
  return <div className={s.instructions}>
    <p>{w.touch}</p>
    <p>{w.keys} {w.shortcuts}</p>
    <p>{w.pad}</p>
    <p>{w.basics}</p>
  </div>
}

function RouteStrip({relaxed}:{relaxed:boolean}){
  return <div className={s.routeStrip}>
    <div className={s.distance}>
      <strong>{STREETS.length} streets · {rideLength(relaxed)}</strong>
      <span>Faster as you go</span>
    </div>
    <div className={s.neighborhoods}>
      {districts.map((name,zone)=>{
        const streets=STREETS.filter((_,i)=>districtAt(i)===zone);
        if(!streets.length)return null;
        return <div key={name} className={s.district} title={streets.map(street=>street.name).join(" · ")}>
          {zone>0&&<ChevronRight size={16} aria-hidden="true"/>}
          <Landmark zone={zone}/><span>{name}</span>
        </div>
      })}
    </div>
  </div>
}

function Cover({boards, play, practice, downtown, reduced, setReduced, best, muteButton, relaxed, slower, pad}:{
  boards:boolean;play:()=>void;practice:()=>void;downtown:()=>void;reduced:boolean;setReduced:()=>void;best:number;muteButton:React.ReactNode;relaxed:boolean;slower:()=>void;pad:boolean;
}){
  const [first,...rest]=w.name.split(" ");
  return <section className={s.home} data-snow-own-click="" aria-label={w.name}>
    <header className={s.top}>
      <Link href="/games"><ArrowLeft size={19}/>{w.arcade}</Link>
      <div>{muteButton}</div>
    </header>
    <div className={s.cover}>
      <div className={s.poster}>
        <Poster/>
        <h1 aria-label={w.name}><span>{first}</span><span>{rest.join(" ")}</span></h1>
      </div>
      <RouteStrip relaxed={relaxed}/>
      <div className={s.start}>
        <div>
          <p>{w.intro}</p>
          <small className={s.touch}>{w.touch}</small>
          <small className={s.keys}>{w.keys}</small>
          <small className={s.caution}>The throws, tumbles and instant recoveries are make-believe. <strong>Never throw real medicine.</strong></small>
        </div>
        <div className={s.actions}>
          <button className={s.play} data-play="" onClick={play}><Play fill="currentColor"/>{w.play}</button>
          <button className={s.slow} aria-pressed={relaxed} onClick={slower}><span className={s.check}>{relaxed&&<Check size={15}/>}</span>Slower ride</button>
          <button className={s.cityRide} onClick={downtown}>Try downtown <ArrowRight size={17}/></button>
          {best>0&&<small>{w.best} · {best.toLocaleString("en-US")}</small>}
        </div>
      </div>
      <p className={s.safety}><strong>{safety.slice(0,15)}</strong>{safety.slice(15)}</p>
    </div>
    <div className={s.padHelp}><Gamepad2 size={21}/><span>{pad?<strong>Controller connected. </strong>:null}{w.pad}</span></div>
    <nav className={s.secondary}>
      {boards&&<BoardButton game="epi-route"/>}
      <a href="#signs"><BookOpen size={17}/>{w.signs}</a>
      <button onClick={practice}><RotateCcw size={16}/>{w.practice}</button>
      <button aria-pressed={reduced} onClick={setReduced}><span className={s.check}>{reduced&&<Check size={15}/>}</span>{w.low}</button>
    </nav>
    <article className={s.guide} id="signs" tabIndex={-1}>
      <h2>{w.signs}</h2>
      <p>{w.clinic}</p>
      {lessons.map(([title,body])=><section key={title}><h3>{title}</h3><p>{body}</p></section>)}
      <p className={s.safety}>{safety}</p>
      <h3>Guidance behind the game</h3>
      <p>We used WHO guidance on emergency response, the World Allergy Organization’s criteria for recognizing anaphylaxis and FARE’s emergency care plan. This game cannot diagnose a reaction or replace training.</p>
      <div className={s.sources}>
        <a href="https://cdn.who.int/media/docs/default-source/medicines/pharmacovigilance/anaphylaxis-aefi.pdf" target="_blank" rel="noopener noreferrer">WHO guidance</a>
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7607509/" target="_blank" rel="noopener noreferrer">WAO criteria</a>
        <a href="https://www.foodallergy.org/sites/default/files/2025-08/ECP-FAAP_Plan_English_8_13_25.pdf" target="_blank" rel="noopener noreferrer">FARE care plan</a>
      </div>
      <h3>{w.controls}</h3>
      <Instructions/>
      <a href="#route"><ArrowLeft size={18}/>{w.more}</a>
    </article>
  </section>;
}

function Scores({dash}: {dash:Dashboard}){
  return <>
    <div className={s.stats}>
      <strong>{dash.practice?w.practice:dash.score.toLocaleString("en-US")}</strong>
      {!dash.practice&&<>
        <span><i className={s.pen}/>{dash.pens} <b>{w.pens}</b></span>
        <span>×{dash.streak} <b>{w.streak}</b></span>
      </>}
    </div>
    {!dash.practice&&<div className={s.sign} data-district={districtAt(dash.street)}>
      <b>{dash.street+1}/{STREETS.length}</b> <span className={s.streetName}>{STREETS[dash.street].name}</span>
      <span className={s.routeProgress} role="progressbar" aria-label="Streets covered"
        aria-valuemin={0} aria-valuemax={STREETS.length} aria-valuenow={Number((dash.street+dash.progress).toFixed(2))}
        aria-valuetext={`Street ${dash.street+1} of ${STREETS.length}, ${Math.round(dash.progress*100)}% complete`}>
        {STREETS.map((street,i)=><i key={street.name}><span style={{transform:`scaleX(${i<dash.street?1:i===dash.street?dash.progress:0})`}}/></i>)}
      </span>
    </div>}
    {dash.message&&<div className={s.message} role="status">{dash.message}</div>}
  </>
}

export default function RouteGame({boards}:{boards:boolean}){
  const prefs=useRef({muted:false,reduced:false,relaxed:false});
  const root=useRef<HTMLDivElement>(null);
  const [relaxed,setRelaxed]=useState(false);
  const [pad,setPad]=useState(false);
  const [audio]=useState(()=>new RouteSound());
  const [session,start]=useState<{tutorial:boolean;downtown:boolean}|null>(null);
  const [muted,setMuted]=useState(false);
  const [reduced,reduce]=useState(false);
  const [paused,pause]=useState(false);
  const [best,setBest]=useState(0);

  const [dash,update]=useState<Dashboard>();
  const [review,report]=useState<Review|null>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const game=useRef<ReturnType<typeof drive>|null>(null);

  useEffect(()=>{
    const mq=matchMedia("(prefers-reduced-motion: reduce)");
    function setting(){
      prefs.current.reduced=read("motion")===null?mq.matches:read("motion")==="1";
      reduce(prefs.current.reduced);
    }
    setting();mq.addEventListener("change",setting);
    prefs.current.muted=read("silent")==="1";
    prefs.current.relaxed=read("relaxed")==="1";
    setRelaxed(prefs.current.relaxed);
    setMuted(prefs.current.muted);setBest(Number(read(prefs.current.relaxed?"easyBest":"best"))||0);
    return ()=>{audio.close();mq.removeEventListener("change",setting)};
  },[audio]);

  function slower(){
    prefs.current.relaxed=!relaxed;save("relaxed",relaxed?"0":"1");setRelaxed(!relaxed);
    setBest(Number(read(!relaxed?"easyBest":"best"))||0);
  }
  function changeMotion(){
    prefs.current.reduced=!reduced;save("motion",reduced?"0":"1");reduce(!reduced);game.current?.draw();
  }
  useEffect(()=>{
    if(!session||!canvas.current)return;
    game.current=drive(canvas.current,session.tutorial,audio,prefs.current,{
      dash:update,review:report,paused:pause,mute:()=>{
        prefs.current.muted=!prefs.current.muted;
        save("silent",prefs.current.muted?"1":"0");setMuted(prefs.current.muted);
        if(prefs.current.muted)audio.quiet();else audio.unlock();
      }
    },session.downtown);
    return ()=>{game.current?.destroy();game.current=null};
  },[audio,session]);

  function play(tutorial:boolean,downtown=false){
    if(!muted)audio.unlock();
    window.scrollTo(0,0);
    if(location.hash){try{history.replaceState(null,"",location.href.split("#")[0])}catch{ /* Still playable. */ }}
    start({tutorial,downtown});
  }
  function home(){
    start(null); pause(false);report(null);update(undefined);setBest(Number(read(prefs.current.relaxed?"easyBest":"best"))||0);
  }
  function toggleSound(){
    prefs.current.muted=!muted;
    if(!muted)audio.quiet();
    else if(!paused){audio.unlock();if(!session)audio.buzz()}
    setMuted(!muted);save("silent",muted?"0":"1");
    if(session&&!paused&&!review)canvas.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    const node=root.current;
    if(!node)return;
    let id=0, connected=false;
    function action(a:PadAction){
      if(!node||document.hidden)return;
      const dialog=document.querySelector<HTMLDialogElement>("dialog[open]");
      const stage=node.querySelector<HTMLElement>("[data-live]");
      if(!dialog&&stage&&game.current){
        if(a==="pause"||a==="confirm"||a==="back")game.current.pause();
        else if(a==="mute")stage.querySelector<HTMLButtonElement>("[data-audio]")?.click();
        else if(a!=="up"&&a!=="down")game.current.act(a);
        return;
      }
      const panel:HTMLElement=dialog||node.querySelector<HTMLElement>("[data-review], [data-paused]")||node;
      if(a==="mute"){panel.querySelector<HTMLButtonElement>("[data-audio]")?.click();return}
      const items=[...panel.querySelectorAll<HTMLElement>("button:not(:disabled),summary,a[href]")].filter(e=>e.offsetWidth&&e.offsetHeight);
      if(!items.length)return;
      const selected=items.indexOf(document.activeElement as HTMLElement);
      const primary=panel.querySelector<HTMLElement>("[data-play],[data-resume],button."+s.play)??items[0];
      if(a==="back"){if(dialog)dialog.close();else panel.querySelector<HTMLElement>("[data-home]")?.click();return}
      if(a==="pause"||a==="confirm"){primary.click();return}
      if(a==="throw"){(items[selected]??primary).click();return}
      if(a==="up"||a==="left"||a==="right"||a==="down"){
        const next=selected<0?primary:items[(selected+items.length+(a==="down"||a==="right"?1:-1))%items.length];
        next.focus({preventScroll:true});next.scrollIntoView({block:"nearest"});
      }
    }
    const pad=createPad(action);
    const clear=()=>pad.reset();
    function poll(){
      if(!document.hidden)pad.poll();
      if(pad.connected()!==connected){connected=!connected;setPad(connected)}
      id=requestAnimationFrame(poll);
    }
    window.addEventListener("blur",clear);
    id=requestAnimationFrame(poll);
    return ()=>{cancelAnimationFrame(id);window.removeEventListener("blur",clear)};
  },[]);
  function press(action:"left"|"right"|"throwLeft"|"throwRight"){
    game.current?.act(action);canvas.current?.focus({preventScroll:true});
  }
  const sound=<button data-audio="" type="button" aria-label={muted?w.soundOn:w.soundOff} onClick={toggleSound}>
    {muted?<VolumeX size={21}/>:<Volume2 size={21}/>}
  </button>;
  return <div ref={root} className={s.root} id="route">
    {!session?<Cover boards={boards} relaxed={relaxed} slower={slower} pad={pad} play={()=>play(read("practice")!=="1")} practice={()=>play(true)} downtown={()=>play(false,true)} reduced={reduced} setReduced={changeMotion} best={best} muteButton={sound}/>:
      <section data-snow-own-click="" className={s.stage} aria-label={w.name}>
        <canvas data-road="" tabIndex={-1} aria-label={w.scene} className={s.canvas} ref={canvas}/>
        {!review&&!paused&&<div className={s.hud} data-hud="" data-live="">
          {dash&&<Scores dash={dash}/>}
          <div className={s.tools}>
            {sound}
            <button aria-label={w.pause} onClick={()=>game.current?.pause()}><Pause size={20} fill="currentColor"/></button>
          </div>
          <span className={s.readout} aria-live="polite" aria-atomic="true">{dash?.description}</span>
          <div className={s.pad} aria-label="Driving and throw controls" role="group">
            <button className={s.toss} data-side={dash?.side===-1||undefined} aria-label="Throw left" onClick={()=>press("throwLeft")}><ArrowUpLeft size={20}/>Throw<kbd>Q</kbd></button>
            <button aria-label="Steer left" onClick={()=>press("left")}><ArrowLeft size={24}/></button>
            <button aria-label="Steer right" onClick={()=>press("right")}><ArrowRight size={24}/></button>
            <button className={s.toss} data-side={dash?.side===1||undefined} aria-label="Throw right" onClick={()=>press("throwRight")}><kbd>E</kbd>Throw<ArrowUpRight size={20}/></button>
          </div>
          {dash?.practice&&<button className={s.skip} onClick={()=>game.current?.start()}>{w.skip}<ChevronRight size={19}/></button>}
        </div>}
        {paused&&<div className={s.scrim}>
          <section data-paused="" className={s.panel} aria-label={w.paused}>
            <div className={s.row}><h2>{w.paused}</h2>{sound}</div>
            <Instructions/>
            <div className={s.row}>
              <button aria-pressed={reduced} onClick={changeMotion}><span className={s.check}>{reduced&&<Check size={15}/>}</span>{w.low}</button>
              <button data-home="" onClick={home}><X size={17}/>{w.return}</button>
            </div>
            <button data-resume="" className={s.play} onClick={()=>game.current?.pause()}><Play size={19} fill="currentColor"/>{w.resume}</button>
          </section>
        </div>}
        {review&&<Report boards={boards} review={review} next={()=>game.current?.next()} again={()=>game.current?.start()} home={home}/>}
      </section>}

  </div>
}
