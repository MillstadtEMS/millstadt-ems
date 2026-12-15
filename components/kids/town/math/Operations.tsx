import { GearArt } from "../../GearArt";
import { Sticker } from "../../puzzles/ParadeArt";
import { Board, PickTotal, range, useTurns, type GameProps } from "./Board";
import { FireTruck, Helper, Strawberry } from "./MathArt";
import { levels, weights, weightHint, sum } from "./levels";
import s from "./Math.module.css";

export function Scales(props: GameProps) {
  const target = levels.weights[props.index];
  const { value: loaded, move, hint, onHint, onUndo } = useTurns<number[]>([]);
  const total = sum(loaded);
  const solved = total === target;
  const tip = weightHint(loaded, target);
  const message = solved ? `Both sides weigh ${target}!`
    : hint ? `${tip && loaded.includes(tip) ? "Take off" : "Add"} bag ${tip}.`
    : !total ? "Tap bags to put them on the right."
    : total < target ? "The right side is lighter. Try adding weight." : "Too heavy! Tap a bag again to take it off.";
  const tilt = Math.sign(total - target);
  return (
    <Board {...props} task="Balance the medics’ bags." message={message} solved={solved} onHint={onHint} onUndo={onUndo}>
      <div className={s.scale} role="img" aria-label={`Left side weighs ${target}. Right side weighs ${total}.`}>
        <svg viewBox="0 0 400 190" aria-hidden stroke="#122957" strokeWidth="5" strokeLinejoin="round">
          <path d="M167 174 194 117H206L233 174Z" fill="#fec840"/>
          <rect x="151" y="167" width="98" height="14" rx="6" fill="#2670b0"/>
          <path d={`M70 ${120-tilt*22}L330 ${120+tilt*22}`} strokeWidth="13" strokeLinecap="round"/>
          <circle cx="200" cy="120" r="13" fill={solved ? "#30eca2" : "#ffce36"}/>
        </svg>
        {[target, total].map((amount, i) => (
          <div key={i} className={s.pan} style={{ left: i ? "82.5%" : "17.5%", top: `${100 * (120 + (i ? 1 : -1)*tilt*22) / 190}%` }}>
            <div>{i === 0 ? <GearArt id="bag"/> : loaded.map(w => <GearArt key={w} id="bag"/>)}</div>
            <strong>{amount}</strong>
          </div>
        ))}
      </div>
      <div className={s.bags} role="group" aria-label="Toggle bags on the right pan">
        {weights.map(w => (
          <button key={w} type="button" aria-label={`Bag ${w}`} aria-pressed={loaded.includes(w)} disabled={solved} data-glow={hint && w === tip}
            onClick={() => move(loaded.includes(w) ? loaded.filter(x => x !== w) : [...loaded, w])}>
            <GearArt id="bag"/><b>{w}</b>
            <span>{range(w).map(i => <i key={i} />)}</span>
          </button>
        ))}
      </div>
    </Board>
  );
}

export function Picnic(props: GameProps) {
  const groups = levels.baskets[props.index];
  const answer = sum(groups);
  const { value, move, hint, onHint, onUndo } = useTurns({ baskets: [] as number[], guess: -1 });
  const { baskets, guess } = value;
  const solved = guess === answer;
  const ready = baskets.length === 2;
  const fruit = sum(baskets.map(i => groups[i]));
  const message = solved ? `${groups[0]} + ${groups[1]} = ${answer} berries!`
    : !ready ? "Tap each basket to fill the plate."
    : guess >= 0 ? "Count every berry on the plate. Try again!"
    : hint ? `Count both groups. There are ${answer} in all.` : "How many berries are on the plate?";
  return (
    <Board {...props} task="Make a picnic for the nurse and medic." solved={solved} message={message} onHint={onHint} onUndo={onUndo}>
      <div className={s.picnic}>
        <div className={s.baskets}>
          {groups.map((n, i) => (
            <button type="button" key={i} disabled={baskets.includes(i)}
              data-glow={hint && !baskets.includes(i)}
              aria-label={`${i === 0 ? "Nurse" : "Medic"} basket, ${baskets.includes(i) ? 0 : n} berries`}
              onClick={() => move({ baskets: [...baskets, i], guess: -1 })}>
              <span><Helper nurse={!i} />{i === 0 ? "Nurse" : "Medic"}</span>
              <span>{!baskets.includes(i) ? range(n).map(j => <Strawberry key={j}/>) : "Empty"}</span>
            </button>
          ))}
        </div>
        <div className={s.plate} role="img" aria-label={`${fruit} berries on the plate`}>
          {range(fruit).map(i => (
            <div key={i}><Strawberry/>{(hint || guess >= 0) && <b>{i+1}</b>}</div>
          ))}
        </div>
        <strong>{groups[0]} + {groups[1]} = {solved ? answer : "?"}</strong>
      </div>
      {ready && <PickTotal answer={answer} solved={solved} hint={hint} pick={n => move({ baskets, guess:n })}/>}
    </Board>
  );
}

export function Bays(props: GameProps) {
  const [total, send] = levels.bays[props.index];
  const answer = total - send;
  const { value, move, hint, onHint, onUndo } = useTurns({ gone: [] as number[], guess: -1 });
  const { gone, guess } = value;
  const ready = gone.length === send;
  const solved = guess === answer;
  const message = solved ? `${total} − ${send} = ${answer}. ${answer === 0 ? "All the bays are empty!" : "You got it!"}`
    : !ready ? `Tap an ambulance to send it out. ${gone.length} of ${send} sent.`
    : hint || guess >= 0 ? `Count the yellow ambulances. ${answer ? "Skip the empty bays." : "None left means zero."}`
    : "How many ambulances stayed behind?";
  const slots = range(total);
  return (
    <Board {...props} task={`Send out ${send} ${send === 1 ? "ambulance" : "ambulances"}.`} solved={solved} message={message} onHint={onHint} onUndo={onUndo}>
      <div className={s.building}>
        <div><FireTruck />MILLSTADT EMS</div>
        <div className={s.bays}>
          {slots.map(i => (
            <button type="button" key={i} disabled={ready || gone.includes(i)}
              aria-label={`${gone.includes(i) ? "Empty" : "Ambulance"} bay ${i+1}`}
              data-glow={!ready && hint && i === slots.find(j=>!gone.includes(j))}
              onClick={() => move({gone:[...gone, i], guess:-1})}>
              <Sticker toy="Ambulance"/>
              {gone.includes(i) && <span>Out</span>}
            </button>
          ))}
        </div>
        <strong>{total} − {send} = {solved ? answer : "?"}</strong>
      </div>
      {ready && <PickTotal answer={answer} solved={solved} hint={hint} pick={n => move({gone, guess:n})}/>}
    </Board>
  );
}
