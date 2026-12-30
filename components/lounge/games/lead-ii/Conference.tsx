import { useStationCommit } from "./useStationCommit";
import { answerFeedback, Verdict } from "./AnswerFeedback";
import { useStripReplay } from "./useStripReplay";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, RefreshCcw } from "lucide-react";
import { PAPER_GAIN_MM_PER_MV as gain, PAPER_SPEED_MM_PER_S as speed } from "@/lib/lounge/games/lead-ii/ecg/constants";
import { ECG_PAPER_PX_PER_MM as mm } from "@/lib/lounge/games/lead-ii/ecg/liveMonitorTiming";
import { cases, levels, rulerMargin, runOnly, sources, stations, type Case, type Stage } from "@/lib/lounge/games/lead-ii/conferenceClinical";
import { drawSheet, grade, ladder, ruler, type Attempt, type Mark } from "@/lib/lounge/games/lead-ii/conference";
import s from "./Conference.module.css";

type Props = {back():void; playerKey:string; paused?:boolean};
const keyOf = (c: Case) => c.station+"."+c.stage;
const indexed = (station:number) => cases.filter(c=>c.station===station);
function read(key:string) {
  try {
    const saved=JSON.parse(localStorage.getItem(key)??"{}");
    return new Map(cases.flatMap(c=>c.stage && typeof saved?.[keyOf(c)]==="boolean"? [[keyOf(c),saved[keyOf(c)] as boolean] as const]:[]));
  } catch {return new Map<string,boolean>();}
}
function useFocus() {
  const ref=useRef<HTMLHeadingElement>(null);
  useLayoutEffect(()=>ref.current?.focus({preventScroll:true}),[]);
  return ref;
}

export default function Conference({back,playerKey,paused=false}:Props) {
  const key="lead-ii.conference.v1."+playerKey;
  const [record,setRecord]=useState(()=>read(key));
  const [session,start]=useState<{queue:Case[];index:number;tryNo:number}>();
  const missed=cases.filter(c=>record.get(keyOf(c))===false);
  const begin=(queue:Case[])=>start({queue,index:0,tryNo:0});
  function remember(card:Case,ok:boolean) {
    if(!card.stage) return;
    const next=new Map(record).set(keyOf(card),ok);
    setRecord(next);
    try {localStorage.setItem(key,JSON.stringify(Object.fromEntries(next)));} catch { /* Same-session retry remains available. */ }
  }

  if(session){
    const {queue,index,tryNo}=session;
    const card=queue[index];
    return <Exercise key={keyOf(card)+"."+tryNo} paused={paused} card={card} back={()=>start(undefined)}
      save={ok=>remember(card,ok)} retry={()=>start({...session,tryNo:tryNo+1})}
      nextLabel={queue[index+1]?levels[queue[index+1].stage]+" · "+queue[index+1].name:"All stations"}
      next={()=>start(queue[index+1]?{queue,index:index+1,tryNo:0}:undefined)}/>;
  }
  return <Menu back={back} begin={begin} record={record} missed={missed}/>;
}

function Menu({back,begin,record,missed}:{back():void; begin(queue:Case[]):void; record:Map<string,boolean>; missed:Case[]}) {
  const focus=useFocus();
  return <main className={s.frame}>
    <div className={s.menu}>
      <div className={s.row}><button onClick={back}><ArrowLeft size={16}/>Back</button><span>Adult practice · Unranked</span></div>
      <h1 data-focus ref={focus} tabIndex={-1}>Rhythm conference</h1>
      <p>Start with a worked example or go straight to a case. Your last practice and transfer results stay on this device.</p>
      {!!missed.length && <button onClick={()=>begin(missed)} className={s.retry}><RefreshCcw size={16}/>Retry {missed.length} missed</button>}
      <div className={s.stations}>{stations.map(([name,goal],station)=>{
        const queue=indexed(station);
        return <section key={name}>
          <button onClick={()=>begin(queue)}><span>0{station+1}</span><strong>{name}</strong><ChevronRight size={20} aria-hidden/></button>
          <p>{goal}</p>
          <div className={s.row}>{queue.map((c)=>{
            const result=record.get(keyOf(c));
            return <button key={c.stage} onClick={()=>begin(queue.slice(c.stage))} aria-label={name+" · "+levels[c.stage]+(result===undefined?"":result?", passed":", retry")}>
              {result===true?<Check size={16}/>:result===false?<RefreshCcw size={15}/>:null}
              {c.stage?levels[c.stage]:"Example"}
            </button>;
          })}</div>
        </section>;
      })}</div>
      <p>Draft: awaiting clinical review. Fictional adult cases for training only. This is not a medical device or a substitute for protocol.</p>
    </div>
  </main>;
}

