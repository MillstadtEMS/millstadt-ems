import type { Person } from "@/lib/lounge/games/medic-munch/rules";

type Actor = Person | "medic";
type Direction = "left" | "right" | "up" | "down";
type Pose = "normal" | "gown" | "warning" | "shoes" | "gulp";
type Stamp = (x: number, y: number, pixels: string) => void;
type Palette = Record<string, string>;

const gold = "#ffd841";
const coral = "#ff526b";
const violet = "#b093ff";
const sea = "#47fada";
const tangerine = "#ff974b";
export const colors: Record<Actor, string> = {
  medic: gold,
  nurse: coral, supervisor: coral, billing: coral,
  police: violet, doctor: violet, bystander: violet,
  fire: sea, student: sea, flight: sea,
  regular: tangerine, dog: tangerine,
};

// Each stamp is drawn from top left, one character per pixel. A slash
// advances to the next row. Dots are transparent, '#' is the key line.
const ink = {
  "#": "#090d22", W: "#fffef0", L: "#c8e8ff", D: "#263454", N: "#536994",
  Y: gold, Z: "#f38a29", R: "#f44761", P: "#ff93a7", A: "#86faff",
  B: "#2fbbe3", C: "#1675b5", G: "#79dc5c", K: "#2e8950", Q: "#73344a",
};

// Uniform highlight, midtone, shadow. Reuse the same value contrast
// within each role so the cast can change without hiding who's who.
const cloth: Record<string, Palette> = {
  [gold]: { l: "#fff79b", m: gold, s: "#f59017" },
  [coral]: { l: "#ffad9e", m: coral, s: "#b51b4f" },
  [violet]: { l: "#e7d8ff", m: violet, s: "#6447bb" },
  [sea]: { l: "#cefff4", m: sea, s: "#1189a8" },
  [tangerine]: { l: "#ffde84", m: tangerine, s: "#d14a2a" },
};

// Face, shadow, cheek, hair, hair highlight.
const portraits: Record<Actor, [string, string, string, string, string]> = {
  medic:      ["#ffb467","#c96a49","#ef7551","#412134","#90402c"],
  nurse:      ["#cc7956","#944036","#aa443e","#512038","#ab494d"],
  police:     ["#ffe3b7","#e19660","#fe9682","#773948","#cb684b"],
  fire:       ["#ec9151","#b64e36","#e36942","#52233c","#944135"],
  regular:    ["#ffc48d","#d57459","#ff8863","#93a1b3","#f2f7f2"],
  doctor:     ["#975539","#6e3130","#76352f","#453360","#8a7ac0"],
  supervisor: ["#ffd8b0","#c57256","#f69976","#a35c2c","#ffb641"],
  student:    ["#f4af74","#c06644","#fa8f71","#49335b","#766b90"],
  billing:    ["#eb9f78","#b65e55","#ed7859","#663245","#db674e"],
  bystander:  ["#b66743","#7e362c","#a13d37","#3a1e32","#7f3543"],
  flight:     ["#ffd89a","#d6835e","#f38867","#91382d","#dc5841"],
  dog:        ["#f8bd6e","#ce7938","#f7965d","#6e3327","#ac542e"],
};

