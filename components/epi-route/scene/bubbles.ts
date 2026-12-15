import { CONDITIONS } from "@/lib/epi-route/clinical";
import type { Person } from "@/lib/epi-route/engine";
import { box, clamp01, INK, spring, type Ctx } from "./ink";
import { PERSON_HEIGHT, place, type Frame, type View } from "./view";

const FONT = "800 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
/** Long enough to look at the person first: the pose is the lesson, the words only confirm it. */
const WAIT = 0.35;
/** After a pen, they get up first, say their line, and stop before they reach the ambulance. */
const REPLY = { from: 0.5, until: 1.9 };
/** The score sits above this line. */
const TOP = 58;

/** What someone is saying. Symptoms are the part only they can tell you, so everything else is drawn. */
export function drawBubble(ctx: Ctx, view: View, person: Person, frame: Frame) {
  const decided = person.status === "helped" || person.status === "toppled";
  if (!person.revealed || person.status === "missed" || person.status === "cleared") return;
  const since = (frame.tick - (decided ? person.since : person.revealedAt)) / 60;
  const age = since - (decided ? REPLY.from : WAIT);
  if (age <= 0 || (decided && since > REPLY.until)) return;
  const { says, after } = CONDITIONS[person.condition];
  const text = decided ? after : says[person.line];
  const feet = place(view, person.u - frame.u, person.w);
  const head = feet.y - PERSON_HEIGHT * view.scale;

  ctx.save();
  ctx.font = FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = ctx.measureText(text).width + 20;
  const x = Math.min(view.width - width / 2 - 5, Math.max(width / 2 + 5, feet.x));
  const y = Math.max(TOP + 13, head - 21);
  const size = frame.reduced ? clamp01(age / 0.12) : spring(age / 0.2);
  ctx.translate(x, y + 13);
  ctx.scale(size, size);
  ctx.translate(0, -13);
  const tail = Math.min(width / 2 - 14, Math.max(14 - width / 2, feet.x - x));
  ctx.beginPath();
  ctx.moveTo(tail - 7, 10); ctx.lineTo(tail + 1, 22); ctx.lineTo(tail + 8, 10);
  ctx.closePath();
  ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  box(ctx, -width / 2, -14, width, 27, 12);
  ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tail - 7, 10); ctx.lineTo(tail + 1, 22); ctx.lineTo(tail + 8, 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
}
