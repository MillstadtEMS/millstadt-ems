"use client";

import { useState } from "react";
import { BookOpen, Check, MessageCircleQuestion } from "lucide-react";
import { shuffle } from "@/lib/kids/play";
import PlayFrame from "../PlayFrame";
import s from "./team.module.css";

const people = [
  { name: "Paramedic", lines: [
    ["Why bring that big bag?", "I carry tools to care for people. Want to see the stethoscope I use to listen to hearts?"],
    ["Will you tell me first?", "You can ask what I’m doing. Sometimes we have to help quickly. Tell us what worries you."],
    ["Can my grown-up help?", "Tell me who you want nearby. I can explain what’s possible on this trip."],
  ]},
  { name: "Firefighter", lines: [
    ["Why wear a mask?", "My mask helps me breathe when I work in smoke. It can make my voice sound different."],
    ["Do you know the medics?", "We sometimes go to the same call. I might help carry the medics’ bags."],
    ["Why the big boots?", "My boots protect my feet. You can ask to see them at our station."],
  ]},
  { name: "Police officer", lines: [
    ["Why are you here?", "Today I’m keeping cars away from the ambulance so the medics have space to work."],
    ["Can I ask you something?", "Yes. You can ask what I’m doing or ask for your grown-up. It’s okay to feel unsure."],
    ["Do I need to give a hug?", "No. A wave, a hello or no greeting at all is okay. You get to choose."],
  ]},
  { name: "Nurse", lines: [
    ["What happens when I arrive?", "I listen to the ambulance crew and ask how you’re feeling. You can tell me in your own words."],
    ["Do shots hurt?", "A shot can pinch or sting. You can tell me you’re worried and ask your grown-up to hold your hand."],
    ["What if I cry?", "It’s okay to cry. We can talk about what might help. Some kids like to look at a favorite toy."],
  ]},
  { name: "Doctor", lines: [
    ["Will I get a shot?", "Every visit is different. You and your grown-up can ask what’s planned and why."],
    ["Why ask me questions?", "You know how your body feels. You can point, use words or ask a grown-up to help explain."],
    ["What if I don’t understand?", "Say, ‘Can you show me?’ I can try a picture or use different words."],
  ]},
  { name: "Dispatcher", lines: [
    ["Can I see you?", "We talk on the phone. I can send the ambulance crew to help."],
    ["Why ask where I am?", "I need to know where to send help. A street name or a landmark can help me find the right place."],
    ["How can I practice?", "Make a pretend phone from paper. Save real 911 calls for real emergencies."],
  ]},
] as const;

function Face({who,mini=false}: {who:number;mini?:boolean}) {
  return <span className={s.face} aria-hidden style={{backgroundPosition:(mini ? (who%2 ? "87%" : "13%") : (who%2 ? "99%" : "1%"))+" "+[1,50,99][Math.floor(who/2)]+"%"}}/>;
}

type Pair = [number,string];
// These are specific details of one pretend story, not universal assignments.
const scenes: [string, Pair[]][] = [
  ["At the fair", [[0,"I’m caring for a patient in ambulance 3935."],[2,"My patrol car is by the cones. I’m helping cars go around."],[1,"I came on the fire engine. I carried a bag for the medics."]]],
  ["From a call to the ER", [[5,"I took the 911 phone call and sent 3935."],[0,"I rode in the back of 3935 with the patient."],[3,"I met the ambulance at the hospital in my teal scrubs."]]],
  ["At the hospital", [[0,"I gave the nurse an update from our ambulance."],[3,"I’m in teal. I wrote down what the medic told me."],[4,"I’m wearing a white coat. I’m explaining the exam."]]],
  ["Outside the station", [[1,"I’m showing the ambulance crew my red fire helmet."],[5,"I’m on a headset. I sent directions to the ambulance."],[2,"I parked my patrol car beside the ambulance."]]],
];