// Headgear occupies the first seven rows of a 24px cell. The same hat
// floats above the owner's sneakers on the run back to the waiting room.
const hats: Record<Actor, [number, number, string]> = {
  medic: [4,1,"....llllllll/..llmmmmmmmmmm/.lmmsmmmmDDmmmms/.lmmsmmmDDDDmmms/smmmsmmmmDDmmmms/sssssslllllllllllll/......#ssssssssss#"],
  nurse: [3,0,"..HHHH/.HHhhhH/.HhhhhhhHHHHH/..hhHHhhhHHhhhH/...hhhhhllllhhhhh/..mmmmmmmmmmmmmmm/..llmmmmmmWmmmmmms/.lhHHhsmmWWWmmshhh/..hh...sssWsss..hh"],
  police: [2,1,".......llllll/....lllmmmmmmlll/..llmmmmmYYmmmmmms/.lmmmmmmYWWYmmmmmms/..ssmmmmmYYmmmmmss/...DDYYYYYYYYYYDD/....##NNNNNDDDDDDD"],
  fire: [1,0,"..........lll/.......llmmmmmll/.....llmmWDDDmmml/...lmmsmmDYYWDmmms/..lmmmssmDYZZDmmmms/..lmmmssmmDDDmmmmms/.sssssssssssssssssss/llmmmmmmmmmmmmmmmmmmml/sss###############sss"],
  regular: [4,0,"..WWWW/.WllWWl/..lllmmmmm/..mmmsmmmsmmms/.lmmsmmmsmmmsmm/.lmmsmmmsmmmsmm/llllllllllllllll/mmmsmmmsmmmsmmms"],
  supervisor: [3,1,"..HHH....HHHH/.HHhHHHHHHhHHHHH/.HhhhhHhhhhhhHHh/.hhhhhhhHHhhhhhhH/.hmmmmmmmmmmmmmmh/..sssssmlllllllllll/.......sssssssssss"],
  billing: [3,0,".......HHHH/......HHhhhh/....lmmmmlmmml/..HHHhhhHHHhhhHH/.HHhhhhhHhhhhhhhH/.HhhhhhHhhhhHHhhH/.hmmmmmhhHHHhhhhh/.hsssHHHhhhhhhh.h"],
  doctor: [4,1,"...HHHH..HHH/..HhhhhHHhhhHH/.HhhhhhhhHhhhhH/.hhhhhhhhhhhhhH/NNNNNNNNNNWWLNNN/LLNNNNNNNWWLLLNN/hh.......LNLN.hh"],
  bystander: [2,1,"......llllll/....llmmmmmmml/..llmmmsssmmmmms/..lmmmsssssmmmms/..lmmmmWWWmmmmms/..mmmmmmmmmmmmms/llmmmmmmssssssss"],
  student: [3,0,".....hh.....H/......h...HH/....HHHHHHhHHH/..HHhhhhhHHhhHH../.HHhHHhHHhhhhhhhH/.hhHhhHhhHHHHhhhh/.hWlmmlmmlmmlmmmh/.hhh....hh...hh.h"],
  flight: [3,0,"......WWWWWW/....WWllmmmmlW/..WWllmmmmmmmmW/.WWlmmsmmmmmmmms/.WmmssDDDDDDDDDms/WmsDDAABBDDABBDDs/WmsDABBCDDDBBCDDs/WsD###########DDs"],
  dog: [4,2,"......llll/....llmmmms/..llmmmmmmms/..sssslllllllll"],
};

// Small swappable props, carried in the forward hand.
const props: Partial<Record<Actor, [number, number, string]>> = {
  nurse: [16,12,"..NNN/.sLLLs/sWWWWWs/sWNNNWs/sWWWWWs/sWNNWWs/sWWWWWs/.sssss"],
  police: [17,13,".YYYY/YNWWNY/YLNNLY/.DDDD/..NN/..DD/..DD"],
  fire: [16,13,"..YYYY/.YZZZZY/YZDDDDZY/YZDWWDZY/YZDW.DZY/YZDDDDZY/.YZZZZY/..YYY"],
  doctor: [17,14,"..NNN/.NLLLN/NLWWLLN/NLWRWLN/.NLLLN/..NNN"],
  supervisor: [17,12,"...D/...N/.DDDDD/.NWWWN/.NDDDN/.DNNND/.DNNND/.DDDDD"],
  student: [16,13,".YYYYYY/YYWWWWY/YWDWWWY/YWDDWWY/YWDWWWY/YWDDWWY/YWLLLLY/.ZZZZZY"],
  billing: [16,12,".DDDDD/DGGGGGD/DKKKKKD/DWWWYWD/DNNNNRD/DWWWWRD/DNNNNRD/.DDDDD"],
  bystander: [17,11,".DDDD/DNAALD/DAABBD/DABBBD/DBBCCD/DCCCCD/.DDDD"],
  flight: [16,13,".NWWWNW/.WLLLWW/.WWNNWW/.WWRWWW/.LWWWWW/.NNNNNN"],
};

