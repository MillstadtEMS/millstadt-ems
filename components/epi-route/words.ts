import { GAME_NAME, STREETS } from "@/lib/epi-route/config";

export const safety = "This is a game. In real life, if you suspect anaphylaxis, use epinephrine immediately and call 911. No epinephrine? Call 911 now. Lie flat. If breathing is difficult, sit up slowly. If vomiting, lie on your side. Don’t stand or walk. If symptoms persist after 5 minutes or come back, follow the emergency plan and device instructions for a second dose. Get emergency care even if you feel better.";
export const reminder = "The tumbles are pretend. If you suspect anaphylaxis, don’t wait for certainty. Use epinephrine and call 911.";
export const lessons = [
  ["Breathing and throat", "After a sting, watch for struggling to breathe, wheezing, a hoarse voice, a tight throat, trouble swallowing or swollen lips or tongue. Breathing trouble can happen without hives."],
  ["Color and alertness", "Look for blue, gray or pale lips, especially on darker skin. Sudden dizziness, confusion or fainting can also mean anaphylaxis."],
  ["Skin and stomach", "Hives are raised, itchy welts. Look for bumps even if redness is hard to see. Hives all over with repeated vomiting or severe belly cramps after a sting are danger signs."],
  ["A local reaction", "One sore bump or swelling only around a sting is different from a whole-body reaction. Stay with the person and watch for changes. Follow their allergy plan, which may call for early epinephrine even for mild symptoms."],
  ["Getting help", "A child should get a trusted adult immediately. Call 911 and say you suspect anaphylaxis. Stay with the person. If they become unresponsive and are not breathing normally, start CPR and follow the dispatcher’s instructions."],
  ["Beyond the game", "The throws, tumbles and instant recoveries are make-believe. Never throw real medicine. Every suspected case is urgent, whatever the points. Use the person’s prescribed device as directed. Antihistamines cannot replace epinephrine. Symptoms can come back."],
] as const;
export const words = {
  arcade: "EMS Arcade", name: GAME_NAME, agency: "Millstadt EMS",
  intro: "The bees are loose! Toss epi to neighbors showing signs of anaphylaxis after a sting.",
  play: "Play",  signs: "Know the signs", practice: "Practice", skip: "Skip practice",
  touch: "Tap a neighbor or their bubble. Swipe to steer, or use the arrows and throw buttons.",
  keys: "Click a neighbor, or press Space for the ring. Q and E throw left and right. Steer with ← → or A and D.",
  controls: "Controls", shortcuts: "P or Esc pauses. M toggles sound.",
  pad:"Use the stick or D-pad to steer. A or the trigger throws to the ring. LB and RB throw left and right. Start pauses or resumes.",
  basics: "The ambulance drives itself. If they’re fine, drive on. Dodge obstacles after each decision. You start each street with six pens. Each extra throw costs 200 points, plus 100 for each earlier extra on this street. A kit adds up to three. From street 4, we top you up to six every six neighbors.",
  practiceIntro: "Practice again", pause: "Pause", resume: "Resume", paused: "Route paused",
  soundOff: "Mute sound", soundOn: "Turn sound on", low: "Reduced motion",
  return: "Back to start", continue: "Next street", again: "Play again", best: "Best",
  points: "points", score: "Score", pens: "Pens", streak: "Streak", street: "Street",
  final: "The Millstadt Buzz", finish: `All ${STREETS.length} streets covered`, report: "Route report",
  right: "helped", safe: "good calls", backup: "with backup", wrong: "extra throws",
  details: "Review each decision", missed: "Backup crew", extra: "Unneeded throw",
  perfect: "Every neighbor got the right call.", clean: "Clean street +500",
  more: "Back to the game", clinic: "Anaphylaxis is a life-threatening allergic reaction that can start within minutes.",
  practiceSteps: ["TAP", "DRIVE ON", "SLIDE"], empty: "Out of pens • Backup is coming",
  art: "A swarm of bees chases a Millstadt ambulance past a water tower.",
  scene: "Tap either sidewalk’s neighbor. Q throws left, E throws right. Space throws to the ring. Use arrows to steer.",
  all: "All clear", review: "Street review", noScore: "Practice • No score",
} as const;

// Keep the cover, street signs and transitions in step with the playable route.
export const districts = ["Neighborhood", "Main Street", "Downtown"] as const;
export const districtAt = (street:number) => Math.min(districts.length - 1, Math.floor(street / 2));
export function rideLength(relaxed:boolean) {
  // The optional slower ride uses the same fixed-step route at 58% speed.
  const duration = Math.round(STREETS.reduce((sum,street)=>sum + street.seconds, 0)/(relaxed ? .58 : 1));
  return duration < 60 ? duration+"s" : Math.floor(duration/60)+"m"+(duration%60 ? " "+duration%60+"s" : "");
}