const rowHeight=8*5*mm;
// One full 5 mm tile. Half-pixel offsets keep 1 px lines sharp and
// prevent the pattern boundary from clipping half of each stroke.
const box=5*mm;
const gridLine=(i:number)=>"M"+(i*mm+0.5)+" 0V"+box+"M0 "+(i*mm+0.5)+"H"+box;
const minorLines=[1,2,3,4].map(gridLine).join("");
const majorLines=gridLine(0);

/** Estimate only from the intervals actually visible on this recording.
 * Do not combine a pause, an escape or a rate transition into one mean. */
function rateCaption(card:Case, sheet:ReturnType<typeof drawSheet>) {
  const rate=(beats:{at:number}[])=>{
    if(beats.length<2) return "unresolved";
    const span=beats[beats.length-1].at-beats[0].at;
    return span>0?Math.round(60000*(beats.length-1)/span)+"/min":"unresolved";
  };
  const [a,b]=sheet.rows;
  if(card.station===3) return b?"Run · rate withheld for changing morphology. Prior QRS "+rate(b.beats):"Run · rate withheld for changing morphology.";
  if(card.station===5 && card.stage===0)
    return "QRS · Initial "+rate(a.beats.filter(v=>v.at<sheet.pins[0]))+
      " · From Y "+rate(a.beats.filter(v=>v.at>=sheet.pins[1]))+" · From Z "+rate(b.beats.filter(v=>v.at>=sheet.pins[2]));
  if(card.station===5 && card.stage===2){
    const before=a.beats.filter(beat=>beat.at<=sheet.pins[0]);
    return "Mean QRS before gap "+rate(before)+" · After gap "+rate(a.beats.slice(before.length));
  }
  if(card.station===7 && card.stage===2) {
    const intervals=a.beats.slice(1).map((beat,n)=>beat.at-a.beats[n].at);
    const changes=intervals.filter((dt,n)=>dt!==intervals[n-1]);
    return "QRS · "+changes.map(dt=>Math.round(60000/dt)+"/min").join(" → ");
  }
  if(card.station===0 || (card.station===7 && card.stage===0))
    return "Mean QRS · "+card.samples.map(([name],n)=>name.split(" · ")[0]+" "+rate(sheet.rows[n].beats)).join(" · ");
  return "Mean QRS "+rate(a.beats);
}

