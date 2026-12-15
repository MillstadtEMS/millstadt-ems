import { useState } from "react";
import { ArrowUp, Check, Music, Pause, Radio } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import { compass, newBags, radioSet, patchSet } from "./levels";
import PlayFrame from "../PlayFrame";
import { Bag, MiniRig, Patch, Sign, shapes, symbols } from "./Art";
import type { RoundProps } from "./index";
import s from "./games.module.css";

export function TagSwitch(props: RoundProps) {
  const [bags] = useState(() => newBags(props.round));
  const [placed, setPlaced] = useState(0);
  const [help, setHelp] = useState(false);
  const solved = placed === bags.length;
  const { pictureRule, picture, number, answer } = bags[Math.min(placed, bags.length-1)];
  const target = pictureRule ? symbols[picture] : "number " + number;
  function sort(bin: number) {
    if (bin !== answer) { setHelp(true); return; }
    setPlaced(placed+1);
    setHelp(false);
  }
  return <PlayFrame {...props} solved={solved} onHint={() => setHelp(true)}
    task={solved ? "The EMS bags are sorted!" : "Match the " + (pictureRule ? "picture" : "number") + " on the EMS bag."}
    message={solved ? "All the bags are in the right bins." : help ? "Look for the " + target + " in the green ring." :
      props.round < 3 ? "Tap a bin with the same " + (pictureRule ? "picture." : "number.") : "Watch the green ring. The rule can change!"}>
    <div className={s.bag}>
      <div role="img" aria-label={symbols[picture] + ", number " + number}><Bag picture={picture} number={number} byPicture={pictureRule}/></div>
      <div className={s.ticket}>
        {solved ? <Check aria-hidden/> : pictureRule ? <Sign id={picture}/> : <b>{number}</b>}
        <span>{placed} / {bags.length} sorted</span>
      </div>
    </div>
    <div className={s.two}>
      {[0,1].map(i=><button key={i} type="button" className={s.bin} aria-label={`Bin ${i+1}, ${symbols[i]}`}
        data-hint={help && i===answer} disabled={solved} onClick={()=>sort(i)}>
        <span data-ring={help && pictureRule && i===answer}><Sign id={i}/></span>
        <span data-ring={help && !pictureRule && i===answer}>{i+1}</span>
      </button>)}
    </div>
  </PlayFrame>;
}

export function RadioFreeze(props: RoundProps) {
  const [tune] = useState(() => radioSet(props.round));
  const [step, setStep] = useState(1);
  const [help, setHelp] = useState(false);
  const solved = step === tune.length;
  const i = Math.min(step, tune.length-1);
  const same = tune[i].every((n, j) => n === tune[i-1][j]);
  const note = same ? "Same pictures. Tap Freeze." : "A picture changed. Tap Beep.";
  function check(freeze: boolean) {
    if (freeze !== same) { setHelp(true); return; }
    setStep(step+1);
    setHelp(false);
  }
  return <PlayFrame {...props} solved={solved} onHint={() => setHelp(true)}
    task="EMS radio game! Same signal? Freeze. Different? Beep!"
    message={solved ? "You caught the changes and the repeats!" : help ? note : "Look at both screens. Take your time."}>
    <div className={s.radio}>
      <header><Radio aria-hidden/> EMS <b>{step-1} / {tune.length-1}</b></header>
      <div aria-live="polite">
        {[i-1,i].map((index, side)=><section key={side}>
          {side ? "Now" : "Before"}
          <div role="img" aria-label={tune[index].map(n=>symbols[n]).join(", ")}>
            {tune[index].map(n=><Sign key={n} id={n}/>)}
          </div>
        </section>)}
      </div>
      <footer aria-hidden>{Array.from({length:10},(_,k)=><i key={k}/>)}</footer>
    </div>
    <div className={s.two}>
      <button className={s.button} data-hint={help && same} type="button" onClick={()=>check(true)} disabled={solved}>
        <Pause aria-hidden fill="#2391ea"/> Freeze
      </button>
      <button className={s.button} data-hint={help && !same} type="button" onClick={()=>check(false)} disabled={solved}>
        <Music aria-hidden/> Beep
      </button>
    </div>
  </PlayFrame>;
}

const directions = ["up","up right","right","down right","down","down left","left","up left"];
export function Turnaround(props: RoundProps) {
  const options = compass[props.round-1];
  const [facing] = useState(() => shuffle(options)[0]);
  const answer = (facing + 4)%8;
  const [help, setHelp] = useState(false);
  const [solved, setSolved] = useState(false);
  return <PlayFrame {...props} solved={solved} onHint={() => setHelp(true)}
    task={solved ? "You turned 3935 around!" : "Tap the arrow opposite the yellow one."}
    message={solved ? "The ambulance now points " + directions[answer] + "." : help ?
        "Look behind the rig. Try " + directions[answer] + "." : "The little arrow on the ambulance points " + directions[facing] + "."}>
    <div className={s.compass}>
      {[7,0,1,6,-1,2,5,4,3].map(dir => dir===-1 ?
        <div key={dir} className={s.rig} role="img" aria-label={"3935 pointing " + directions[solved ? answer : facing]}>
          <MiniRig dir={solved ? answer : facing}/>
        </div> : options.includes(dir) ?
          <button type="button" aria-label={"Point " + directions[dir]} key={dir}
            data-hint={(help || solved) && dir===answer} disabled={solved} onClick={()=>dir===answer ? setSolved(true) : setHelp(true)}>
            <ArrowUp strokeWidth={3.6} aria-hidden style={{ transform: "rotate(" + dir*45 + "deg)" }}/>
          </button> : <i key={dir} aria-hidden/>)}
    </div>
  </PlayFrame>;
}

export function Picker(props: RoundProps) {
  const [{patches, goal}] = useState(() => patchSet(props.round));
  const [clue, setClue] = useState("");
  const [solved, setSolved] = useState(false);
  const [help, setHelp] = useState(false);
  function choose(item: typeof goal) {
    if (item === goal) { setSolved(true); return; }
    setClue(item.frame === goal.frame ? "Right shape! Look for the " + symbols[goal.mark] + "." :
      item.mark === goal.mark ? "Right picture! Look for a " + shapes[goal.frame] + "." : "Check both clues at the top.");
    setHelp(true);
  }
  return <PlayFrame {...props} solved={solved} onHint={()=>{setHelp(true);setClue("");}}
    task="Find the EMS patch that fits both clues."
    message={solved ? "Shape and picture both match!" : clue || "Find a " + shapes[goal.frame] + " with a " + symbols[goal.mark] + "."}>
    <div className={s.clues}>
      <Patch shape={goal.frame}/> <b>+</b> <Sign id={goal.mark}/> <b>=</b>
      {help || solved ? <Patch shape={goal.frame} icon={goal.mark}/> : <b>?</b>}
    </div>
    <div className={s.patches} data-cols={props.round===1 ? 2 : props.round===4 ? 4 : 3}>
      {patches.map((item,i)=><button key={i} type="button" aria-label={shapes[item.frame]+" with "+symbols[item.mark]}
        disabled={solved} data-fade={help && item.frame!==goal.frame} data-hint={solved && item===goal}
        onClick={()=>choose(item)}>
        <Patch shape={item.frame} icon={item.mark}/>
      </button>)}
    </div>
  </PlayFrame>;
}
