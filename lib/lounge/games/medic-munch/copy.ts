import type { Person } from "./rules";

// The cabinet, gameplay, and staff scoreboards share this script.
export const title = "Medic Munch";
export const agency = "Millstadt EMS";
export const logo = "/lounge/games/medic-munch-logo.webp";
export const presents = "presents";
export const fullTitle = [agency,presents,title].join(" ");
export const names: Record<Person, string> = {
  nurse: "Nurse", police: "Police officer", fire: "Firefighter", regular: "The Regular",
  doctor: "Doctor", supervisor: "Supervisor", student: "Student", dog: "The Dog",
  billing: "Billing", bystander: "Bystander", flight: "Flight crew",
};
export const lines: Record<Person, string[]> = {
  nurse: ["Report. While you’re walking.", "I followed the stretcher tracks.", "You forgot the good pen.", "Room four. Keep talking.", "That was the short version?"],
  police: ["I saved you a spot.", "Just blocking both exits.", "I’ll move in a minute.", "Were you using this driveway?", "Parked where you were headed."],
  fire: ["We took the other stairs.", "Brought the guys. All twelve.", "We’ll meet you around back.", "Just squeezing the engine through.", "We found a second entrance."],
  regular: ["Hey, Lou! Saved you pie.", "Wait. You’re on lunch.", "Ask me. Page forty-two.", "Tell Jo I said hi.", "Go eat. I’ll catch up."],
  doctor: ["Got ten seconds? I’ve got six.", "Fancy meeting you right here.", "Walk with me. Faster.", "I’ve got the next doorway.", "One question before you go."],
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
  opener: ["Tones dropped", "Nobody say the Q word.", "We just sat down.", "Coffee counts as lunch."],
  gulp: ["I’m off at seven.", "Not in my report.", "Keep the hat.", "Save me a chair.", "Who’s got my shoes?"],
  ready: "Tones dropped", extra: "Overtime approved", clear: "Clear and available", handoff: "Shift handoff",
  thanks: "Held over by", serving: "Now serving", number: "07", score: "Score", level: "Level", left: "Left",
  record: "Best", beans: "Beans", crash: "Chart offline", saving: "Saving 99%", skip: "Tap to skip",
  pause: "Pause", paused: "Shift paused", resume: "Resume", muted: "Sound off", sound: "Sound on",
  start: "Start shift", retry: "Another shift", home: "Back to title", arcade: "Lounge arcade",
  coffee: "Coffee", lives: "Lives", pass: "to pass", best: "Personal best", newBest: "New personal best",
  short: "short of your best", tied: "You tied your best.", crew: "Keep the first crew on every level",
  steer: "Swipe to steer or use the arrows or WASD. Turn early to queue a corner.",
  how: "Clear every bean. Grab a big coffee and chase anyone in a gown. At handoff, the crew heads for their stations.",
  keys: "P or Esc pauses. M toggles sound.", touch: "Swipe anywhere to turn", waiting: "Saved on this device",
  noStorage: "Device storage unavailable. Keep this tab open.", board: "Leaderboard", week: "This week", all: "All time",
  empty: "No scores yet.", pending: "Score saved here. We’ll try again when you’re signed in and online.",
  unavailable: "Scores unavailable. You can still play.", edit: "Change name", choose: "Choose a board name",
  label: "Arcade name", hint: "Your name or a nickname. Never a patient’s.", save: "Save name",
  reject: "That one won’t work. Try another.", later: "Too many tries. Take a short break and try again.",
  reset: "Reset name", you: "You", cancel: "Cancel", resetDone: "Name reset.", busy: "Saving…",
  loading: "Loading…", intro: "Tonight’s crew", check: "Score needs review. Kept on this device.",
  otherTab: "This shift is open in another tab.", next: "Next shift", continue: "Carry on",
};
