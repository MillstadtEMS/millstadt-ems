"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Check, Hand, KeyRound, Plus } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import PlayFrame from "../PlayFrame";
import { Pic } from "./Art";
import s from "./Words.module.css";

type Round = { round: number; total: number; onNext: () => void; onWin: () => void };

function mixed<T>(values: readonly T[]) {
  const items = shuffle(values);
  if (items.every((item, i) => item === values[i])) items.push(items.shift()!);
  return items;
}

function Sign({ name, label = name }: { name: string; label?: string }) {
  return <div className={s.sign}><Pic name={name} /><strong>{label}</strong></div>;
}

const lockers = [
  ["ambulance", "bag"], ["kit", "radio", "van"], ["cone", "gloves", "light"], ["mask", "hat", "pen", "vest"],
];

function Lockers(props: Round) {
  const [doors] = useState(() => shuffle(lockers[props.round - 1]));
  const [keys] = useState(() => mixed(doors));
  const [opened, setOpened] = useState(0);
  const [help, setHelp] = useState("");
  const target = keys[opened];
  const solved = target === undefined;
  const letter = target?.[0];
  const hint = () => setHelp(`Look for the yellow door marked ${letter.toUpperCase()}.`);

  function unlock(word: string) {
    if (keys.indexOf(word) < opened) return;
    if (target !== word) return hint();
    setOpened(opened + 1);
    setHelp("");
  }

  return <PlayFrame {...props} task="Match the key to an EMS locker." solved={solved} onHint={hint}
    message={solved ? `Found the crew’s gear! ${doors.join(", ")}.` : help || `Find the capital letter for ${letter}.`}>
    <div className={s.row}>
      {doors.map(word => {
        const open = keys.indexOf(word) < opened;
        const cap = word[0].toUpperCase();
        return <button className={s.locker} key={word} aria-disabled={open} aria-label={open ? `${cap} for ${word}` : `Capital ${cap}`}
          data-done={open} data-tip={Boolean(help) && target === word} onClick={() => unlock(word)}>
          {open ? <><Pic name={word} /><small>{word}</small></> : <><span>{cap}</span><KeyRound size={22} /></>}
        </button>;
      })}
    </div>
    <div className={s.key}>{solved ? <Check aria-hidden /> : <><KeyRound aria-hidden /> {letter}</>}</div>
  </PlayFrame>;
}

const rhymes = [
  [["hat", "cat"], ["bag", "flag"]],
  [["truck", "duck"], ["vest", "nest"]],
  [["cot", "dot"], ["bell", "shell"]],
  [["van", "fan"], ["light", "kite"]],
];

function Rhymes(props: Round) {
  const pairs = rhymes[props.round - 1];
  const [cards] = useState(() => shuffle(pairs.flat()));
  const [selected, setSelected] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [tip, setTip] = useState("");
  const solved = done.length === cards.length;
  function hint() {
    const group = pairs.find(pair => selected ? pair.includes(selected) : !done.includes(pair[0]))!;
    setTip(group.join(" and "));
  }
  function pick(word: string) {
    if (done.includes(word)) return;
    setTip("");
    if (!selected || selected === word) return setSelected(selected ? "" : word);
    if (pairs.some(pair => pair.includes(selected) && pair.includes(word))) {
      setDone([...done, selected, word]);
      setSelected("");
    } else hint();
  }
  const message = solved ? pairs.map(pair => pair.join(" and ") + " rhyme!").join(" ")
    : tip ? `Say ${tip}. Hear the same ending?`
    : selected ? `Which word rhymes with ${selected}?` : `Say the words. ${cards.join(", ")}.`;
  return <PlayFrame {...props} task="Find two rhymes at the EMS station." solved={solved} message={message} onHint={hint}>
    <div className={s.grid}>
      {cards.map(word => <button className={s.card} key={word} aria-pressed={selected===word} data-done={done.includes(word)}
        aria-disabled={done.includes(word)} data-tip={tip.split(" and ").includes(word)} onClick={() => pick(word)}>
        <Pic name={word} /><span>{word}</span>
        {done.includes(word) && <Check aria-hidden />}
      </button>)}
    </div>
  </PlayFrame>;
}

