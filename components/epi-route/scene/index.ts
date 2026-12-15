import { nextTarget, perTick, roadPosition, type Person, type Run } from "@/lib/epi-route/engine";
import { drawBubble } from "./bubbles";
import { drawEffects, jolt } from "./effects";
import { INK, type Ctx } from "./ink";
import { drawPerson } from "./people";
import { SpriteSheet } from "./sprites";
import { BAND, drawGround, yards, type Piece } from "./street";
import { drawSwarm, drawSwarmShadow } from "./swarm";
import { drawAmbulance, drawKit, drawObstacle } from "./vehicles";
import { frameOf, makeView, PERSON_HEIGHT, place, type Frame, type View } from "./view";

/** Half the size of the area around someone that counts as touching them, in pixels. */
const TOUCH = { x: 36, above: 98, below: 12 };

function drawRing(ctx: Ctx, time: number, reduced: boolean) {
  const beat = reduced ? 0 : Math.sin(time * 6) * 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 45 + beat, 15 + beat * 0.4, 0, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = "#ffe14d"; ctx.stroke();
}

/** How long someone shows as a dark figure in the swarm before they can be read, in steps. */
const OUTLINE = 30;

/** Colours are dropped so nobody can be read early. */
function drawOutline(ctx: Ctx, paint: () => void) {
  ctx.save();
  ctx.filter = "brightness(0.12)";
  paint();
  ctx.restore();
}

/** The arm in the hatch: out while a pen is flying, and back in soon after it lands. */
function throwing(run: Run, frame: Frame) {
  const side = (id: number) => ((run.people.find((person) => person.id === id)?.w ?? -1) < 0 ? -1 : 1);
  const pen = run.flying[run.flying.length - 1];
  if (pen) return { side: side(pen.personId), since: (frame.tick - pen.thrownAt) / 60 } as const;
  const landed = run.people.filter((person) => (person.status === "helped" || person.status === "toppled") && frame.tick - person.since < 21);
  const latest = landed[landed.length - 1];
  return latest ? { side: side(latest.id), since: 0.25 + (frame.tick - latest.since) / 60 } as const : null;
}

function personPiece(ctx: Ctx, person: Person, frame: Frame, ringed: boolean) {
  if (ringed) drawRing(ctx, frame.time, frame.reduced);
  const decided = person.status === "helped" || person.status === "toppled";
  drawPerson(ctx, {
    condition: person.condition,
    look: person.look,
    toward: person.w < 0 ? 1 : -1,
    time: frame.time + (person.id % 7) * 0.37,
    mood: decided ? (person.status as "helped" | "toppled") : "hurting",
    since: decided ? (frame.tick - person.since) / 60 : 0,
    calm: frame.reduced,
  });
}

/**
 * Draws the game. The page owns the loop and the canvas; this only turns a run into a picture.
 * Everything here works in CSS pixels, so the page sets the canvas scale once.
 */
export function createScene() {
  let view: View = makeView(390, 750);
  let sprites = new SpriteSheet(view, 1);

  function resize(width: number, height: number, pixelRatio: number) {
    view = makeView(width, height);
    sprites = new SpriteSheet(view, pixelRatio);
  }

  function draw(ctx: Ctx, run: Run, options: { alpha: number; reduced: boolean; time: number }) {
    const frame = frameOf(run, options);
    const shake = jolt(run, frame);
    ctx.save();
    ctx.translate(shake.x, shake.y);
    drawGround(ctx, view, frame, run.street);
    drawSwarmShadow(ctx, view, run, frame);

    const pieces: Piece[] = yards(ctx, view, sprites, run, frame);
    const stand = (band: number, u: number, w: number, near: number, paint: () => void) => {
      const { x, y } = place(view, u - frame.u, w);
      if (y < -40 || y > view.height + 240 || x < -160 || x > view.width + 200) return;
      pieces.push({
        band,
        near,
        draw: () => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(view.scale, view.scale);
          paint();
          ctx.restore();
        },
      });
    };
    for (const obstacle of run.obstacles) {
      const moved = obstacle.hitAt < 0 ? 0 : Math.min(1, (frame.tick - obstacle.hitAt) / 24);
      const position = roadPosition(obstacle, frame.u);
      stand(BAND.road, position, obstacle.w, position - obstacle.halfLength, () =>
        drawObstacle(ctx, view, obstacle.kind, obstacle.id, frame.reduced ? 0 : frame.time, moved, obstacle.pace));
    }
    for (const kit of run.kits) {
      if (kit.takenAt < 0) stand(BAND.road, kit.u, kit.w, kit.u - 14, () => drawKit(ctx, view, frame.time, frame.reduced));
    }
    const target = nextTarget(run);
    const plan = run.streets[run.street];
    for (const person of run.people) {
      const away = person.u - frame.u - plan.reveal;
      if (!person.revealed && away > OUTLINE * perTick(plan)) continue;
      const paint = () => personPiece(ctx, person, frame, person === target);
      const band = person.w < 0 ? BAND.leftWalk : BAND.rightWalk;
      stand(band, person.u, person.w, person.u, person.revealed ? paint : () => drawOutline(ctx, paint));
    }
    stand(BAND.road, frame.u, frame.w, frame.u - 62, () => drawAmbulance(ctx, view, {
      travelled: frame.u,
      time: frame.time,
      lean: frame.reduced ? 0 : Math.max(-1, Math.min(1, (run.lane * 67 - frame.w) / 40)),
      shake: run.tick < run.wobbleUntil ? (run.wobbleUntil - frame.tick) / 21 : 0,
      throwing: throwing(run, frame),
      calm: frame.reduced,
    }));
    pieces.sort((a, b) => a.band - b.band || b.near - a.near);
    for (const piece of pieces) piece.draw();

    drawEffects(ctx, view, run, frame);
    drawSwarm(ctx, view, run, frame);
    for (const person of run.people) {
      if (Math.abs(person.u - frame.u) < 900) drawBubble(ctx, view, person, frame);
    }
    ctx.restore();
  }

  /** Who is under this finger: the nearest person still waiting. Empty ground and treated people are null. */
  function personAt(run: Run, x: number, y: number): number | null {
    let found: number | null = null;
    let nearest = Infinity;
    for (const person of run.people) {
      if (person.status !== "waiting" || !person.revealed) continue;
      const feet = place(view, person.u - run.u, person.w);
      if (Math.abs(x - feet.x) > TOUCH.x || y < feet.y - TOUCH.above || y > feet.y + TOUCH.below) continue;
      const distance = Math.hypot(x - feet.x, y - feet.y + 45);
      if (distance < nearest) [found, nearest] = [person.id, distance];
    }
    return found;
  }

  /** The middle of someone's chest, for pointing at them. */
  function positionOf(run: Run, personId: number) {
    const person = run.people.find(({ id }) => id === personId);
    return person ? place(view, person.u - run.u, person.w, PERSON_HEIGHT * 0.45) : null;
  }

  return { resize, draw, personAt, positionOf };
}
