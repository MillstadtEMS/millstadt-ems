import { useEffect, useState } from "react";
import {
  Sun,
  Star,
  Moon,
  Cloud,
  Apple,
  Flower2,
  Check,
  PawPrint,
  Eye,
  EyeOff,
  Undo2,
  Music2,
  Radio,
  ScanHeart,
  type LucideIcon,
} from "lucide-react";
import { medals, pictures, type Find, type Medal } from "./adventure";
import type { EscapeAudio } from "./audio";
import s from "./game.module.css";

const shapes: Record<string, [LucideIcon, string]> = {
  Sun: [Sun, "#ffae16"],
  Star: [Star, "#eb76ff"],
  Moon: [Moon, "#98a9ff"],
  Cloud: [Cloud, "#65dafe"],
  Apple: [Apple, "#fa5365"],
  Flower: [Flower2, "#65dfab"],
};

export function Item({ name }: { name: string }) {
  const mark = shapes[name];
  if (mark) {
    const Shape = mark[0];
    return <Shape aria-hidden className={s.picture} fill={mark[1]} />;
  }
  const Symbol =
    name === "code"
      ? PawPrint
      : name === "order"
        ? ScanHeart
        : name === "radio"
          ? Radio
          : null;
  if (Symbol) return <Symbol className={s.picture} aria-hidden />;
  return (
    <i
      aria-hidden
      className={s.art}
      style={{
        backgroundImage: "url(/games/escape-ambulance/" + name + ".webp)",
      }}
    />
  );
}

export function Row({ items }: { items: string[] }) {
  return (
    <div className={s.row} role="img" aria-label={items.join(", ")}>
      {items.map((item, i) => (
        <span key={i}>
          <Item name={item} />
        </span>
      ))}
    </div>
  );
}

type Board = { sound: EscapeAudio; award: (name: Find) => void };
export function Pairs({ cards, sound, award }: Board & { cards: string[] }) {
  const [matched, setMatched] = useState<string[]>([]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);
  const complete = matched.length * 2 === cards.length;
  useEffect(() => {
    if (complete) {
      const id = setTimeout(() => award("code"), 530);
      return () => clearTimeout(id);
    }
    if (chosen.length === 2) {
      const id = setTimeout(() => setChosen([]), 850);
      return () => clearTimeout(id);
    }
  }, [chosen, complete, award]);
  function pick(i: number) {
    if (chosen.includes(i) || chosen.length === 2 || peek) return;
    if (!chosen.length) {
      setChosen([i]);
      sound.play("tap");
      return;
    }
    if (cards[chosen[0]] === cards[i]) {
      setMatched([...matched, cards[i]]);
      setChosen([]);
      sound.play("found");
    } else {
      setChosen([...chosen, i]);
      sound.play("wrong");
    }
  }
  return (
    <>
      <p aria-live="polite">
        {peek
          ? "Take a peek! Hide the pictures to play."
          : chosen.length === 2
            ? "Try another pair!"
            : "Flip two cards to find a pair."}{" "}
        <b>
          {matched.length} / {cards.length / 2}
        </b>
      </p>
      <div className={s.cards} data-big={cards.length > 8}>
        {cards.map((face, i) => {
          const done = matched.includes(face);
          const open = done || peek || chosen.includes(i);
          return (
            <button
              key={i}
              data-first={i === 0 ? "" : undefined}
              className={s.card}
              data-face={open}
              data-match={done}
              aria-label={
                "Card " +
                (i + 1) +
                (open ? ", " + face : "") +
                (done ? ", matched" : "")
              }
              onClick={() => pick(i)}
              disabled={done || peek}
            >
              {open ? <Item name={face} /> : <PawPrint fill="currentColor" />}
              {done && <Check className={s.check} />}
            </button>
          );
        })}
      </div>
      <button
        className={s.small}
        onClick={() => {
          setPeek(!peek);
          sound.play("tap");
        }}
      >
        {peek ? (
          <>
            <EyeOff /> Hide pictures
          </>
        ) : (
          <>
            <Eye /> Peek
          </>
        )}
      </button>
    </>
  );
}

export function CodeLock({
  target,
  sound,
  award,
  door = false,
}: { target: string[]; door?: boolean } & Board) {
  const [input, setInput] = useState<string[]>([]);
  const [reveal, setReveal] = useState(false);
  const [wrong, setWrong] = useState(false);
  const finished = input.length === target.length;
  const options = door
    ? medals
    : pictures.slice(0, target.length === 3 ? 4 : 6);
  useEffect(() => {
    if (!finished) return;
    const id = setTimeout(() => award(door ? "gold" : "scope"), 500);
    return () => clearTimeout(id);
  }, [finished, award, door]);
  function enter(value: string) {
    if (finished) return;
    if (target[input.length] === value) {
      setInput([...input, value]);
      setWrong(false);
      sound.play("pop");
    } else {
      setWrong(true);
      sound.play("wrong");
    }
  }
  return (
    <>
      <p aria-live="polite">
        {finished
          ? "Click! You did it!"
          : wrong
            ? "Try a different one. Check the clue below."
            : door
              ? "Tap the badges in the monitor’s order."
              : "Tap the pictures in the order on the note."}
      </p>
      <div className={s.slots}>
        {target.map((_, i) => (
          <span
            key={i}
            className={i === input.length ? (wrong ? s.wrong : s.next) : ""}
          >
            {input[i] ? <Item name={input[i]} /> : i + 1}
          </span>
        ))}
      </div>
      <div className={s.keys}>
        {options.map((value, i) => (
          <button
            key={value}
            className={s.choice}
            data-first={!i ? "" : undefined}
            aria-label={value}
            onClick={() => enter(value)}
          >
            <Item name={value} />
          </button>
        ))}
      </div>
      <div className={s.actions}>
        <button
          className={s.small}
          aria-expanded={reveal}
          onClick={() => {
            setReveal(!reveal);
            sound.play("tap");
          }}
        >
          {door ? <Music2 /> : <Eye />}
          {reveal ? "Hide" : "Show"} {door ? "pattern" : "note"}
        </button>
        <button
          className={s.small}
          disabled={!input.length || finished}
          onClick={() => {
            setInput(input.slice(0, -1));
            setWrong(false);
            sound.play("tick");
          }}
        >
          <Undo2 /> Undo
        </button>
      </div>
      {reveal && <Row items={target} />}
    </>
  );
}

export function MedalStrip({ earned }: { earned: Medal[] }) {
  return (
    <span className={s.medals} aria-label={earned.length + " of 3 badges"}>
      {medals.map((name) => (
        <span key={name} data-got={earned.includes(name)}>
          <Item name={name} />
        </span>
      ))}
    </span>
  );
}
