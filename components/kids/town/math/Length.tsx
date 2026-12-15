import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Flag } from "lucide-react";
import { RigArt } from "../../GearArt";
import { Board, range, useTurns, type GameProps } from "./Board";
import { Frog } from "./MathArt";
import { levels } from "./levels";
import s from "./Math.module.css";

export function Measure(props: GameProps) {
  const length = levels.lengths[props.index];
  const { value, move, hint, onHint, onUndo, notice, warn } = useTurns({ n:0, solved:false });
  const { n, solved } = value;
  const message = solved ? `The ambulance is ${length} blocks long!` : notice ||
    (hint ? `Stop at the dotted line after block ${length}.` : "Start on the left. Tap each space up to the line.");
  function place(i: number) {
    if (i >= n+1) return warn("No gaps! Tap the space right after the last block.");
    move({n: i < n ? i : i+1, solved:false});
  }
  function check() {
    if (n < length) return warn("Too short! Add another block.");
    if (n > length) return warn("Too long! Tap the first extra block to take it off.");
    move({n, solved:true});
  }
  return (
    <Board {...props} task="Measure the ambulance with blocks." solved={solved} message={message} onHint={onHint} onUndo={onUndo}>
      <div className={s.ruler}>
        <div className={s.rig} style={{width:`${100*length/6}%`}} role="img" aria-label={`The ambulance ends at space ${length}`}>
          <RigArt />
        </div>
        <div className={s.blocks} role="group" aria-label="Measuring blocks">
          {range(6).map(i=>(
            <button key={i} type="button" aria-label={`Space ${i+1}`} aria-pressed={i<n} disabled={solved}
              data-glow={hint && ((n < length && i === n) || (n > length && i === length))}
              onClick={()=>place(i)}>{i<n ? i+1 : "+"}</button>
          ))}
        </div>
      </div>
      <button className={s.check} type="button" disabled={solved} data-glow={hint && n === length} onClick={check}>
        <Check aria-hidden/> Check {n} {n === 1 ? "block" : "blocks"}
      </button>
    </Board>
  );
}

export function Hops(props: GameProps) {
  const [base, from, goal] = levels.hops[props.index];
  const direction = Math.sign(goal-from);
  const { value: here, previous, move, hint, onHint, onUndo, notice, warn } = useTurns(from);
  const left = Math.abs(goal - here);
  const solved = left === 0;
  const message = solved ? `Frog Medic reached the clinic at ${goal}!` : notice ||
    (hint ? `Hop ${Math.min(3,left)} to the ${direction > 0 ? "right" : "left"}.` : "Pick how many spaces to hop. Land on the flag!");
  function hop(n:number) {
    if(n > left) return warn("That skips past the flag. Try a shorter hop.");
    move(here + n * direction);
  }
  return (
    <Board {...props} task={`Help Frog Medic hop from ${from} to ${goal}.`} message={message} solved={solved} onHint={onHint} onUndo={onUndo}>
      <div className={s.pond} role="img" aria-label={`Frog on ${here}. Clinic flag on ${goal}.`}>
        {range(6).map(i => (
          <div key={i} data-goal={base+i === goal}>
            {base+i === goal && <span>Clinic<Flag aria-hidden fill="#ffda39"/></span>}
            {base+i === here && <div className={s.frog} style={{ "--jump": `${100*((previous ?? here)-here)}%` } as CSSProperties}><Frog/></div>}
            <b>{base+i}</b>
          </div>
        ))}
      </div>
      <div className={s.numbers} role="group" aria-label="Hop distance">
        {[1,2,3].map(n=>(
          <button key={n} type="button" aria-label={`Hop ${n} ${direction > 0 ? "right" : "left"}`}
            data-glow={hint && n === Math.min(3,left)} disabled={solved} onClick={()=>hop(n)}>
            {direction < 0 && <ArrowLeft aria-hidden/>}{n}{direction > 0 && <ArrowRight aria-hidden/>}
          </button>
        ))}
      </div>
    </Board>
  );
}
