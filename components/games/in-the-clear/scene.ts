import { lines } from "@/lib/games/in-the-clear/copy";
import { blocked, seconds, sight, type Game, type Mover } from "@/lib/games/in-the-clear/rules";
import { prepareTruck } from "../siren-run/truck";
import { paintRoom } from "./room";
import { rig, story } from "./story";
import { gold, ink, aqua, white, label, tag, pic, dot, line, box, type C, type Art } from "./ink";
import { patrol, person, X, Y, burger, paper, bed, ride, hide, face, wheel } from "./people";

function field(c: C, g: Game, m: Mover) {
  const { front, direction, reach } = sight(g, m);
  c.save();
  c.translate(X(front), Y(m.row) - 19);
  c.scale(direction, 1);
  c.beginPath();
  c.moveTo(-9, -13);
  c.lineTo(reach * 83, -37);
  c.quadraticCurveTo(reach * 116, -4, reach * 86, 24);
  c.lineTo(-8, 9);
  c.closePath();
  c.fillStyle = g.level >= 7 ? "#ffe147bd" : "#ffcd5785";
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = "#fff1a0";
  c.setLineDash([10, 8]);
  c.stroke();
  c.restore();
}
function doors(c: C, g: Game, a: Art) {
  for (let i = 0; i < 5; i++) {
    const x = X(i * 2);
    if (g.doors & (1 << i)) {
      box(c, x - 42, 9, 84, 80, 8, "#11284cec");
      line(c, "#52ffe0", 10, x - 22, 49, x - 7, 65, x + 24, 30);
    } else if (g.block === i) {
      if (blocked(g, i)) {
        person(c, a, 3, x, 92, -1, 0, 0.76, undefined, "coffee");
      } else tag(c, "!", x, 45, 54, gold, 40);
    } else if (g.sandwich === i) burger(c, x, 65, 1.3);
    else {
      line(c, ink, 16, x - 21, 55, x, 32, x + 21, 55);
      line(c, aqua, 9, x - 21, 55, x, 32, x + 21, 55);
    }
  }
}
function station(c: C, g: Game, a: Art, t: number) {
  const down = g.charge === "down";
  const x = 450;
  c.save();
  c.beginPath();
  c.rect(379, 493, 144, 120);
  c.clip();
  person(c, a, 7, x, down ? 658 : 643, 1, down ? Math.sin(t * 4) * 0.24 : 0, 0.89, undefined, "pen");
  c.restore();
  box(c, x - 79, 609, 158, 28, 6, "#23607c", ink, 4);
  box(c, x - 72, 608, 144, 7, 3, "#a7fbff");
  paper(c, x - 13, 616);
  line(c, gold, 7, x + 22, 606, x + (g.charge === "warn" ? 20 : 9), g.charge === "warn" ? 571 : 622);
  if (!down)
    tag(
      c,
      g.charge === "warn" ? lines.warn : lines.stop,
      g.x < 4 ? 682 : 216,
      654,
      203,
      g.charge === "warn" ? gold : "#ff9f78",
      35,
    );
}
function driver(c: C, g: Game, a: Art, id: number, t: number, calm: boolean) {
  const h = g.hop,
    p = h ? h.elapsed / 36 : 0,
    arc = Math.sin(Math.PI * p);
  const escort = g.mode === "escort" ? Math.min(1, g.age / 85) : 0;
  const x = X(g.x + ((h?.x ?? g.x) - g.x) * p + (4 - g.x) * escort);
  const y = Y(g.row + ((h?.row ?? g.row) - g.row) * p + (1 - g.row) * escort);
  if (g.passenger && !escort) {
    const u = X(g.passenger.x),
      v = Y(g.passenger.row);
    person(c, a, 9, u, v, 1, t * 9, 0.71, undefined, "wave");
    box(c, u - 24, v - 35, 46, 24, 7, "#43a3ee", ink);
    wheel(c, u - 16, v - 12, 13);
    wheel(c, u + 19, v - 9, 9);
  }
  dot(c, x, y - 4, 44, 14, "#17245281", gold, 5);
  if (g.row > 7 && !h && !escort && g.mode !== "escort" && g.ride >= 0) {
    hide(c, a, id, g.row, x, y);
  } else {
    let nearest = Infinity,
      side = 1;
    for (const m of g.movers)
      if (m.row < 7) {
        const d = Math.abs(m.row - g.row) + Math.abs(m.x - g.x);
        if (d < nearest) {
          nearest = d;
          side = g.x < m.x ? 1 : -1;
        }
      }
    const dir = h?.direction === "left" ? -1 : h?.direction === "right" ? 1 : side;
    const leap = calm ? 0 : arc,
      squash = calm ? 0 : g.squash / 6;
    const post = g.row === 7 && !h && g.charge === "up";
    c.save();
    c.translate(x, y - leap * 22 + (calm ? 0 : Math.sin(g.bounce * 0.31) * 10));
    c.scale(1 + squash * 0.18 - leap * 0.08, 1 - squash * 0.17 + leap * 0.12);
    const phase = h ? arc * 1.56 : g.mode === "escort" ? t * 11 : Math.sin(t * 3) * 0.07;
    const prop = post ? ["poster", "sky", "banana"][g.pose] : g.trips === 4 ? "pen" : "";
    if (prop === "sky") c.rotate(-0.2);
    person(c, a, id, 0, 0, dir, phase, 1.08, g, prop, dir * side);
    if (!post && g.row < 7 && g.mode === "play") {
      c.save();
      c.translate(-dir * (55 + leap * 8), -10 + Math.sin(p * 3 - 0.7) * 5);
      c.rotate(leap * -0.18 * dir);
      if (g.trips === 0) {
        line(c, ink, 5, 0, -18, dir * 30, -34);
        c.scale(0.5, 0.5);
        bed(c, 0, 0, 150);
      }
      if (g.trips === 1) {
        box(c, -22, -42, 44, 41, 6, gold, ink, 4);
        box(c, -15, -35, 30, 21, 3, ink);
        line(c, aqua, 3, -11, -23, 0, -26, 4, -18, 11, -24);
      }
      if (g.trips === 2 || g.trips === 3) face(c, a, g.trips === 2 ? 8 : 1 - id, 0, -28, 39);
      c.restore();
    }
    c.restore();
  }
  if (g.mode === "escort") {
    person(c, a, g.nurse, x + (x > 450 ? -87 : 87), y, 1, t * 9, 1);
    tag(c, lines.returning, 450, 684, 470, white, 38);
  }
  const arrowY = y - (g.row > 7 && !h ? 143 : 171) - (calm ? 0 : arc * 45);
  if (g.seen || g.grace || g.alarm >= 90)
    tag(
      c,
      g.seen ? "?" : g.grace ? "✓" : "!",
      Math.max(37, Math.min(863, x)),
      arrowY,
      66,
      g.grace ? aqua : gold,
      45,
    );
  else {
    const u = Math.min(875, Math.max(25, x)),
      v = arrowY;
    line(c, ink, 15, u - 16, v - 9, u, v + 3, u + 16, v - 9);
    line(c, gold, 9, u - 16, v - 9, u, v + 3, u + 16, v - 9);
  }
}
function info(c: C, g: Game, a: Art, id: number, t: number, slow: boolean, tall: boolean) {
  const left = seconds(g);
  rig(c, a, id, 434, -51 + (t ? Math.sin(t * 12) : 0), 344, 0, left / 30);
  label(c, lines.unit, 122, -76, 43, white, 199, ink);
  label(c, g.trips + "/5", 121, -29, 40, aqua, 156, ink);
  if (left > 0) {
    burger(c, 696, -49, 1.58);
    for (let i = 0; i < 3; i++) {
      const x = 677 + i * 18;
      line(c, "#effaff", 5, x, -96, x - 5, -98 - left * 0.64, x + Math.sin(t * 4) * 6, -100 - left * 1.35);
    }
  }
  label(c, String(left), 798, -66, 59, gold, 113, ink);
  if (g.mode !== "play") return;
  const hint = g.notice
    ? lines.rescue
    : g.grace
      ? lines.pass
      : g.cheer
        ? lines.cheer
        : g.quiet
          ? lines.rush
          : g.forms && g.row <= 6
            ? lines.forms
            : g.passenger
              ? lines.buddy
              : g.row === 7
                ? g.charge === "up"
                  ? g.pose === 2
                    ? lines.banana
                    : lines.watch
                  : lines.ride
                : g.row === 1
                  ? lines.tip
                  : tall
                    ? g.row > 7
                      ? lines.ride
                      : lines.levels[1]
                    : lines.todo + " • " + lines.things[Math.min(g.trips, 4)];
  label(c, hint, 450, 1345, 39, white, 860);
  if (slow) label(c, lines.slow, 450, 1392, 29, aqua);
}
function hud(c: C, g: Game, a: Art, w: number, ratio: number) {
  const d = Math.min(1, (w / ratio - 105) / 570);
  c.save();
  c.translate(0, (1 - d) * ratio * 30);
  c.scale(d * ratio, d * ratio);
  pic(c, a.logo, 11, 5, 71, 55);
  label(c, (g.level > 8 ? lines.extra : lines.stage) + " " + g.level, 160, 31, 29, aqua, 145);
  label(c, String(g.score).padStart(5, "0"), 335, 32, 46, white, 198);
  if (g.uniform) tag(c, lines.caught[g.uniform], 500, 32, 133, gold, 21);
  c.restore();
}
// Cache one room and a short cycle of poses per moving prop. Reflection and
// foreground use the same texture, including the transporter's shoes.
export function createScene(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d", { alpha: false })!,
    a: Art = {};
  const names = [
    "kenny",
    "jen",
    "answer0",
    "answer1",
    "handoff",
    "ending",
    "logo",
    ...Array.from({ length: 8 }, (_, i) => "head" + i),
    ...Array.from({ length: 6 }, (_, i) => "nurse" + (i + 2)),
  ];
  const ready = Promise.all(
    names.map(async (n) => {
      const img = new Image();
      img.src = n === "logo" ? "/images/millstadt-ems/logo.png" : "/games/in-the-clear/" + n + ".webp";
      a[n] = img;
      await img.decode().catch(() => undefined);
    }),
  ).then(() => {});
  const clean = prepareTruck();
  const room = document.createElement("canvas"),
    rc = room.getContext("2d")!;
  let dark: boolean | undefined;
  const cache = new Map<string, HTMLCanvasElement>();
  let lastLevel = 0;
  function moving(g: Game, m: Mover, t: number) {
    const x = X(m.x),
      y = Y(m.row),
      width = Math.ceil(m.len * 100) + 100;
    if (x < -width / 2 || x > 900 + width / 2) return;
    const shoulder = m.row < 7;
    const phase = Math.floor((((t * 7 * Math.abs(m.v)) % (Math.PI * 2)) * 12) / (Math.PI * 2));
    const alert = g.ride === m.id && g.alarm >= 90;
    const key = [m.row, phase, !!m.back, !!m.stop, m.pad, alert, shoulder ? m.id : 0].join(".");
    let b = cache.get(key);
    if (!b) {
      b = document.createElement("canvas");
      b.width = width;
      b.height = 169;
      const k = b.getContext("2d")!;
      k.translate(width / 2 - x, 151 - y);
      const time = (phase * Math.PI) / 42 / Math.abs(m.v);
      if (shoulder) patrol(k, a, m, time);
      else ride(k, a, m, time, alert);
      if (cache.size > 275) cache.clear();
      cache.set(key, b);
    }
    if (!shoulder) {
      c.save();
      c.translate(x, y);
      c.scale(1, -0.48);
      c.globalAlpha = 0.24;
      c.drawImage(b, -width / 2, -151);
      c.restore();
    }
    c.drawImage(b, x - width / 2, y - 151);
  }
  function draw(g: Game, jen: boolean, calm: boolean, best: number, slow: boolean) {
    const w = canvas.width,
      h = canvas.height,
      ratio = w / (canvas.clientWidth || w),
      header = Math.min(58 * ratio, 0.128 * h);
    const s = Math.min(w / 900, (h - header) / 1580),
      margin = Math.max(0, (h - header - 1580 * s) / 2);
    const id = Number(jen),
      t = calm ? 0 : (g.mode === "play" || g.mode === "escort" ? g.tick : g.tick - g.age) / 60;
    if (g.level !== lastLevel) {
      cache.clear();
      lastLevel = g.level;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = ink;
    c.fillRect(0, 0, w, h);
    if (margin > 24 * ratio) {
      const gap = c.createLinearGradient(0, header, 0, header + margin);
      gap.addColorStop(0, ink);
      gap.addColorStop(1, "#02092e");
      c.fillStyle = gap;
      c.fillRect(0, header, w, margin + 2);
    }
    c.save();
    c.translate((w - 900 * s) / 2, header + margin + 160 * s);
    c.scale(s, s);
    if (dark !== g.level >= 7) {
      dark = g.level >= 7;
      room.width = 2700;
      room.height = 1460;
      rc.setTransform(1, 0, 0, 1, 900, 160);
      paintRoom(rc, dark);
    }
    c.drawImage(room, -900, -160);
    // Continue the dark edge of the wing on very wide monitors.
    if (w > 2700 * s) {
      for (const side of [1, -1]) {
        c.save();
        c.translate(side === 1 ? 1800 : -900, 0);
        c.scale(side, 1);
        const fade = c.createLinearGradient(-220, 0, 0, 0);
        fade.addColorStop(0, "#07173200");
        fade.addColorStop(1, ink);
        c.fillStyle = fade;
        c.fillRect(-220, -160, 221, 1460);
        c.restore();
      }
    }
    if (margin > 24 * ratio) {
      for (let i = 0; i < 23; i++)
        dot(c, 10 + ((i * 83) % 863), -161 - ((i * 17) % (margin / s)), 1.3, 1.3, "#73adff");
      if (g.mode === "play")
        label(
          c,
          lines.todo.toUpperCase() + "   /   " + lines.things[Math.min(g.trips, 4)].toUpperCase(),
          450,
          -160 - (margin / s) * 0.55,
          30,
          aqua,
          715,
          ink,
        );
    }
    info(c, g, a, id, t, slow, margin > 24 * ratio);
    c.save();
    c.beginPath();
    c.rect(0, 0, 900, 1300);
    c.clip();
    doors(c, g, a);
    for (const m of g.movers) if (m.row < 7) field(c, g, m);
    for (const item of g.papers) paper(c, X(item.x), Y(item.row) - 17);
    for (let row = 12; row >= 2; row--) {
      if (row === 7) station(c, g, a, t);
      if (row === 4 && g.level >= 6) {
        bed(c, 10, 971, 121);
        face(c, a, 9, 28, 888, 52);
        if (g.cheer) tag(c, lines.cheer, 208, 844, 375, gold, 33);
      }
      for (const m of g.movers) if (m.row === row) moving(g, m, t);
    }
    driver(c, g, a, id, t, calm);
    c.restore();
    story(c, g, a, id, calm, best);
    c.restore();
    hud(c, g, a, w, ratio);
  }
  return {
    draw,
    ready,
    dispose: () => {
      clean();
      cache.clear();
      room.width = 0;
    },
  };
}