function shoe(stamp: Stamp, x: number, y: number, bright: boolean) {
  stamp(x, y, bright ? ".sss/.lmmm/llmmmm/WWWWWW" : ".DDD/.NDDm/NDmmmD/LLLLLL");
}

function uniform(stamp: Stamp, who: Actor, y: number, gown: boolean, beat: number) {
  const lift = beat === 1 ? 1 : beat === 3 ? -1 : 0;
  if (gown) {
    stamp(4, y + 13, "...WWWLLLWWW../..WWWWBBWWWWLL/.WWBBLWWLBWWLLL/WWWWLBBBBBLWWLLL/WLL.LWBBWLWL.LLL/ft.WLWBWWBLWW.tf/...WWLWWLWWWL/..WWWLWWLWWWLL/..LLLLLLLLLLLL");
    return;
  }
  if (who === "regular") {
    stamp(0, y + 12, "..GGGGG/.GKKKKKG/GGKKKKKG/GKKGGGGG/GGGKKKKG/GKKKKKKG/GKKKKKKG/.GGGGGG");
    stamp(4, y + 13, "....lllllll/..llmmmsmmmml/llmmmlmm#mmmmms/lmmssmmm#msmmms/mmmslmmm#mmmmms/smmsmmms#msmmms/.s.smmmm#mmmmms/..sssss###sssss");
    stamp(1, y + 14, "......WGGGGGWGGGW/.WGGGWGGGGGWGGGW/GGWGGGWG/GW...G");
    stamp(16, y + 15 + lift, ".ssmm/sllmmms/smmmms/.sffts/..tt");
    return;
  }
  stamp(4, y + 13, "...mmmmmmmmm/..lmmll#llmms/.lmmmmm#mllmms/lmmssmm#mWWmms/mms.mmm#mmmmmms/ss..smm#mmmm.ss/....sss#sssss/....DDDYDDDDD");
  stamp(2, y + 16 - lift, who === "medic" ? ".lmm/mms/AAB/ABB" : ".lmm/mms/.ft/fft");
  if (who === "medic" || who === "fire" || who === "flight") {
    stamp(6, y + 16, "llDDmDDmDDll/WWYYW##WYYWW/ssDDmDDmDDss");
  }
  if (who === "police") stamp(4, y + 15, "YYWWY/YNWWY/YNLLY/YYYZY");
  if (who === "doctor") stamp(7, y + 14, "WWllmmllWW/W#Wlmmll#W/W#Wlmmll#W/WW##mm##WW/WWW#mm#WWW/WWWlmmNWWW");
  const prop = props[who];
  if (prop) stamp(prop[0], prop[1] + y + lift, prop[2]);
  stamp(15, y + 17 + lift, who === "medic" ? "..AAA/.AAAB/ABBBB/.BCC" : ".fff/ffft/.tt");
}

function eyes(stamp: Stamp, look: Direction, x: number, y: number, glasses: boolean, worried: boolean) {
  if (glasses) stamp(x - 1, y - 1, ".DDDDD..DDDDD/DDLLDDDDDLDDDD/D#####DD#####D/D#####DD#####D/D#####DD#####D/.DDDDD..DDDDD");
  for (const offset of [0, 7]) {
    const start = x + offset;
    stamp(start, y, "WWWWW/WWWWW/WWWWW/LWWWL");
    const pupil = look === "right" ? 3 : look === "left" ? 0 : offset ? 1 : 2;
    stamp(start + pupil, y + (look === "down" ? 1 : 0), look === "up" ? "#W/##" : look === "down" ? "W#/##/##" : "#W/##/##");
    if (worried) stamp(start, y - 1, offset ? "##..." : "...##");
  }
}

