import { CURB_PERSON, ROAD_HALF } from "@/lib/epi-route/config";
import { boulevard, cityLots } from "./city";
import type { Run } from "@/lib/epi-route/engine";
import { buildingReach, drawBarn, drawHouse, drawShrub, drawTree, drawWaterTower, HOUSE } from "./buildings";
import { chance, type Ctx } from "./ink";
import type { Reach, SpriteSheet } from "./sprites";
import { PERSON_HEIGHT, place, type Frame, type View } from "./view";

/**
 * The ground, and everything beside the road that isn't a person or a hazard.
 *
 * The camera sits behind and a little to the right, so whatever is further right is nearer to it.
 * Drawing in bands from left to right, and far to near inside each band, always layers correctly.
 */
export const BAND = { leftYards: 0, leftWalk: 1, road: 2, rightWalk: 3, rightYards: 4 } as const;
export type Piece = { band: number; near: number; draw: () => void };

const WALK = 46;
const LOT = 330;
const LEFT_FRONT = -190;
/** The tallest thing allowed beside the right sidewalk. */
const RIGHT_HEIGHT = 132;

/** How far back the right-hand houses stand, so that none of them can hide someone further up the street. */
function rightFront(view: View) {
  const hiddenBehind = RIGHT_HEIGHT / -view.fy;
  return CURB_PERSON + 8 + (hiddenBehind * view.fx + PERSON_HEIGHT * 0.37) / view.rx + 14;
}

function strip(ctx: Ctx, view: View, from: number, to: number, w0: number, w1: number, colour: string) {
  const corners = [place(view, from, w0), place(view, from, w1), place(view, to, w1), place(view, to, w0)];
  ctx.beginPath();
  corners.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

/** How much of the street the canvas shows, behind and ahead of the ambulance. */
function reach(view: View) {
  const down = -view.fy * view.scale;
  return { behind: -(view.height - view.anchorY) / down - 60, ahead: view.anchorY / down + 60 };
}

export function drawGround(ctx: Ctx, view: View, frame: Frame, level = 0) {
  const { behind, ahead } = reach(view);
  if (level >= 2) {
    boulevard(ctx, view, level, frame.u, behind, ahead, (a, b, w0, w1, col) => strip(ctx, view, a, b, w0, w1, col));
    return;
  }
  const every = (step: number, paint: (start: number, index: number) => void) => {
    const last = Math.ceil((frame.u + ahead) / step);
    for (let i = Math.floor((frame.u + behind) / step) - 1; i <= last; i += 1) paint(i * step - frame.u, i);
  };
  const yard = ROAD_HALF + WALK;

  ctx.fillStyle = level === 1 ? "#96cd66" : "#86c65a";
  ctx.fillRect(-8, -8, view.width + 16, view.height + 16);
  every(110, (start, i) => {
    if (i % 2) return;
    strip(ctx, view, start, start + 110, -1500, -yard, level === 1 ? "#86bf57" : "#7dbd52");
    strip(ctx, view, start, start + 110, yard, 1500, level === 1 ? "#86bf57" : "#7dbd52");
  });
  every(LOT, (start) => {
    strip(ctx, view, start + 222, start + 276, -430, -yard, "#cfc8b8");
    strip(ctx, view, start + 60, start + 114, yard, 560, "#cfc8b8");
  });
  for (const side of [-1, 1]) {
    strip(ctx, view, behind, ahead, side * ROAD_HALF, side * yard, "#e6ddc6");
    strip(ctx, view, behind, ahead, side * ROAD_HALF, side * (ROAD_HALF + 7), "#b9b09a");
    every(62, (start) => strip(ctx, view, start, start + 2.5, side * (ROAD_HALF + 7), side * yard, "#cbc1a6"));
  }
  strip(ctx, view, behind, ahead, -ROAD_HALF, ROAD_HALF, "#555e6e");
  every(96, (start) => {
    for (const lane of [-33.5, 33.5]) strip(ctx, view, start, start + 46, lane - 2.4, lane + 2.4, "#f4ecc4");
  });
}

const TREE: Reach = { left: 60, right: 60, up: 150, down: 20 };
const SHRUB: Reach = { left: 30, right: 30, up: 44, down: 14 };
const TOWER: Reach = { left: 80, right: 80, up: 320, down: 24 };

/** Scenery on both sides of the street, from residential yards to city blocks. */
export function yards(ctx: Ctx, view: View, sprites: SpriteSheet, run: Run, frame: Frame): Piece[] {
  const { behind, ahead } = reach(view);
  const pieces: Piece[] = [];
  const add = (band: number, u: number, w: number, key: string, size: Reach, paint: (c: Ctx) => void) => {
    const { x, y } = place(view, u - frame.u, w);
    const k = view.scale;
    if (x + size.right * k < 0 || x - size.left * k > view.width || y - size.up * k > view.height || y + size.down * k < 0) return;
    pieces.push({
      band,
      near: u,
      draw: () => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        sprites.stamp(ctx, key, 0, 0, size, paint);
        ctx.restore();
      },
    });
  };

  sprites.district(run.street);
  if (run.street >= 2) {
    cityLots(view, run.street, frame.u, behind, ahead, add);
    return pieces;
  }
  const building = buildingReach(view, HOUSE.length + 12, HOUSE.depth + 12, 180);
  const right = rightFront(view);
  const last = Math.ceil((frame.u + ahead) / LOT) + 1;
  for (let i = Math.floor((frame.u + behind) / LOT) - 2; i <= last; i += 1) {
    const u = i * LOT;
    const roll = (slot: number) => chance(run.street * 97 + i * 13 + 4001, slot);
    const left = Math.floor(roll(1) * 21);
    add(BAND.leftYards, u, LEFT_FRONT, `house${left}`, building, (c) => drawHouse(c, view, left));
    const leaf = Math.floor(roll(2) * 4);
    add(BAND.leftYards, u + 290, LEFT_FRONT - 70, `tree${leaf}`, TREE, (c) => drawTree(c, leaf));

    // Single-storey on this side: a taller house could hide someone.
    const other = Math.floor(roll(3) * 7);
    const low = other * 3 + (roll(4) < 0.5 ? 0 : 1);
    const far = roll(5);
    if (far < 0.1) add(BAND.rightYards, u + 250, right + 120, "tower", TOWER, (c) => drawWaterTower(c));
    else if (far < 0.22) add(BAND.rightYards, u + 150, right + 160, "barn", buildingReach(view, 200, 140, 200), (c) => drawBarn(c, view));
    else add(BAND.rightYards, u + 130, right + HOUSE.depth, `back${low}`, building, (c) => drawHouse(c, view, low, true));
    add(BAND.rightYards, u + 40, right + 60, `tree${(leaf + 1) % 4}`, TREE, (c) => drawTree(c, (leaf + 1) % 4));
    add(BAND.rightYards, u + 205, right - 26, `shrub${leaf}`, SHRUB, (c) => drawShrub(c, leaf));
  }
  return pieces;
}
