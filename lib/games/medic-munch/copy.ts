import type { Person } from "./rules";

// The cabinet, gameplay, and device scoreboards share this script.
export const title = "Medic Munch";
export const agency = "Millstadt EMS";
export const logo = "/games/medic-munch-logo.webp";
export const presents = "presents";
export const fullTitle = [agency,presents,title].join(" ");
export const callsigns = [
  "Night Owl", "Pit Stop", "Roadrunner", "Flash", "Double Shot", "Turbo",
  "Scout", "Rookie", "Sparky", "Echo", "Sugar Rush", "Early Bird",
];
export const names: Record<Person, string> = {
  nurse: "Nurse", police: "Police officer", fire: "Firefighter", regular: "The Regular",
  doctor: "Doctor", supervisor: "Supervisor", student: "Student", dog: "The Dog",
  billing: "Billing", bystander: "Bystander", flight: "Flight crew",
};
// One exchange per catch. Keep the setup and its comeback together.
export const handoffs = {
  nurse: [
    ["Which one of you was driving?", "Depends. What did we hit?"],
    ["You’re just the ambulance driver?", "Yep. He’s the flight attendant."],
    ["You said five minutes out!", "We were. Then the train came."],
    ["Can you hold the wall?", "Sure. Is it a two-person lift?"],
    ["Did you call report?", "Yeah. You said ‘Oh, come ON.’"],
    ["You again? Do you live here?", "No, but I get mail here."],
    ["It’s 6:59. Seriously?", "We circled the block twice."],
    ["You guys on overtime?", "Financially, yes. Emotionally, no."],
    ["How many more are coming?", "How many bays did you build?"],
    ["Who taught you to back up?", "The guy picking up your cone."],
    ["Can we borrow your stretcher?", "Sure. What’s your credit score?"],
    ["We’re out of beds.", "Trade you for two wheelchairs."],
  ],
  doctor: [
    ["Why did you bring them here?", "You left the big H on."],
    ["Can I get a brief history?", "I wanted to be a firefighter."],
    ["Didn’t you pass two hospitals?", "Three. You have the good ice."],
    ["Where’s the ambulance driver?", "He prefers ‘ground pilot.’"],
    ["How was the ride in?", "I got 8,000 steps sitting down."],
    ["Who accepted this transfer?", "You did. Want to hear it?"],
    ["Was the scene safe?", "Fire was already eating."],
    ["How long were you on scene?", "Before or after we found the house?"],
    ["Why’d you bring six firefighters?", "That’s all that fit."],
    ["You came lights and sirens?", "Just the lights. That was my partner."],
    ["Why’s your partner still outside?", "He’s arguing with the automatic doors."],
    ["How far out are you?", "I’m the guy waving at you."],
  ],
} satisfies Record<"doctor" | "nurse", [string, string][]>;

