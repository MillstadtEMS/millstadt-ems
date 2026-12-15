export type Call911Step = {
  title: string;
  shortTitle: string;
  body: string;
  say?: string;
};

export const CALL_911_STEPS: Call911Step[] = [
  {
    shortTitle: "Notice",
    title: "Recognize an emergency",
    body: "Fire, serious injury, trouble breathing or someone who won’t wake up means you need help now.",
  },
  {
    shortTitle: "Safe",
    title: "Get to safety",
    body: "Move away from danger. For a fire, get out, stay out and call 911 from a safe place outside.",
  },
  {
    shortTitle: "Call",
    title: "Call 911",
    body: "Call 911 right away in a real emergency. Shout for a trusted adult nearby, but don’t wait to call.",
  },
  {
    shortTitle: "Where",
    title: "Say where you are",
    body: "Give the address or a nearby street, building or landmark. Give your phone number if asked and you know it.",
    say: "I am at...",
  },
  {
    shortTitle: "What",
    title: "Explain what happened",
    body: "Use short, clear words. Tell the dispatcher who needs help and what you can see or hear.",
    say: "We need help because...",
  },
  {
    shortTitle: "Listen",
    title: "Answer and listen",
    body: "Answer each question as best you can. Follow directions and stay on the line until you’re told to hang up.",
  },
  {
    shortTitle: "Wait",
    title: "Stay safe while help comes",
    body: "Move away from traffic, fire, smoke, weapons, or other danger. Do not touch medicine or medical equipment.",
  },
  {
    shortTitle: "Help",
    title: "Responders arrive",
    body: "Police, fire, or EMS may arrive depending on the emergency. Stay with a trusted adult and give responders room to work.",
  },
];
