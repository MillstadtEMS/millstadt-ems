import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Hospital, House, School, Trees } from "lucide-react";
import { notes, newNote, storyOrder, offsets, alignHint } from "./levels";
import PlayFrame from "../PlayFrame";
import { Portrait, ToyArt, feelings, type Role, type Toy } from "./Art";
import type { Level } from "./index";
import s from "./Clinic.module.css";

// Fictional handoffs, never a report for a real patient. Responsibility for
// passing information stays with the adults. https://psnet.ahrq.gov/primer/handoffs
const places = [School, Trees, House];
const comforts = ["Book", "Headphones", "Teddy"] as const;
const details = [["School","Park","Home"], [feelings[0],feelings[1],feelings[4]], comforts];
const factNames = ["Place", "Feeling", "Favorite"];
function Detail({ field, value }: { field: number; value: number }) {
  const Place = places[value];
  return (
    <>
      {field === 0 && <Place strokeWidth={2} aria-hidden />}
      {field === 1 && <Portrait eyes={[0,1,4][value]} />}
      {field === 2 && <ToyArt toy={comforts[value]}/>}
      <span>{details[field][value]}</span>
    </>
  );
}

export function Handoff({ stage, frame }: Level) {
  const target = notes[stage];
  const [copy, setCopy] = useState(() => newNote(stage));
  const [hint, setHint] = useState(false);
  const wrong = copy.findIndex((value,i) => value !== target[i]);
  const solved = wrong < 0;
  const place = ["school", "the park", "home"][target[0]];
  const story = `Sam fell at ${place}, feels ${details[1][target[1]].toLowerCase()} and wants ${["a book", "headphones", "Teddy"][target[2]]}.`;
  return (
    <PlayFrame {...frame} solved={solved} task="Tap the nurse’s cards to match the medic’s."
      message={solved ? "Both boards match. The medic tells the nurse what happened. That’s called a handoff."
        : hint ? `Tap the nurse’s ${factNames[wrong].toLowerCase()} card until it says ${details[wrong][target[wrong]]}.` : story}
      onHint={() => setHint(true)}>
      <div className={s.handoff}>
        <div className={s.record}>
          <div className={s.identity}><Portrait role="Medic"/>Medic</div>
          {target.map((v,i) => <div key={i} className={s.detail}><Detail field={i} value={v}/></div>)}
        </div>
        <div className={s.record}>
          <div className={s.identity}><Portrait role="Nurse"/>Nurse</div>
          {copy.map((value,i) => (
            <button key={i} className={s.detail} type="button" data-lit={hint && i === wrong}
              disabled={solved} data-checked={value === target[i]} aria-label={`${factNames[i]}, ${details[i][value]}`}
              onClick={() => setCopy(copy.map((v,j) => j === i ? (v+1)%3 : v))}>
              <Detail field={i} value={value}/>
              {value === target[i] && <Check aria-label="Matches" strokeWidth={4}/>}
            </button>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}

type Picture = Role | Toy | "Hospital";
type Card = [Picture, string];
const tales: { line: string; cards: Card[] }[] = [
  {
    line: "The medic meets Sam. They ride in the ambulance. They arrive at the hospital.",
    cards: [["Medic","Meet the medic"],["Toy ambulance","Ride together"],["Hospital","Arrive"]],
  },
  {
    line: "The medic tells the nurse what happened. The nurse asks Sam a question. Sam answers.",
    cards: [["Medic","Share the story"],["Nurse","Ask Sam"],["Sam","Answer"]],
  },
  {
    line: "Sam asks about an X-ray. The doctor explains it. Then Sam picks a book.",
    cards: [["Sam","Ask about X-rays"],["Doctor","Explain"],["Book","Read together"]],
  },
  {
    line: "At a later checkup, the nurse says a shot may pinch. Sam asks for Teddy. A grown-up brings Teddy.",
    cards: [["Nurse","Explain the shot"],["Sam","Ask for Teddy"],["Teddy","Bring Teddy"]],
  },
];
function PictureArt({ picture }: { picture: Picture }) {
  if (picture === "Hospital") return <Hospital aria-hidden fill="#a1e9ff" strokeWidth={1.8}/>;
  if (picture === "Sam" || picture === "Nurse" || picture === "Doctor" || picture === "Medic") {
    return <Portrait role={picture} eyes={picture === "Sam" ? 2 : 3}/>;
  }
  return <ToyArt toy={picture}/>;
}

export function Story({ stage, frame }: Level) {
  const { cards, line } = tales[stage];
  const [deck, setDeck] = useState<number[]>([]);
  const [placed, setPlaced] = useState(0);
  const [help, setHelp] = useState(false);
  const [miss, setMiss] = useState(false);
  useEffect(() => { setDeck(storyOrder()); }, []);
  const solved = placed === cards.length;
  return (
    <PlayFrame {...frame} solved={solved} task="Tap the pictures in story order."
      message={solved ? "Story complete! Real visits can happen in a different order." : help ?
        `Find “${cards[placed][1]}” next.` : miss ? `That comes later. ${line}` : line}
      onHint={() => setHelp(true)} onUndo={placed ? () => { setPlaced(placed-1); setHelp(false); setMiss(false); } : undefined}>
      <div className={s.timeline}>
        {cards.map(([picture,title],i) => <div key={picture} data-checked={i < placed}>
          {i < placed ? <><PictureArt picture={picture}/>{title}</> : <strong>{i+1}</strong>}
        </div>)}
      </div>
      {placed < 3 && <div className={s.pages}>
        {deck.map(i => <button type="button" key={i} data-lit={help && i === placed} disabled={i < placed}
          onClick={() => {
            if (i !== placed) { setMiss(true); return; }
            setMiss(false); setHelp(false); setPlaced(placed+1);
          }}>
          <PictureArt picture={cards[i][0]}/>{cards[i][1]}
        </button>)}
      </div>}
    </PlayFrame>
  );
}

// A simplified, non-diagnostic hand drawing. The task is spatial alignment.
// https://www.chop.edu/treatments/general-radiography-x-ray
function Hand({ film }: { film: boolean }) {
  const fingers = [
    "M-6 34L-26 18 M-29 15L-35 8 M-38 5L-44 -2",
    "M-8 29L-21 1 M-22 -4L-25 -19 M-26 -24L-27 -32 M-28 -37L-29 -43",
    "M-2 30L-7 -2 M-7 -7L-8 -24 M-8 -29L-8 -39 M-8 -44L-8 -52",
    "M5 30L9 0 M10 -5L11 -21 M12 -26L13 -35 M14 -40L15 -46",
    "M11 32L23 7 M25 2L28 -9 M29 -14L31 -21 M32 -26L34 -31",
  ];
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none" stroke={film ? "#ecffff" : "#ffc44e"}>
      <path d="M-11 50V38Q-22 28 -28 14L-19 -1L-6 -2L8 0L22 7L14 37V50Z" strokeWidth="12" fill={film ? "#90e7ff" : "#ffc44e"} opacity={film ? .18 : 1}/>
      {film && fingers.map((line,i) => <path key={i} d={line} stroke="#173957" strokeWidth="6.5"/>)}
      {fingers.map((line,i) => <path key={i} d={line} strokeWidth={film ? 4.2 : 12}/>)}
      <path d="M-6 54L-6 45M7 54L7 45" strokeWidth={film ? 6 : 14}/>
      {film && <path d="M-9 37h.01M-3 37h.01M3 37h.01M9 37h.01M-6 41h.01M1 41h.01M7 41h.01" strokeWidth="3.7"/>}
    </g>
  );
}

const arrows = [
  { x:-1,y:0,label:"Left",Icon:ArrowLeft }, { x:0,y:-1,label:"Up",Icon:ArrowUp },
  { x:0,y:1,label:"Down",Icon:ArrowDown }, { x:1,y:0,label:"Right",Icon:ArrowRight },
];
export function Xray({ stage, frame }: Level) {
  const [[x,y], setSpot] = useState(offsets[stage]);
  const [hint, setHint] = useState(false);
  const solved = !x && !y;
  const next = alignHint(x, y);
  const position = [x && `${Math.abs(x)} ${x<0?"left":"right"}`, y && `${Math.abs(y)} ${y<0?"up":"down"}`].filter(Boolean).join(" and ");
  const angle = [0,-14,14,0][stage];
  return (
    <PlayFrame {...frame} task="Move the white bones onto the gold hand." solved={solved} onHint={() => setHint(true)}
      message={solved ? "A match! An X-ray can show the doctor bones inside your hand. This one is a drawing."
        : hint ? `Tap ${next}.` : `The pretend X-ray is ${position} from the hand. Tap the arrows to slide it.`}>
      <div className={s.xray}>
        <div className={s.viewer}>
          <svg viewBox="-150 -112 300 224" aria-hidden>
            <g transform={`rotate(${angle})`}><Hand film={false}/></g>
            <g transform={`translate(${x*31} ${y*21}) rotate(${angle})`}><Hand film/></g>
          </svg>
        </div>
        <div className={s.arrows}>
          {arrows.map(a => (
            <button type="button" key={a.label} aria-label={a.label} data-lit={hint && next === a.label && !solved}
              disabled={solved || Math.abs(x+a.x)>2 || Math.abs(y+a.y)>2}
              onClick={() => setSpot([x+a.x,y+a.y])}><a.Icon aria-hidden strokeWidth={3}/></button>
          ))}
        </div>
      </div>
    </PlayFrame>
  );
}

// All combinations are valid. A win is for making a request, not for agreement,
// disclosing personal information, staying quiet, or consenting to care.
// https://www.chop.edu/health-resources/preparing-hospitalization-and-medical-procedures
type Conversation = { role: Role; where: string; lines: [string,string][] };
const conversations: Conversation[] = [
  {
    role: "Medic", where: "In the ambulance",
    lines: [
      ["What’s that beep?", "Let’s see which machine made the sound. I can tell you what it does."],
      ["Can my grown-up ride?", "Let’s check who can ride safely and how to stay in touch."],
      ["Please tell me before you touch me.", "Thanks for telling me. I’ll explain first whenever I can."],
    ],
  },
  {
    role: "Nurse", where: "At the emergency room",
    lines: [
      ["Who are you?", "I’m your nurse. I can tell you who else is here."],
      ["Can we find my grown-up?", "Let’s see where they are and who can stay with you."],
      ["It hurts. Can you help?", "Thanks for telling me. Can you point to where it hurts?"],
    ],
  },
  {
    role: "Doctor", where: "Talking about an X-ray",
    lines: [
      ["What’s an X-ray?", "It’s a picture that can show your bones. We can look at a drawing."],
      ["Can you say that again?", "Yes. I can use different words or show you a picture."],
      ["Can we take a break?", "Let’s talk about what can wait and what needs to happen now."],
    ],
  },
  {
    role: "Nurse", where: "At a vaccine visit",
    lines: [
      ["Will the shot hurt?", "It may pinch or sting. Tell me how you feel. It’s okay to cry."],
      ["Can I look away?", "You can ask to watch or look away. Would a story help?"],
      ["Can I hold a hand?", "Let’s ask who can sit with you. You can tell me what helps."],
    ],
  },
];

export function Voice({ stage, frame }: Level) {
  const { role, where, lines } = conversations[stage];
  const [mood, setMood] = useState<number>();
  const [pick, setPick] = useState<number>();
  const [help, setHelp] = useState(false);
  const solved = pick !== undefined;
  const moods = [0,1,2,3,4];
  const question = mood === undefined ? "Pick how Sam feels. Any feeling is okay." :
    "Choose what Sam could say. Any choice works.";
  const words = mood === undefined ? "" : `I feel ${feelings[mood].toLowerCase()}.`;
  return (
    <PlayFrame {...frame} solved={solved} task={`${where}. ${solved ? "Sam spoke up!" : question}`}
      message={pick !== undefined ? `Sam says, “${lines[pick][0]}” ${role} says, “${lines[pick][1]}”` :
        mood === undefined ? (help ? "Tap any face. This is pretend." : stage === 3 ? "A shot may pinch or sting. Any feeling is okay." : "Sam can point to a face or use words.") :
        help ? "Try one of the three speech bubbles." : `${words} ${lines.map(([line]) => line).join(" ")}`}
      onHint={() => setHelp(true)} onUndo={mood === undefined ? undefined : () => { setMood(undefined); setHelp(false); }}>
      <div className={s.talk}>
        <div className={s.identity}><Portrait role="Sam" eyes={mood ?? 2} />Sam</div>
        <div className={s.speech}>{mood === undefined ? "I feel…" : words}
          {pick !== undefined && <strong>{lines[pick][0]}</strong>}
        </div>
        <div className={s.identity}><Portrait role={role}/>{role}</div>
      </div>
      {mood === undefined ? (
        <div className={s.moods}>
          {moods.map(value => <button key={value} type="button" onClick={() => { setMood(value); setHelp(false); }}>
            <Portrait eyes={value}/>{feelings[value]}
          </button>)}
        </div>
      ) : pick === undefined ? (
        <div className={s.questions}>
          {lines.map(([line], i) => <button type="button" key={line} onClick={() => setPick(i)}>{line}</button>)}
        </div>
      ) : <div className={s.reply}>{role} says, “{lines[pick][1]}”</div>}
    </PlayFrame>
  );
}
