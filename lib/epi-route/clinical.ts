/**
 * What each person on the street is going through. The engine uses the severity, the renderer
 * draws the signs, and the page and cards use the words, so the lesson lives in one place.
 * A paramedic leader or the medical director approves every word here before launch.
 *
 * Left out on purpose, because calling epi wrong for them would teach something unsafe: hives all
 * over with nothing else, a sting in the mouth or throat, a panic attack, and anyone short of
 * breath for another reason.
 */
export type ConditionId =
  | "hives-vomiting"
  | "hives-cramps"
  | "hives-wheeze"
  | "throat-swelling"
  | "hoarse-voice"
  | "breathless"
  | "blue-lips"
  | "collapsing"
  | "confused"
  | "one-sting"
  | "swollen-hand"
  | "startled"
  | "sunburn"
  | "beekeeper";

/** 0 does not need epi. 1 to 3 are anaphylaxis, worst last. */
export type NeedLevel = 0 | 1 | 2 | 3;

export type Condition = {
  severity: NeedLevel;
  /** Names what can be seen, for cards and reports. */
  title: string;
  /** The speech bubble: three words and 16 characters at most. Symptoms are what only they can tell you. */
  says: readonly [string, string];
  /** The bubble after an epi pen. For someone who did not need it, it gives the reason. */
  after: string;
  /** The line for the report card: eight words at most. */
  tip: string;
  /** Why they did or did not need epi, for the page. */
  why: string;
};

export const CONDITIONS: Record<ConditionId, Condition> = {
  "hives-vomiting": {
    severity: 1,
    title: "Hives and throwing up again and again",
    says: ["Keep throwing up", "It won't stop..."],
    after: "Much better!",
    tip: "Hives with repeated vomiting call for epi.",
    why: "Hives plus throwing up again and again means two parts of the body are reacting at once.",
  },
  "hives-cramps": {
    severity: 1,
    title: "Hives and severe belly cramps",
    says: ["Awful cramps!", "My belly! Oww!"],
    after: "Cramps are gone!",
    tip: "Hives with severe cramps call for epi.",
    why: "Hives plus severe belly cramps means two parts of the body are reacting at once.",
  },
  "hives-wheeze": {
    severity: 2,
    title: "Hives and wheezing",
    says: ["Can't breathe!", "Chest is tight!"],
    after: "I can breathe!",
    tip: "Hives and wheezing call for epi.",
    why: "Wheezing after a sting means the airways are squeezing shut.",
  },
  "throat-swelling": {
    severity: 2,
    title: "Swollen lips and a tight throat",
    says: ["Throat is tight!", "Tongue feels big"],
    after: "I can swallow!",
    tip: "Swollen lips and a tight throat need epi.",
    why: "Swelling in the lips, tongue or throat can close off the airway.",
  },
  "hoarse-voice": {
    severity: 2,
    title: "Hives and a hoarse voice",
    says: ["My voice... gone", "Hard to swallow"],
    after: "Voice is back!",
    tip: "A hoarse voice can mean throat swelling.",
    why: "A hoarse voice or trouble swallowing can mean the throat is swelling.",
  },
  breathless: {
    severity: 2,
    title: "Stung and fighting to breathe, with no hives",
    says: ["Stung! Need air!", "Stung... no air!"],
    after: "I can breathe!",
    tip: "Trouble breathing after a sting needs epi.",
    why: "Trouble breathing after a sting is enough by itself. Some people never get hives.",
  },
  "blue-lips": {
    severity: 3,
    title: "Blue or gray lips, gasping",
    says: ["...help...", "...can't..."],
    after: "Whoa. Thank you.",
    tip: "Blue or gray lips after a sting? Epi!",
    why: "Blue or gray lips with gasping can signal dangerously low oxygen.",
  },
  collapsing: {
    severity: 3,
    title: "Pale, dizzy and going down",
    says: ["So dizzy...", "Passing out..."],
    after: "Head is clear!",
    tip: "Collapsing after a sting needs epi right now.",
    why: "Collapsing after a sting can mean a dangerous drop in blood pressure.",
  },
  confused: {
    severity: 3,
    title: "Hives and confused",
    says: ["Where am I?", "What... day...?"],
    after: "I know you!",
    tip: "Confusion with hives after a sting needs epi.",
    why: "Confusion after a sting can mean the brain is not getting enough blood or oxygen.",
  },
  "one-sting": {
    severity: 0,
    title: "A sore bump and nothing else",
    says: ["Ow, my arm!", "One sore bump!"],
    after: "Just a bump!",
    tip: "One sore bump? Watch for other symptoms.",
    why: "A sore bump where the bee stung, normal breathing and no other signs. A cold pack helps. Keep watching, because a reaction can start later.",
  },
  "swollen-hand": {
    severity: 0,
    title: "A swollen hand and nothing else",
    says: ["My hand itches", "Hand is puffy"],
    after: "Just my hand!",
    tip: "Local swelling? Watch for changes.",
    why: "Swelling that stays around the sting is a local reaction. A cold pack helps. Keep watching for other signs.",
  },
  startled: {
    severity: 0,
    title: "Startled, not stung",
    says: ["They missed me!", "So many bees!"],
    after: "Wasn't stung!",
    tip: "Scared, not stung, and breathing fine.",
    why: "Not stung, and breathing easily. Just surprised.",
  },
  sunburn: {
    severity: 0,
    title: "Sunburned, not stung",
    says: ["Too much sun!", "Forgot sunscreen"],
    after: "Just a sunburn!",
    tip: "That red was sunburn, not hives.",
    why: "Red from the sun, not from the bees, and breathing easily.",
  },
  beekeeper: {
    severity: 0,
    title: "A beekeeper in a suit",
    says: ["Not a scratch!", "Easy, ladies."],
    after: "Suit worked!",
    tip: "The suit worked. Not stung, feeling fine.",
    why: "The suit did its job. Not stung, and feeling fine.",
  },
};

export function severityOf(id: ConditionId) {
  return CONDITIONS[id].severity;
}