// The first two words share the model's initial phoneme. A letter alone is not the sound.
const sounds = [
  ["fire truck", "truck", "flag", "fan", "bag", "pup"],
  ["bandage", "bandage", "bag", "bell", "light", "vest"],
  ["medic", "medic", "mask", "moon", "kit", "van"],
  ["siren", "siren", "sun", "sock", "flag", "hat"],
  ["police", "police", "pup", "pen", "truck", "cone"],
];

function Sounds(props: Round) {
  const [model, art, a, b, c, d] = sounds[props.round-1];
  const [options] = useState(() => shuffle([a,b,c,d]));
  const [found, setFound] = useState<string[]>([]);
  const [help, setHelp] = useState(false);
  const solved = found.length === 2;
  const target = found.includes(a) ? b : a;
  function find(word: string) {
    if (solved || found.includes(word)) return;
    if (word !== a && word !== b) return setHelp(true);
    setFound([...found, word]);
    setHelp(false);
  }
  const message = solved ? `${model}, ${a}, ${b}. Same first sound!` : help ? `Say ${model}, then ${target}. Listen to the start.`
    : found.length ? `Yes, ${found[0]}! Find one more.` : `Say ${options.join(", ")}.`;
  return <PlayFrame {...props} task={`Find two words that start like “${model}”.`} solved={solved} message={message} onHint={() => setHelp(true)}>
    <Sign name={art} label={model[0].toUpperCase() + " · " + model} />
    <div className={s.grid}>
      {options.map(word => <button key={word} className={s.card} data-tip={help && word === target}
        data-done={found.includes(word)} aria-disabled={solved || found.includes(word)} onClick={() => find(word)}>
        <Pic name={word} /><span>{word}</span>{found.includes(word) && <Check aria-hidden />}
      </button>)}
    </div>
  </PlayFrame>;
}

const beats = [
  ["nurse", "nurse"], ["doctor", "doc·tor"], ["shot", "shot"], ["bandage", "band·age"], ["medic", "med·ic"], ["ambulance", "am·bu·lance"],
];

function Clap(props: Round) {
  const [word, split] = beats[props.round-1];
  const count = split.split("·").length;
  const [taps, setTaps] = useState(0);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const solved = checked && taps === count;
  function change(n: number) {
    if (solved) return;
    setTaps(n);
    setChecked(false);
  }
  const message = solved || hint ? `${word} has ${count} beat${count === 1 ? "" : "s"}!` :
    checked ? taps < count ? "Try one more clap." : "Too many. Undo one clap." :
      "Tap Clap once for each beat. Then check.";
  return <PlayFrame {...props} task={`Clap the beats in “${word}”.`} solved={solved} message={message}
    onUndo={taps ? () => change(taps-1) : undefined} onHint={() => setHint(true)}>
    <div className={s.syllables}>
      {word === "shot" ? <div className={s.afterShot}><Pic name="nurse"/><Pic name="bandage"/><small>After a shot</small></div> : <Pic name={word} />}
      <strong>{hint || solved ? split : word}</strong>
    </div>
    <div className={s.beats} aria-label={taps + " claps"} role="img">
      {Array.from({length:4},(_,i) => <span key={i} data-done={i<taps}>{i<taps && <Hand aria-hidden />}</span>)}
    </div>
    <div className={s.row}>
      <button className={s.action} disabled={solved || taps===4} onClick={() => change(taps+1)}><Hand /> Clap</button>
      <button className={s.action} disabled={solved || !taps} onClick={() => setChecked(true)}><Check /> Check</button>
    </div>
  </PlayFrame>;
}

