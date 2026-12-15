import { useState } from "react";
import { ArrowRight, Check, DoorClosed, Eye, Radio, Search as Lens } from "lucide-react";
import { CrewFace, Supply, nameOf } from "./Art";
import { crew, lockerSet, searchSet, swapSet, errandsSet } from "./levels";
import PlayFrame from "../PlayFrame";
import type { RoundProps } from "./index";
import s from "./games.module.css";


export function LockerPeek(props: RoundProps) {
  const [{tools, hidden}] = useState(()=> lockerSet(props.round));
  const [open, setOpen] = useState(true);
  const [shown, setShown] = useState<number[]>([]);
  const [miss, setMiss] = useState<number>();
  const [help, setHelp] = useState(false);
  const solved = shown.length === hidden.length;
  const target = hidden[Math.min(shown.length,hidden.length-1)];
  function tryDoor(item: number) {
    if (target !== item) {
      setMiss(item);
      setHelp(true);
      return;
    }
    setShown([...shown,item]);
    setMiss(undefined);
    setHelp(false);
  }
  return <PlayFrame {...props} solved={solved}
    onHint={!open ? ()=>setHelp(true) : undefined}
    task={solved ? "You found the gear!" : open ? "Remember where the gear goes on 3935." :
      "Open the door hiding the " + nameOf(target) + "."}
    message={solved ? "You remembered every spot!" : open ? "Close the doors when you’re ready." :
      (miss !== undefined ? "You found the " + nameOf(miss) + ". " : "") +
      (help ? "Try door " + (tools.indexOf(target)+1) + "." : "You can peek again.")}>
    <div className={s.peek}>
      {!open && <div aria-hidden><Supply id={target}/> <b>{shown.length} / {hidden.length}</b></div>}
      {!solved && <button className={s.button} type="button" onClick={()=>{setOpen(!open);setMiss(undefined);setHelp(false);}}>
        {open ? <><DoorClosed size={19} aria-hidden/> Close doors</> : <><Eye size={19} aria-hidden/> Peek again</>}
      </button>}
    </div>
    <div className={s.lockers} data-cols={tools.length===4 ? 2 : 3}>
      {tools.map((item,i)=>{
        const found = shown.includes(item);
        const visible = open || found || item===miss;
        return <button key={i} type="button" disabled={open || found || solved}
          aria-label={`Door ${i+1}, ${visible ? nameOf(item) : "closed"}`}
          data-open={visible} data-hint={help && !open && target===item} data-found={found}
          onClick={()=>tryDoor(item)}>
          <b>{i+1}</b>
          {visible ? <Supply id={item}/> : <span aria-hidden/>}
          {found && <Check aria-hidden className={s.tick}/>}
        </button>;
      })}
    </div>
  </PlayFrame>;
}

export function Search(props: RoundProps) {
  const [{goals, cols, supplies}] = useState(()=>searchSet(props.round));
  const [marked, setMarked] = useState<number[]>([]);
  const [help, setHelp] = useState(false);
  const [miss, setMiss] = useState<number>();
  const solved = marked.length===goals.length;
  const helper = props.round%2===1 ? 0 : 2;
  const target = goals[Math.min(marked.length, goals.length-1)];
  const next = supplies.findIndex((item,i)=>item===target.item && Math.floor(i/cols)===target.row);
  const label = "shelf " + (target.row+1);
  function tryItem(i: number) {
    if (i!==next) {
      setMiss(i);
      setHelp(true);
      return;
    }
    setMarked([...marked,i]);
    setHelp(false);
    setMiss(undefined);
  }
  return <PlayFrame {...props} solved={solved} onHint={()=>setHelp(true)}
    task={solved ? "Every tool is ready!" : "Find the " + nameOf(target.item) + " on " + label + "."}
    message={solved ? "You helped EMS and the " + crew[helper] + " stock the ER cart!" : help ?
      (miss!==undefined ? supplies[miss]===target.item ? "Right tool! Try a different shelf. " : "That’s the " + nameOf(supplies[miss]) + ". " : "") +
      "Look for the yellow spot on " + label + "." :
      "Help the EMS crew and the " + crew[helper] + ". Check the shelf number too!"}>
    <div className={s.hospital}>
      <div className={s.hall}>
        <div className={s.window} aria-hidden><i/><i/><i/></div>
        <div className={s.helper} role="img" aria-label={crew[helper]}><CrewFace id={helper}/></div>
        <div className={s.find}>
          <Lens size={22} aria-hidden/> <Supply id={target.item}/> <b>{marked.length} / {goals.length}</b>
        </div>
      </div>
      <div className={s.cart} data-cols={cols}>
        {supplies.map((item,i)=><button key={i} type="button" aria-label={`Shelf ${Math.floor(i/cols)+1}, spot ${i%cols+1}, ${nameOf(item)}`}
          disabled={solved || marked.includes(i)} data-hint={help && i===next} data-found={marked.includes(i)}
          onClick={()=>tryItem(i)}>
          <Supply id={item}/>
          {i%cols===0 && <b aria-hidden data-current={!solved && Math.floor(i/cols)===target.row}>{Math.floor(i/cols)+1}</b>}
          {marked.includes(i) && <Check aria-hidden className={s.tick}/>}
        </button>)}
      </div>
      <div className={s.wheels} aria-hidden/>
    </div>
  </PlayFrame>;
}