function face(stamp: Stamp, who: Actor, y: number, side: boolean, look: Direction, gown: boolean, open: boolean) {
  const x = side ? 1 : 0;
  stamp(3, y + 5, "..hhhhhhhhhhhhhh./.hhhhhhhhhhhhhhhh/.hhtttttttttttthh/.hhffffffffffffhh/tffftfffffffffffft/tctffffffffffffffc/.ttffccfffffffccft/..tffffffffffffft/...tffffffffffft/....ttffffffftt");
  const glasses = who === "regular" || who === "billing" || who === "student";
  if (who === "regular") stamp(5, y + 11, "HffHHHfffHHHffH/HfffHHHHHHHfffH/.HHHHHHHHHHHHH/..hHHHHHHHHHh/...hhhHHHHhhh");
  if (who === "fire") stamp(8 + x, y + 11, "..hhh.hhh/.hhhhhhhhh/hh..###..h");
  if (who === "flight") stamp(2, y + 7, "WWs.............WWs/Wms.............Wms/Wss.............Wss/Wss.............Wss/.ss.............ss");
  const [hx, hy, hat] = hats[who];
  stamp(hx, y + hy, hat);
  eyes(stamp, look, 6 + x, y + 8, glasses, gown);
  if (gown) {
    stamp(10 + x, y + 12, ".###/#QQQ#");
    stamp(3, y + 8, ".A./.A./AWA/BBB/.C");
  } else if (who === "medic") {
    stamp(8 + x, y + 12, open ? "##########/#WWWWWWW##/t#QQQQQQ#/ft#PRRR#t/.tt####t" : "#########/t#WWWWW#t/.t#####t");
  } else if (who === "regular") {
    if (open) stamp(9 + x, y + 12, "#######/#WWWWW#/##PPP##/.#####");
    else stamp(10 + x, y + 12, "#####/.#RR#/..##");
  } else if (who === "nurse" || who === "supervisor" || who === "billing") {
    stamp(10 + x, y + 12, "..####/##");
  } else if (who === "police" || who === "flight") {
    stamp(11 + x, y + 12, ".###/##");
  } else stamp(10 + x, y + 12, "....#/####");
}

function dog(stamp: Stamp, y: number, side: boolean, look: Direction, gown: boolean, beat: number) {
  const x = side ? 1 : 0;
  stamp(0, y + 12 + beat % 2, ".WW/WWf/Wfb/.fbb/..bbb/....bb");
  stamp(4, y + 13, gown ? ".LLWWLLWWLL/.WWWBWWBLWWL/WWLWWBBWWWWL/WWBWWBBWWBWL/LWWWBWWBWWWL/.LLLLLLLLLL" : ".bbbbbttttf/bbfffffWWWWW/bbffffWWWWWW/btffffWWWLLL/tfttttWWLLL/.ttttttLLL");
  stamp(3, y + 2, "..b..........hh/.bbb........hbbh/.bbbb......hbfhh/hbffbbfffffbbfhh/hbbbbbffffffbfbh/hhhbbbffffffffffh/hhhbbbffffffffffh/.hhbbbffffffffffh/.hhhbbfffWWWWfffh/.hhhbbffWWWWWWffh/..hhbffWWWWWWWWf/..bhbfWWWWWWWWW/....bbWWWWWWWW/.....ttWWWWWW");
  stamp(5, y + 15, gown ? ".WLLWWLLWWLLW/..WWBBWWWWWW/....BBWBB/.....L" : ".mmmmmmmmmmmmm/..sssssssssss/....mmmsm/.....m");
  eyes(stamp, look, 6 + x, y + 8, false, gown);
  stamp(9 + x, y + 12, "WW####WW/WWL##LWW/WW####WW/.##PP##/..PRR/..RR");
  if (gown) stamp(2, y + 9, ".A/ABA/.C");
}

function personSprite(stamp: Stamp, who: Actor, beat: number, side: boolean, mode: Pose, look: Direction) {
  const lift = beat % 2;
  const shoes = mode === "shoes";
  const gown = mode === "gown" || mode === "warning";
  const stride = beat === 0 ? 2 : beat === 2 ? -1 : 0;
  if (!shoes) stamp(7, 18, "sDDD..DDDs/DDDD..DDDD/DDDD..DDDD");
  shoe(stamp, 6 - stride - (beat === 1 ? 3 : 0), beat === 1 ? 17 : 19, shoes);
  shoe(stamp, 13 + stride + (beat === 3 ? 3 : 0), beat === 3 ? 18 : 19, shoes);
  if (shoes) {
    const [hx, hy, hat] = hats[who];
    stamp(hx, hy + 3 + lift, hat);
    stamp(1, 16 - lift, "LLL/..L/LL");
  } else if (who === "dog") {
    dog(stamp, lift, side, look, gown, beat);
  } else {
    uniform(stamp, who, lift, gown, beat);
    face(stamp, who, lift, side, look, gown, mode === "gulp" || (who === "medic" && lift === 1));
  }
}

