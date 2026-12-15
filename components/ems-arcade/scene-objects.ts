import type { SceneKind } from "@/lib/ems-arcade/sim/scene";
import { stamp, type Ink } from "./scene-ink";

// The key light and small reflections come from the sunset on the left.
// Gradients are in local prop coordinates, including on cached stamps.
function ramp(g: CanvasGradient, colors: string[]) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function across(a: Ink, left: number, right: number, ...colors: string[]) {
  return ramp(a.c.createLinearGradient(left, 0, right, 0), colors);
}
function down(a: Ink, top: number, bottom: number, ...colors: string[]) {
  return ramp(a.c.createLinearGradient(0, top, 0, bottom), colors);
}
function glaze(a: Ink, x: number, y: number, r: number, ...colors: string[]) {
  return ramp(a.c.createRadialGradient(x, y, 0, x, y, r), colors);
}
function chrome(a: Ink, y: number, depth: number) {
  const p = a.p;
  return down(a, y, y + depth, p.white, p.ice, p.steel, p.grey, p.navy);
}

function wheel(a: Ink, x: number, y: number, r: number, skate = false) {
  const { p } = a;
  a.push(x, y, r / 10);
  a.oval(2, -1, 10, 10, skate ? p.redLow : p.black, p.outline, 2);
  a.oval(
    0,
    0,
    10,
    10,
    glaze(a, -4, -6, 14, ...(skate ? [p.rose, p.pink, p.redLow] : [p.slate, p.road, p.black])),
    p.outline,
    1.8,
  );
  a.oval(0, 0, 5.6, 5.6, chrome(a, -6, 12), p.navy, 1.4);
  a.oval(0, 0, 2.6, 2.6, skate ? p.lemon : p.navy);
  a.path("M-7-4Q-4-9 2-8", undefined, p.white, 1.3);
  a.pop();
}

function garland(a: Ink, y: number) {
  const { p } = a;
  if (!p.winter) return;
  a.push(0, y);
  a.path("M-39 0Q-20 15 0 0Q20 15 39 0", undefined, p.pine, 8);
  for (let i = -6; i <= 6; i++) {
    const d = Math.abs(i) / 6;
    const x = i * 6,
      v = d * (1 - d) * 28;
    a.line(x - 2, v, x - 4, v - 4, p.green, 2.7);
    a.line(x - 2, v, x + 1, v + 3, p.green, 2.1);
    if (i % 2) a.oval(x, v - 1, 2, 2, p.red);
  }
  for (const x of [-36, 0, 36]) {
    a.oval(x, 4, 5.5, 6, glaze(a, x - 2, 1, 8, p.paper, p.gold, p.brown), p.cocoa, 1);
    a.line(x - 5, 7, x + 5, 7, p.lemon, 2);
    a.line(x, 4, x, 7, p.brown, 1);
    a.oval(x, 3.5, 1, 1, p.cocoa);
  }
  a.pop();
}