export function Swap(props: RoundProps) {
  const [{guide,swapped}] = useState(()=>swapSet(props.round));
  const [chosen,setChosen] = useState<number[]>([]);
  const [help,setHelp] = useState(false);
  const [miss,setMiss] = useState<number>();
  const solved = chosen.length===2;
  const cols = guide.length%3===0 ? 3 : 4;
  const next = swapped.findIndex((item,i)=>item!==guide[i] && !chosen.includes(i));
  function choose(i:number) {
    if (swapped[i]===guide[i]) {
      setMiss(i);
      setHelp(true);
      return;
    }
    setChosen([...chosen,i]);
    setHelp(false);
    setMiss(undefined);
  }

  return <PlayFrame {...props} solved={solved}
    task={solved ? "Both EMS carts match!" : "Tap the two tools that traded places on the blue cart."}
    message={solved ? "You put the tools back where they belong." : help ?
      (miss!==undefined ? "That one matches. " : "") + "Compare the two yellow spots." :
      chosen.length ? "One found! Where’s the other one?" : "Compare the same spot on each cart."}
    onHint={()=>setHelp(true)}>
    <div className={s.compare}>
      <div className={s.cart} data-cols={cols} role="group" aria-label="Example cart">
        {guide.map((item,i)=><span key={i} role="img" aria-label={`Spot ${i+1}, ${nameOf(item)}`} data-hint={help && next===i}>
          <Supply id={item}/>
        </span>)}
      </div>
      <div className={s.wheels} aria-hidden/>
      <div className={s.cart} data-cols={cols} role="group" aria-label="Blue cart">
        {(solved ? guide : swapped).map((item,i)=><button key={i} type="button" disabled={solved || chosen.includes(i)}
          data-hint={help && next===i} data-found={chosen.includes(i)} onClick={()=>choose(i)}
          aria-label={`Blue cart, spot ${i+1}, ${nameOf(item)}`}>
          <Supply id={item}/>{chosen.includes(i) && <Check className={s.tick} aria-hidden/>}
        </button>)}
      </div>
      <div className={s.wheels} aria-hidden/>
    </div>
  </PlayFrame>;
}

export function Errands(props: RoundProps) {
  const [{people,tools,jobs}] = useState(()=>errandsSet(props.round));
  const [reading, setReading] = useState(true);
  const [selected, setSelected] = useState<number>();
  const [given, setGiven] = useState<number[]>([]);
  const [help, setHelp] = useState(false);
  const [feedback, setFeedback] = useState("");
  const solved = given.length===jobs.length;
  const remaining = jobs.filter(job=>!given.includes(job.person));
  const pick = remaining.find(job=>job.item===selected) ?? remaining[0];
  const notes = remaining.map(job=>"Give the " + nameOf(job.item) + " to the " + crew[job.person] + ".").join(" ");
  const clue = pick ? "Match the " + nameOf(pick.item) + " with the " + crew[pick.person] + "." : "";
  function toggleNote() {
    setReading(!reading);
    setSelected(undefined);
    setHelp(false);
    setFeedback("");
  }
  function chooseTool(item:number) {
    if (!remaining.some(job=>job.item===item)) {
      setHelp(true);
      setSelected(undefined);
      setFeedback("That’s extra gear.");
      return;
    }
    setFeedback("");
    setSelected(item);
  }
  function deliver(person:number) {
    if (selected===undefined) {
      setHelp(true);
      setFeedback("Pick a tool first.");
      return;
    }
    if (pick.person!==person) {
      setHelp(true);
      setFeedback("Try another helper.");
      return;
    }
    setGiven([...given,person]);
    setSelected(undefined);
    setHelp(false);
    setFeedback("Delivered!");
  }
  return <PlayFrame {...props} solved={solved}
    onHint={reading ? undefined : ()=>setHelp(true)}
    task={solved ? "All deliveries complete!" : reading ? "Remember the EMS radio message." :
      selected===undefined ? "Tap a tool for a helper." : "Who gets the " + nameOf(selected) + "?"}
    message={solved ? "You matched the gear to the helpers." : reading ? notes : help ?
      [feedback,clue].join(" ").trim() : feedback || "Tap Radio message to see the pairs again."}>
    {reading ? <>
      <div className={s.notes} aria-label="Radio message">
        {remaining.map(({item,person})=><div key={person}>
          <Supply id={item}/><ArrowRight aria-hidden/><CrewFace id={person}/>
        </div>)}
      </div>
      <button className={s.button} type="button" onClick={toggleNote}><Radio aria-hidden/> Start deliveries</button>
    </> : <div className={s.deliveries}>
      <div className={s.tools} data-cols={tools.length}>
        {tools.map(item=>{
          const delivered = jobs.some(job=>job.item===item && given.includes(job.person));
          return <button key={item} type="button" aria-label={nameOf(item)} aria-pressed={item===selected} disabled={solved || delivered}
            data-hint={help && pick?.item===item} data-fade={delivered} onClick={()=>chooseTool(item)}>
            <Supply id={item}/>
            {delivered && <Check aria-hidden className={s.tick}/>}
          </button>;
        })}
      </div>
      <div className={s.people} data-cols={people.length}>
        {people.map(person=>{
          const delivered = given.includes(person);
          return <button key={person} type="button" disabled={delivered} aria-label={crew[person]}
            data-hint={help && person===pick?.person} data-found={delivered} onClick={()=>deliver(person)}>
            <CrewFace id={person}/>
            {crew[person]}
            {delivered && <span><Supply id={jobs.find(job=>job.person===person)!.item}/></span>}
          </button>;
        })}
      </div>
      {!solved && <button className={s.button} type="button" onClick={toggleNote}><Radio aria-hidden/> Radio message</button>}
    </div>}
  </PlayFrame>;
}
