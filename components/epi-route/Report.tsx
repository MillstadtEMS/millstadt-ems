import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

import { PostScore } from "@/components/ems-arcade/BoardAccess";
import { STREETS } from "@/lib/epi-route/config";
import { worstMistake, type StreetReport } from "@/lib/epi-route/engine";
import { CONDITIONS, severityOf } from "@/lib/epi-route/clinical";
import { drawPerson } from "./scene/people";
import { drawHouse } from "./scene/buildings";
import type { View } from "./scene/view";
import type { Review } from "./drive";
import s from "./RouteGame.module.css";
import { reminder, safety, words as w, districts, districtAt } from "./words";

type Props={boards:boolean;review:Review;next:()=>void;again:()=>void;home:()=>void};
const format=(n:number)=>n.toLocaleString("en-US");

/** Each district has its own little landmark in the route strip and on the next street card. */
export function Landmark({zone}:{zone:number}){
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 66 48" fill="none" stroke="#111d35" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    <circle cx={zone===2?14:52} cy={12} r={8} fill="#ffd553"/>
    {zone===0 ? <>
      <path d="M53 23v19" stroke="#b47646" strokeWidth="5"/>
      <path fill="#72d58d" d="M44 31a8 8 0 0 1-1-15 10 10 0 1 1 19 4q6 12-9 13Z"/>
      <path d="M8 21 26 8l18 13v21H8z" fill="#fff0bc"/>
      <path fill="#fa8065" d="M3 21 26 4l23 17-4 4L26 11 7 25Z"/>
      <path fill="#59c8dd" d="M13 27h9v8h-9zM28 26h10v16H28Z"/>
    </> : zone===1 ? <>
      <path fill="#ffca6b" d="M7 9h43v32H7z"/>
      <path fill="#86ddee" d="M12 24h19v12H12zM36 24h9v17h-9z"/>
      <path fill="#fff0ca" d="M7 13h43l4 8H3Z"/>
      <path fill="#ef685d" d="M7 13h6l-2 8H3ZM19 13h6v8h-8ZM31 13h6l2 8h-8ZM43 13h7l4 8h-9Z" stroke="none"/>
      <path d="M3 21h51m-43-9h36M58 21v20"/>
      <path fill="#ffe65d" d="M55 15h6v8h-6z"/>
    </> : <>
      <path fill="#6ec9e3" d="M4 41V20h16v21zM45 41V14h16v27z"/>
      <path fill="#afabed" d="M20 41V11h5V5h12v6h8v30Z"/>
      <path d="M31 5V1M9 26h5m-5 7h5m36-12h5m-5 7h5m-5 7h5"/>
      <path d="M27 17h2m7 0h2m-11 7h2m7 0h2m-11 7h2m7 0h2" stroke="#fff4ae" strokeWidth="4"/>
    </>}
    <path d="M2 42h62" strokeWidth="4"/><path d="M6 42h54" stroke="#fff7d1" strokeDasharray="7 5" strokeWidth="1.5"/>
  </svg>;
}

function NextStreet({index}:{index:number}){
  const street=STREETS[index];
  if(!street)return null;
  const zone=districtAt(index);
  const count=street.people.flat().length;
  const tip = index===STREETS.length-1
    ? "The swarm turns back. Keep moving through the gaps!"
    : zone===2 ? "Downtown traffic is fast. Pick your lane early."
    : index===3 ? "Traffic moves now. Watch the cars ahead."
    : street.doubleGates ? "Two lanes blocked? Steer through the gap."
    : street.kits ? "Dodge parked cars and grab a refill kit."
    : "Keep an eye on both sidewalks.";
  return <div className={s.upNext}>
    <div className={s.nextTitle}>
      <Landmark zone={zone}/>
      <div>
        <span>Up next · {index+1}/{STREETS.length}{districts[zone]!==street.name&&" · "+districts[zone]}</span>
        <strong>{street.name}</strong>
      </div>
    </div>
    <div className={s.nextNumbers}>{count} neighbors · {street.obstacles.length+street.doubleGates} obstacles
      {street.kits>0&&` · ${street.kits} ${street.kits===1?"kit":"kits"}`}
    </div>
    <p>{tip}</p>
    {index>=3&&<small>6 fresh pens every 6 neighbors.</small>}
  </div>
}