function steam(stamp: Stamp, x: number, y: number, beat: number) {
  for (let n = 0; n < 3; n++) {
    stamp(x + n * 4, y + (n + beat) % 2, (beat + n) % 2 ? ".W/W/.L" : "W/.W/L");
  }
}

// Order follows the shift menu. Index 8 is the recurring hot coffee.
function itemSprite(stamp: Stamp, index: number, beat: number) {
  if (index === 8) {
    steam(stamp, 7, 0, beat);
    stamp(4, 4, "..WWWWWWWWWWWW/.WLLLLLLLLLLLLW/WWWWWWWWWWWWWWWW/NNNNNNNNNNNNNNNN/.LWWWWWWWWWWWNL/.LWWWWWWWWWWWNL/.YllYYYYYYYYYZZ/.YlYYYQQQYYYYZZ/.YlYYQQYQQYYYZZ/..YYQQYQQQYYYZ/..YYQQYQQYYYYZ/..YYYQQQYYYYYZ/..ZZZZZZZZZZZZ/..LWWWWWWWWWNL/...LWWWWWWWNL/...LWWWWWWWNL/...LLLLLLLLLL");
  } else if (index === 7) {
    steam(stamp, 7, 3, beat);
    stamp(1, 8, ".............G/.GYG....llllllGGG/.GGYK.lllYYYmmGGKG/..GGKllYZZZZmmKKGKYZZ/.WWGYlYZQQQQQmmWWYZZLW/WWLLYlYZQQQQQQmmLLLWWW/WWLLYYZQQQQRRQmmLLWWWL/.WWLLZZmmmmmmmmLLWWWN/..WWWWWWWWWWWWWWWWWN/...LLLLLLLLLLLLLLLN/.....NNNNNNNNNNNN");
  } else if (index === 1) {
    stamp(2, 2, "...........GGYGG/.........llRRYGll/........llZRQQKYY/.......llYYRYYKZYZ/......llYZZGZYYYYZ/.....llYYYYYYYYYZ/....WWYYZYZYZZYYZ/...WLLWYYYYYYZZZ/..WWNLLWYYZYZZZ/.WLLNNLLWYYZZZ/WWLNNLLNLWZZZ/LLLNLWLLNNWZ/LWLLWLNLNNN/.LLWLLWNLN/..NNLNNLN/...NNLLN");
  } else {
    stamp(6, 2, "NLLLNNNNNLLN/WWLLWWWWLLWW/.NNNNNNNNNN/.lmmmmmmmms/llmmmmmmmmss/lWmmmmmmmmss/lWmmmmmmmmss/lWmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/llmmmmmmmmss/.mmmmmmmmss/.ssssssssss/WLLLLLLLLLLL/NNNNNNNNNNNN");
    if (index === 0) {
      stamp(12, 0, "...RRRR/...WW/..RR/..WW/..RR/..WW");
      stamp(6, 9, "......WWWWWW/....WWWWWWLL/..WWWWWWLLmm/WWWWWWLLmmmm/WWWWLLmmmmss/LLLmmmmmmmss");
    } else if (index === 3) {
      stamp(8, 8, "..AAA/.AA.AA/AA...AA/AA...AA/AA...AA/.AA.AA/..AAA");
    } else if (index === 5) {
      stamp(8, 8, "WW.WW.WW/WW.WW.WW/WW.WW.WW/YY.YY.YY/YY.YY.YY/ZZ.ZZ.ZZ");
    } else if (index === 6) {
      stamp(6, 7, "ZZZZ......N/.Z...NNNNN/..NNN...ZZ/NN...ZZZ...N/..ZZ..Z.NNN/....NNNN/NNNN......Z/........ZZZ");
    } else {
      stamp(8, 7, index === 4 ? ".DDD.DDD/DDDDDDDD/DDYYYYDD/.DDYYDD/..DDDD/...DD" : "....WWYY/...WWYY/..WWYY/.WWYYYYY/WWYYYYY/...WYY/..WYY/.WY");
    }
  }
}

