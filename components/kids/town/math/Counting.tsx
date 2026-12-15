import { useState, type ReactNode } from "react";
import { Check, Plus, Star } from "lucide-react";
import Pet from "../../puzzles/OddPets";
import { Bear, Cab } from "./MathArt";
import { Board, useTurns, range, type GameProps } from "./Board";
import { levels, numberChoices } from "./levels";
import { shuffle } from "@/lib/kids/play";
import s from "./Math.module.css";

function Ambulance({ children }: { children: ReactNode }) {
  return (
    <div className={s.ambulance}>
      <div className={s.box}>
        <div className={s.lightbar}>MILLSTADT EMS</div>
        {children}
      </div>
      <div className={s.cab}><Cab /></div>
    </div>
  );
}

export function Teddies(props: GameProps) {
  const n = levels.teddies[props.index];
  const { value: seats, move, onUndo, hint, onHint, notice, warn } = useTurns(range(n).map(() => -1));
  const [picked, pick] = useState(-1);
  const count = seats.filter(bear => bear >= 0).length;
  const solved = count === n;
  const nextBear = range(n).find(i => !seats.includes(i));
  const message = solved ? `${n} bears, ${n} spots. Off to the clinic!`
    : notice || (picked < 0 ? "Pick a teddy, then tap an empty spot." : "Find a spot with a plus sign.");
  function place(i: number) {
    if (picked < 0) return warn("Pick a teddy below first.");
    move(seats.map((item, slot) => slot === i ? picked : item));
    pick(-1);
  }
  return (
    <Board {...props} task="Give each teddy a spot in the ambulance." message={message} solved={solved}
      onHint={onHint} onUndo={picked >= 0 ? () => { pick(-1); warn(""); } : onUndo}>
      <div className={s.street}>
        <Ambulance>
          <div className={s.seats} style={{ gridTemplateColumns: `repeat(${n === 2 || n === 4 ? 2 : 3},1fr)` }}>
            {seats.map((id, i) => (
              <button key={i} type="button" disabled={id >= 0} onClick={() => place(i)}
                aria-label={id < 0 ? `Empty spot ${i+1}` : `Teddy ${id+1} in spot ${i+1}`}
                data-glow={hint && picked >= 0 && i === seats.indexOf(-1)}>
                {id < 0 ? <Plus size={32} strokeWidth={3} aria-hidden /> : <Bear n={id} />}
              </button>
            ))}
          </div>
        </Ambulance>
      </div>
      <div className={s.bears} role="group" aria-label="Teddies waiting">
        {seats.map((_, i) => (
          <button key={i} type="button" disabled={seats.includes(i)} aria-pressed={picked === i}
            aria-label={`Teddy ${i+1}`} data-glow={hint && picked < 0 && i === nextBear}
            onClick={() => { pick(i); warn(""); }}>
            {seats.includes(i) ? <Check aria-hidden /> : <Bear n={i} />}
          </button>
        ))}
      </div>
    </Board>
  );
}

export function Stars(props: GameProps) {
  const lit = levels.stars[props.index];
  const missing = 10 - lit;
  const [options] = useState(() => numberChoices(missing, 1));
  const { value: added, move, hint, onHint, onUndo } = useTurns(0);
  const solved = added === missing;
  const extra = Math.max(0, added - missing);
  const message = solved ? `${lit} + ${added} = 10. All lit up!`
    : hint ? `The station needs ${missing} more. Pick ${missing}.`
    : !added ? "Pick a group to fill every empty spot."
    : added < missing ? "Still some empty spots. Try a bigger group." : "Too many stars! Try a smaller group.";
  return (
    <Board {...props} task="Light 10 stars over the EMS station." solved={solved} message={message} onHint={onHint} onUndo={onUndo}>
      <div className={s.sky}>
        <div className={s.ten} role="img" aria-label={`${lit} stars lit, ${added} added. ${extra} extra.`}>
          {range(10).map(i => (
            <span key={i} data-empty={i >= lit + added}>
              <Star aria-hidden fill={i < lit ? "#ffda39" : i < lit + added ? "#72ffce" : "none"} />
            </span>
          ))}
        </div>
        {extra > 0 && <div className={s.extra}>Extra {range(extra).map(i => <Star key={i} fill="#72ffce" aria-hidden />)}</div>}
        <div className={s.station}>MILLSTADT EMS</div>
        <strong>{lit} + {added || "?"} {added && !solved ? `= ${lit+added}` : "= 10"}</strong>
      </div>
      <div className={s.groups} role="group" aria-label="Add one group of stars">
        {options.map(n => (
          <button key={n} type="button" aria-label={`Add ${n}`} aria-pressed={added === n} disabled={solved}
            data-glow={hint && n === missing} onClick={() => move(n)}>
            <span>{range(n).map(i => <Star key={i} fill="#ffda39" aria-hidden />)}</span>
            {n}
          </button>
        ))}
      </div>
    </Board>
  );
}

export function Pets(props: GameProps) {
  const [[dogs, cats]] = useState(() => shuffle(levels.pets[props.index]));
  const more = props.index % 2 === 0;
  const answer = more ? Math.max(dogs, cats) : Math.min(dogs, cats);
  const { value: selected, move, hint, onHint, onUndo } = useTurns(0);
  const solved = answer === selected;
  const compare = more ? "more" : "fewer";
  const message = solved ? `${answer} is ${more ? "more" : "less"} than ${dogs + cats - answer}!`
    : hint || selected ? `${dogs} pups and ${cats} kittens. Pick the ${more ? "bigger" : "smaller"} group.`
    : "Line up the pups and kittens with your eyes.";
  return (
    <Board {...props} task={`Which toy ambulance has ${compare} pets?`} message={message} solved={solved} onHint={onHint} onUndo={onUndo}>
      <div className={s.parade}>
        {[dogs,cats].map((n, row) => (
          <button type="button" key={row} aria-label={`${n} ${row ? "kittens" : "pups"}`}
            data-glow={(hint || solved) && n === answer} disabled={solved} onClick={() => move(n)}>
            <Ambulance>
              <div className={s.pets}>
                {range(n).map(i => (
                  <div key={i}>
                    <Pet look={row ? "cat" : "pup"} />
                    {(hint || !!selected) && <span>{i+1}</span>}
                  </div>
                ))}
              </div>
            </Ambulance>
          </button>
        ))}
      </div>
    </Board>
  );
}
