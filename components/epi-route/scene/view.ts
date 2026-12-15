import { CURB_PERSON, LANE, LANE_TICKS, PASSED } from "@/lib/epi-route/config";
import { perTick, type Run } from "@/lib/epi-route/engine";

/**
 * The camera. There is no horizon: the street is a flat plane seen from above and behind, running up
 * and to the right, so everyone keeps their size and a face far away is as readable as one up close.
 * Straight across the street is exactly level on screen.
 */
export type View = {
  width: number;
  height: number;
  /** CSS pixels per street unit for anything standing up. People are 124 units tall. */
  scale: number;
  /** Screen movement for one unit along the street, across it and up, as a share of `scale`. */
  fx: number;
  fy: number;
  rx: number;
  ry: number;
  up: number;
  /** Where the middle of the ambulance sits when it is in the middle lane. */
  anchorX: number;
  anchorY: number;
};

export type Point = { x: number; y: number };

/** One picture. It usually falls between two steps of the game, so positions are carried forward. */
export type Frame = {
  /** Seconds, for movement that is only for show. */
  time: number;
  /** Steps since the run began, with the part step: `(frame.tick - person.since) / 60` is smooth seconds. */
  tick: number;
  /** The ambulance: distance along the street and position across it. */
  u: number;
  w: number;
  /** The player asked for less motion. */
  reduced: boolean;
};

export const PERSON_HEIGHT = 124;
/** The furthest away anyone can be read, on the first street. */
const FARTHEST = 560;
/** Room for the score at the top of the canvas. */
const SCORE_ROOM = { upright: 84, wide: 62 };

/** Half the width of someone with their arms out, as a share of their height, and how far out they stand. */
const HALF = 0.37;
const OUTERMOST = CURB_PERSON + 8;

/** Pixels on a 390 by 750 phone and a 1280 by 680 laptop. Everything else is in between. */
const PHONE = { width: 390, height: 750, ahead: [0.24, 0.75], across: 0.74, person: 90, x: 150, y: 612, flattest: 0.48 } as const;
const LAPTOP = { width: 1280, height: 680, ahead: [0.68, 0.68], across: 1.05, person: 108, x: 520, y: 560, flattest: 0.32 } as const;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function makeView(width: number, height: number): View {
  const wide = clamp((width / Math.max(1, height) - 0.6) / 1.15, 0, 1);
  const zoom = clamp(mix(width / PHONE.width, height / LAPTOP.height, wide), 0.72, 1.6);
  const person = mix(PHONE.person, LAPTOP.person, wide) * zoom;
  const anchorY = height * mix(PHONE.y / PHONE.height, LAPTOP.y / LAPTOP.height, wide);

  // A short screen squeezes the street toward the player instead of shrinking the people.
  const wanted = mix(PHONE.ahead[1], LAPTOP.ahead[1], wide) * zoom;
  const room = (anchorY - mix(SCORE_ROOM.upright, SCORE_ROOM.wide, wide) - person) / FARTHEST;
  // Reserve room for the score, emergency controls and a full speech bubble in landscape.
  const headroom = Math.max(0.075, (anchorY - 92 - person) / FARTHEST);
  const aheadY = Math.min(wanted, Math.max(room, mix(PHONE.flattest, LAPTOP.flattest, wide)), headroom);
  const lean = mix(PHONE.ahead[0] / PHONE.ahead[1], LAPTOP.ahead[0] / LAPTOP.ahead[1], wide);

  // Both sidewalks have to be on screen from the moment someone can be read until they are passed,
  // so a narrow screen straightens the street.
  const across = mix(PHONE.across, LAPTOP.across, wide) * zoom;
  const side = OUTERMOST * across + HALF * person + 2;
  const aheadX = clamp((width - side * 2) / (FARTHEST - PASSED), 0, lean * mix(aheadY, wanted, wide));
  const anchorX = clamp(
    width * mix(PHONE.x / PHONE.width, LAPTOP.x / LAPTOP.width, wide),
    side - PASSED * aheadX,
    width - side - FARTHEST * aheadX,
  );

  const scale = person / PERSON_HEIGHT;
  return {
    width, height, scale,
    fx: aheadX / scale,
    fy: -aheadY / scale,
    rx: across / scale,
    ry: 0,
    up: 1,
    anchorX,
    anchorY,
  };
}

/** Screen position of a point `ahead` of the ambulance's middle, `across` the street and `up` off the ground. */
export function place(view: View, ahead: number, across: number, up = 0): Point {
  return {
    x: view.anchorX + (ahead * view.fx + across * view.rx) * view.scale,
    y: view.anchorY + (ahead * view.fy + across * view.ry - up * view.up) * view.scale,
  };
}

const SIDESTEP = LANE / LANE_TICKS;

/** `alpha` is how far it is from the last step to the next, 0 to 1. */
export function frameOf(run: Run, { alpha, reduced, time }: { alpha: number; reduced: boolean; time: number }): Frame {
  const part = run.phase === "driving" ? clamp(alpha, 0, 1) : 0;
  return {
    time,
    tick: run.tick + part,
    u: run.u + perTick(run.streets[run.street]) * part,
    w: run.w + clamp(run.lane * LANE - run.w, -SIDESTEP, SIDESTEP) * part,
    reduced,
  };
}