const x=(ms:number)=>ms*speed*mm/1000;
function Strip({card,mark,paused}:{card:Case; mark?:Mark; paused:boolean}) {
  const sheet=useMemo(()=>drawSheet(card),[card]);
  const [intervals,toggle]=useState(false);
  const [pin,select]=useState<number>();
  const paper=useRef<HTMLDivElement>(null);
  const cursor=useRef<SVGLineElement>(null);
  const pattern=useId().replaceAll(":","");
  const rule=ruler(card);
  const width=x(sheet.ms),height=rowHeight*sheet.rows.length;
  const paths=useMemo(()=>sheet.rows.map(({points},n)=>points.map(({t,mv},i)=>
    (i?"L":"M")+x(t*1000).toFixed(1)+" "+((n+.5)*rowHeight-mv*gain*mm).toFixed(2)).join("")),[sheet]);
  const [playing,play] = useStripReplay(sheet.ms, paused, (elapsed, reduced) => {
    const p = paper.current, line = cursor.current;
    if (!p || !line || !p.clientWidth) return;
    const pos = x(elapsed);
    line.style.visibility = reduced ? "hidden" : "";
    line.style.transform = "translateX("+pos+"px)";
    p.scrollLeft = reduced ? Math.floor(pos/p.clientWidth)*p.clientWidth : Math.max(0,pos-p.clientWidth*.55);
  });
  function seek(ms:number){
    play(false);
    const p=paper.current!;
    p.scrollLeft=Math.max(0,x(ms)-p.clientWidth*.4);
  }
  const selectedRow=pin===undefined?0:sheet.pinRows?.[sheet.pins.indexOf(pin)]??0;
  const selected=sheet.rows[selectedRow].beats;
  const beatIndex=selected.findIndex(b=>b.at===pin);
  const measured=selected[beatIndex];
  useLayoutEffect(()=>{
    if(mark!==undefined && ruler(card) && paper.current) paper.current.scrollLeft=0;
  },[mark,card]);
  return <div className={s.scope}>
    <div className={s.row}><strong>{sheet.ms/1000} s</strong>
      <span>{speed} mm/s · {gain} mm/mV</span>
      <button disabled={paused} onClick={()=>{if(!playing) seek(0);play(!playing);}}>{playing?"Stop":"Replay"}</button>
    </div>
    <small>{rateCaption(card,sheet)}</small>
    <div className={s.paper} ref={paper} role="region" tabIndex={0} aria-label="ECG paper. Scroll horizontally for the full recording."
      onPointerDown={()=>play(false)} onKeyDown={()=>play(false)}>
      <svg width={width} height={height} role="img" aria-label={card.samples.map(([label,desc])=>label+". "+desc).join(" ")}>
        <defs>
          <pattern id={pattern} width={box} height={box} patternUnits="userSpaceOnUse">
            <rect width={box} height={box} fill="#041015"/>
            <path d={minorLines} fill="none" stroke="#25454e" strokeWidth="1"/>
            <path d={majorLines} fill="none" stroke="#497786" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width={width} height={height} fill={"url(#"+pattern+")"}/>
        {paths.map((path,n)=><g key={n}>
          <path d={path} fill="none" stroke={n?"#79e0ff":"#68ffad"} strokeWidth="1.8" strokeLinejoin="round"/>
          <text x="5" y={n*rowHeight+16} fill="#efefff" fontSize="13" fontWeight="bold">{card.samples[n][0]}</text>
          <line x2={width} y1={rowHeight*n} y2={rowHeight*n} stroke="#497786"/>
        </g>)}
        {intervals && sheet.rows.map((row,n)=><g key={n}>
          {row.beats.slice(1).map((beat,i)=>{
            const prev=row.beats[i].at;
            const duration=beat.at-prev;
            return <g key={i} transform={"translate("+x(prev)+","+((n+1)*rowHeight-16)+")"}>
              <line y1="-6" y2="6" stroke="#ffcf59"/>
              <text x={x(duration)/2} y="5" textAnchor="middle" fontSize="12" fill="#ffcf59">{Math.round(duration)}</text>
            </g>;
          })}
        </g>)}
        {sheet.pins.map((at,n)=>{
          const h=sheet.pinRows?rowHeight:height;
          return <g key={at} transform={"translate(0,"+((sheet.pinRows?.[n]??0)*rowHeight)+")"}>
          {pin===at && measured && <rect x={x(at)} width={x(measured.width)} y="20" height={h-20} fill="#ffce56" opacity=".17"/>}
          <line x1={x(at)} x2={x(at)} y1="22" y2={h} stroke="#ffce56" strokeDasharray="4 4"/>
          <text x={x(at)} y="16" textAnchor="middle" fill="#ffce56" fontWeight="bold">{"XYZ"[n]}</text>
        </g>;})}
        {rule && <g transform={"translate("+x(rule.start)+","+rowHeight*rule.row+")"}>
          <line y1="20" y2={rowHeight} stroke="#ffd068"/>
          {typeof mark==="number" && <>
            <line x1={x(mark)} x2={x(mark)} y1="20" y2={rowHeight} stroke="#ffd068"/>
            <line x2={x(mark)} y1={rowHeight-12} y2={rowHeight-12} stroke="#ffd068" strokeWidth="2"/>
          </>}
        </g>}
        <line ref={cursor} stroke="#ffffff" y2={height} visibility={playing&&!paused?"visible":"hidden"} className={s.cursor}/>
      </svg>
    </div>
    <div className={s.row}>
      <button onClick={()=>seek(0)}>Start of strip</button>
      {sheet.pins.map((at,n)=><button key={at} onClick={()=>{seek(at);select(at);}} aria-pressed={pin===at} aria-label={"Find complex "+"XYZ"[n]}>{"XYZ"[n]}</button>)}
      <button onClick={()=>seek(sheet.ms)}>End</button>
      {(card.station===0 || card.station===5 || (card.station===7 && card.stage===2)) && <button aria-pressed={intervals} onClick={()=>toggle(!intervals)}>{card.station===5?"QRS onset gaps":"RR intervals"} · ms</button>}
    </div>
    {measured && pin!==undefined && <p role="status">{"XYZ"[sheet.pins.indexOf(pin)]} · QRS width {measured.width} ms · Onset {(pin/1000).toFixed(3)} s
      {beatIndex>0 && <> · Previous interval {pin-selected[beatIndex-1].at} ms</>}</p>}
    {intervals && <p role="status">{sheet.rows.map((r,n)=>card.samples[n][0]+" · "+r.beats.length+" complexes").join(" / ")}</p>}
    <details><summary>Recording description</summary>
      <p>Each large square spans 5 × 5 small squares. One small square is 40 ms across and 0.1 mV high.
        The mean electrical rate uses the first and last QRS onsets in the indicated segment. Pulse requires separate assessment.</p>
      {card.samples.map(([label,desc])=><p key={label}><b>{label}</b> · {desc}</p>)}
    </details>
  </div>;
}

