import type { ConditionId } from "./clinical";

/** The one place to change the title. */
export const GAME_NAME = "Epi Route";
export const GAME_PATH = "/epi-route";

/**
 * The server replays every posted run with this engine. Raise the number whenever a change here,
 * in clinical.ts or in engine.ts could score an old recording differently. The test suite fails
 * if the pinned run changes while this number stays the same.
 */
export const ENGINE_VERSION = 4;

export const TICKS_PER_SECOND = 60;

/** Distances are street units: three lanes of 67, and an ambulance 124 long. */
export const LANE = 67;
export const ROAD_HALF = 100;
export const VEHICLE = { halfLength: 62, halfWidth: 29 } as const;
/** One lane over in 10 ticks, about 170 ms. */
export const LANE_TICKS = 10;

/** People stand on both sidewalks, 28 units outside the curb. */
export const CURB_PERSON = 128;
/** How far behind the ambulance a person is out of reach. */
export const PASSED = -64;
/** The ring and the space bar move on to the next person once someone is this close. */
export const RING_LEAVES = 60;

export const PENS = { perStreet: 6, perKit: 3, max: 9 } as const;

export const SCORE = {
  severity: { 1: 100, 2: 250, 3: 500 },
  /** Extra share for throwing soon after someone can be read: all of it by 1.2 s, none after 3 s. */
  sooner: 0.25,
  soonerFull: 72,
  soonerGone: 180,
  streakStep: 10,
  streakMax: 100,
  goodCall: 50,
  notNeeded: -200,
  notNeededAgain: 100,
  bump: -50,
  cleanStreet: 500,
} as const;

export type Severity = keyof typeof SCORE.severity;

export type ObstacleKind = "can" | "cone" | "car" | "bale" | "tractor" | "barrier";

/** One person, or two neighbours dressed alike who are easy to mix up. */
export type Household = ConditionId | readonly [ConditionId, ConditionId];

export type StreetPlan = {
  name: string;
  seconds: number;
  /** Street units per second. The ambulance never speeds up, slows down or stops. */
  speed: number;
  /** How far ahead the bees lift and a person can be read. */
  reveal: number;
  /** People are never closer together than this, so at most two can be undecided at once. */
  minGap: number;
  /** Every run has the same mix; the seed only shuffles it. */
  people: readonly Household[];
  /** How many of the first people are never shuffled. */
  opening: number;
  obstacles: readonly ObstacleKind[];
  /** Some obstacle rows have two blockers, leaving just one clear lane. */
  doubleGates: number;
  kits: number;
};

export const STREETS: readonly StreetPlan[] = [
  {
    name: "Clover Court",
    seconds: 26,
    speed: 150,
    reveal: 560,
    minGap: 540,
    people: ["hives-wheeze", "one-sting", "hives-vomiting", "blue-lips", "startled"],
    opening: 2,
    obstacles: ["can", "cone"],
    doubleGates: 0, kits: 0,
  },
  {
    name: "Honeysuckle Lane",
    seconds: 30,
    speed: 168,
    reveal: 540,
    minGap: 350,
    people: [
      "hives-cramps", "hives-wheeze", "throat-swelling", "collapsing",
      "one-sting", "swollen-hand", "sunburn",
    ],
    opening: 0,
    obstacles: ["car", "can", "cone", "car"],
    doubleGates: 0, kits: 1,
  },
  {
    name: "Sunflower Street",
    seconds: 34,
    speed: 186,
    reveal: 525,
    minGap: 355,
    people: [
      ["hives-cramps", "sunburn"], ["throat-swelling", "swollen-hand"], ["breathless", "startled"],
      "hoarse-voice", "confused", "hives-wheeze", "one-sting",
    ],
    opening: 0,
    obstacles: ["car", "can", "bale", "cone", "car", "tractor", "cone"],
    doubleGates: 1, kits: 1,
  },
  {
    name: "Main Street",
    seconds: 38,
    speed: 210,
    reveal: 510,
    minGap: 350,
    people: [
      "hives-vomiting", "breathless", "hoarse-voice", "blue-lips", "collapsing",
      "one-sting", "swollen-hand", "startled", "beekeeper",
      ["hives-wheeze", "sunburn"], "hives-cramps", "throat-swelling",
    ],
    opening: 0,
    obstacles: ["car", "bale", "cone", "tractor", "can", "car", "car", "can", "car", "cone"],
    doubleGates: 3, kits: 1,
  },
  {
    name: "Market Square",
    seconds: 44,
    speed: 240,
    reveal: 540,
    minGap: 342,
    people: [
      ["hives-wheeze", "sunburn"], ["one-sting", "hives-vomiting"], ["swollen-hand", "hives-cramps"],
      "breathless", "confused", "hoarse-voice", "blue-lips", "collapsing", "throat-swelling",
      "beekeeper", "startled", "sunburn", "swollen-hand", "breathless",
    ],
    opening: 0,
    obstacles: ["car", "cone", "car", "can", "car", "cone", "can", "car", "can", "car", "cone", "car", "cone", "car"],
    doubleGates: 6, kits: 2,
  },
  {
    name: "Skyline Drive",
    seconds: 50,
    speed: 270,
    reveal: 560,
    minGap: 338,
    people: [
      ["hives-vomiting", "swollen-hand"], ["throat-swelling", "one-sting"], ["sunburn", "hives-wheeze"],
      ["breathless", "startled"], ["hives-cramps", "one-sting"],
      "blue-lips", "hoarse-voice", "collapsing", "confused", "throat-swelling", "hives-wheeze", "hoarse-voice", "hives-vomiting",
      "startled", "sunburn", "swollen-hand", "beekeeper",
    ],
    opening: 0,
    obstacles: ["car", "car", "cone", "can", "car", "cone", "car", "can", "cone",
      "car", "can", "car", "car", "cone", "car", "cone", "car", "can"],
    doubleGates: 10, kits: 3,
  },
];

/** The unscored first 15 seconds: one clear patient, one sore bump, one trash can. */
export const PRACTICE: StreetPlan = {
  name: "Practice",
  seconds: 15,
  speed: 150,
  reveal: 560,
  minGap: 540,
  people: ["hives-wheeze", "one-sting"],
  opening: 2,
  obstacles: ["can"],
  doubleGates: 0, kits: 0,
};
