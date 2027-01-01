// All content and hit boxes live here. Boxes are [left, top, width, height] on a
// 900 × 600 grid. Each item matches one mask in art/<scene>.js, in order.
// See scripts/test-spot-the-difference.mjs for checks before adding a scene.
export const levels = [
  {
    scene: "station",
    title: "Ready the Ambulance",
    badge: "Rig Ready",
    starter: "Which things help the crew get ready to roll?",
    items: [
      {
        label: "Stretcher",
        box: [120, 419, 403, 181],
        lesson:
          "The stretcher is a rolling bed that helps us move people safely.",
        audio: "cot",
      },
      {
        label: "Emergency lights",
        box: [264, 0, 300, 180],
        lesson: "Flashing lights tell drivers we need to get through.",
        audio: "lights",
      },
      {
        label: "AED on the shelf",
        box: [0, 238, 180, 180],
        lesson:
          "An AED can help when someone's heart stops working the right way.",
        audio: "aed",
      },
      {
        label: "Crew member’s gloves",
        box: [705, 344, 194, 211],
        lesson: "Gloves help keep germs away from you and us.",
        audio: "gloves",
      },
      {
        label: "Seat belt in the cab",
        box: [400, 181, 190, 180],
        lesson: "Everyone buckles up, even the ambulance crew!",
        audio: "belt",
      },
    ],
    question: "What helps when someone's heart stops working the right way?",
    choices: [
      ["gloves", "Gloves"],
      ["aed", "AED"],
      ["cot", "Stretcher"],
    ],
    correct: "aed",
    retry: "Good try! Look for the case with a heart on it.",
  },
  {
    scene: "streets",
    title: "Safe Streets",
    badge: "Street Star",
    starter: "Where would we stop and look both ways on our street?",
    items: [
      {
        label: "Bike helmet",
        box: [8, 302, 203, 190],
        lesson:
          "A helmet helps protect your head. Buckle the strap every ride!",
        audio: "helmet",
      },
      {
        label: "Child at the crosswalk",
        box: [692, 84, 200, 204],
        lesson: "Stop, look both ways, and cross with a grown-up.",
        audio: "cross",
      },
      {
        label: "Car near the ambulance",
        box: [20, 111, 251, 188],
        lesson:
          "When drivers see lights and hear sirens, they pull over and stop.",
        audio: "yield",
      },
      {
        label: "Child’s belt in the back seat",
        box: [273, 401, 197, 194],
        lesson: "Buckle up in the back seat, every trip.",
        audio: "back",
      },
      {
        label: "Child near the ball",
        box: [666, 330, 229, 256],
        lesson: "Never chase a ball into the street. Ask a grown-up for help.",
        audio: "ball",
      },
    ],
    question: "What do you wear on your head when you ride a bike?",
    choices: [
      ["helmet", "Helmet"],
      ["shoe", "Shoe"],
      ["glove", "Glove"],
    ],
    correct: "helmet",
    retry: "Almost! Look for something with a chin strap.",
  },
  {
    scene: "call",
    title: "Call 911",
    badge: "Help Finder",
    starter:
      "Who could help you in an emergency? Practice saying your address together, away from the game.",
    items: [
      {
        label: "Child looking for help",
        box: [31, 183, 251, 379],
        lesson:
          "If someone is badly hurt or won't wake up, get a grown-up fast. If no one can help, call 911.",
        audio: "help",
      },
      {
        label: "Practice phone in reach",
        box: [316, 211, 250, 211],
        lesson: "Call 911 for a real emergency. Never call as a joke.",
        audio: "number",
      },
      {
        label: "House number",
        box: [348, 0, 218, 180],
        lesson: "Know your address so helpers can find you.",
        audio: "address",
      },
      {
        label: "Child listening on the practice phone",
        box: [619, 211, 236, 211],
        lesson: "Stay on the phone until the 911 helper says you can hang up.",
        audio: "listen",
      },
      {
        label: "Porch light",
        box: [0, 0, 318, 180],
        lesson: "A bright porch light helps us find your home.",
        audio: "porch",
      },
    ],
    question:
      "Someone won't wake up and no grown-up can help. What number do you call?",
    choices: [
      ["123", "123"],
      ["555", "555"],
      ["911", "911"],
    ],
    correct: "911",
    retry: "Try again. The emergency number starts with nine.",
  },
  {
    scene: "home",
    title: "Home Safety Detectives",
    badge: "Home Detective",
    starter: "What can we put away together to make the stairs safer?",
    items: [
      {
        label: "Medicine bottle",
        box: [10, 129, 183, 250],
        lesson:
          "Medicine is not candy. Only take it from a grown-up you trust.",
        audio: "medicine",
      },
      {
        label: "Pot handle",
        box: [216, 234, 192, 192],
        lesson: "Hot pots can burn. Stay back from the stove.",
        audio: "pot",
      },
      {
        label: "Smoke alarm",
        box: [195, 0, 253, 180],
        lesson: "If the smoke alarm sounds, get outside and stay outside.",
        audio: "alarm",
      },
      {
        label: "Toys and stairs",
        box: [700, 305, 199, 217],
        lesson: "Pick up toys so nobody trips.",
        audio: "toys",
      },
      {
        label: "Cleaner",
        box: [451, 125, 183, 427],
        lesson: "Don't touch cleaners. Tell a grown-up if you find one.",
        audio: "cleaner",
      },
    ],
    question: "You find medicine on the floor. What do you do?",
    choices: [
      ["pick", "Pick it up"],
      ["tell", "Leave it and tell a grown-up"],
      ["hide", "Hide it"],
    ],
    correct: "tell",
    retry: "Try again. Keep your hands away and find someone who can help.",
  },
  {
    scene: "park",
    title: "Little First Aid Helpers",
    badge: "Park Helper",
    starter: "Where could we take a water break in the shade?",
    items: [
      {
        label: "Scraped knee",
        box: [94, 358, 200, 200],
        lesson: "Tell a grown-up. Clean the scrape, then cover it.",
        audio: "knee",
      },
      {
        label: "Nosebleed",
        box: [449, 24, 226, 242],
        lesson: "Lean forward, not back, and pinch the soft part of your nose.",
        audio: "nose",
      },
      {
        label: "Hand at the faucet",
        box: [679, 323, 220, 266],
        lesson:
          "Cool a burn with cool running water, not ice. Get a grown-up right away.",
        audio: "burn",
      },
      {
        label: "Child in the sun",
        box: [0, 0, 274, 248],
        lesson: "On hot days, take breaks, find shade and drink water.",
        audio: "shade",
      },
      {
        label: "First aid kit",
        box: [328, 371, 236, 228],
        lesson: "A first aid kit helps grown-ups take care of small hurts.",
        audio: "kit",
      },
    ],
    question: "What goes on a burn first?",
    choices: [
      ["ice", "Ice"],
      ["bandage", "Bandage"],
      ["water", "Cool running water"],
    ],
    correct: "water",
    retry: "Good try! Think of what comes out of a faucet.",
  },
];