function Ladder({stage,events,change}:{stage:Stage;events:string[];change?(code:string):void}){
  const model=ladder(stage);
  const last=model.events.at(-1)!.time;
  return <div className={s.ladder}>
    <h3>Mark {model.interval} in the first cycle</h3>
    <p>Event diagram in milliseconds. Choose two activations in order. A third tap starts a new pair.</p>
    <div role="group" aria-label="Simulated atrial, His and ventricular activation times">
      {model.events.map(({time,code,row})=><button key={code} onClick={()=>change?.(code)} disabled={!change}
        aria-label={code+" at "+time+" milliseconds"} aria-pressed={events.includes(code)}
        style={{left:"calc("+100*time/last+"% - "+52*time/last+"px)",top:row*58}}>
        {code}<small>{time}</small>
      </button>)}
    </div>
    <p role="status">{events.length?events.join(" → "):"No events selected"} · ms</p>
  </div>;
}

export function Review({card,attempt,worked}:{card:Case;attempt:Attempt;worked:boolean}) {
  const result=grade(card,attempt);
  const rule=ruler(card);
  const model=ladder(card.stage);
  const focus=useFocus();
  return <section className={s.review}>
    <h2 role="status" ref={worked?undefined:focus} tabIndex={-1}>{worked?"Worked example":<Verdict passed={result.ok}>{result.ok?"Correct":"Review the evidence"}</Verdict>}</h2>
    {rule && <p><b>{rule.name} · {rule.target===null?"No reliable measurement":rule.target+" ms"}</b>
      {!worked && <> · Your mark {attempt.mark==="unclear"?"was withheld":attempt.mark+" ms"}. {result.markOk?"Accepted.":"Check the endpoints."}</>}
      {rule.name==="RP" && rule.target!==null && <> The following PR is {rule.end-rule.target} ms.</>}
    </p>}
    {card.station===4 && <p><b>{model.interval} · {model.path.join(" → ")} = {model.elapsed} ms</b>
      {!worked && <> · You chose {attempt.events.join(" → ")}. {result.eventsOk?"Correct.":"Check the activation order."}</>}
    </p>}
    {card.questions.map((q,i)=><div key={q.prompt}>
      <p>{q.prompt}</p><h3>{q.labels[q.answer]}</h3>
      {!worked && !result.choices[i] && <p className={s.missed}>You chose {q.labels[attempt.choices[i]]}.</p>}
      <p>{q.why}</p>
    </div>)}
    <p className={s.limit}>{card.limit}</p>
    <details><summary>Clinical references</summary>{card.refs.map(ref=><a key={ref} href={sources[ref][1]} rel="noreferrer" target="_blank">{sources[ref][0]}</a>)}</details>
  </section>;
}

