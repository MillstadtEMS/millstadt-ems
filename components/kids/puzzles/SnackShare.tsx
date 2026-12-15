"use client";

import { useState } from "react";
import { CountFrame } from "./CountFrame";
import { Biscuit, Puppy } from "./CountPups";
import s from "./Count.module.css";

const pups = ["Patch", "Pip", "Dot"];
const rounds = [
  { pups: 2, each: 1 },
  { pups: 3, each: 1 },
  { pups: 2, each: 2 },
  { pups: 3, each: 2 },
  { pups: 3, each: 3 },
];

export default function SnackShare({ onWin }: { onWin: () => void }) {
  const [index, setIndex] = useState(0);
  // Each entry is a single biscuit. Undo returns exactly the last one given.
  const [gifts, setGifts] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const level = rounds[index];
  const friends = pups.slice(0, level.pups);
  const total = level.pups * level.each;
  const left = total - gifts.length;
  const bowls = friends.map((_, id) => gifts.filter(n => n === id).length);
  const success = left === 0 && bowls.every(value => value === level.each);
  const takeBack = !success && left === 0;
  const nextPup = bowls.indexOf(takeBack ? Math.max(...bowls) : Math.min(...bowls));

  function tap(id: number) {
    if (success) return;
    if (takeBack) {
      if (bowls[id] <= level.each) {
        setHint(true);
        return;
      }
      const remove = gifts.lastIndexOf(id);
      setGifts(gifts.filter((_, i) => i !== remove));
      setHint(true);
      return;
    }
    setGifts([...gifts, id]);
    if (left === 1 && bowls.every((count, i) => count + Number(i === id) === level.each)
      && index === rounds.length - 1) onWin();
  }

  const message = success ? `High paw! ${level.each} for each pup!` :
    takeBack ? `Tap ${friends[nextPup]} to take one back.` :
    hint ? `Give one to ${friends[nextPup]}. Each pup needs ${level.each}.` :
    gifts.length ? `${left} left! Give each pup the same number.` : "Tap a pup to give one treat.";

  return (
    <CountFrame index={index} total={rounds.length} title="Share treats with the rescue pups!" message={message}
      success={success} hint={() => setHint(true)}
      undo={gifts.length ? () => setGifts(gifts.slice(0, -1)) : undefined}
      next={() => { setIndex(index + 1); setGifts([]); setHint(false); }}
    >
      <div className={s.picnic}>
        <div className={s.tray} role="img" aria-label={`${left} treats left out of ${total}`}>
          {Array.from({ length: total }, (_, i) => <Biscuit key={i} used={i >= left} />)}
        </div>
        <div className={s.friends} role="group" aria-label="Rescue pups">
          {friends.map((name, id) => {
            const count = bowls[id];
            return (
              <button key={name} type="button" onClick={() => tap(id)} disabled={success}
                data-glow={!success && (hint || takeBack) && nextPup === id}
                aria-label={`${name}, ${count} treats. ${takeBack ? "Take one back" : "Give one"}`}>
                <span>{name}</span>
                <span className={s.pet} key={count}><Puppy id={id} happy={count > 0}/></span>
                <span className={s.bowl}>
                  <span className={s.pile}>
                    {Array.from({ length: count }, (_, i) => <Biscuit key={i}/>)}
                  </span>
                  <strong>{count}</strong>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </CountFrame>
  );
}