function Block({report}:{report:StreetReport}){
  const ref=useRef<HTMLCanvasElement>(null);
  const n=report.people.length;
  const cols=Math.ceil(n/Math.ceil(n/7));
  const rows=Math.ceil(n/cols);
  useEffect(()=>{
    const c=ref.current?.getContext("2d");
    if(!c)return;
    const v:View={width:200,height:180,fx:.83,fy:-.075,rx:.37,ry:.31,scale:1,up:1,anchorX:0,anchorY:0};
    c.save();c.scale(2,2);
    for(let r=0;r<rows;r++){
      c.fillStyle="#95dfec";c.fillRect(0,r*180,cols*184,180);
      c.fillStyle="#92cf62";c.fillRect(0,r*180+85,cols*184,95);
      c.fillStyle="#57a753";c.fillRect(0,r*180+166,cols*184,14);
    }
    report.people.forEach((p,i)=>{
      const row=Math.floor(i/cols), count=Math.min(cols,n-row*cols);
      const x=(i%cols+(cols-count)/2)*184;
      c.save();c.translate(x,row*180);
      c.save();c.translate(49,102);c.scale(.69,.69);drawHouse(c,v,i+1);c.restore();
      const crew=p.outcome==="missed";
      c.save();c.translate(crew?62:p.outcome==="notNeeded"?130:92,155);
      c.scale(.93,.93);
      drawPerson(c,{look:p.look,condition:p.condition,time:.45,since:2.2,toward:1,mood:crew?"hurting":p.outcome==="notNeeded"?"toppled":"helped",calm:true});
      c.restore();
      if(crew){
        c.save();c.translate(126,153);c.scale(-.94,.94);
        drawPerson(c,{look:701,condition:"startled",time:.7,since:2.2,toward:1,mood:"helped",calm:true});
        c.restore();
        c.fillStyle="#153462";c.beginPath();c.roundRect(33,138,118,34,10);c.fill();
        c.fillStyle="#fff";c.font="900 15px system-ui";c.textAlign="center";c.fillText(w.missed,92,161);
      }
      c.restore();
    });
    c.restore();
  },[report,n,rows,cols]);
  return <canvas ref={ref} className={s.block} role="img" aria-label={report.people.map(p=>CONDITIONS[p.condition].title+" — "+(p.outcome==="missed"?w.missed:p.outcome==="notNeeded"?w.extra:p.outcome==="goodCall"?w.safe:w.right)).join(". ")} width={cols*368} height={rows*360}/>;
}

function Edition({boards,finish,again,home}:{finish:NonNullable<Review["finish"]>} & Pick<Props,"boards"|"again"|"home">){

  const {totals:t}=finish;
  const mistakes=finish.reports.flatMap(report=>report.people.filter(p=>p.outcome==="missed"||p.outcome==="notNeeded").map(p=>({...p,street:report.name})));
  const worst=mistakes.slice().sort((a,b)=>severityOf(b.condition)-severityOf(a.condition))[0];
  return <section className={s.paper} data-review="" aria-label={w.report}>
    <div className={s.masthead}><span>{w.agency}</span><span>{finish.downtown?"Downtown practice":w.finish}</span></div>
    <h2>{w.final}</h2>
    <div className={s.headline}><strong>{format(t.score)}</strong><span>{w.points}</span><b>{w.best} {format(finish.best)}</b></div>
    <div className={s.results}>
      {[[t.helped,w.right],[t.goodCalls,w.safe],[t.missed,w.backup],[t.notNeeded,w.wrong]].map(([value,text])=><div key={text}><strong>{value}</strong>{text}</div>)}
    </div>
    {worst?<><p className={s.lead}>{CONDITIONS[worst.condition].tip}</p>
      <details><summary>Review missed and extra throws ({mistakes.length})</summary>
        {mistakes.map(p=><p key={p.id}><strong>{p.street} · {p.outcome==="missed"?w.missed:w.extra}</strong><br/>{CONDITIONS[p.condition].title}. {CONDITIONS[p.condition].why}</p>)}
      </details></>:<p className={s.lead}>{w.perfect}</p>}
    {t.notNeeded>0&&<p className={s.reminder}>{reminder}</p>}
    <div className={s.byline}>
      <button className={s.play} onClick={again}><RotateCcw size={18}/>{w.again}</button>

      <button data-home="" onClick={home}><ArrowLeft size={19}/>Home</button>
    </div>
    {boards&&!finish.relaxed&&!finish.downtown&&t.score>0&&<PostScore run={finish.run} score={t.score}/>}
    {finish.relaxed?<p className={s.reminder}>Slower ride · Local score only</p>:null}
    <p className={s.safety}>{safety}</p>
  </section>;
}

export default function Report({boards,review,next,again,home}:Props){
  const {report,finish}=review;
  const street=STREETS.findIndex(item=>item.name===report.name);
  const error=worstMistake(report);
  const wrong=report.people.some(p=>p.outcome==="notNeeded");
  const dialog=useRef<HTMLDivElement>(null);
  useEffect(()=>{dialog.current?.focus({preventScroll:true})},[]);
  return <div className={s.scrim} tabIndex={-1} ref={dialog}>
    {finish?<Edition boards={boards} finish={finish} again={again} home={home}/>:
    <section className={s.panel+" "+s.intermission} data-review="">
      <div className={s.lastStreet}>
        {street>=0&&<div className={s.progressText}>Street {street+1} of {STREETS.length} complete</div>}
        <div className={s.row}><h2>{report.name}</h2><strong className={s.points}>{report.points>=0?"+":""}{format(report.points)}</strong></div>
        <Block report={report}/>
        <p className={s.tip}>{error?CONDITIONS[error.condition].tip:w.perfect}</p>
        {report.clean&&<p className={s.bonus}>{w.clean}</p>}
        {wrong&&<p className={s.reminder}>{reminder}</p>}
      </div>
      <div className={s.departure}>
        {street>=0&&<NextStreet index={street+1}/>}
        <button className={s.play} onClick={next}>{w.continue}<ArrowRight size={23}/></button>
        <button data-home="" className={s.exit} onClick={home}>{w.return}</button>
      </div>
    </section>}
  </div>
}
