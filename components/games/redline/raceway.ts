import { drawBackdrop } from "./backdrop";
import { rig } from "./fleet";
import { venues, type Id } from "./roster";
import type { Heat } from "./engine";
type C = CanvasRenderingContext2D;
// Bake fine asphalt texture into a repeating strip once, then scroll in world space.
let grit: HTMLCanvasElement | undefined;
function pavement() {
  if (grit) return grit;
  const tile = document.createElement("canvas");
  tile.width = 512;
  tile.height = 192;
  const ctx = tile.getContext("2d")!;
  let seed = 179;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 6400; i++) {
    ctx.fillStyle = i % 3 ? "#05081d36" : "#fff4d827";
    ctx.fillRect(rand() * 512, rand() * 192, rand() * 3 + 0.4, rand() + 0.35);
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 ? "#0c11352e" : "#e9dafa14";
    ctx.fillRect(rand() * 512, rand() * 192, rand() * 102 + 12, 0.8);
  }
  return (grit = tile);
}
function paintTrack(c: C, w: number, h: number, top: number, offset: number, venue: number, unit: number) {
  const depth = h - top,
    fence = Math.min(unit * 0.085, depth * 0.12);
  const rect = (x: number, y: number, a: number, b: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, a, b);
  };
  const line = (y: number, size: number, col: string) => rect(0, y, w, size, col);
  const road = c.createLinearGradient(0, top, 0, h);
  const day = venue === 1 || venue === 2;
  (day ? ["#504961", "#73657a", "#4b435b", "#1e1d35"] : ["#211831", "#473852", "#2d2942", "#101123"]).forEach(
    (color, i) => road.addColorStop(i / 3, color),
  );
  c.fillStyle = road;
  c.fillRect(0, top, w, depth);
  const tileW = Math.max(256, unit * 0.85);
  c.save();
  c.globalAlpha = 0.58;
  for (let x = -(offset % tileW); x < w; x += tileW) c.drawImage(pavement(), x, top, tileW + 0.3, depth);
  c.restore();
  const wall = c.createLinearGradient(0, top, 0, top + fence);
  wall.addColorStop(0, "#f3cfba");
  wall.addColorStop(0.12, "#bfa0a1");
  wall.addColorStop(0.73, "#877687");
  wall.addColorStop(1, "#3a3249");
  c.fillStyle = wall;
  c.fillRect(0, top, w, fence);
  line(top, 1.8, "#fff5c8");
  const length = unit * 0.74;
  c.save();
  for (let x = -(offset % length); x < w; x += length) {
    rect(x, top, 2, fence, "#302238a0");
    rect(x + 2, top, 1, fence, "#fff3");
    c.save();
    c.translate(x + length * 0.5, top + fence * 0.7);
    c.transform(1, 0, -0.18, 1, 0, 0);
    c.font = "900 " + fence * 0.56 + "px Arial";
    c.fillStyle = "#272139";
    c.textAlign = "center";
    const panel = Math.round((offset + x) / length);
    c.fillText(
      ["MILLSTADT   •   EMS", "REDLINE    //    CUP", "METRO   EAST"][Math.abs(panel) % 3],
      fence * 0.46,
      0,
      length * 0.69,
    );
    c.restore();
    for (let j = 0; j < 3; j++) {
      const u = x + (j + 1) * fence * 0.455;
      c.fillStyle = "#d32240";
      c.beginPath();
      c.moveTo(u, top + fence * 0.2);
      c.lineTo(u + 0.32 * fence, top + fence * 0.2);
      c.lineTo(u + 0.1 * fence, top + fence * 0.8);
      c.lineTo(u - 0.22 * fence, top + fence * 0.8);
      c.fill();
    }
  }
  c.restore();
  for (let i = 0; i < 130; i++) {
    const y = (i * 0.61803) % 1,
      x = w * (((i * 43.552) % 1) + 1) - offset * (0.95 + 0.05 * y);
    rect(
      ((x % w) + w) % w,
      top + (h - top) * y,
      unit * (0.02 + (i % 9) * 0.023),
      0.5 + (i % 3) * 0.37,
      i % 3 ? "#090d261f" : "#ead5ff26",
    );
  }
  for (const lane of [0.285, 0.392, 0.748, 0.883]) {
    for (let j = 0; j < 7; j++)
      line(top + depth * lane + j * 0.006 * depth, depth * 0.006, j % 2 ? "#080a1a2a" : "#12142b20");
  }
  const y = top + depth * 0.535;
  line(y, depth * 0.016, "#fcb354");
  line(y + depth * 0.023, depth * 0.005, "#ef8f5a80");
  const stripe = unit * 0.61;
  for (let x = -(offset % stripe); x < w; x += stripe) {
    rect(x, y - 2, stripe * 0.47, 2, "#ffdb9b");
    rect(x, h - depth * 0.052, stripe * 0.63, depth * 0.021, "#fff0c6ba");
  }
  // Twin retroreflectors on each lane stripe.
  const spacing = stripe * 1.5;
  for (let x = -(offset % spacing); x < w; x += spacing) {
    rect(x, y + 2, unit * 0.023, depth * 0.014, "#080b1b");
    rect(x, y + 1, unit * 0.021, depth * 0.009, "#fff1bc");
  }
  line(h - 1, 1, "#9b92c4");
}
function tree(c: C, x: number, y: number, s: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = "#121426";
  c.fillRect(-7, -209, 14, 209);
  c.fillRect(-26, -5, 52, 6);
  c.fillStyle = "#303249";
  c.fillRect(-3, -201, 4, 194);
  c.fillStyle = "#090e1e";
  c.fillRect(-26, -193, 52, 138);
  c.strokeStyle = "#888592";
  c.lineWidth = 1;
  c.strokeRect(-26, -193, 52, 138);
  c.fillStyle = "#f6c046";
  for (const x of [-22, 19]) c.fillRect(x, -189, 3, 130);
  for (const i of [0, 1, 2, 3]) {
    const on = t >= -2.4 + i * 0.8 - 0.0001 && t < (i === 3 ? 0.55 : -1.6 + i * 0.8);
    const color = i === 3 ? "#59ff8a" : "#ffbe15";
    for (const dx of [-12, 12]) {
      const dy = -174 + i * 34;
      c.fillStyle = "#000817";
      c.beginPath();
      c.arc(dx, dy, 11, 0, 7);
      c.fill();
      c.fillStyle = on ? color : i === 3 ? "#17503e" : "#6f4424";
      c.shadowColor = color;
      c.shadowBlur = on ? 16 : 0;
      c.beginPath();
      c.arc(dx, dy, 8, 0, 7);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = on ? "#ffffcb" : "#fff3";
      c.fillRect(dx - 4, dy - 5, 8, 3);
    }
  }
  for (const k of [-1, 1])
    for (let j = 0; j < 2; j++) {
      c.fillStyle = "#101224";
      c.fillRect(k * 16 - 14, -225 + j * 15, 28, 14);
      c.fillStyle = "#effdff";
      for (const a of [0, 1]) {
        c.beginPath();
        c.arc(k * 16 - 5 + a * 10, -218 + j * 15, 3, 0, 7);
        c.fill();
      }
    }
  c.restore();
}
function beam(c: C, front: number, y: number, w: number, boost: boolean, smoke: number, time: number) {
  c.save();
  c.translate(front, y);
  c.scale(w / 1100, w / 1100);
  const pool = (x: number, w: number, h: number, tint: string) => {
    c.save();
    c.translate(x, -10);
    c.scale(w, h);
    const light = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, tint);
    light.addColorStop(1, tint.slice(0, 7) + "00");
    c.fillStyle = light;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  pool(-1048, 220, 50, "#ff324e50");
  pool(60, 322, 56, boost ? "#26e8ffa6" : "#ffda8373");
  if (boost) pool(-625, 606, 68, "#24ceffa6");
  const cone = c.createLinearGradient(-40, 0, 410, 0);
  cone.addColorStop(0, boost ? "#65eaffb8" : "#fff4bea0");
  cone.addColorStop(1, "#ffffad00");
  c.fillStyle = cone;
  c.beginPath();
  c.moveTo(-42, -177);
  c.lineTo(423, -208);
  c.lineTo(430, -8);
  c.lineTo(-45, -134);
  c.fill();
  if (boost) {
    const g = c.createLinearGradient(-1500, 0, -1010, 0);
    g.addColorStop(0, "#1a57ff00");
    g.addColorStop(0.7, "#08cfffbe");
    g.addColorStop(1, "white");
    c.fillStyle = g;
    c.fillRect(-1480, -54, 1460, 12);
    for (let j = 0; j < 9; j++) {
      const h = (time * 4.3 + j * 0.43) % 1;
      c.fillRect(-1190 - h * 235, -95 - j * 33, 310, 6);
    }
  }
  if (smoke > 0)
    for (let j = 0; j < 20; j++) {
      const t = (time * 1.65 + j * 0.132 + 2) % 1;
      const x = -853 - t * (260 + j * 15),
        y = -47 - t * (40 + 27 * (j % 5));
      c.fillStyle = "rgba(214,207,227," + 0.23 * smoke * (1 - t) + ")";
      c.beginPath();
      c.arc(x, y, 16 + t * 88, 0, 7);
      c.fill();
    }
  c.restore();
}
function finish(c: C, x: number, top: number, depth: number, unit: number) {
  const tile = unit * 0.032;
  c.save();
  c.translate(x, top);
  for (let i = 0; i < Math.ceil(depth / tile); i++)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = (i + j) % 2 ? "#f3e8ec" : "#1c1929";
      c.fillRect(j * tile, i * tile, tile + 1, tile + 1);
    }
  c.fillStyle = "#14132a";
  c.fillRect(-3, -unit * 0.35, 6, unit * 0.35);
  c.fillStyle = "#ffce24";
  c.fillRect(0, -unit * 0.34, unit * 0.32, unit * 0.083);
  c.fillStyle = "#16142c";
  c.textAlign = "center";
  c.font = "900 " + unit * 0.06 + "px Arial";
  c.fillText("FINISH", unit * 0.158, -unit * 0.279);
  c.restore();
}
export function scene(
  c: C,
  w: number,
  h: number,
  mine: Id,
  other: Id,
  venue: number,
  time: number,
  reduced: boolean,
  race?: Heat,
) {
  if (w < 2 || h < 2) return;
  const compact = w / h < 1.06;
  const top = h * (race ? 0.4 : compact ? 0.5 : 0.53);
  const base = Math.min(w * (compact ? 0.66 : 0.49), h * 1.07);
  const meters = race?.me.x ?? 0;
  drawBackdrop(c, venue, w, top + 1, meters, reduced ? 0 : time);
  let nearW = base * (mine === "f550" ? 1.095 : 1),
    farW = base * 0.72,
    nearX = w * 0.07,
    farX = w * 0.899 - farW;
  let finishX = 0,
    offset = 0,
    treeX = w * 0.945,
    px = 0;
  const nearY = h * (race?.me ? 0.934 : 0.907),
    farY = top + (h - top) * 0.439;
  if (race) {
    const m = race.me,
      r = race.rival;
    const travel = (truck: Heat["me"]) => truck.x + (truck.finish === null ? 0 : (race.time - truck.finish) * truck.v);
    const d = travel(m),
      gap = travel(r) - d;

    const standard =
      (mine === "f550" ? 1.09 : 1) * Math.min(w * (compact ? 0.59 : 0.414), h * (mine === "f550" ? 0.57 : 0.68));
    // Keep both lanes visible. Outside the space between the two noses
    // use the normal track scale so the far-off strip stays off camera.
    const separation = Math.abs(gap);
    // Preserve the decal scale on wide displays and zoom out on narrow screens.
    const zoom = Math.max(0, Math.min(1, (standard / w - 0.35) / 0.28));
    nearW = standard * (1 - zoom * 0.18 * Math.min(1, separation / 12));
    farW = nearW * (mine === "f550" ? 0.81 : 0.91);
    px = nearW / 7.6;
    const room = w * 0.92 - nearW;
    const lead = room * Math.tanh((gap * px) / room);
    const nose = (w + nearW - lead) / 2;
    nearX = nose - nearW;
    farX = nose + lead - farW;
    offset = (d * standard) / 7.6;
    const remaining = race.distance - d;
    if (gap !== 0) {
      const within = Math.max(0, Math.min(1, remaining / gap));
      finishX = nose + lead * within + (remaining - within * gap) * px;
    } else finishX = nose + remaining * px;
    treeX = nose + px * (1.7 - d);
  }
  paintTrack(c, w, h, top, offset, venue, base);
  if (race) {
    const nose = nearX + nearW;
    if (treeX > -0.05 * w) {
      c.fillStyle = "#e1e3ff95";
      c.fillRect(nose - offset, top + 5, 4, h - top);
    }
    const ahead = finishX;
    if (ahead < w + 10 && ahead > -0.35 * w) finish(c, ahead, top, h - top, base);
    for (const part of [0.25, 0.5, 0.75]) {
      const x = nose + (race.distance * part - meters) * px;
      if (x < -100 || x > w + 100) continue;
      const sz = Math.max(12, base * 0.039);
      c.fillStyle = "#191730";
      c.fillRect(x - sz * 2, top - sz * 1.8, sz * 4, sz * 1.8);
      c.fillStyle = "#ffe245";
      c.font = "bold " + sz + "px Arial";
      c.textAlign = "center";
      c.fillText(Math.round(part * 100) + "%", x, top - sz * 0.48);
    }
  } else {
    // The raceway's route shield is part of the scene.
    const s = Math.min(w / 1230, h / 595);
    if (!compact && (venue === 0 || venue === 5)) {
      c.save();
      c.translate(w * 0.844, top);
      c.scale(s, s);
      c.fillStyle = "#252335";
      c.fillRect(-4, -139, 8, 139);
      c.fillStyle = "#fcfae7";
      c.fillRect(-46, -182, 92, 92);
      c.strokeStyle = "#15161e";
      c.lineWidth = 4;
      c.strokeRect(-43, -179, 86, 86);
      c.fillStyle = "#181822";
      c.font = "bold 17px Arial";
      c.textAlign = "center";
      c.fillText("ILLINOIS", 0, -156);
      c.font = "900 44px Arial";
      c.fillText(venues[venue][1].slice(3), 0, -109, 75);
      c.restore();
    }
  }
  if (treeX > -60) tree(c, treeX, top + (h - top) * 0.18, Math.min(base * 0.00188, h * 0.002), race?.time ?? -3);
  const lane = (id: Id, x: number, y: number, width: number, truck?: Heat["me"]) => {
    const boosting = !!truck?.boosting;
    const age = truck?.gear && truck.x < 5 ? 1 - truck.x / 5 : 0;
    beam(c, x + width, y, width, boosting && !reduced, reduced ? 0 : age, time);
    const rolling = truck
      ? truck.x + (truck.finish === null ? 0 : Math.max(0, (race?.time ?? 0) - truck.finish) * truck.v)
      : 0;
    const bounce = truck && truck.v > 1 ? Math.sin(rolling * 0.9) * Math.min(1, truck.v / 20) : 0;
    rig(
      c,
      id,
      x,
      y + (reduced ? 0 : bounce * width * 0.0015),
      width,
      rolling * (id === "f550" ? 1.7 : 2.1),
      time,
      !reduced,
      reduced ? 0 : -age * 0.017 - (boosting ? 0.006 : 0),
    );
  };
  lane(other, farX, farY, farW, race?.rival);
  lane(mine, nearX, nearY, nearW, race?.me);
  if (!reduced && race && race.me.v > 22) {
    c.fillStyle = race.me.boosting ? "#64dfff8a" : "#c5c5f54a";
    for (let i = 0; i < 18; i++) {
      const y = top + (h - top) * ((i * 0.437) % 1);
      const x = w * (1.04 - ((i * 0.23 + time * (1 + (i % 4))) % 1) * 1.36);
      c.fillRect(x, y, w * (0.04 + 0.026 * (i % 4)), 1 + (i % 2));
    }
  }
}
