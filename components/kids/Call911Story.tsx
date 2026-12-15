"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { deal } from "@/lib/kids/play";
import { Dispatcher, PlayRounds, SafetyScene, type SafetyRound } from "./SafetyScene";
import styles from "./SafetyScene.module.css";

// Fictional scenes and responses. The dispatcher may use a different order
// or ask for other details in a real emergency. https://www.911.gov/calling-911/
const stories = [
  {
    place: "park",
    name: "Kite Park",
    scene: "At the red slide in Kite Park, your friend is awake but struggling to breathe.",
    location: "Kite Park, by the red slide.",
    problem: "My friend is struggling to breathe.",
    detail: "Is your friend awake?",
    answer: "Yes, my friend is awake.",
    others: ["No, my friend is asleep.", "We’re here to play."],
    hint: "Look for the word “awake” in the story.",
    why: "You told me your friend is awake. That helps me know what to do next.",
  },
  {
    place: "field",
    name: "Comet Field",
    scene: "At Comet Field, on field 2, your coach fell and won’t wake up. You’re right beside her.",
    location: "Comet Field, on field 2.",
    problem: "My coach fell and won’t wake up.",
    detail: "Are you with your coach now?",
    answer: "Yes, I’m right beside her.",
    others: ["No, I’m at home.", "I’m in the parking lot."],
    hint: "The story says you’re beside your coach.",
    why: "Now I know you’re there to tell me what you see and follow my directions.",
  },
  {
    place: "bakery",
    name: "Moon Bakery",
    scene: "You see smoke coming from Moon Bakery on Star Lane. You’re outside, far away from the smoke.",
    location: "Moon Bakery on Star Lane.",
    problem: "Smoke is coming from the bakery.",
    detail: "Are you in a safe place?",
    answer: "Yes, outside and far from the smoke.",
    others: ["I’m inside the bakery.", "I’ll go in to look around."],
    hint: "Check where you are in the story. Stay outside.",
    why: "Stay far away from the smoke. Let firefighters go inside.",
  },
] as const;

type Story = (typeof stories)[number];

function makeCall(story: Story) {
  const otherScenes = stories.filter(s => s !== story);
  const turns: Omit<SafetyRound, "place" | "scene">[] = [
    {
      question: "911. Where is the emergency?",
      answer: story.location,
      others: [otherScenes[0].location, otherScenes[1].location],
      hint: "Match the place in the story.",
      why: "That helps me find you. Share the street address if you know it.",
    },
    {
      question: "Tell me what happened.",
      answer: story.problem,
      others: [otherScenes[0].problem, otherScenes[1].problem],
      hint: "Pick the problem in this story.",
      why: "You told me what you saw. That helps me send the right team.",
    },
    {
      question: story.detail,
      answer: story.answer,
      others: [...story.others],
      hint: story.hint,
      why: story.why,
    },
    {
      question: "Stay on the line with me. Can you do that?",
      answer: "Yes, I’ll stay and listen.",
      others: ["I’ll hang up now.", "I’ll call back later."],
      hint: "The dispatcher still has directions for you.",
      why: "In a real emergency, follow the dispatcher’s directions until they say you can hang up.",
    },
  ];
  return deal(turns.map(turn => ({ ...turn, scene: story.scene, place: story.place })));
}

export default function Call911Story({ onWin }: { onWin: () => void }) {
  const [call, setCall] = useState<ReturnType<typeof makeCall>>();
  if (call) return <PlayRounds rounds={call} onWin={onWin} call />;
  return (
    <div className={styles.game}>
      <div className={styles.welcome}>
        <Dispatcher />
        <div>
          <strong>Pick a pretend call.</strong>
          Choose a place, then pick the replies that match your story.
        </div>
      </div>
      <div className={styles.places}>
        {stories.map(story => (
          <button className={styles.place} key={story.place} type="button" onClick={() => setCall(makeCall(story))}>
            <SafetyScene place={story.place} />
            <span>{story.name}<ArrowRight aria-hidden size={22}/></span>
          </button>
        ))}
      </div>
      <div className={styles.practice}>
        This game cannot call 911. Only dial 911 for a real emergency.
      </div>
    </div>
  );
}
