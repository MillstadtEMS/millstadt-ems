export const gear = [
  {
    id: "radio",
    name: "Radio",
    clue: "What lets the crew talk to the dispatcher?",
    hint: "Look for a long antenna.",
  },
  {
    id: "monitor",
    name: "Heart monitor",
    clue: "What shows heartbeats on a screen?",
    hint: "Look for a zigzag line.",
  },
  {
    id: "bag",
    name: "Jump bag",
    clue: "What holds supplies and has straps for your shoulders?",
    hint: "Look for a big front pocket.",
  },
  {
    id: "cot",
    name: "Stretcher",
    clue: "What’s a bed on wheels for someone who’s hurt?",
    hint: "Look for a blue cushion and wheels.",
  },
  {
    id: "gloves",
    name: "Gloves",
    clue: "What covers the crew’s hands to keep germs away?",
    hint: "Look for five fingers.",
  },
  {
    id: "light",
    name: "Flashlight",
    clue: "What shines a beam of light in the dark?",
    hint: "Look for three bright rays.",
  },
  {
    id: "scope",
    name: "Stethoscope",
    clue: "What goes in a medic’s ears to listen to a heartbeat?",
    hint: "Look for a long, curved tube.",
  },
  {
    id: "list",
    name: "Checklist",
    clue: "What helps the crew check off every item they pack?",
    hint: "Look for paper with green checks.",
  },
] as const;

export type Gear = (typeof gear)[number];
