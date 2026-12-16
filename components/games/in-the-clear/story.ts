import { lines, menu } from "@/lib/games/in-the-clear/copy";
import { buttonTime, type Game } from "@/lib/games/in-the-clear/rules";
import { gold, ink, white, aqua, box, dot, line, label, grad, tag, pic, type Art, type C } from "./ink";
import { bed, person, face } from "./people";
import { comic } from "./comic";
import { drawTruck } from "../siren-run/truck";

export function rig(
  c: C,
  a: Art,
  id: number,
  x: number,
  y: number,
  width: number,
  spin: number,
  hot: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(width / 1060, width / 1060);
  c.save();
  c.scale(200, 200);
  drawTruck(c, 0.19, 0.19, spin, 0, false);
  c.restore();
  // Cover the driver's window only. The original M3935 decals remain intact.
  box(c, 45, -181, 150, 108, 9, "#0b243f");
  face(c, a, 1 - id, 114, -136, 101);
  if (hot) {
    c.save();
    c.translate(168, -92);
    c.scale(1.25, 1.25);
    box(c, -22, -17, 45, 25, 9, "#f2a124", ink);
    line(c, "#93dc48", 5, -21, -5, 20, -5);
    line(c, "#7a3318", 5, -20, 0, 20, 0);
    for (let i = 0; i < 3; i++)
      line(c, "#fffbd8", 4, -12 + i * 12, -20, -17 + i * 12, -22 - hot * 10, -10 + i * 12, -24 - hot * 26);
    c.restore();
  }
  c.restore();
}
function sign(c: C, g: Game) {
  c.save();
  c.translate(450, 931);
  c.rotate(-0.055);
  box(c, -330, -115, 660, 225, 24, "#bb743e", ink, 8);
  box(c, -303, -96, 606, 183, 16, "#fff9df", ink, 3);
  box(c, -90, -128, 180, 40, 9, "#99afcf", ink, 6);
  label(c, lines.check, 0, -42, 40, ink);
  line(c, "#b7cad8", 3, -236, 53, 230, 53);
  const signature = [
    -195, 36, -139, -11, -153, 54, -67, 8, -86, 45, -15, 21, -19, 46, 26, 35, 54, 47, 112, 35, 174, 26,
  ];
  if (g.age > 10) line(c, "#2763bf", 7, ...signature.slice(0, Math.min(22, Math.floor((g.age - 9) / 2) * 2)));
  if (g.age >= 36) {
    c.rotate(0.125);
    box(c, -198, -4, 396, 75, 9, "#f7fff8ed", "#009a72", 6);
    label(c, lines.handoff.toUpperCase(), 0, 35, 39, "#008663", 374);
  }
  c.restore();
}
function schedule(c: C, a: Art, g: Game, id: number, best: number) {
  label(c, lines.hired, 450, 152, 76, gold, 850, ink);
  box(c, 39, 225, 822, 804, 26, "#b66536", ink, 10);
  box(c, 61, 248, 778, 755, 15, "#fff9dc", ink, 5);
  box(c, 343, 201, 214, 72, 17, "#99b6dc", ink, 7);
  label(c, lines.schedule, 450, 335, 49, ink, 730);
  person(c, a, id, 208, 637, 1, 0, 1.83, g);
  face(c, a, g.nurse, 692, 491, 170);
  label(c, lines.from, 450, 421, 32, "#536c8b");
  label(c, lines.roles[g.nurse], 454, 492, 36, ink, 287);
  label(c, menu.medics[id] + "   •   " + lines.you, 450, 604, 41, "#007869", 310);
  for (let i = 0; i < 5; i++) {
    const x = 165 + i * 143;
    box(c, x - 68, 676, 136, 125, 8, i % 2 ? "#d9e9f2" : "#ffde79", ink, 3);
    label(c, lines.days[i], x, 710, 31, ink);
    label(c, lines.shifts[i], x, 766, 37, ink, 123);
  }
  label(c, lines.points + "  " + g.score.toLocaleString("en-US"), 450, 864, 62, ink);
  label(
    c,
    g.score > best
      ? lines.personal + "  +" + (g.score - best)
      : g.score === best
        ? lines.tied
        : best - g.score + " " + lines.away,
    450,
    946,
    42,
    "#00696a",
    707,
  );
}
export function story(c: C, g: Game, a: Art, id: number, calm: boolean, best: number) {
  if (g.mode === "catch") {
    comic(c, g, a, !!id);
    return;
  }
  if (g.mode === "play" || g.mode === "escort") return;
  c.save();
  c.fillStyle = "#020c25d6";
  c.fillRect(-2500, -1000, 6000, 4000);
  if (g.mode === "handoff" || g.mode === "ending") {
    const end = g.mode === "ending";
    label(
      c,
      end ? lines.boots : g.level > 8 ? lines.extra + " " + (g.level - 8) : lines.stage + " " + g.level,
      450,
      167,
      73,
      gold,
      850,
      ink,
    );
    label(
      c,
      end ? (g.age < 106 ? "" : lines.noise) : lines.levels[Math.min(9, g.level)],
      450,
      259,
      44,
      white,
      830,
      ink,
    );
    box(c, -2, 318, 904, 514, 16, white, ink, 8);
    const show = end && g.age < 106 && !calm;
    if (show) c.drawImage(a.station, 0, 210, 850, 477, 6, 326, 888, 498);
    else pic(c, end ? a.station : a.handoff, 6, 326, 888, 498);
    if (end) {
      if (g.age >= 124 && g.age < 237) tag(c, lines.pen, 570, 862, 550, gold, 57);
      if (g.age >= 237 || (calm && g.age < 106)) {
        box(c, 700, 326, 194, 498, 2, grad(c, 326, 498, "#683825", "#d78949", "#643d35"), ink, 7);
        dot(c, 727, 610, 12, 12, gold, ink);
        if (g.age >= 237) label(c, lines.overtime, 450, 977, 55, aqua);
      }
    } else sign(c, g);
    label(c, lines.skip, 450, 1153, 31, white);
  } else if (g.mode === "iv" || g.mode === "miss") {
    label(c, lines.iv, 450, 340, 70, gold, 821, ink);
    label(c, lines.aim, 450, 453, 42, white, 829);
    box(c, 51, 529, 759, 200, 88, grad(c, 529, 200, "#ffdab5", "#f6a974", "#b8653e"), ink, 9);
    dot(c, 779, 641, 77, 85, "#fbb478", ink, 7);
    dot(c, 741, 578, 38, 59, "#ffba81", ink, 7);
    const target = 98 + g.target * 704;
    box(c, target - 74, 536, 148, 186, 36, "#19cde95e", "#1773a9", 6);
    line(c, "#136cba", 15, target - 22, 550, target + 13, 597, target - 11, 667, target + 21, 709);
    const x = 98 + buttonTime(g) * 704;
    if (g.mode === "iv") {
      box(c, x - 12, 507, 24, 246, 12, "#fff8b3", ink, 4);
      dot(c, x, 499, 21, 21, gold, ink, 6);
    } else tag(c, lines.miss, 450, 879, 676, gold, 53);
  } else if (g.mode === "trip") {
    const f = Math.min(1, g.age / 105),
      final = g.trips === 5;
    label(c, lines.things[g.trips - 1], 450, 222, 77, gold, 828, ink);
    label(c, "+" + g.bonus, 450, 337, 68, white);
    const dx = final && !calm ? Math.max(0, f - 0.3) * 1250 : 0;
    rig(c, a, id, 450 + dx, 673, 734, dx / 45, 0);
    if (!final) {
      const swing = calm ? 0 : Math.sin(g.age / 6);
      person(c, a, id, 490, 807, 1, swing, 1.55, g, "clip");
      if (g.trips === 1) bed(c, 295, 807, 254, "", true);
      if (g.trips === 2) {
        box(c, 263, 693, 133, 102, 17, gold, ink, 6);
        box(c, 278, 704, 103, 68, 9, ink);
        line(c, aqua, 6, 288, 740, 310, 740, 322, 721, 334, 757, 348, 741, 367, 741);
      }
      if (g.trips === 3 || g.trips === 4)
        person(c, a, g.trips === 3 ? 8 : 1 - id, 316, 808, 1, swing, 1.44, undefined, "wave");
    }
    if (final) {
      tag(c, lines.chips[1], 450, 795, 611, aqua, 42);
      if (!g.caught) tag(c, lines.chips[0], 450, 874, 481, gold, 39);
    } else if (g.passenger || g.tripDoor === g.sandwich)
      tag(c, g.passenger ? lines.buddy : lines.snack, 450, 874, 661, aqua, 37);
    label(c, lines.after[g.trips - 1], 450, 994, 53, white, 836, ink);
    label(c, lines.skip, 450, 1140, 33, white);
  } else schedule(c, a, g, id, best);
  c.restore();
}