type ExerciseProps={card:Case; paused:boolean; nextLabel:string; save(ok:boolean):void; back():void; next():void; retry():void};
export function Exercise(props:ExerciseProps) {
  const [masked,mask]=useState(false);
  return <Round key={String(masked)} {...props} card={masked?runOnly:props.card} masked={masked} switchMask={()=>mask(!masked)}/>;
}
function Round({card,paused,nextLabel,save,back,next,retry,masked,switchMask}:ExerciseProps & {masked:boolean;switchMask():void}) {
  const focus=useFocus(), rule=ruler(card);
  const worked=card.stage===0;
  const [attempt,set]=useState<Attempt>({choices:[],events:worked?[...ladder(card.stage).path]:[],mark:worked?rule?.target??"unclear":undefined});
  const [review,show]=useState(worked);
  const [report,reveal]=useState(card.station!==7 || worked);
  const claim=useStationCommit(review,paused);
  const {choices,mark,events}=attempt;
  const feedback=useRef<HTMLElement>(null);
  const ready=report && card.questions.every((q,i)=>q.labels[choices[i]]) && (!rule || mark!==undefined) && (card.station!==4||events.length===2);
  useLayoutEffect(()=>{
    if(review && !worked) feedback.current?.scrollIntoView({block:"start"});
  },[review,worked]);
  return <main className={s.frame}>
    <div className={s.room}>
      <div className={s.row}><button onClick={back}><ArrowLeft size={16}/>Stations</button><span>{stations[card.station][0]} · {masked?"Run only":levels[card.stage]}</span></div>
      <h1 ref={focus} tabIndex={-1}>{card.name}</h1>
      {card.station===3 && <div className={s.row}>
        <button onClick={switchMask}>{masked?"Restore prior recording":"Try the run alone"}</button>
        <span>{masked?"Unrecorded comparison":"Switching views restarts this example."}</span>
      </div>}
      <div className={s.layout}>
        <div className={s.board}>
          <Strip card={card} mark={mark} paused={paused}/>
          {rule && !review && <div className={s.ruler}>
            <p>{rule.instruction}</p>
            <label>{rule.name} · {mark===undefined?"Move the cursor":mark==="unclear"?"Unmeasurable":mark+" ms"} · Allow ±{rule.tolerance??rulerMargin} ms
              <input type="range" min={0} max={rule.end} step={rule.name==="QRS"?4:10} value={typeof mark==="number"?mark:0}
                aria-label={rule.name+" in milliseconds"} onChange={e=>set({...attempt,mark:e.target.valueAsNumber})}/>
            </label>
            <button aria-pressed={mark==="unclear"} onClick={()=>set({...attempt,mark:"unclear"})}>Cannot measure</button>
          </div>}
          {card.station===4 && <Ladder stage={card.stage} events={events} change={review||paused?undefined:code=>set(previous=>{
            const pair=previous.events;
            if (pair.length===1 && pair[0]===code) return previous;
            return {...previous,events:pair.length===2?[code]:[...pair,code]};
          })}/>}
        </div>
        <div className={s.notes}>
          {report ? <div><h3>{card.findingsLabel}</h3><p>{card.findings}</p></div> :
            <p>Start with the surface ECG. Choose a provisional answer before opening the independent EP report.</p>}
          {review ? <section ref={feedback}>
            <Review card={card} attempt={attempt} worked={worked}/>
            <div className={s.row}>
              {!worked && !masked && <button onClick={retry}>Try again</button>}
              <button className={s.primary} onClick={masked?switchMask:next}>{masked?"Reassess with the prior strip":nextLabel}<ArrowRight size={16}/></button>
            </div>
          </section> : <>
            {card.questions.slice(0,report?undefined:1).map((q,i)=><div role="group" key={q.prompt} aria-label={q.prompt}>
              <h3>{q.prompt}</h3>
              <div className={s.options}>{q.labels.map((label,n)=><button key={label} aria-pressed={choices[i]===n}
                onClick={()=>set(previous=>{
                  const updated=previous.choices.slice();
                  updated[i]=n;
                  return {...previous,choices:updated};
                })}>
                {choices[i]===n && <Check size={15} aria-hidden/>}{label}
              </button>)}</div>
            </div>)}
            {!report && <button disabled={choices[0]===undefined} onClick={()=>reveal(true)}>Open EP report</button>}
            {report && !ready && <p>{rule && mark===undefined?"Complete the interval task above.":card.station===4 && events.length!==2?"Select two activations above.":"Select one answer in each group."}</p>}
            <button className={s.primary} disabled={!ready || paused} onClick={()=>{
              if (!claim()) return;
              const passed = grade(card,attempt,report).ok;
              answerFeedback(passed,{inline:true});
              if (!masked) save(passed);
              show(true);
            }}>Check reasoning</button>
          </>}
        </div>
      </div>
      <p>Fictional adult · Unranked practice · Draft: awaiting clinical review</p>
    </div>
  </main>;
}