// Rasterize a pose only when first encountered. Each cell has its own
// transparent gutter. The bounded sheet is shared by the maze and skits.
const side = 24;
const pitch = side + 2;
const cols = 32;
const capacity = 512;
const slots = new Map<string, number>();
let sheet: CanvasRenderingContext2D | undefined;

function drawSprite(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, size: number, flip: boolean,
                    paint: (stamp: Stamp) => void, palette: Palette) {
  if (!sheet) {
    const canvas = document.createElement("canvas");
    canvas.width = cols * pitch;
    canvas.height = (capacity / cols) * pitch;
    sheet = canvas.getContext("2d")!;
  }
  let slot = slots.get(key);
  if (slot === undefined) {
    slot = slots.size;
    if (slot >= capacity) {
      const first = slots.keys().next().value!;
      slot = slots.get(first)!;
      slots.delete(first);
    }
    const cx = slot % cols * pitch + 1;
    const cy = Math.floor(slot / cols) * pitch + 1;
    sheet.clearRect(cx, cy, side, side);
    const grid = new Array<string>(side * side);
    paint((x0, y0, pixels) => {
      let col = x0, row = y0;
      for (const char of pixels) {
        if (char === "/") {
          col = x0;
          row++;
        } else {
          if (char !== "." && col >= 0 && col < side && row >= 0 && row < side) {
            grid[row * side + col] = palette[char];
          }
          col++;
        }
      }
    });
    for (let i = 0; i < grid.length; i++) {
      const px = i % side;
      const py = Math.floor(i / side);
      // A single dark outline follows the union of every moving part.
      if (!grid[i] && !(px && grid[i - 1]) && !(px < side - 1 && grid[i + 1]) && !grid[i - side] && !grid[i + side]) continue;
      sheet.fillStyle = grid[i] || ink["#"];
      sheet.fillRect(cx + px, cy + py, 1, 1);
    }
    slots.set(key, slot);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(sheet.canvas, slot % cols * pitch + 1, Math.floor(slot / cols) * pitch + 1,
    side, side, -size / 2, -size / 2, size, size);
  ctx.restore();
}

export function drawPerson(ctx: CanvasRenderingContext2D, who: Actor, x: number, y: number, size: number,
                           frame: number, direction: Direction, mode: Pose = "normal", look: Direction = direction) {
  const flip = direction === "left";
  const gaze = flip && look === "right" ? "left" : flip && look === "left" ? "right" : look;
  const profile = flip || direction === "right";
  const beat = Math.floor(frame / (mode === "shoes" ? 3 : 5)) % 4;
  const key = [who, mode, beat, profile, gaze].join("-");
  const [f, t, c, h, H] = portraits[who];
  const palette = { ...ink, ...cloth[colors[who]], f, t, c, h, H, b: H };
  if (mode === "warning") {
    palette.L = "#ffdd7b";
    palette.B = "#eb7839";
  }
  drawSprite(ctx, key, x, y, size, flip, stamp => personSprite(stamp, who, beat, profile, mode, gaze), palette);
}

const itemColors = [coral, tangerine, violet, sea, sea, coral, tangerine, tangerine, gold];
export function drawItem(ctx: CanvasRenderingContext2D, index: number, x: number, y: number, size: number, frame = 0) {
  const beat = index >= 7 ? Math.floor(frame / 18) % 2 : 0;
  const palette: Palette = { ...ink, ...cloth[itemColors[index]] };
  if (index === 3) Object.assign(palette, { l: "#61728c", m: "#263454", s: "#1c243e" });
  drawSprite(ctx, `item-${index}-${beat}`, x, y, size, false, stamp => itemSprite(stamp, index, beat), palette);
}