function Match({onWin}:{onWin:()=>void}) {
  const [set] = useState(() => scenes.map(([name,pairs])=>({name,lines:shuffle(pairs),faces:shuffle(pairs.map(([id])=>id))})));
  const [idx, change] = useState(0);
  const [step, advance] = useState(0);
  const [hint, show] = useState(false);
  const {name,lines,faces} = set[idx];
  const done = step === lines.length;
  const [person,phrase] = lines[Math.min(step,lines.length-1)];
  return <PlayFrame round={idx+1} total={set.length} task={done ? name + ". Team complete!" : name + ". Who said this?"}
    message={done ? "In this story, three people helped in different ways." : hint ? "Look for the " + people[person].name.toLowerCase() + "." : "Tap the person who said it."}
    narration={done ? "Team complete!" : name + ". Who said this? " + phrase + (hint ? " Try the " + people[person].name : "")}
    onHint={()=>show(true)} solved={done} onWin={onWin} onNext={()=>{change(idx+1);advance(0);show(false)}}>
    <div className={s.quote}>“{phrase}”</div>
    <div className={s.faces}>
      {faces.map(id=>{
        const matched = lines.slice(0,step).some(([n])=>n===id);
        return <button key={id} disabled={matched} data-lit={hint && person===id} onClick={()=>{
          if(person===id){advance(step+1); show(false)}else show(true);
        }}><Face who={id}/><b>{matched && <Check aria-hidden size={17}/>}{people[id].name}</b></button>;
      })}
    </div>
  </PlayFrame>;
}

const interviews = [[0,5],[1,2],[3,4]];
function Tour({onWin}:{onWin:()=>void}) {
  const [round, turn] = useState(0);
  const [notes, record] = useState<Record<number,number>>({});
  const [who, choose] = useState(0);
  const page = interviews[round];
  const finished = page.every(id=>notes[id]!==undefined);
  const answer = notes[who];
  const [help, suggest] = useState(false);
  const friend = people[who];
  const reply = answer===undefined ? "" : friend.lines[answer][1];
  const instruction = !reply ? "Choose a question for the " + friend.name.toLowerCase() + "." : "Ask another question or meet the next helper.";
  return <PlayFrame round={round+1} total={interviews.length} task={finished ? "Two interviews on this page!" : "Ask each helper a question."}
    narration={reply || "Ask the " + friend.name + ". " + friend.lines.map(line => line[0]).join(" ")}
    message={reply || (help ? "Tap a question with a speech bubble." : instruction)} solved={finished}
    onHint={()=>{choose(page.find(id=>notes[id]===undefined) ?? who);suggest(true)}} onWin={onWin}
    onNext={()=>{turn(round+1);choose(interviews[round+1][0]);suggest(false)}}>
    <div className={s.tour}>
      <div className={s.faces}>
        {page.map(id=><button key={id} aria-pressed={who===id} onClick={()=>{choose(id);suggest(false)}}>
          <Face who={id}/><b>{notes[id]!==undefined && <Check aria-hidden size={17}/>}{people[id].name}</b></button>)}
      </div>
      <div className={s.questions}>
        <b>Ask the {friend.name.toLowerCase()}</b>
        {friend.lines.map(([q],i)=><button type="button" key={q} aria-pressed={answer===i} onClick={()=>{record({...notes,[who]:i});suggest(false)}}>
          <MessageCircleQuestion size={21} aria-hidden/>{q}</button>)}
        {reply && !finished && <button type="button" className={s.other} onClick={()=>choose(page.find(id=>id!==who)!)}>Meet the {people[page.find(id=>id!==who)!].name.toLowerCase()} →</button>}
      </div>
    </div>
    <div className={s.book}><BookOpen size={22} aria-hidden/> My book · {Object.keys(notes).length}/6
      {Object.keys(notes).map(id=><button type="button" key={id} aria-label={"Read my " +people[+id].name+" interview"} onClick={()=>{turn(interviews.findIndex(ids=>ids.includes(+id)));choose(+id)}}><Face who={+id} mini/></button>)}
    </div>
  </PlayFrame>;
}

export default function Team({id,onWin}:{id:string;onWin:()=>void}) {
  return id==="team-match" ? <Match onWin={onWin}/> : <Tour onWin={onWin}/>;
}