const spellings = ["bag", "van", "cot", "kit", "pen"];
function Build(props: Round) {
  const word = spellings[props.round-1];
  const [pieces] = useState(() => mixed(word.split("")));
  const [prefix, setPrefix] = useState("");
  const [tip, setTip] = useState(false);
  const next = word[prefix.length];
  const solved = prefix === word;
  function place(letter: string) {
    if (prefix.includes(letter)) return;
    if (letter !== next) return setTip(true);
    setPrefix(prefix+letter);
    setTip(false);
  }
  return <PlayFrame {...props} task={`Help Patch spell “${word}”.`} solved={solved} onHint={() => setTip(true)}
    onUndo={prefix ? () => { setPrefix(prefix.slice(0,-1)); setTip(false); } : undefined}
    message={solved ? `${word.split("").join(", ")}. ${word}!` : tip ? `Try the letter ${next}.` : "Tap the letters in order."}>
    <div className={s.build}><Pic name={word} />
      <div className={s.row}>{word.split("").map((letter,i) =>
        <span key={letter} className={s.slot} data-done={i < prefix.length}>{prefix[i] ?? (tip && i === prefix.length ? letter : "·")}</span>)}
      </div>
    </div>
    <div className={s.row}>{pieces.map(letter =>
      <button key={letter} className={s.tile} aria-disabled={prefix.includes(letter)} data-tip={tip && next === letter} onClick={() => place(letter)}>{letter}</button>)}
    </div>
  </PlayFrame>;
}

const windows = [
  ["pup","bag","kit"],["van","cot","hat"],["mask","vest","cone"],["nurse","doctor","medic"],
];

function Windows(props: Round) {
  const [panes] = useState(() => shuffle(windows[props.round-1]));
  const [queue] = useState(() => mixed(panes));
  const [sent,setSent] = useState(0);
  const [pos,setPos] = useState(1);
  const [tip,setTip] = useState(false);
  const solved = sent === queue.length;
  const word = queue[sent];
  const target = panes.indexOf(word);
  function move(to: number) {
    if (solved) return;
    setPos(to);
    setTip(false);
  }
  function deliver() {
    if (solved) return;
    if (pos!==target) return setTip(true);
    setSent(sent+1);
    setTip(false);
  }
  return <PlayFrame {...props} task="Send each word to its ambulance window." solved={solved}
    message={solved ? "All three words are home!" : tip ? `Move to the ${["left","middle","right"][target]} window for ${word}.` : `Move “${word}” under its picture. Tap Send.`}
    onHint={() => setTip(true)}>
    <div className={s.van}>
      <strong>Millstadt EMS · 3935</strong>
      <div className={s.windows}>
        {panes.map((name,i) => <button key={name} aria-label={name + " window"} aria-pressed={!solved && pos===i}
          data-tip={tip && i===target} disabled={solved} onClick={() => move(i)}>
          <Pic name={name}/>{queue.indexOf(name)<sent && <b>{name}</b>}
        </button>)}
      </div>
      <div className={s.rail}>{!solved && <span style={{gridColumn:pos+1}}>{word}</span>}</div>
    </div>
    {!solved && <div className={s.row}>
      <button className={s.action} aria-label="Move left" disabled={!pos} onClick={() => move(pos-1)}><ArrowLeft/></button>
      <button className={s.action} onClick={deliver}>Send</button>
      <button className={s.action} aria-label="Move right" disabled={pos===2} onClick={() => move(pos+1)}><ArrowRight/></button>
    </div>}
  </PlayFrame>;
}

const mixes = [
  ["sun","hat","Patch needs a sunhat."], ["flash","light","A medic needs a flashlight."],
  ["back","pack","A nurse needs a backpack."], ["wheel","chair","The hospital needs a wheelchair."],
];

