"use client";

import { useEffect, useState } from "react";
import { deal, shuffle } from "@/lib/kids/play";
import { PlayRounds, type SafetyRound } from "./SafetyScene";

// Each game pairs a medical emergency with a small problem. Include fire,
// everyday prevention and phone safety once each, in a fresh order.
const question = "What should you do first?";

// https://medlineplus.gov/firstaid.html
const medical: [SafetyRound, SafetyRound][] = [
  [
    {
      place: "park",
      scene: "At the park, your friend is struggling to breathe. You have a phone.",
      question,
      answer: "Call 911 right away.",
      others: ["Get a drink of water.", "Wait until the game is over."],
      hint: "Trouble breathing needs emergency help now.",
      why: "When someone is struggling to breathe, call 911 right away. Stay on the line and follow directions.",
    },
    {
      place: "field",
      scene: "You scrape your knee a little at the ballpark. You feel fine otherwise.",
      question,
      answer: "Show a grown-up.",
      others: ["Hide it under my sock.", "Call 911 for the scrape."],
      hint: "A grown-up can help with a small scrape.",
      why: "A trusted grown-up can check your knee and help clean it. A tiny scrape by itself isn’t an emergency.",
    },
  ],
  [
    {
      place: "field",
      scene: "Your coach falls down and won’t wake up. You have a phone.",
      question,
      answer: "Call 911 now.",
      others: ["Wait for the next inning.", "Try to give my coach water."],
      hint: "Someone who won’t wake up needs help right away.",
      why: "Call 911 right away if someone won’t wake up. Tell the dispatcher what you see and follow directions.",
    },
    {
      place: "park",
      scene: "Your friend gets a tiny splinter on the playground. Nothing else hurts.",
      question,
      answer: "Tell a trusted grown-up.",
      others: ["Call 911 for the splinter.", "Dig it out with a stick."],
      hint: "A small splinter is a job for a grown-up.",
      why: "You found a grown-up to check it. A tiny splinter by itself doesn’t need an ambulance.",
    },
  ],
];

// https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/
const fire: SafetyRound[] = [
  {
    place: "home",
    scene: "The smoke alarm sounds. Your family is heading out the open door beside you.",
    question,
    answer: "Go outside with them now.",
    others: ["Go get my toys.", "Look for the smoke."],
    hint: "The open door is right beside you. Leave things behind.",
    why: "Get out and stay out. Meet your family at your safe spot outside and call 911 from there.",
  },
  {
    place: "bakery",
    scene: "Smoke pours out of the bakery. You’re safely outside with a phone.",
    question,
    answer: "Stay out and call 911.",
    others: ["Go inside to look.", "Walk closer to take a photo."],
    hint: "Keep away from smoke and get emergency help.",
    why: "Call 911 from a safe place outside. Tell the dispatcher where you see smoke. Stay out.",
  },
];

// https://www.nhtsa.gov/road-safety/bicycle-safety
const bike: SafetyRound[] = [
  {
    place: "bike",
    scene: "You’re ready to ride your bike. Your helmet is still inside.",
    question: "What should you wear on your head?",
    answer: "A bike helmet that fits.",
    others: ["My baseball cap.", "My warm winter hat."],
    hint: "You need special gear made for bike rides.",
    why: "Wear a bike helmet on every ride. Ask a grown-up to check the fit and buckle.",
  },
  {
    place: "bike",
    scene: "Your bike helmet slides over your eyes. A grown-up is beside you.",
    question,
    answer: "Ask for help fixing the fit.",
    others: ["Ride without the helmet.", "Ride with it over my eyes."],
    hint: "You need to see and protect your head.",
    why: "A helmet should fit snugly and sit level. Check the fit with a grown-up before riding.",
  },
];

// https://www.911.gov/calling-911/frequently-asked-questions/
const phone: SafetyRound[] = [
  {
    place: "phone",
    scene: "You called 911 by accident. Everyone is safe. The dispatcher answers.",
    question: "What do you do now?",
    answer: "Stay on and explain the mistake.",
    others: ["Hang up fast.", "Make up an emergency."],
    hint: "The dispatcher needs to know you’re safe.",
    why: "Accidents happen. Stay on the line and tell the truth so the dispatcher knows you’re okay.",
  },
  {
    place: "phone",
    scene: "A grown-up wants to practice a pretend 911 call with you.",
    question: "Which phone is safe for practice?",
    answer: "A pretend phone made of paper.",
    others: ["A real phone with no plan.", "A grown-up’s real phone."],
    hint: "Even old phones can reach 911.",
    why: "Save 911 for real emergencies. Even a phone without a phone plan can sometimes call 911.",
  },
];

function newGame() {
  return deal(shuffle([...shuffle(medical)[0], shuffle(fire)[0], shuffle(bike)[0], shuffle(phone)[0]]));
}

export default function EmergencyDecisionLab({ onWin }: { onWin: () => void }) {
  const [rounds, setRounds] = useState<ReturnType<typeof newGame>>();
  useEffect(() => setRounds(newGame()), []);
  return rounds ? <PlayRounds rounds={rounds} onWin={onWin} /> : <div role="status">Shuffling the stories…</div>;
}