// Each silhouette uses the same 100-unit drawing box as its original hit
// target. Age is time since contact, in seconds.
const drawings: Record<SceneKind, (a: Ink, age: number) => void> = {
  trampoline(a) {
    const { p } = a;
    const legs = "M-40-30L-37-7Q-37-3-32-3H-22Q-18-3-18-8L-17-25M17-25L18-8Q18-3 23-3H33Q37-3 37-7L40-30";
    a.path(legs, undefined, p.outline, 7);
    a.path(legs, undefined, chrome(a, -30, 28), 3.6);
    a.path("M-40-22L-37-7M-16-20L-17-9M17-20L18-9M40-23L38-10", undefined, p.paper, 1.3);
    for (const x of [-31, 31]) a.rect(x - 6, -5, 12, 5, p.navy, 2);
    a.path("M-47-37V-27C-44-10 44-10 47-27V-37Z", down(a, -36, -15, p.mint, p.teal, p.tealLow), p.outline, 3);
    a.oval(0, -36, 47, 13, down(a, -50, -23, p.teal, p.mint, p.aqua, p.teal), p.navy, 2.7);
    a.oval(0, -36, 39, 9, down(a, -44, -29, p.black, p.road, p.navy), p.tealLow, 1.6);
    a.oval(0, -36, 29, 5.8, undefined, p.slate, 0.8);
    a.path("M-10-34L0-39L10-34", undefined, p.mint, 2.5);
    for (let i = -4; i <= 4; i++) {
      const x = i * 9;
      const y = -27 - 0.003 * x * x;
      a.line(x, y, x * 1.08, y + 3, p.tealLow, 2);
      a.line(x - 1, y, x * 1.08 - 1, y + 3, p.ice, 0.8);
    }
    a.path("M-44-34Q-41-26-18-24", undefined, p.white, 1.5);
    if (p.winter) {
      a.path(
        "M-46-36Q-48-45-32-47Q-19-55-4-48L-18-45Q-39-44-46-36M7-46Q35-46 46-34Q48-51 7-50Z",
        p.paper,
        p.ice,
        1,
      );
      a.path("M-41-30Q-36-28-30-27L-30-22Q-33-19-34-25Q-39-24-41-30", p.paper);
    }
    a.lights(-41, -27, 82, 8, 8, 3.1);
  },

  house(a) {
    const { p } = a;
    const yellow = down(a, -60, -20, p.lemon, p.gold, p.pumpkin);
    const red = down(a, -17, -1, p.rose, p.red, p.redLow);
    // Rear canopy, recessed doorway, padded jambs and a ribbed entry ramp.
    a.path("M-34-55L-4-78Q1-81 6-77L34-55V-14H-34Z", yellow, p.outline, 2.7);
    a.path("M-29-55L-3-76L-11-55ZM3-76L29-55H13Z", p.red);
    a.path("M-24-16V-40C-24-62 24-62 24-40V-16Z", down(a, -53, -16, p.navy, p.purple, p.redLow), p.brown, 3);
    a.path("M-18-21V-41Q-16-52 0-51Q-14-47-15-39V-22Z", p.rose);
    for (const x of [-12, -4, 4, 12]) {
      a.rect(x - 4, -25, 8, 10, down(a, -25, -15, p.lemon, p.gold, p.pumpkin), 3, p.brown, 0.8);
    }
    a.rect(-33, -60, 66, 8, down(a, -60, -52, p.rose, p.red, p.redLow), 4, p.redLow, 1);
    if (p.winter) a.path("M-29-60Q-17-73-6-78Q0-83 6-78L27-60L15-62L6-70L1-67L-5-72Z", p.paper, p.ice, 1.2);
    for (const d of [-1, 1]) {
      // Ground anchors remain visible beyond the inflatable base.
      a.line(d * 35, -23, d * 48, -3, p.navy, 2.7);
      a.line(d * 47, -7, d * 49, 0, p.grey, 3);
      a.line(d * 44, -8, d * 50, -9, p.navy, 2);
      a.push(d * 33, 0);
      a.rect(-11, -57, 22, 46, across(a, -11, 11, p.blueLow, p.sky, p.blue, p.blueLow), 7, p.navy, 2.6);
      a.line(-7, -45, -7, -27, p.ice, 1.6);
      a.rect(-11, -26, 22, 6, down(a, -26, -20, p.lemon, p.gold, p.pumpkin), 2, p.brown, 1);
      a.path(
        "M-14-55L-2-80Q0-83 2-80L14-55Q0-49-14-55Z",
        across(a, -14, 14, p.redLow, p.melon, p.red, p.redLow),
        p.navy,
        2.5,
      );
      a.path("M-7-57L-1-76L-3-57Z", p.rose);
      if (p.winter) a.path("M-13-58L-2-81Q0-83 2-81L12-58L6-62L3-59L-1-65L-6-60Z", p.paper, p.ice, 1);
      a.oval(0, -82, 4.3, 4.3, glaze(a, -1, -84, 6, p.paper, p.lemon, p.pumpkin), p.cocoa, 1.3);
      a.rect(-13, -56, 26, 7, down(a, -56, -49, p.white, p.lemon, p.gold), 3, p.brown, 1);
      a.lights(-10, -51, 20, 3, 3, 2.8);
      a.pop();
    }
    a.rect(-44, -20, 88, 18, red, 7, p.outline, 2.5);
    a.path("M-39-15Q-39-18-34-18H-20M21-18H36", undefined, p.rose, 1.7);
    a.rect(-23, -16, 46, 16, down(a, -16, 0, p.mint, p.aqua, p.tealLow), 6, p.outline, 2.6);
    for (const x of [-12, 0, 12]) a.line(x, -14, x, -3, p.teal, 1.5);
    a.line(-17, -12, 17, -12, p.mint, 1.7);
  },

  skate(a) {
    const { p } = a;
    if (p.winter) {
      const blade = "M-26-24V-7M23-24V-7M-41-8H31Q43-8 46-19";
      a.path(blade, undefined, p.navy, 10);
      a.path(blade, undefined, chrome(a, -20, 17), 6);
      a.path("M-41-6H31Q43-6 46-17", undefined, p.paper, 1.8);
    } else {
      a.rect(-36, -21, 68, 10, p.navy, 4, p.outline, 2);
      for (const x of [-26, 25]) wheel(a, x, -10, 10.5, true);
      a.path("M33-20L39-11L46-14L41-23Z", p.teal, p.navy, 2);
    }
    a.path("M-41-30V-18H-15L-12-22H38L45-29Z", down(a, -30, -18, p.lemon, p.gold, p.brown), p.outline, 3.5);
    a.path(
      "M-41-29L-39-44L-41-75L0-80Q-2-59 12-51Q18-47 31-47Q46-45 44-29Q31-23-2-29Z",
      glaze(a, -24, -65, 67, ...(p.winter ? [p.paper, p.ice, p.slate] : [p.rose, p.pink, p.redLow])),
      p.navy,
      3.3,
    );
    a.path("M-39-31Q-40-51-31-50Q-21-46-21-29Z", p.winter ? p.ice : p.red, p.navy, 1.5);
    a.path("M22-45Q40-49 43-31L30-30Z", p.white, p.steel, 1.3);
    a.path("M-40-61L-25-55L-37-49L-18-54Z", p.blue, p.blueLow, 1.6);
    a.rect(-44, -84, 48, 15, down(a, -84, -68, p.mint, p.aqua, p.tealLow), 6, p.navy, 3);
    a.line(-36, -80, -9, -80, p.paper, 2);
    for (const [x, y] of [
      [-10, -63],
      [-7, -56],
      [-2, -49],
      [6, -43],
    ]) {
      a.oval(x, y, 3, 3, p.navy, p.grey, 1.4);
      a.line(x, y, x + 11, y - 3, p.navy, 4.5);
      a.line(x, y, x + 11, y - 3, p.paper, 2);
    }
    a.path("M-36-25H34", undefined, p.white, 1.3);
  },

  cot(a) {
    const { p } = a;
    for (const d of [-1, 1]) {
      a.line(d * 32, -16, d * 34, -9, p.outline, 7);
      a.line(d * 32, -16, d * 34, -9, p.ice, 3);
      wheel(a, d * 34, -8, 7.8);
    }
    a.rect(-38, -20, 76, 7, chrome(a, -20, 7), 3, p.navy, 2.5);
    for (const d of [-1, 1]) {
      a.line(d * 34, -43, -d * 29, -16, p.outline, 10);
      a.line(d * 34, -43, -d * 29, -16, p.gold, 6);
      a.line(d * 34, -45, -d * 29, -18, p.lemon, 1.6);
    }
    a.oval(0, -30, 5, 5, chrome(a, -35, 10), p.outline, 2);
    a.oval(0, -30, 2, 2, p.navy);
    a.rect(-48, -50, 96, 9, chrome(a, -50, 9), 4, p.outline, 2.7);
    a.path(
      "M-45-50L-42-68Q-41-73-36-71L-14-63H38Q44-63 44-56V-49Z",
      down(a, -70, -49, p.mint, p.aqua, p.teal),
      p.navy,
      2.6,
    );
    a.path("M-40-68Q-37-73-33-71L-14-64H35", undefined, p.ice, 2.3);
    a.push(-30, -70, 1, 0.31);
    a.rect(-13, -7, 25, 10, down(a, -7, 2, p.paper, p.ice), 4, p.navy, 1.8);
    a.pop();
    for (const x of [-11, 19]) a.rect(x, -63, 6, 13, p.blueLow, 1, p.navy, 1);
    a.rect(-17, -57, 48, 10, down(a, -57, -47, p.white, p.lemon, p.gold, p.brown), 4, p.navy, 2);
    a.rect(-12, -54, 38, 3, p.navy, 1);
    for (const x of [-46, 39]) a.rect(x, -49, 8, 7, p.blueLow, 2, p.outline, 1.2);
    garland(a, -47);
  },

  meal(a) {
    const { p } = a;
    for (const x of [-33, 33])
      a.rect(x - 5, -31, 10, 31, across(a, x - 5, x + 5, p.brown, p.tan, p.cocoa), 1, p.outline, 2);
    a.rect(-46, -39, 92, 14, down(a, -39, -25, p.tan, p.brown, p.cocoa), 3, p.outline, 3);
    if (p.winter) {
      a.path(
        "M-47-39H47V-24Q39-19 31-24Q22-19 14-24Q0-19-14-24Q-22-19-31-24Q-39-19-47-24Z",
        down(a, -39, -20, p.red, p.redLow),
        p.outline,
        2,
      );
      for (let x = -39; x < 43; x += 16) a.line(x, -38, x, -24, p.melon, 2);
      a.line(-45, -28, 45, -28, p.gold, 1.5);
    }
    a.path("M-45-43H45Q40-33 26-33H-27Q-40-33-45-43", chrome(a, -43, 12), p.navy, 2.5);
    a.oval(0, -42, 45, 9, p.paper, p.navy, 2);
    a.oval(0, -43, 39, 6, p.green, p.pine, 2);
    a.path(
      "M-31-48Q-36-68-16-74Q11-82 25-62L23-47Q6-38-15-42Z",
      glaze(a, -14, -68, 34, p.lemon, p.pumpkin, p.brown, p.cocoa),
      p.cocoa,
      2.6,
    );
    a.path("M-30-58Q-14-54-9-46Q-25-39-30-58Z", down(a, -59, -45, p.pumpkin, p.brown), p.cocoa, 1.8);
    a.path("M-25-63Q-19-73-7-71M-6-67L-1-64", undefined, p.tan, 2.1);
    a.path("M25-59L38-74", undefined, p.cocoa, 11);
    a.path("M25-59L38-74", undefined, p.white, 6);
    a.path("M34-71Q28-75 33-80Q37-84 40-78Q48-80 47-74Q44-69 38-70Z", p.white, p.cocoa, 1.9);
    a.path(
      "M31-61Q22-66 20-66Q4-67 3-55Q4-42 18-44Q29-45 31-61Z",
      glaze(a, 14, -61, 18, p.lemon, p.pumpkin, p.brown),
      p.cocoa,
      2.2,
    );
    a.path("M10-58Q12-63 18-62", undefined, p.white, 1.3);
    for (const x of [-34, -23, 27, 35])
      a.oval(x, -44, 4, 3, glaze(a, x - 1, -45, 5, p.lemon, p.gold, p.brown), p.cocoa, 1);
    if (p.winter) {
      a.path("M-25-43Q-41-43-44-55Q-26-57-25-43Q-17-60-9-54Q-11-45-25-43", p.green, p.pine, 1.5);
      for (const x of [-29, -23])
        a.oval(x, -44, 4, 4, glaze(a, x - 1, -45, 5, p.rose, p.red, p.redLow), p.cocoa, 1);
    }
    a.path(
      "M-20-80C-11-89-26-91-17-99M-2-82C9-91-7-95 2-106M15-79Q21-84 15-90",
      undefined,
      down(a, -105, -78, p.flurry, p.white),
      3.5,
    );
  },

  mud(a) {
    const { p } = a;
    a.path(
      "M-47-13Q-40-24-31-18Q-25-31-14-27Q0-42 12-27Q27-29 29-20Q47-23 47-12Q57-4 34-2Q16 3 3-1Q-21 4-37-3Q-53-4-47-13Z",
      down(a, -34, -2, p.puddleHigh, p.puddle, p.puddleLow),
      p.outline,
      2.6,
    );
    a.path(
      "M-43-13Q-33-19-28-12Q-10-20 4-14Q21-17 30-14Q50-13 40-9Q29-4 18-6Q5 0-7-5Q-31-3-43-13Z",
      down(a, -17, -4, p.puddleLow, p.puddle, p.puddleLow),
    );
    a.path("M-27-21Q-22-29-15-25Q-6-35 2-30M-37-11L-27-10M12-8Q21-7 32-11", undefined, p.puddleHigh, 2.4);
    a.oval(3, -12, 11, 3, undefined, p.puddleHigh, 1.1);
    for (const [x, y, r] of [
      [-30, -35, 3],
      [-12, -19, 3],
      [15, -37, 5],
      [30, -26, 2],
      [8, -15, 3.5],
    ]) {
      a.oval(
        x,
        y,
        r,
        r * 1.2,
        glaze(a, x - 1, y - 2, r * 1.7, p.puddleHigh, p.puddle, p.puddleLow),
        p.puddleLow,
        1.2,
      );
    }
    if (p.winter) a.path("M-40-17L-30-22L-22-19L-27-14ZM9-25L17-33L28-23L20-21Z", p.ice, p.grey, 1);
  },

  pool(a) {
    const { p } = a;
    for (const y of [-11, -20, -29]) {
      const tube = y === -20 ? [p.white, p.lemon, p.gold, p.pumpkin] : [p.rose, p.pink, p.red, p.redLow];
      a.push(0, y);
      a.path("M-47-4H47Q53 7 37 9Q0 15-37 9Q-53 7-47-4Z", down(a, -1, 12, ...tube), p.navy, 1.8);
      a.path("M-44 1Q-41 4-20 5M-16 6L-12 6", undefined, p.white, 1.2);
      a.pop();
    }
    a.oval(0, -30, 48, 11, down(a, -41, -19, p.pumpkin, p.lemon, p.gold), p.navy, 2.2);
    a.oval(0, -30, 40, 7, down(a, -37, -23, p.teal, p.winter ? p.ice : p.aqua, p.mint), p.tealLow, 1.4);
    a.path("M-33-29Q-28-31-24-29M3-26Q17-29 20-27M-25-26L-20-26", undefined, p.paper, 1.3);
    a.path(
      "M-5-43Q-15-39-26-46Q-29-32-16-30Q2-29 3-39Z",
      glaze(a, -17, -40, 16, p.white, p.lemon, p.gold),
      p.brown,
      1.7,
    );
    a.path("M-21-40Q-6-44-11-36Q-18-34-21-40", p.gold, p.pumpkin, 1);
    a.oval(-5, -49, 10, 10, glaze(a, -9, -54, 16, p.white, p.lemon, p.gold), p.brown, 1.7);
    a.oval(-2, -51, 2.3, 2.8, p.black);
    a.oval(-2.5, -52, 0.8, 0.8, p.paper);
    a.path("M3-49Q9-47 14-49Q11-42 4-44Z", p.pumpkin, p.brown, 1);
    if (p.winter) {
      a.path("M-14-43Q-6-38 1-42L12-34", undefined, p.redLow, 5);
      a.path("M-14-44Q-6-39 1-43L12-35", undefined, p.red, 3);
      a.path("M17-31Q23-36 27-34Q35-35 34-31ZM-36-31L-30-34L-26-31Z", p.paper, p.ice, 1);
    }
  },

  paperwork(a) {
    const { p } = a;
    // The staggered front and side edges make each ream a separate volume.
    for (const [x, y, angle] of [
      [-23, -2, -0.04],
      [20, -2, 0.035],
      [4, -31, 0.065],
      [-9, -59, -0.13],
    ]) {
      a.push(x, y, 1, angle);
      a.path("M-23-25H14V0H-23Z", across(a, -23, 14, p.white, p.paper, p.grey), p.outline, 2.3);
      a.path("M14-25L24-31V-6L14 0Z", down(a, -31, -3, p.grey, p.steel), p.outline, 2);
      for (let i = 4; i < 24; i += 4) {
        a.line(-21, -i, 14, -i, p.slate, 0.8);
        a.line(15, -i, 22, -i - 4, p.grey, 0.8);
      }
      a.path("M-24-25L-13-32H25L14-25Z", p.paper, p.navy, 1.6);
      a.path(
        "M-24-19H14L25-25V-31L14-25H-24Z",
        down(a, -26, -18, p.winter ? p.green : p.blue, p.winter ? p.pine : p.blueLow),
        p.navy,
        1,
      );
      a.path("M-7 0V-25L3-32H8L-2-25V0Z", p.red, p.redLow, 1);
      a.rect(7, -25, 5, 13, p.gold, 1, p.brown, 0.9);
      a.pop();
    }
    a.push(13, -60, 1, 0.19);
    a.rect(-15, -36, 34, 48, p.brown, 3, p.outline, 2);
    a.rect(-12, -32, 28, 41, p.paper, 2, p.slate, 1);
    a.rect(-7, -39, 18, 10, chrome(a, -39, 10), 2, p.navy, 1.4);
    for (let i = 0; i < 4; i++) {
      a.push(-8, -24 + i * 8);
      a.path("M0 2L2 4L5 0", undefined, i === 2 ? p.red : p.green, 1.9);
      a.line(8, 2, 19, 2, p.steel, 1.4);
      a.pop();
    }
    if (p.winter) {
      a.path(
        "M-12 5Q-17 17-13 28Q-7 46-19 49H6Q21 48 14 27Q11 19 16 5",
        down(a, 5, 50, p.paper, p.tan, p.paper),
        p.redLow,
        1.7,
      );
      for (let y = 11; y < 42; y += 6) a.line(-7, y, 10, y, p.green, 1.5);
      a.rect(-21, 43, 29, 7, chrome(a, 43, 7), 3, p.redLow, 1.5);
    }
    a.pop();
  },

  stairs(a, age) {
    const { p } = a;
    const open = age < 0 ? 0 : Math.min(1, Math.max(0, age - 0.25) * 4);
    a.rect(3, -106, 46, 63, across(a, 3, 49, p.ice, p.grey, p.steel), 3, p.navy, 2.7);
    a.rect(9, -95, 34, 48, down(a, -95, -47, p.paper, p.lemon, p.pumpkin), 1, p.navy, 2);
    for (const dx of [10, 26 + open * 14]) {
      const w = 16 - 14 * open;
      a.rect(dx, -94, w, 46, across(a, dx, dx + w, p.steel, p.grey, p.ice, p.slate), 1, p.navy, 1.2);
      a.line(dx + 1, -64, dx + w - 1, -64, p.steel, 1);
    }
    a.rect(16, -104, 20, 7, p.navy, 2);
    a.path("M21-99L24-102L27-99ZM28-102L31-99L34-102Z", open ? p.mint : p.melon);
    a.oval(6, -75, 1.7, 2, open ? p.mint : p.red, p.navy, 1);
    a.path("M-47 0V-14H-25V-29H-1V-45H22V-57H49V0Z", down(a, -57, 0, p.steel, p.road, p.navy), p.outline, 3);
    for (const [x, y] of [
      [-47, -14],
      [-25, -29],
      [-1, -45],
      [22, -57],
    ]) {
      a.push(x, y);
      a.rect(0, 0, 23, 14, down(a, 0, 14, p.steel, p.grey, p.steel), 1, p.navy, 1.1);
      a.path("M-2 0L4-4H26L23 0Z", p.ice, p.steel, 1);
      a.line(-1, 0, 23, 0, p.paper, 1.7);
      a.pop();
    }
    const posts = "M-43-16V-44M-22-30V-59M-1-46V-73M19-48V-87";
    a.path(posts, undefined, p.outline, 5);
    a.path(posts, undefined, p.grey, 2);
    a.line(-45, -43, 20, -88, p.navy, 7);
    a.line(-45, -44, 20, -89, p.red, 4);
    a.line(-45, -45, 20, -90, p.rose, 1);
    if (p.winter) {
      a.push(-14, -63, 0.9, -0.61);
      garland(a, 0);
      a.pop();
    }
  },

  dog(a, age) {
    const { p } = a;
    const fur = glaze(a, -8, -46, 48, p.tan, p.pumpkin, p.brown);
    a.push(19, -20, 1, age < 0 ? 0 : Math.sin(age * 20) * 0.5);
    a.path(
      "M-4-9Q12-9 17-26Q24-36 29-29Q33-18 23-5Q12 5-3 6Z",
      down(a, -29, 4, p.tan, p.pumpkin, p.brown),
      p.outline,
      2.7,
    );
    a.path("M17-24Q23-38 29-29L29-18L26-21L21-17Z", p.white);
    a.pop();
    a.path("M-18-48Q-27-32-21-20Q-37-6-19-2H24Q41-8 29-27L19-49Z", fur, p.outline, 3);
    a.path("M-15-40Q-20-29-13-14L-8-17L0-6L7-16L11-12L15-39Z", down(a, -40, -6, p.tan, p.white), p.brown, 1);
    for (const d of [-1, 1]) {
      a.push(d * 16, -6);
      a.oval(0, -2, 11, 7, down(a, -9, 5, p.white, p.tan, p.brown), p.outline, 2.4);
      a.path("M-4 4Q-5 0-3-2M2 4Q0 0 2-2", undefined, p.brown, 1.3);
      a.pop();
    }
    a.path("M-22-46Q0-37 22-46L21-38Q1-28-22-38Z", down(a, -46, -32, p.melon, p.red, p.redLow), p.navy, 2);
    a.oval(5, -32, 4.8, 5.7, glaze(a, 3, -35, 7, p.paper, p.lemon, p.gold, p.brown), p.cocoa, 1.2);
    a.push(-3, -68, 1, age < 0 ? -0.09 : 0.15);
    if (p.winter) {
      for (const d of [-1, 1]) {
        a.push(0, 0);
        a.c.scale(d, 1);
        const horn = "M13-22L25-39L23-49M23-38L33-39L37-46";
        a.path(horn, undefined, p.cocoa, 7);
        a.path(horn, undefined, p.brown, 4);
        a.pop();
      }
      a.path("M-23-20Q0-36 23-20", undefined, p.redLow, 6);
    }
    a.path(
      "M-26-12C-29-36 22-37 26-13Q31 9 20 19Q2 34-20 20Q-31 13-26-12Z",
      glaze(a, -12, -23, 49, p.tan, p.pumpkin, p.brown),
      p.outline,
      3.2,
    );
    a.path("M-2-26Q5-18 4-9L12 9H-12Q-5-10-2-26", p.tan);
    for (const d of [-1, 1]) {
      a.push(0, 0);
      a.c.scale(d, 1);
      a.path(
        "M20-22Q33-27 38-9Q46 13 33 17Q27 19 25 8Q25-11 20-22Z",
        glaze(a, 27, -16, 31, p.pumpkin, p.brown, p.cocoa),
        p.outline,
        2.4,
      );
      a.path("M32-15Q37-7 36 6", undefined, p.tan, 1.2);
      a.path("M7-14Q12-19 17-15", undefined, p.brown, 2);
      a.oval(12, -5, 5.8, 7, p.white, p.cocoa, 1.7);
      a.oval(11, -4, 4.9, 6, p.brown, p.cocoa, 1);
      a.oval(10, -4, 3.8, 5.6, p.black);
      a.oval(8.5, -6, 1.9, 1.9, p.paper);
      a.pop();
    }
    a.path("M-13 13Q-6 38 8 25Q13 21 14 13Z", p.cocoa, p.outline, 1.6);
    a.rect(-5, 18, 12, 13, down(a, 18, 31, p.red, p.pink, p.rose), 5, p.cocoa, 1.2);
    a.line(1, 19, 1, 26, p.redLow, 1);
    for (const d of [-1, 1]) {
      a.oval(d * 7, 10, 11, 8, glaze(a, d * 7, 6, 11, p.paper, p.white, p.tan), p.brown, 1.1);
      a.oval(d * 11, 9, 1, 1, p.brown);
      a.oval(d * 8, 12, 1, 1, p.brown);
    }
    a.path("M-9 5Q-10-1 0 0Q11-1 9 5Q0 16-9 5Z", down(a, 0, 10, p.road, p.black), p.outline, 1.5);
    a.oval(-2, 2, 3, 1, p.grey);
    a.pop();
  },
};

export function prop(a: Ink, kind: SceneKind, x: number, y: number, w: number, age = -1) {
  a.push(x, y, w / 100);
  a.oval(0, 0, 53, 7, a.p.shadow);
  if ((kind === "trampoline" || kind === "house") && age >= 0 && age < 0.42) {
    a.c.scale(1, 1 - 0.52 * Math.cos(age * 21) * (1 - age / 0.42));
  }
  if (age < 0) stamp(a, kind, 120, 136, (ink) => drawings[kind](ink, -1));
  else drawings[kind](a, age);
  a.pop();
}