function Mix(props: Round) {
  const [left,right,request] = mixes[props.round-1];
  const [columns] = useState(() => [0,1].map(i => {
    const options = shuffle(mixes.filter(pair => pair[i] !== mixes[props.round-1][i])).slice(0,2).map(pair => pair[i]);
    options.splice(1+Math.floor(Math.random()*2),0,mixes[props.round-1][i]);
    return options;
  }));
  const [pos,setPos] = useState([0,0]);
  const [checked,setChecked] = useState(false);
  const [hint,setHint] = useState(false);
  const pieces = columns.map((col,i)=>col[pos[i]]);
  const solved = checked && pieces.join("")===left+right;
  function spin(i:number) {
    if (solved) return;
    setPos(pos.map((number, index) => i===index ? (number+1)%columns[i].length : number));
    setChecked(false);
    setHint(false);
  }
  return <PlayFrame {...props} task={request} solved={solved}
    message={solved ? `${left} and ${right} make ${left+right}!` :
      checked || hint ? `Find ${left} on the left and ${right} on the right.` : "Tap each word to change it. Then tap Mix."}
    onHint={() => setHint(true)}>
    <Sign name={left+right} label={solved ? left+right : "?"} />
    <div className={s.row}>
      {columns.map((col,i) => <div className={s.wheel} key={i}>
        {i === 1 && <Plus aria-hidden/>}
        <button className={s.action} aria-label={`Change ${i===0?"first":"last"} word, ${pieces[i]}`} disabled={solved}
          data-done={(hint||checked)&&pieces[i]===[left,right][i]} onClick={() => spin(i)}>
          {col[pos[i]]}<ArrowDown size={19} aria-hidden/>
        </button>
      </div>)}
    </div>
    <button disabled={solved} className={s.action} onClick={() => setChecked(true)}>Mix</button>
  </PlayFrame>;
}

const lines = [
  ["Patch","Patch hops."], ["nurse","The nurse dances."], ["doctor","A doctor waves."],
  ["medic","The medic sings."], ["duck","Patch hugs a duck."],
];

function Sentences(props: Round) {
  const [person,line] = lines[props.round-1];
  const target = line.split(" ");
  const [tiles,setTiles] = useState(() => mixed(target));
  const [selected,setSelected] = useState(-1);
  const [hint,setHint] = useState(false);
  const first = tiles.findIndex((word,i) => target[i]!==word);
  const solved = first===-1;
  function swap(i: number) {
    if (solved) return;
    if (selected < 0) return setSelected(i);
    const next = [...tiles];
    [next[i],next[selected]] = [next[selected],next[i]];
    setTiles(next);
    setSelected(-1);
    setHint(false);
  }
  function showHint() {
    setSelected(first);
    setHint(true);
  }
  return <PlayFrame {...props} task={`Make this sentence. “${line}”`} solved={solved} onHint={showHint}
    message={solved ? `You fixed the story! ${line}` : hint ? `Tap “${target[first].replace(".", "")}” to move it into place.`
      : selected < 0 ? "Tap two words to swap them." : "Tap another word to swap places."}>
    <div className={s.scene} data-party={solved}>
      {person==="duck" && <Pic name="Patch"/>}<Pic name={person}/>
      {solved && <span>{["★","♫","☆","♫","♥"][props.round-1]}</span>}
    </div>
    <div className={s.row}>
      {tiles.map((word,i) => <button key={word} className={s.word} aria-pressed={selected===i}
        aria-disabled={solved} data-done={solved} data-tip={hint && word===target[first]} onClick={() => swap(i)}>{word}</button>)}
    </div>
  </PlayFrame>;
}

const boards = {
  "words-lockers": [Lockers,lockers.length], "words-rhyme": [Rhymes,rhymes.length],
  "words-sounds": [Sounds,sounds.length], "words-clap": [Clap,beats.length],
  "words-build": [Build,spellings.length], "words-windows": [Windows,windows.length],
  "words-mix": [Mix,mixes.length], "words-silly": [Sentences,lines.length],
} as const;

export default function Words({ id, onWin }: { id: string; onWin: () => void }) {
  const [round, setRound] = useState(1);
  const [Board, total] = boards[id as keyof typeof boards];
  return <div className={s.game}>
    <Board key={id + round} round={round} total={total} onWin={onWin} onNext={() => setRound(n=>Math.min(n+1,total))} />
  </div>;
}
