import { useEffect, useState } from "react";
import { Check, ChevronRight, Eye, EyeClosed, WandSparkles } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import { kitSizes, bubbleSets, findTwin, joinTwins, hunt, makeSheet, type Sticker } from "./levels";
import PlayFrame from "../PlayFrame";
import { brows, feelings, Portrait, smiles, ToyArt, toys, type Toy } from "./Art";
import type { Level } from "./index";
import s from "./Clinic.module.css";

// Comfort choices, distraction and honest preparation for a shot visit.
// https://www.cdc.gov/vaccines-children/before-during-after-shots/less-stress.html
// https://www.childrensmn.org/your-visit/preparing-for-your-visit/preparing-your-child/
export function ComfortKit({ stage, frame }: Level) {
  const [list, setList] = useState<Toy[]>([]);
  const [packed, setPacked] = useState<Toy[]>([]);
  const [peek, setPeek] = useState(false);
  const [help, setHelp] = useState(false);
  const [miss, setMiss] = useState<Toy>();
  const count = kitSizes[stage];
  useEffect(() => { setList(shuffle(toys).slice(0, count)); }, [count]);

  const solved = packed.length === count;
  const hidden = stage >= 2 && !!packed.length && !solved && !peek;
  const needed = list.find(toy => !packed.includes(toy));
  function pack(toy: Toy) {
    if (solved || packed.includes(toy)) return;
    if (!list.includes(toy)) {
      setMiss(toy);
      setPeek(true);
      return;
    }
    setMiss(undefined);
    setHelp(false);
    setPacked([...packed, toy]);
  }

  const message = solved ? "Teddy, our EMS bear, is ready! You can ask to bring a favorite toy."
    : help ? `Find the ${needed?.toLowerCase()} for Teddy.`
    : miss ? `${miss} isn’t on Teddy’s list. Check the pictures again.`
    : hidden ? "What else was on the list? Peek any time."
    : `Pack ${list.join(", ")} for Teddy.${stage >= 2 ? " The list hides after one pick." : ""}`;
  return (
    <PlayFrame {...frame} solved={solved} task="Pack Teddy’s favorites for the clinic." message={message}
      onUndo={packed.length ? () => { setPacked(packed.slice(0, -1)); setMiss(undefined); setHelp(false); } : undefined}
      onHint={() => { setHelp(true); setPeek(true); }}>
      <div className={s.kit}>
        <div className={s.pocket}>
          <ToyArt toy="Teddy"/>
          <b>{packed.length} / {count}</b>
        </div>
        <div className={s.wish}>
          {list.map(toy => <span key={toy} data-packed={packed.includes(toy)}>
            {hidden && !packed.includes(toy) ? "?" : <ToyArt toy={toy}/>}
            {packed.includes(toy) && <Check aria-hidden strokeWidth={4} />}
          </span>)}
        </div>
      </div>
      {stage >= 2 && !solved && !!packed.length && <button type="button" className={s.peek} onClick={() => setPeek(!peek)}>
        {hidden ? <Eye aria-hidden/> : <EyeClosed aria-hidden/>}{hidden ? "Peek at list" : "Hide list"}
      </button>}
      <div className={s.toys}>
        {toys.map(toy => (
          <button type="button" key={toy} disabled={!list.length || solved || packed.includes(toy)} onClick={() => pack(toy)}
            data-lit={help && toy === needed} data-checked={packed.includes(toy)}>
            <ToyArt toy={toy}/><span>{toy}</span>
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

// The child in the story names the feeling. The player copies an illustration.
// No points for being calm, guessing somebody else's feelings or hiding distress.
const faceScenes = [
  { face: 0, line: "The ambulance is loud. I feel worried.", end: "You can tell the medic when something worries you." },
  { face: 2, line: "What’s that beeping? I’m curious!", end: "You can ask the nurse what the sounds mean." },
  { face: 1, line: "That shot hurt. I feel sad.", end: "It’s okay to cry or tell someone it hurt." },
  { face: 4, line: "I’m angry. I want a turn to talk.", end: "It’s okay to be angry. You can ask the doctor to listen." },
];
export function Feelings({ stage, frame }: Level) {
  const { face, line, end } = faceScenes[stage];
  const [parts, setParts] = useState([3,3]);
  const [help, setHelp] = useState(false);
  const solved = parts.every(value => value === face);
  const next = parts[0] === face ? 1 : 0;
  const labels = ["Eyes","Mouth"];
  const groups = [brows, smiles];
  const message = solved ? end : help ? `Tap ${labels[next]} until you see ${groups[next][face]}.`
    : `Sam says, “${line}” Tap Eyes and Mouth to match the drawing.`;
  return (
    <PlayFrame {...frame} solved={solved} task={`Make Sam’s “${feelings[face]}” face.`} message={message} onHint={() => setHelp(true)}>
      <div className={s.faces}>
        <div><Portrait eyes={face}/><b>Sam</b></div>
        <div><Portrait eyes={parts[0]} mouth={parts[1]}/><b>Your drawing</b></div>
      </div>
      <div className={s.parts}>
        {parts.map((part, i) => (
          <button key={i} type="button" data-lit={help && next === i && !solved} data-checked={part === face}
            disabled={solved} onClick={() => setParts(parts.map((n,j) => i === j ? (n + 1) % feelings.length : n))}>
            <span>{labels[i]} {part === face ? <Check aria-label="matches" /> : <ChevronRight aria-hidden/>}</span>
            <small>{groups[i][part]}</small>
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

// This is a voluntary distraction game. Never measure breathing, listen to
// the player or require a particular pace. Only equal pairs can merge.
const bubbleMessages = [
  "Imagine blowing a soap bubble while you wait with the medic.",
  "A shot may pinch or sting. Watching bubbles is one way to take a break.",
  "Try a gentle pretend puff if you like. Tapping works too.",
  "You can ask a nurse for a distraction or choose to watch.",
];
export function Bubbles({ stage, frame }: Level) {
  const [history, setHistory] = useState([bubbleSets[stage]]);
  const [picked, setPicked] = useState<number>();
  const [tip, setTip] = useState("");
  const [hint, setHint] = useState(false);
  const board = history[history.length - 1];
  const active = picked === undefined ? undefined : board[picked];
  const solved = board.length === 1;
  const match = findTwin(board);
  function merge(i: number) {
    if (solved) return;
    setHint(false);
    if (picked === i) {
      setPicked(undefined);
      setTip("");
    } else if (picked === undefined) {
      if (!board.some((n,j) => j !== i && n === board[i])) {
        setTip("That bubble needs a twin. Make another pair first.");
        return;
      }
      setPicked(i);
      setTip(`Find one more ${board[i]}.`);
    } else if (board[i] !== active) {
      setTip(`Look for another bubble with ${active} on it.`);
    } else {
      const joined = joinTwins(board, picked, i);
      setHistory([...history, joined]);
      setPicked(undefined);
      setTip(`${board[i]} + ${board[i]} makes ${2 * board[i]}! Join another pair.`);
    }
  }
  return (
    <PlayFrame {...frame} task="Join twin bubbles until one is left." solved={solved}
      message={solved ? `One giant ${board[0]} bubble! ${bubbleMessages[stage]}` :
        hint ? `Tap the matching ${active ?? match} bubbles.` : tip || `Tap two bubbles with the same number. ${bubbleMessages[stage]}`}
      onHint={() => setHint(true)}
      onUndo={history.length > 1 || picked !== undefined ? () => {
        if (picked === undefined) setHistory(history.slice(0,-1));
        setPicked(undefined); setTip(""); setHint(false);
      } : undefined}>
      <div className={s.sky}>
        <WandSparkles className={s.wand} aria-hidden/>
        {board.map((value, i) => (
          <button key={i} type="button" aria-label={`Bubble ${value}`} disabled={solved}
            data-lit={hint && value === (active ?? match)} aria-pressed={picked === i} onClick={() => merge(i)}>
            <span key={value} data-size={value}>{value}</span>
          </button>
        ))}
      </div>
    </PlayFrame>
  );
}

function StickerArt({ name }: { name: Sticker }) {
  return (
    <svg className={s.sticker} aria-hidden viewBox="0 0 80 80" stroke="#122957" strokeWidth="4" strokeLinejoin="round">
      {name.includes("heart") && <path d="M40 72C19 56 -6 34 11 15Q25 3 40 22Q55 3 69 15C86 34 61 56 40 72Z" fill="#ff6789"/>}
      {name.includes("star") && <path d="M40 4L51 26L76 30L58 48L63 73L40 61L17 73L22 48L4 30L29 26Z" fill="#ffce36"/>}
      {name === "rainbow" && <>
        <path d="M6 60V50A34 34 0 0 1 74 50V60H6" fill="#ff6585"/>
        <path d="M15 60V50A25 25 0 0 1 65 50V60Z" fill="#ffdc3d"/>
        <path d="M24 60V50A16 16 0 0 1 56 50V60Z" fill="#71dfff"/>
        <path d="M33 62V50A7 7 0 0 1 47 50V62" fill="white"/>
      </>}
      {name === "flower" && <>
        {[0,1,2,3,4,5].map(i => <ellipse key={i} cx="40" cy="20" rx="12" ry="16" fill="#af97ff" transform={`rotate(${i*60} 40 40)`} />)}
        <circle cx="40" cy="40" r="15" fill="#ffde55"/>
      </>}
      {name.startsWith("spotted") && <path d="M30 38h.1m20 0h.1M40 50h.1" strokeLinecap="round" strokeWidth="9"/>}
    </svg>
  );
}

export function Stickers({ stage, frame }: Level) {
  const {target, total} = hunt[stage];
  const [board, setBoard] = useState<Sticker[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [help, setHelp] = useState(false);
  const [miss, setMiss] = useState<Sticker>();
  const solved = found.length === total;
  useEffect(() => { setBoard(makeSheet(stage)); }, [stage]);
  function pick(i: number) {
    if (solved || found.includes(i)) return;
    setHelp(false);
    if (board[i] !== target) {
      setMiss(board[i]);
      return;
    }
    setMiss(undefined);
    setFound([...found, i]);
  }
  return (
    <PlayFrame {...frame} solved={solved} task={`Find ${total} ${target}s.`} onHint={() => setHelp(true)}
      message={solved ? "All found! You can play I Spy with a grown-up while you wait."
        : help ? "Find the one with the yellow glow." : miss ? `That’s a ${miss}. Look for a ${target}.` :
        "Teddy and the medic are waiting at the ER. Play I Spy with them."}>
      <div className={s.search}>
        <div className={s.sample}>
          <ToyArt toy="Teddy"/>
          <StickerArt name={target} />
          <strong>{found.length} / {total}</strong>
        </div>
        <div className={s.sheet}>
          {board.map((name, i) => (
            <button key={i} type="button" disabled={solved || found.includes(i)} aria-label={name}
              data-lit={help && i === board.findIndex((n,j) => n === target && !found.includes(j))}
              data-checked={found.includes(i)} onClick={() => pick(i)}>
              <StickerArt name={name} />
              {found.includes(i) && <Check aria-hidden strokeWidth={4}/>}
            </button>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}
