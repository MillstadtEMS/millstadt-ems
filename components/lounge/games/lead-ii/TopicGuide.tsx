"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Bookmark, ChevronLeft, ChevronRight, MonitorPlay, Search } from "lucide-react";
import { matchTopic, normalizeTerm, practiceLinks, topics, type Station, type Topic } from "@/lib/lounge/games/lead-ii/topics";
import { RHYTHM_BY_ID } from "@/lib/lounge/games/lead-ii/ecg/rhythmCatalog";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";
import s from "./TopicGuide.module.css";

type Props = {back():void; study(rhythm:RhythmId):void; practice(station:Station):void};
const families = [...new Set(topics.map(t=>t.kind))].sort();
const status = { Practice:"Practice", Partial:"Partial coverage", Explore:"Illustration", Defer:"Reading only", Exclude:"Out of scope" };
const extra = [
  {id:"vent.pea", label:"PEA · Pulseless electrical activity"},
  {id:"vent.asystole", label:"Asystole"},
] as const;

const stations: Record<Station,string> = {
  Conference:"Rhythm conference", Measurement:"Strip workshop", DiagnosticDesk:"Diagnostic desk",
  Vessels:"Guess the Vessel", FieldRounds:"Field rounds", basics:"ECG Basics", lab:"Rhythm Lab", Axis:"Axis and voltage",
};

function Example({id,study}:{id:RhythmId;study:Props["study"]}) {
  return <button onClick={()=>study(id)}><MonitorPlay size={18} aria-hidden/>{RHYTHM_BY_ID.get(id)?.displayName}</button>;
}

function Study({topic,study,practice}:{topic:Topic}&Pick<Props,"study"|"practice">) {
  const [shown,reveal] = useState(false);
  const links = new Map<Station, string[]>();
  for (const code of topic.practice) {
    const [key,name] = practiceLinks[code];
    links.set(key,[...(links.get(key) ?? []),name]);
  }
  return <>
    <small>{topic.kind} · {status[topic.status]}</small>
    <h2 tabIndex={-1}>{topic.title}</h2>
    {normalizeTerm(topic.alias)!==normalizeTerm(topic.title)&&<p className={s.alias}>{topic.alias}</p>}
    {topic.status==="Exclude" ? <p className={s.note}>{topic.evidence}</p> : <>
      <div className={s.recall}>
        <h3>What would you look for?</h3>
        <p>{topic.prompt}</p>
        <button aria-expanded={shown} aria-controls="evidence" onClick={()=>reveal(!shown)}>
          <BookOpen size={17} aria-hidden/>{shown?"Hide evidence":"Reveal evidence"}
        </button>
        <div id="evidence" aria-live="polite">{shown&&<p>{topic.evidence}</p>}</div>
      </div>
      {topic.status==="Defer"&&<p className={s.note}>Self-study only. A dedicated case still needs supporting evidence and review.</p>}
      {topic.status==="Partial"&&<p className={s.note}>The related examples cover only part of this question.</p>}
      {!!topic.examples.length&&<>
        <h3>Learn Rhythms</h3>
        <p className={s.help}>Open a single-lead illustration. Verify the patient and other leads before interpreting the finding.</p>
        <div className={s.examples}>{topic.examples.map(id=><Example key={id} id={id} study={study}/>)}</div>
      </>}
      {links.size>0&&<>
        <h3>Related practice</h3>
        <div className={s.actions}>{[...links].map(([area,names])=>
          <button key={area} data-practice-station={area} onClick={()=>practice(area)}><span>{stations[area]}
            {names[0]!==stations[area]&&<small>Choose {names.join(" or ")}</small>}
          </span><ChevronRight aria-hidden size={18}/></button>)}</div>
      </>}
      <a href={"https://litfl.com/"+topic.article+"/"} target="_blank" rel="noopener noreferrer">
        Read on LITFL <ArrowUpRight size={18} aria-hidden/><span className={s.sr}> (opens in a new tab)</span>
      </a>
    </>}
    <p className={s.help}>Fictional adult training only. This is not a medical device or a substitute for protocol.</p>
  </>;
}