export function comeback(person: Person, index: number) {
  if (person !== "doctor" && person !== "nurse") return;
  const jokes = handoffs[person];
  return jokes[index % jokes.length][1];
}
export const lines: Record<Person, string[]> = {
  nurse: handoffs.nurse.map(([line]) => line),
  police: ["I saved you a spot.", "Just blocking both exits.", "I’ll move in a minute.", "Were you using this driveway?", "Parked where you were headed."],
  fire: ["We took the other stairs.", "Brought the guys. All twelve.", "We’ll meet you around back.", "Just squeezing the engine through.", "We found a second entrance."],
  regular: ["Hey, Lou! Saved you pie.", "Wait. You’re on lunch.", "Ask me. Page forty-two.", "Tell Jo I said hi.", "Go eat. I’ll catch up."],
  doctor: handoffs.doctor.map(([line]) => line),
  supervisor: ["Who washed half the rig?", "I can see the streaks.", "Bring the hose with you.", "Missed a spot. The roof.", "Where’s the other mirror?"],
  student: ["Quick question. Eleven parts.", "Can I try the stairs?", "Is this on the test?", "I brought a second notebook.", "That was part one."],
  dog: ["He doesn’t bite.", "Wait. Is that cheese?", "Squirrel. Meeting adjourned.", "You smell like breakfast.", "He usually comes right back."],
  billing: ["Missing signature, page nine.", "Other page nine.", "Your initials need initials.", "Please sign the sticky note.", "We faxed it to you."],
  bystander: ["I took a class once.", "You’ll want that other door.", "I’ve got a shortcut.", "My cousin drives one.", "I waved from three blocks back."],
  flight: ["We need a bigger field.", "That’s the little league diamond.", "Try the other side.", "Mind the picnic tables.", "Found one. Next county."],
};
export const snacks = [
  "Flat soda from the rig", "Gas-station burrito", "Bay Door Fizz", "Holdover Zero",
  "Charting Fluid No. 9", "Triple Shot Double Shift", "Fridge can, expired 2009", "A hot meal. Still hot.",
];
export const script = {
  medic: "Medic",
  controller: "Controller", connected: "Connected", mapped: "Custom",
  padStart: "Press A, ✕ or Start", customStart: "Press your action button",
  padHint: "Stick or D-pad to steer · Start to pause",
  customHint: "Steer with your stick · Button to pause",
  controllerHelp: {
    waiting: "Plug in a USB controller or pair it over Bluetooth. Press a button with the game open.",
    ready: "Steer with the D-pad or stick. A or ✕ starts and skips. Start pauses and resumes.",
    custom: "Use your mapped directions to steer. Your action button starts, pauses, resumes and skips scenes.",
    lost: "Controller disconnected. Reconnect it or continue with the keyboard or touchscreen.",
    unavailable: "This browser can’t read gamepads. Try a different browser or use a remote that sends arrow keys.",
  },
  remote: "TV remote? Use the arrows to steer and OK to start, pause or resume.",
  configure: "Map controls", defaults: "Reset layout", cancel: "Cancel setup",
  rest: "For a different layout, center your stick and release all buttons before mapping.",
  setupStep: "Control", release: "Release and return to center.",
  setupMoves: ["Move up", "Move right", "Move down", "Move left", "Press your action button"],

  opener: ["Tones dropped", "Nobody say the Q word.", "We just sat down.", "Coffee counts as lunch."],
  gulp: ["I’m off at seven.", "Not in my report.", "Keep the hat.", "Save me a chair.", "Who’s got my shoes?"],
  ready: "Tones dropped", extra: "Overtime approved", clear: "Clear and available", handoff: "Shift handoff",
  thanks: "Held over by", serving: "Now serving", number: "07", score: "Score", level: "Level", left: "Left",
  record: "Best", beans: "Beans", crash: "Chart offline", saving: "Saving 99%", skip: "Tap to skip",
  pause: "Pause", paused: "Shift paused", resume: "Resume", mute: "Mute", unmute: "Unmute",
  testSound: "Test sound", retrySound: "Retry audio",
  start: "Start shift", retry: "Another shift", home: "Back to title", arcade: "Games",
  coffee: "Coffee", lives: "Lives", pass: "to pass", best: "Personal best", newBest: "New personal best",
  short: "short of your best", tied: "You tied your best.", crew: "Keep the first crew on every level",
  steer: "Swipe to steer or use the arrows or WASD. Turn early to queue a corner.",
  how: "Clear every bean. Grab a big coffee and chase anyone in a gown. At handoff, the crew heads for their stations.",
  keys: "P or Esc pauses. M toggles sound.", touch: "Swipe anywhere to turn", keyboard: "← ↑ ↓ →  or  WASD  to steer", waiting: "Saved on this device",
  noStorage: "Device storage unavailable. Keep this tab open.", board: "Leaderboard", week: "This week", all: "All time",
  empty: "Finish a shift to set the first score.", you: "You", intro: "Tonight’s crew",
  local: "Best per call sign on this device. The week starts Monday, Central time.",
  label: "Call sign", loading: "Loading…",
  otherTab: "This shift is open in another tab.", next: "Next shift", continue: "Carry on",
};
