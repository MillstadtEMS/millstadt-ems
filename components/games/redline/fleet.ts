import { bonus } from "./bonus";
import { bonusWest } from "./bonusWest";
import { west } from "./west";
import { fleet, type Id } from "./roster";
import { classic } from "./classics";
import { transit } from "./transit";
import { regional } from "./regional";
import { custom } from "./custom";

type C = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ink = "#080e1c",
  white = "#fff",
  blue = "#103991",
  gold = "#ffdb70";
function painter(c: C) {
  c.lineCap = c.lineJoin = "round";
  function gradient(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  const chrome = (y: number, h: number) =>
    gradient(y, h, "#fff", "#adbfd8", "#eaf8ff", "#60667c", "#252837", "#9caebd", "#effcff", "#627284");
  function paint(p: Path2D, f: Paint | null, width = 0, col: Paint = ink) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (width) {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function shape(d: string, f: Paint | null, width = 0, col: Paint = ink) {
    paint(new Path2D(d), f, width, col);
  }
  const line = (d: string, w: number, col: Paint) => shape(d, null, w, col);
  function rect(x: number, y: number, w: number, h: number, r: number, f: Paint | null, s = 0, col: Paint = ink) {
    const p = new Path2D();
    if (p.roundRect) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
    paint(p, f, s, col);
  }
  function dot(x: number, y: number, r: number, f: Paint, s = 0, col: Paint = ink) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    paint(p, f, s, col);
  }
  function label(
    t: string,
    x: number,
    y: number,
    size: number,
    w: number,
    f: Paint,
    outline = 0,
    col: Paint = ink,
    font = "bold",
    face = "Arial",
  ) {
    c.font = font + " " + size + "px " + face;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    if (outline) {
      c.lineWidth = outline;
      c.strokeStyle = col;
      c.strokeText(t, x, y, w);
    }
    c.fillStyle = f;
    c.fillText(t, x, y, w);
  }
  function arch(t: string, x: number, y: number, w: number, size: number, f: Paint, s = 0, col: Paint = ink) {
    const d = w / t.length;
    Array.from(t).forEach((ch, i) => {
      const u = (i + 0.5) / t.length - 0.5;
      c.save();
      c.translate(x + u * w, y + u * u * w * 0.42);
      c.rotate(u * 0.84);
      label(ch, 0, 0, size, d * 0.96, f, s, col);
      c.restore();
    });
  }
  function star(x: number, y: number, r: number, f: Paint = blue, border: Paint = white, staff: Paint = white) {
    c.save();
    c.translate(x, y);
    c.scale(r / 50, r / 50);
    const d =
      "M-14 -48 H14 V-24 L35 -36 L49 -12 L28 0 L49 12 L35 36 L14 24 V48 H-14 V24 L-35 36 L-49 12 L-28 0 L-49 -12 L-35 -36 L-14 -24Z";
    shape(d, f, 4, border);
    line("M0 -37V37", 5, staff);
    line("M6 -26 C-13 -36 -11 -15 3 -11 C21 -4 -19 5 -3 14 S0 24 -3 26", 3.8, staff);
    dot(6, -26, 3, staff);
    c.restore();
  }
  function badge(x: number, y: number, edge: string, bg: string, txt = "EMS") {
    c.save();
    c.translate(x, y);
    shape("M-30 -30 Q-8 -28 0 -36 Q9 -28 30 -30 V1 Q29 24 0 36 Q-29 24 -30 1Z", bg, 3, edge);
    star(0, 2, 15, edge, bg, bg);
    label(txt, 0, -17, 10, 47, edge);
    label("PARAMEDIC", 0, 23, 7, 34, edge);
    c.restore();
  }
  return { gradient, chrome, shape, line, rect, dot, label, arch, star, badge };
}
type Art = { logo?: HTMLImageElement; decals?: HTMLImageElement };
function graphics(c: C, id: Id, art: Art) {
  const { line, shape, rect, dot, label, arch, star, badge, gradient } = painter(c);
  function stripe(d: string, fill: string, w: number, edge: string) {
    line(d, w + 15, edge);
    line(d, w + 9, fleet[id][3]);
    line(d, w, fill);
  }
  const burg = "#720c2b";
  switch (id) {
    case "millstadt":
    case "f550": {
      const e = id === "millstadt",
        slope = e ? "M25 30 L222 207 H670 V212 H1100" : "M25 30 L222 207 H670 V214 H1100";
      shape(slope + " V0 H0 Z", gradient(12, 210, "#313540", "#474952", "#30313a", "#242731"));
      line(slope, 24, "#11131c");
      line(slope, 3, "#52535a");
      line("M27 49L218 222H668", 2, "#ffffb4");
      if (art.logo) c.drawImage(art.logo, 80, 254, 1258, 909, 167, 54, 224, 143);
      else {
        label("Millstadt", 276, 118, 52, 198, white);
        label("EMS", 276, 182, 68, 176, white, 4, gold);
      }
      if (art.decals) {
        const a = art.decals;
        c.drawImage(a, 0, 0, 224, 464, 38, 125, 109, 228);
        c.drawImage(a, 224, 0, 240, 256, 735, 232, 84, 89);
        c.drawImage(a, 464, 0, 176, 176, 556, 83, 99, 100);
        c.drawImage(a, 224, 272, 372, 80, 420, 229, 127, 28);
      } else {
        star(605, 137, 44, ink, gold);
        badge(775, 274, ink, white);
        label("PARAMEDIC UNIT", 483, 243, 15, 117, ink);
        label("AMBULANCE", 483, 260, 15, 112, ink);
      }
      break;
    }
    case "reserve": {
      const navy = "#0a2054",
        amber = "#fcb842",
        bolt = "M175 163H577L500 241H854Q942 242 1059 293";
      c.save();
      c.lineJoin = "miter";
      line(bolt, 65, ink);
      line(bolt, 61, amber);
      line(bolt, 44, navy);
      c.restore();
      c.save();
      c.translate(85, 183);
      c.scale(0.88, 1.12);
      star(0, 0, 146, navy, amber);
      c.restore();
      label("MILLSTADT", 414, 86, 43, 243, amber, 6);
      label("PARAMEDIC UNIT", 414, 126, 39, 342, amber, 6);
      label("AMBULANCE", 378, 178, 39, 285, amber);
      label("3926", 779, 254, 33, 99, amber);
      break;
    }
    case "columbia":
      shape("M20 156L134 205 H565 L668 249 H1100 V0H20Z", gradient(8, 240, "#0654ae", "#134399", "#082568"));
      line("M20 156L134 205H565L668 249H899", 6, white);
      line("M95 146H199L211 134L224 155L237 111L252 160L269 133H418L438 144L449 121L460 135H625", 3, "#d75269");
      arch("COLUMBIA", 347, 78, 271, 37, white, 2, "#132960");
      star(346, 128, 38, white, white, blue);
      label("EMS", 346, 195, 37, 120, white);
      label("ADVANCED LIFE SUPPORT", 365, 245, 20, 286, "#123572", 0, ink, "bold", "Georgia");
      badge(777, 272, "#153478", white, "COLUMBIA");
      break;
    case "dupo":
      shape(
        "M20 220H125L149 192L175 218H191L212 138L239 238L255 202L276 221H293L326 178L362 221H1100V237H358L326 198L297 237H272L255 217L237 269L212 174L199 234H169L149 209L130 236H20Z",
        white,
      );
      arch("DUPO FIRE PROTECTION DIST.", 290, 67, 323, 24, "#e1b260", 4, ink);
      star(290, 128, 46, "#bc9057", ink);
      label("2016", 86, 275, 25, 80, gold, 3);
      label("4C13", 595, 275, 25, 86, gold, 3);
      dot(774, 270, 24, "#103893", 4, gold);
      dot(774, 270, 17, white);
      star(774, 270, 13, "#d74734", blue);
      break;
    case "mascoutah":
      stripe("M12 222H1077", "#520822", 39, burg);
      arch("MASCOUTAH", 271, 100, 263, 39, burg);
      label("EMS", 272, 160, 44, 152, burg);
      label("PARAMEDIC", 270, 234, 30, 228, white, 0, ink, "bold", "Georgia");
      star(86, 121, 36);
      for (let i = 0; i < 3; i++) line("M52 " + (153 + i * 9) + " l68 -26", 5, "#db1533");
      badge(777, 287, "#1e407f", white, "MASCOUTAH");
      break;
    case "monroe":
    case "mehlville": {
      const m = id === "monroe",
        col = m ? white : gold;
      shape("M22 66H541 L668 217 H1090 V0H22Z", m ? "#10182d" : "#13121c");
      line("M22 66H541L668 217H1076", 2, col);
      stripe("M20 242H609L656 296H900", m ? white : "#43424b", m ? 20 : 21, m ? ink : "#f4dfa9");
      if (m) {
        label("PARAMEDIC UNIT", 337, 51, 34, 342, white);
        star(175, 142, 52, white, white, "#d41a32");
        label("MONROE COUNTY", 317, 111, 19, 164, white);
        label("EMS", 317, 168, 70, 167, white);
        label("ILLINOIS", 318, 189, 16, 118, white);
        label("ALS • 911", 249, 249, 16, 110, ink);
      } else {
        label("1747", 304, 51, 27, 94, gold, 1, ink, "bold", "Georgia");
        star(85, 133, 26);
        label("MEHLVILLE FIRE", 282, 108, 29, 251, gold, 2, ink, "bold", "Georgia");
        label("PROTECTION DISTRICT", 282, 139, 26, 269, gold, 2, ink, "bold", "Georgia");
        label("ADVANCED LIFE SUPPORT", 282, 171, 18, 265, gold, 1, ink, "bold", "Georgia");
        label("1747", 774, 303, 21, 90, gold);
      }
      for (const dir of [1, -1]) {
        c.save();
        c.translate(775, 255);
        c.scale(dir, 1);
        line("M18 -15Q39 -10 20 11Q56 -18 45 2Q51 7 56 -2M20 9Q25 -3 35 7", 2, col);
        c.restore();
      }
      dot(775, 255, 22, m ? "#d82036" : "#7b1020", 2, col);
      if (m) star(775, 255, 15, white, white, "#bc2031");
      else label("M", 775, 265, 29, 34, gold, 0, ink, "bold", "Georgia");
      break;
    }
    case "ofallon": {
      const d = "M20 37H203L295 221H669";
      line(d, 59, "#fabb27");
      line(d, 54, white);
      line(d, 49, "#174b9b");
      line("M20 255H1100", 10, blue);
      line("M20 261H1100", 2, gold);
      star(114, 155, 77, blue, "#f49b26");
      label("MEDIC", 102, 289, 23, 95, blue, 3, gold);
      label("4", 102, 339, 57, 84, blue, 4, gold);
      c.save();
      c.translate(257, 137);
      c.rotate(1.108);
      label("PARAMEDIC UNIT", 0, 8, 20, 160, gold);
      c.restore();
      label("O’Fallon-Shiloh", 344, 100, 30, 159, blue, 2, gold, "bold italic", "Georgia");
      label("EMERGENCY", 347, 131, 17, 124, blue);
      label("MEDICAL SERVICES", 350, 153, 16, 123, blue);
      badge(770, 265, "#16305b", "#e2d2a3", "O’FALLON");
      break;
    }
    case "abbott":
      shape("M19 0H140Q265 253 831 285V369H16Z", "#173270");
      shape("M19 0 H126Q226 192 495 364H16Z", "#408bd4");
      line("M127 0Q226 192 495 364", 3, white);
      rect(241, 194, 849, 34, 0, "#2d72ba");
      star(111, 137, 58, "#0b266a", "#bed6f9");
      label("Abbott", 394, 112, 58, 272, "#072b65", 0, ink, "bold", "Georgia");
      label("EMS", 355, 160, 51, 172, "#122740", 0, ink, "bold italic", "Georgia");
      label("AMR", 775, 273, 33, 108, "#071d56", 0, ink, "900 italic");
      line("M719 262H747L753 248L760 277L768 262H808", 4, "#df2132");
      label("813", 928, 245, 18, 55, ink);
      break;
    case "medstar":
      shape("M22 101Q233 197 428 235H1100V278H381Q207 216 14 330Z", burg);
      line("M20 336Q216 223 380 285H1020", 6, burg);
      line("M115 337Q341 80 134 121Q-26 177 311 225", 54, white);
      line("M115 337Q341 80 134 121Q-26 177 311 225", 47, "#94253b");
      star(606, 156, 56, "#861125", ink);
      label("MedStar", 315, 92, 47, 195, burg, 1, white, "900 italic");
      label("AMBULANCE", 312, 112, 15, 176, ink);
      label("AMBULANCE", 774, 263, 16, 139, white);
      break;
    case "francois": {
      line("M20 181H900L1014 263", 13, "#0d49b2");
      line("M20 210H883L975 274", 24, "#e2193b");
      const flag = c.createLinearGradient(0, 40, 0, 310);
      ["#143b85", "#123575", "#fff", "#fff", "#c90833", "#c90833", "#fff", "#fff", "#c90833", "#c90833"].forEach(
        (col, i) => flag.addColorStop(i / 9, col),
      );
      star(61, 167, 132, flag, "#101e41", white);
      for (const [x, y] of [
        [112, 99],
        [87, 120],
        [119, 130],
        [145, 112],
      ])
        label("★", x, y, 17, 20, white);
      line("M286 62L304 76L356 60L421 149H294Z", 3, "#296bb4");
      label("ST. FRANCOIS COUNTY", 345, 91, 22, 209, white, 3, "#1b4461");
      label("AMBULANCE", 345, 118, 27, 166, white, 3, "#1b4461");
      label("DISTRICT", 345, 143, 25, 136, white, 3, "#1b4461");
      star(606, 119, 39, "#0d49b2");
      label("5144", 924, 226, 18, 52, "#0d49b2");
      badge(776, 235, "#17395a", "#d1dae0", "SFCAD");
      break;
    }
    case "robertson": {
      shape("M25 136H520L648 218H1080V0H25Z", "#1d2230");
      line("M25 136H520L648 218H1080", 7, "#ebedf2");
      line("M24 196H459L599 316H893", 27, "#171621");
      line("M24 181H464L603 301H893", 8, "#ebedf2");
      label("ROBERTSON", 286, 91, 42, 278, white, 1, ink, "bold", "Georgia");
      label("FIRE RESCUE", 286, 116, 23, 176, white, 1, ink, "bold", "Georgia");
      arch("ROBERTSON", 776, 242, 92, 12, white);
      label("FD", 776, 272, 33, 44, white, 1, ink, "bold", "Georgia");
      label("FIRE DISTRICT", 776, 289, 12, 91, white);
      label("Proudly Serving", 86, 277, 12, 83, white);
      label("The Cities of", 86, 292, 10, 83, white);
      label("Bridgeton & Hazelwood", 86, 306, 11, 86, white);
      break;
    }
    case "stcharles":
    case "metrowest":
    case "medic10":
    case "westcounty":
    case "gerald":
      west(c, id);
      break;
    case "frontenac":
      rect(23, 8, 651, 84, 3, "#ff3c26");
      rect(23, 320, 651, 32, 0, "#f43721");
      line("M673 328H868", 10, "#ff4926");
      label("FRONTENAC FIRE DEPT.", 319, 72, 34, 357, ink, 2, white, "bold", "Georgia");
      label("FIRE • RESCUE", 318, 109, 18, 155, white);
      label("⚜", 587, 244, 88, 68, white, 4, "#b32238", "bold", "serif");
      badge(775, 267, "#f25f32", "#11203a", "FRONTENAC");
      break;
    case "blackjack":
      shape("M675 208H1078V104H675Z", ink);
      line("M0 134H525L453 233H1082", 37, white);
      line("M0 134H525L453 233H1082", 28, ink);
      label("BLACK JACK", 342, 96, 44, 271, ink, 4, white);
      star(98, 84, 26, ink);
      label("37", 100, 319, 71, 89, ink, 5, white);
      badge(774, 260, white, ink, "BLACK JACK");
      break;
    case "childrens": {
      const sweep = "M0 59Q180 215 406 180Q841 146 1060 245";
      line(sweep, 58, white);
      line(sweep, 54, "#070910");
      line("M212 220Q315 -154 462 221", 23, "#d4d3d0");
      label("Children’s", 333, 135, 45, 234, white, 0, ink, "italic", "Georgia");
      label("HOSPITAL • St. Louis", 336, 159, 17, 184, white);
      label("BJC HealthCare", 340, 202, 14, 109, white);
      label("NICU 5", 602, 336, 22, 86, white);
      label("Children’s", 770, 243, 21, 107, white);
      break;
    }
    case "troy":
    case "alton":
      bonus(c, id);
      break;
    case "christian":
    case "cardinal":
      bonusWest(c, id);
      break;
    case "university":
    case "edwardsville":
      regional(c, id);
      break;
    default:
      custom(c, id);
  }
}
const lamps = [64, 125, 568, 629];
const center = (id: Id) => (fleet[id][2] === "van" ? 944 : 954);
function body(c: C, id: Id, art: Art) {
  const { shape, rect, line, dot, chrome, gradient, label } = painter(c);
  const [, , type, fill] = fleet[id],
    e = type === "van",
    big = type === "international",
    ram = type === "ram",
    mill = id === "millstadt" || id === "f550";
  const dark = "#141826",
    steel = chrome(310, 52);
  // Separate cab outlines, hood break, greenhouse and wheel openings.
  const cab = e
    ? "M674 341V139Q674 102 699 102H791Q808 102 821 116L907 200L1048 218Q1075 222 1075 245V339Z"
    : big
      ? "M675 310V88Q675 59 701 59H809Q836 58 843 83L881 187Q1011 189 1062 235L1074 315Z"
      : ram
        ? "M674 338V141Q674 116 706 116H769Q812 117 890 194L1019 194Q1066 197 1075 229V334Z"
        : "M674 338V144Q674 119 694 119H771Q814 120 889 194L1027 204L1074 222V336Z";
  const glass = e
    ? "M699 205V125Q699 117 710 117H788Q798 117 807 126L878 206Z"
    : big
      ? "M708 83Q708 75 718 75H800Q816 76 820 90L851 188H742Q707 187 707 164Z"
      : "M701 197V142Q701 133 711 133H768Q800 133 859 191V210H799L768 197Z";
  rect(45, 315, 994, 55, 14, ink);
  rect(357, 339, 298, 42, 7, gradient(339, 42, "#080e18", "#475267", "#0e1524"), 4);
  rect(8, 349, 143, 22, 4, steel, 4);
  rect(33, 373, 94, 13, 4, chrome(373, 13), 3);
  for (const x of [155, 840]) rect(x, 311, 17, 77, 3, ink);
  if (id === "f550") {
    rect(670, 56, 88, 27, 6, chrome(54, 30), 5);
    rect(675, 59, 80, 18, 4, gradient(60, 18, "#fff", "#092667", "#070e22"), 3);
    for (let j = 0; j < 4; j++) rect(678 + j * 19, 61, 16, 12, 2, j % 2 ? "#0faaff" : "#ff2022");
  }
  rect(25, 12, 645, 344, 8, fill, 6);
  shape(cab, fill, 5);
  c.save();
  const clip = new Path2D(cab);
  if (clip.roundRect) clip.roundRect(25, 12, 645, 344, 7);
  else clip.rect(25, 12, 645, 344);
  c.clip(clip, "evenodd");
  graphics(c, id, art);
  // Both the box and cab are lit from above the raceway.
  rect(23, 12, 1066, 345, 0, gradient(12, 345, "#ffffff19", "#ffffff05", "#fffffe0a", "#110f2309", "#0f143149"));
  shape("M25 17H275L141 149H25Z M286 17H324L190 153H156Z M402 17H652L653 84Z M702 317H830L853 292H809Z", "#fff1f313");
  line("M39 15H666M28 16V350", 4, "#ffffffe5");
  line("M40 20H656M32 350H667", 3, "#00051a77");
  line("M662 21V355", 6, "#14203862");
  line("M686 328H840M700 123H770M895 200L1035 212", 3, "#fffcfcc4");
  line("M684 285H841", 1, "#fff8eb4d");
  c.restore();
  const seam = (d: string) => {
    c.save();
    c.translate(2, 2);
    line(d, 1.5, "#fff5");
    c.restore();
    line(d, 2, "#04061899");
  };
  const handle = (x: number, y: number) => {
    rect(x - 11, y - 8, 22, 16, 3, chrome(y - 8, 16), 1);
    rect(x - 8, y - 4, 16, 8, 1, "#232435");
    line("M" + (x - 6) + " " + (y - 2) + "h12", 2, "#f7f9ff");
  };
  const driver = [
    "christian",
    "francois",
    "robertson",
    "stcharles",
    "metrowest",
    "westcounty",
    "blackjack",
    "frontenac",
    "childrens",
    "reserve",
    "columbia",
    "dupo",
    "creve",
    "highland",
    "medic9",
    "university",
    "collinsville",
    "abbott",
  ].includes(id);
  if (mill) {
    seam("M38 60H147V343H38Z M416 66H549V160H416Z M416 165H549V344H416Z M555 66H655V344H555Z");
    handle(483, 146);
    handle(157, 232);
    for (const [x, y] of [
      [421, 253],
      [559, 200],
      [646, 191],
    ]) {
      rect(x, y, 10, 21, 2, chrome(y, 21), 1);
      rect(x + 3, y + 3, 4, 15, 1, "#192230");
    }
    for (const x of [157, 180, 545]) {
      shape("M" + x + " 37l10 -3 6 17 -10 4Z", chrome(35, 19), 2);
    }
    rect(308, 239, 26, 12, 5, "#dc8425", 2, "#f9f8b6");
    for (const x of [156, 209, 288, 338, 403, 468, 539, 593, 642]) dot(x, 352, 1.4, "#364451");
  } else if (driver) {
    seam("M36 60H139V344H36ZM546 61H656V344H546Z");
    if (id !== "highland" && id !== "reserve") seam("M358 208 H540V344H358Z");
    if (["frontenac", "blackjack", "westcounty"].includes(id)) {
      rect(550, 85, 65, 83, 9, gradient(86, 81, "#293352", "#08122a"), 6, "#daecff");
      line("M559 142L601 96", 8, "#ffffff25");
    }
    handle(124, id === "abbott" ? 248 : id === "stcharles" || id === "westcounty" ? 285 : 205);
    handle(565, 203);
    if (id !== "highland") handle(513, 263);
  } else {
    seam("M34 60H142V346H34ZM421 56H544V346H421ZM551 68H656V346H551Z");
    handle(131, 211);
    handle(437, 209);
    handle(568, 208);
    const w = 75,
      h = 84,
      x = 483 - w / 2,
      y = 92;
    rect(x, y, w, h, 10, gradient(y, h, "#283a53", "#0c1629", "#050816"), 6, id === "edwardsville" ? white : ink);
    shape(
      "M" +
        (x + 3) +
        " " +
        (y + h * 0.53) +
        "l" +
        w * 0.46 +
        " -" +
        h * 0.51 +
        "h" +
        w * 0.31 +
        "l-" +
        w * 0.77 +
        " " +
        h * 0.8 +
        "Z",
      "#d9faff22",
    );
    if (id === "edwardsville" || id === "medstar") line("M483 91V175", 4, white);
    for (const y of [85, 160, 274]) rect(542, y, 5, 22, 2, chrome(y, 22), 1);
  }
  for (const x of [25, 663]) rect(x, 246, 8, 106, 1, chrome(240, 120), 1);
  rect(22, 347, 648, 11, 2, chrome(347, 11), 2);
  rect(675, big ? 300 : 335, 188, big ? 55 : 23, 4, chrome(big ? 300 : 335, big ? 55 : 23), 3);
  for (let x = 682; x < 848; x += 9)
    for (let y = big ? 306 : 341; y < 353; y += 7) line("M" + x + " " + y + "l3 -2", 2, "#101b34aa");
  for (const y of [83, 255, 296]) rect(18, y, 10, 26, 3, gradient(y, 26, "#ffc08a", "#ff1330", "#b40824"), 2);
  for (const x of [40, 321, 347, 373, 652]) rect(x, 9, 13, 7, 3, "#ff5839", 2);
  for (const x of mill ? [201] : [151, 338])
    rect(x, 252, 22, 10, 3, gradient(252, 10, "#fffc95", "#ec6324", "#b3100f"), 1);
  // Door, windshield, seat and dark glass.
  seam(big ? "M691 86V296H836L848 184" : "M690 145V323Q690 329 706 329H841L858 201");
  shape(glass, gradient(100, 111, "#051327", "#273852", "#437097", "#192c4a"), 8);
  c.save();
  c.clip(new Path2D(glass));
  shape(
    "M702 215V148Q719 141 731 158L740 207H783V198Q746 184 748 164Q749 138 777 143Q796 144 798 163L805 169L796 173Q794 187 779 185L787 195L831 187L838 214Z",
    "#0d182bc4",
  );
  shape("M694 194L787 106H811L700 215Z M724 223L830 116L833 128L743 223Z M800 219L866 165L881 213Z", "#a1efff42");
  line("M707 139L724 136H774", 2, "#d5f8ff94");
  c.restore();
  line(
    big ? "M838 82L878 187M893 192L989 205" : e ? "M818 118L905 201L1037 219" : "M789 125Q819 137 885 196L1035 208",
    4,
    "#e4f0ffba",
  );
  if (e || big) rect(688, 220, 15, 27, 4, ink, 2);
  else rect(700, 218, 34, 10, 3, gradient(218, 10, "#667788", "#111117"), 2);
  if (!e && !big) {
    shape("M862 208H886L881 254L860 269Z", chrome(210, 59), 2);
    rect(864, 216, 15, 32, 1, ink);
    c.save();
    c.translate(868, 231);
    c.rotate(Math.PI / 2);
    label(ram ? "HD" : id === "f550" || id === "fenton" ? "F550" : "SUPER", 0, 0, 9, 28, white);
    c.restore();
  }
  const my = big ? 128 : 173;
  line("M815 " + (my + 4) + "l39 16M815 " + (my + 24) + "l36 3", 8, dark);
  rect(
    794,
    my - 18,
    35,
    big ? 73 : 53,
    8,
    big ? chrome(my - 15, 65) : gradient(my - 18, 52, "#718299", "#21273b", "#070c16"),
    4,
  );
  rect(797, my + 10, 27, 7, 1, chrome(my + 10, 7));
  for (let x = 724; x < 791 && !e; x += 28) rect(x, big ? 54 : 115, 13, 7, 3, "#ffb32c", 2);
  // Sculpted wheel wells and running lights.
  const rear = "M170 355A88 88 0 0 1 346 355",
    fx = center(id),
    front = "M" + (fx - 97) + " 352A97 97 0 0 1 " + (fx + 97) + " 352";
  shape(rear + "Z", ink);
  shape(front + "Z", ink);
  line(rear, 12, ink);
  line(rear, 8, mill ? "#fff24a" : chrome(265, 92));
  line(front, 21, ink);
  line(
    front,
    15,
    big
      ? fill
      : e
        ? gradient(250, 90, "#ffffff8c", "#ffffff44", "#000d2344")
        : gradient(249, 98, "#687282", "#272d3b", "#111729"),
  );
  line("M" + (fx - 84) + " 300q28 -55 100 -46", 3, "#f3ffffcc");
  if (e) line("M865 272Q905 232 995 256", 2, "#fffffde0");
  if (e || mill || big) rect(902, big ? 212 : 222, 59, 23, 4, chrome(222, 23), 2);
  if (e || mill || big) rect(906, big ? 216 : 225, 50, 15, 3, "#e71425", 1);
  if (big || ram) {
    shape(
      big ? "M1017 281Q1041 260 1072 263V285L1046 296Z" : "M1009 219H1073V255L1036 251Z",
      chrome(big ? 262 : 218, 34),
      3,
    );
    line(big ? "M1044 275L1067 272" : "M1031 232H1068", 11, "#fff7cf");
  } else {
    rect(1032, 227, 44, 80, 6, chrome(227, 80), 3);
    rect(1036, 232, 36, 26, 4, "#fffbd7", 2);
    rect(1036, 260, 36, 15, 3, "#fd9313", 2);
    rect(1042, 278, 30, 20, 3, "#dfedff", 2);
    line("M1044 236V253M1056 280V297", 3, white);
  }
  rect(1036, 305, 51, 42, 5, id === "creve" || id === "cardinal" ? dark : chrome(305, 42), 4);
  shape("M1042 345H1080L1064 364H1048Z", "#171b29", 2);
  if (mill || id === "creve" || id === "cardinal" || id === "christian") {
    const guard = "M1074 334Q1089 335 1089 307V226Q1089 209 1062 211H1055";
    line(guard, 15, ink);
    line(guard, 10, id === "creve" || id === "cardinal" ? dark : chrome(212, 120));
  }
  if (id === "f550") {
    shape("M894 198L911 181L1009 187L1054 211L1021 202Z", "#232736", 3);
    line("M908 188L1005 192L1046 207", 3, "#94a4af");
    line("M1080 221H1061V245H1049M1082 291H1052V280", 5, white);
    line("M1085 350H1093V243", 5, ink);
    rect(904, 194, 54, 8, 2, chrome(194, 8), 1);
    label("6.7L", 929, 201, 7, 36, ink);
  }
  if (id === "cardinal") rect(912, 224, 39, 16, 3, "#1789ef", 3);
  for (const [i, x] of lamps.entries()) {
    rect(x - 23, 26, 46, 28, 6, chrome(26, 28), 3);
    rect(
      x - 19,
      30,
      38,
      20,
      4,
      gradient(30, 20, ...(i % 2 ? ["#7fcbff", "#005bc5", "#092b99"] : ["#ff9376", "#f50c32", "#941530"])),
      1,
    );
    for (let j = -12; j <= 12; j += 8) dot(x + j, 39, 2.9, white);
    line("M" + (x - 15) + " 32h30", 2, "#fff9");
  }
}
function sprite(w: number, h: number, fn: (c: C) => void) {
  const can = document.createElement("canvas");
  can.width = w;
  can.height = h;
  const c = can.getContext("2d")!;
  fn(c);
  return can;
}
function tire(id: Id) {
  return sprite(160, 160, (c) => {
    c.translate(80, 80);
    const { dot, line, gradient, chrome } = painter(c);
    const metal =
      id === "medic9"
        ? "#9a192a"
        : id === "edwardsville" || id === "blackjack" || id === "cardinal"
          ? "#2c303f"
          : chrome(-42, 84);
    dot(0, 0, 75, gradient(-75, 150, "#2c3341", "#202336", "#080b13"), 5);
    dot(0, 0, 67, "#151723", 2, "#4d5262");
    dot(0, 0, 59, "#0e121b", 2, "#070911");
    c.save();
    for (let k = 0; k < 48; k++) {
      c.rotate(Math.PI / 24);
      line("M-1 -75 L2 -70", 2, "#070b1599");
      if (k % 3 === 0) line("M-1 -65L1 -62", 1, "#8992ac70");
    }
    c.restore();
    dot(0, 0, 49, metal, 4, "#05091a");
    dot(0, 0, 40, metal, 3, "#52607a");
    for (let i = 0; i < 10; i++) {
      c.rotate(Math.PI / 5);
      dot(0, -34, 5, ink, 1, "#ddd");
      dot(0, -22, 4.2, "#e1f8ff", 2);
      line("M-9 -72H5", 3, "#070a12");
    }
    dot(0, 0, 17, chrome(-15, 34), 3);
    dot(0, 0, 11, "#4a5c72", 2, white);
  });
}
const bodies = new Map<Id, HTMLCanvasElement>(),
  wheels = new Map<string, HTMLCanvasElement>();
const art: Art = {};
export function prepareArt(paint: () => void) {
  let disposed = false;
  for (const [key, src] of [
    ["logo", "/images/millstadt-ems/logo.png"],
    ["decals", "/games/siren-run/decals.webp"],
  ] as const) {
    if (art[key]) continue;
    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      art[key] = img;
      bodies.delete("millstadt");
      bodies.delete("f550");
      paint();
    };
    img.src = src;
  }
  return () => {
    disposed = true;
    bodies.clear();
    wheels.clear();
  };
}
export function rig(
  c: C,
  id: Id,
  x: number,
  road: number,
  width: number,
  rotation = 0,
  time = 0,
  lights = false,
  tilt = 0,
) {
  if (id === "transit" || id === "braun" || id === "green") {
    c.save();
    c.translate(x, road);
    c.scale(width / 1100, width / 1100);
    if (id === "transit") transit(c, rotation, time, lights, tilt);
    else classic(c, id, rotation, time, lights, tilt);
    c.restore();
    return;
  }
  const truck = bodies.get(id) ?? sprite(1100, 400, (ctx) => body(ctx, id, art));
  // Bound GPU memory even when browsing through the entire showroom.
  if (!bodies.has(id) && bodies.size >= 5) {
    const oldest = bodies.keys().next().value;
    if (oldest) bodies.delete(oldest);
  }
  bodies.set(id, truck);
  const rim = id === "medic9" || id === "edwardsville" || id === "blackjack" || id === "cardinal" ? id : "chrome";
  const wheel = wheels.get(rim) ?? tire(id);
  wheels.set(rim, wheel);
  c.save();
  c.translate(x, road);
  c.scale(width / 1100, width / 1100);
  c.fillStyle = "#050822c0";
  c.beginPath();
  c.ellipse(550, -12, 545, 23, 0, 0, Math.PI * 2);
  c.fill();
  const lifted = id === "f550";
  if (lifted) {
    c.fillStyle = "#080c1b";
    c.fillRect(182, -112, 801, 46);
    for (const xx of [258, 954]) {
      c.fillStyle = "#e2b51a";
      c.fillRect(xx - 95, -113, 189, 20);
      c.fillStyle = "#1a2131";
      c.fillRect(xx - 87, -91, 173, 25);
    }
  }
  c.save();
  c.translate(420, lifted ? -120 : -76);
  c.rotate(tilt);
  c.translate(-420, -350);
  if (lifted) {
    c.drawImage(truck, 0, 0, 674, 400, 0, 0, 674, 400);
    c.drawImage(truck, 674, 0, 426, 400, 674, -18, 426, 418);
  } else if (id === "cardinal") {
    c.drawImage(truck, 0, 0, 671, 400, 0, 0, 555, 400);
    const { rect, gradient, line } = painter(c);
    rect(556, 120, 143, 218, 8, gradient(120, 218, "white", "#f2f4ff", "#d9e0ee"), 4);
    rect(568, 134, 115, 66, 6, gradient(130, 80, "#101a2c", "#253856", "#071425"), 6);
    line("M578 181L634 136M590 192L646 140", 7, "#a7dcff44");
    rect(571, 219, 29, 10, 3, "#172337", 2);
    rect(554, 335, 139, 21, 3, "#101727", 3);
    c.drawImage(truck, 671, 0, 429, 400, 671, 0, 429, 400);
    line("M678 127V322", 2, "#8993aa");
  } else if (id === "childrens") {
    c.drawImage(truck, 0, 0, 671, 400, 0, 0, 555, 400);
    const { rect, gradient, line } = painter(c);
    rect(554, 59, 132, 298, 6, "#0a1a4b", 4);
    rect(568, 75, 97, 110, 10, gradient(75, 110, "#061022", "#264573", "#16274d"), 5);
    rect(556, 166, 126, 62, 0, "#0b0d13");
    line("M557 166H679M557 228H679", 2, white);
    rect(556, 300, 134, 55, 4, gradient(300, 55, "#e1e9ff", "#5c6d89", "#f8ffff", "#323a54"), 3);
    c.drawImage(truck, 671, 0, 429, 400, 671, 0, 429, 400);
  } else c.drawImage(truck, 0, 0);
  if (lights) {
    const a = c.globalAlpha;
    for (const [i, start] of lamps.entries()) {
      const pos = id === "childrens" || id === "cardinal" ? start * 0.827 : start;
      const t = Math.sin(time * 8.6 + i * Math.PI);
      if (t < 0) continue;
      c.globalAlpha = t * a;
      const g = c.createRadialGradient(pos, 40, 1, pos, 40, 74);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.22, i % 2 ? "#59cfff" : "#ff6250");
      g.addColorStop(1, i % 2 ? "#0088ff00" : "#ff163000");
      c.fillStyle = g;
      c.fillRect(pos - 74, -34, 148, 148);
      c.fillStyle = "#fff";
      c.fillRect(pos - 16, 35, 32, 9);
    }
    c.globalAlpha = a;
  }
  c.restore();
  for (const ax of [id === "childrens" || id === "cardinal" ? 213 : 258, center(id)]) {
    c.save();
    c.translate(ax, lifted ? -92 : -76);
    if (lifted) c.scale(1.21, 1.21);
    c.rotate(rotation);
    c.drawImage(wheel, -80, -80);
    c.restore();
    c.strokeStyle = "#fff9";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(ax, lifted ? -92 : -76, lifted ? 56 : 46, 3.65, 5.1);
    c.stroke();
  }
  c.restore();
}
