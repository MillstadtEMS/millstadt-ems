import { jokes, lines } from "@/lib/games/in-the-clear/copy";
import type { Game } from "@/lib/games/in-the-clear/rules";
import { ink, gold, white, aqua, grad, tag, box, pic, label, type C, type Art } from "./ink";

function talk(c: C, text: string, x: number, y: number, width: number, accent: string) {
  const size = text.length > 50 ? 39 : 44;
  c.font = "900 " + size + "px 'Arial Black', Arial, sans-serif";
  const rows = [""];
  for (const word of text.split(" ")) {
    const str = (rows[rows.length - 1] + " " + word).trim();
    if (c.measureText(str).width > width - 36) rows.push(word);
    else rows[rows.length - 1] = str;
  }
  const height = rows.length * size * 1.12 + 46;
  box(c, x - width / 2 + 5, y - height / 2 + 10, width, height, 38, ink);
  box(c, x - width / 2, y - height / 2, width, height, 38, white, ink, 7);
  c.beginPath();
  const dir = accent === gold ? -1 : 1;
  c.moveTo(x + dir * width * 0.34, y + 10);
  c.lineTo(x + dir * (width / 2 + 35), y + 54);
  c.lineTo(x + dir * width * 0.35, y + 53);
  c.fillStyle = white;
  c.fill();
  c.lineWidth = 7;
  c.strokeStyle = ink;
  c.stroke();
  box(c, x + dir * width * 0.4 - 30, y + 5, 60, 53, 5, white);
  rows.forEach((s, i) =>
    label(c, s, x, y + (i - (rows.length - 1) / 2) * size * 1.12, size, ink, width - 25),
  );
}
export function comic(c: C, g: Game, a: Art, jen: boolean) {
  const [first, reply, job, last] = jokes[g.joke];
  const back = a["nurse" + g.nurse] ?? a.nurse2;
  c.save();
  c.fillStyle = "#020925d4";
  c.fillRect(-2000, -900, 5000, 3200);
  c.translate(0, 40);
  c.save();
  c.translate(450, 113);
  c.rotate(-0.048);
  label(c, lines.causes[g.cause].toUpperCase(), 0, 9, 86, ink, 815, ink);
  label(c, lines.causes[g.cause].toUpperCase(), 0, 0, 86, gold, 815, ink);
  c.restore();
  c.save();
  c.beginPath();
  c.roundRect(19, 200, 862, 848, 32);
  c.clip();
  c.fillStyle = grad(c, 180, 900, "#ff7d0e", "#ffe433", "#008bdd");
  c.fillRect(0, 180, 900, 900);
  pic(c, back, 10, 198, 456, 490);
  c.beginPath();
  c.moveTo(0, 690);
  c.lineTo(900, 565);
  c.lineTo(900, 1100);
  c.lineTo(0, 1100);
  c.closePath();
  c.fillStyle = "#00c4ef";
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 14;
  c.stroke();
  c.clip();
  pic(c, a["answer" + Number(jen)], 407, 563, 493, 508);
  if (job === "blankets" || job === "paper") {
    for (let i = 0; i < 3; i++)
      box(
        c,
        399 - i * 6,
        875 + i * 49,
        500,
        64,
        25,
        job === "paper" ? white : ["#ffc981", "#59bea1", "#e68b96"][i],
        ink,
        5,
      );
  }
  c.restore();
  box(c, 19, 200, 862, 848, 32, "transparent", white, 11);
  tag(c, lines.roles[g.nurse].toUpperCase(), 215, 207, 345, gold, 32);
  talk(c, first, 629, 409, 437, gold);
  if (g.age >= 32) {
    tag(c, lines.medic.toUpperCase(), 706, 1032, 230, aqua, 32);
    talk(c, reply, 257, 842, 420, aqua);
  }
  if (last && g.age > 76) tag(c, last, 493, 605, 474, gold, 39);
  label(c, lines.skip, 450, 1144, 35, white, 510, ink);
  c.restore();
}
