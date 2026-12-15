export type Room = "bay" | "cab";
export const rooms = { bay: "Patient bay", cab: "Front cab" };
export const spots = {
  blanket: ["bay", "Blue blanket", 0, 70, 15, 16],
  radio: ["bay", "Walkie-talkie", 1, 34, 8, 24],
  monitor: ["bay", "Heart monitor", 9, 39, 11.5, 16],
  drawer: ["bay", "Yellow drawer", 15, 55, 12.5, 14],
  locker: ["bay", "Towel cabinet", 1, 6, 20, 29],
  clipboard: ["bay", "Detective checklist", 16, 72, 12, 15],
  door: ["bay", "Rear door lock", 39, 39, 23, 28],
  bear: ["bay", "Teddy bear", 68, 39, 10, 19],
  bag: ["bay", "Red bag", 79, 37, 20, 37],
  map: ["bay", "Map of Millstadt", 77, 9, 21, 26],
  visor: ["cab", "Postcard in the sun visor", 10, 4, 25, 17],
  mirror: ["cab", "Rearview mirror", 42, 10, 16, 22],
  wheel: ["cab", "Steering wheel", 7, 40, 27, 45],
  dash: ["cab", "Music screen", 43, 47, 17, 18],
  cup: ["cab", "Travel mug", 45, 73, 9, 20],
  duck: ["cab", "Firefighter duck", 66, 29, 10, 20],
  hat: ["cab", "M3935 cap", 77, 34, 16, 16],
  glove: ["cab", "Glove box", 67, 55, 29, 26],
  tower: ["cab", "Water tower", 72, 11, 10, 18],
} as const;
export type Spot = keyof typeof spots;
export const paws = [
  ["bay", 5.6, 21, "Look among the folded towels."],
  ["bay", 53.5, 66.5, "Check the shiny strip on the doors."],
  ["bay", 72.5, 75.5, "Look under Teddy’s seat."],
  ["cab", 20.5, 78, "Check the bottom of the steering wheel."],
  ["cab", 61.5, 23.5, "Look at the sky near the mirror."],
  ["cab", 82, 71.5, "Check the glove box handle."],
] as const;
export const medals = ["heart", "music", "compass"] as const;
export type Medal = (typeof medals)[number];
export const finds = {
  battery: [
    "A spare battery!",
    "It rolled under the blanket. Which gadget needs power?",
  ],
  radio: [
    "You’re on the air!",
    "The walkie-talkie works! A tune is coming through on the music screen in the front cab.",
  ],
  key: [
    "A tiny brass key!",
    "It was behind the postcard. It looks just right for a little drawer.",
  ],
  piece: [
    "A missing piece!",
    "The yellow drawer held a piece of Millstadt. Let’s try the map.",
  ],
  code: [
    "The bag code!",
    "The glove box held a note. Use these pictures on the red bag.",
  ],
  scope: [
    "A stethoscope!",
    "A tiny stuffed friend wants you to listen to his heart.",
  ],
  heart: [
    "Heart badge!",
    "Ba-boom! Teddy’s heart beats for the Millstadt crew.",
  ],
  music: ["Music badge!", "You and Patch have the same favorite tune."],
  compass: ["Compass badge!", "All the roads in Millstadt fit together again."],
  order: [
    "A secret pattern!",
    "The monitor shows the order for the badges on the rear doors.",
  ],
  gold: [
    "The golden key!",
    "All three badges fit! Use this key on the rear doors.",
  ],
} as const;
export type Find = keyof typeof finds;
export type Collected = Partial<Record<Find, true>>;
export const trails: { badge: Medal; steps: [Find, Spot, string][] }[] = [
  {
    badge: "music",
    steps: [
      ["battery", "blanket", "Something rolled under the blue blanket."],
      ["radio", "radio", "Try the battery in the black walkie-talkie."],
      ["music", "dash", "Copy the tune on the music screen in the front cab."],
    ],
  },
  {
    badge: "compass",
    steps: [
      ["key", "visor", "Look behind the postcard in the yellow sun visor."],
      [
        "piece",
        "drawer",
        "The little key fits the yellow drawer in the patient bay.",
      ],
      [
        "compass",
        "map",
        "Try the piece on the wall map. Swap tiles to fix the picture.",
      ],
    ],
  },
  {
    badge: "heart",
    steps: [
      ["code", "glove", "Find the matching pairs in the front glove box."],
      [
        "scope",
        "bag",
        "Use the glove box pictures on the red bag in the patient bay.",
      ],
      ["heart", "bear", "Listen to Teddy with your stethoscope."],
    ],
  },
];
const finalSteps: [Find, Spot, string][] = [
  [
    "order",
    "monitor",
    "The heart monitor in the patient bay shows the order of the badges.",
  ],
  ["gold", "door", "Put your badges in order on the rear door lock."],
];
export function hint(got: Collected): [Spot, string] {
  // Finish any trail already in progress before suggesting a new one.
  for (const started of [true, false]) {
    for (const { steps, badge } of trails) {
      if (got[badge]) continue;
      const next = steps.findIndex(([item]) => !got[item]);
      if (next >= 0 && (!started || next > 0))
        return [steps[next][1], steps[next][2]];
    }
  }
  for (const [item, spot, text] of finalSteps)
    if (!got[item]) return [spot, text];
  return ["door", "The key is yours! Open the rear doors."];
}
export function shuffle<T>(list: readonly T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const pictures = ["Sun", "Star", "Moon", "Cloud", "Apple", "Flower"];
export function newCase(hard: boolean) {
  const faces = pictures.slice(0, hard ? 6 : 4);
  return {
    hard,
    cards: shuffle([...faces, ...faces]),
    code: shuffle(faces).slice(0, hard ? 5 : 3),
    order: shuffle(medals),
  };
}