export default function TopicGuide({back,study,practice}:Props) {
  const [query,search] = useState("");
  const [family,filter] = useState("");
  const [mode,choose] = useState("");
  const [reading,read] = useState(false);
  const [current,pick] = useState<Topic>();
  const [saved,save] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLElement>(null);
  const results = topics.filter(t=>(!family||family===t.kind) && (!mode||
    (mode==="saved"?saved.includes(t.keys):mode==="strip"?t.examples.length>0:t.status===mode)) && matchTopic(t,query));
  const active = current && results.includes(current) ? current : results[0];
  const index = results.indexOf(active);
  const marked = !!active && saved.includes(active.keys);
  const extras = !family&&(!mode||mode==="strip") ? extra.filter(x=>normalizeTerm(x.label).includes(normalizeTerm(query))) : [];
  function reset() {
    pick(undefined);
    list.current?.scrollTo(0,0);
    article.current?.scrollTo(0,0);
  }
  function open(t:Topic) {
    pick(t);read(true);
    requestAnimationFrame(()=>{
      article.current?.scrollTo(0,0);
      article.current?.querySelector("h2")?.focus({preventScroll:true});
      list.current?.querySelector('[aria-current="true"]')?.scrollIntoView({block:"nearest"});
    });
  }
  function showList() {
    read(false);
    requestAnimationFrame(()=>list.current?.querySelector<HTMLButtonElement>("button[aria-current]")?.focus());
  }
  return <main className={s.guide} data-reading={reading&&!!current&&!!active} aria-label="ECG A–Z">
    <section className={s.directory} aria-label="Topic finder">
      <div className={s.head}>
        <h1 data-focus tabIndex={-1}>ECG A–Z</h1>
        <button onClick={back}><ArrowLeft size={16} aria-hidden/>Menu</button>
      </div>
      <label className={s.search}><Search aria-hidden size={18}/>
        <input type="search" aria-label="Search ECG topics" placeholder="Topic, alias or abbreviation" value={query} maxLength={90}
          onChange={e=>{search(e.target.value); reset();}}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing&&active)open(active);
            if(e.key==="Escape"&&query){e.preventDefault();search("");reset();}}}/>
      </label>
      <div className={s.filters}>
        <select aria-label="Topic family" value={family} onChange={e=>{filter(e.target.value);reset();}}>
          <option value="">All families</option>{families.map(f=><option key={f}>{f}</option>)}
        </select>
        <select aria-label="Study filter" value={mode} onChange={e=>{choose(e.target.value);reset();}}>
          <option value="">All topics</option><option value="saved">Saved ({saved.length})</option>
          <option value="strip">Has a strip</option>
          {Object.entries(status).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <div className={s.total}><span role="status">{results.length} of {topics.length} topics</span>
        <button disabled={!family&&!mode&&!query} onClick={()=>{filter("");choose("");search(""); reset();}}>Clear filters</button></div>
      <div className={s.list} ref={list} role="region" aria-label="Topic results">
        {!active&&!extras.length&&<p>{mode==="saved"&&!saved.length?"Save topics for another pass while this guide stays open.":"No match. Try a shorter search or clear the filters."}</p>}
        {results.map(t=><button key={t.keys} onClick={()=>open(t)} aria-current={t===active?"true":undefined}>
          <span>{t.title}<small>{t.kind} · {status[t.status]}</small></span>
          {saved.includes(t.keys)&&<Bookmark size={16} aria-label="Saved" fill="currentColor"/>}
          <ChevronRight size={16} aria-hidden/>
        </button>)}
        {!!extras.length&&<div className={s.extra}><h3>Additional monitor examples</h3>
          {extras.map(x=><Example key={x.id} id={x.id} study={study}/>)}</div>}
      </div>
    </section>
    <article className={s.article} ref={article} aria-label="Study card">
      {active ? <>
        <nav aria-label="Study navigation">
          <button onClick={showList} className={s.back}><ArrowLeft size={16} aria-hidden/>Topics</button>
          <button aria-label="Save for this visit" title="Save for this visit" aria-pressed={marked}
            onClick={()=>{
              save(marked?saved.filter(id=>id!==active.keys):[...saved,active.keys]);
              if(mode==="saved"&&marked){if(results.length>1)open(results[(index+1)%results.length]); else showList();}
            }}><Bookmark size={17} fill={marked?"currentColor":"none"} aria-hidden/><span>{marked?"Saved":"Save"}</span></button>
          <div>{index+1} / {results.length}</div>
          <button disabled={!index} aria-label="Previous topic" onClick={()=>open(results[index-1])}><ChevronLeft size={18}/></button>
          <button disabled={index>=results.length-1} aria-label="Next topic" onClick={()=>open(results[index+1])}><ChevronRight size={18}/></button>
        </nav>
        <Study key={active.keys} topic={active} study={study} practice={practice}/>
      </> : <p className={s.note}>Use the topic finder to explore rhythms, ECG patterns and conditions.</p>}
    </article>
  </main>;
}
