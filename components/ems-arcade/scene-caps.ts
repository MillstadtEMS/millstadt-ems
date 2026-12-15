import { sceneText } from "./copy";
import type { Ink } from "./scene-ink";

// Measured in the existing artwork's own coordinate system. The curve
// follows the hairline. x/y locate the crown at the middle of the brow.
type Fit = [x: number, y: number, width: number, height: number, tilt: number, mask: string];

const portraits: Record<number, Fit> = {
  0: [318, 74, 160, 64, -0.24, "M200 0H417V103L388 102Q363 55 330 63Q281 64 249 151H200Z"],
  1: [334, 81, 165, 70, -0.19, "M180 0H425V116L410 107Q373 48 325 73Q279 94 274 156Q281 203 239 203H180Z"],
  3: [224, 65, 158, 60, 0.1, "M132 0H372V155H307L295 122Q275 57 221 54Q178 55 148 106H132Z"],
  5: [
    263,
    68,
    142,
    61,
    -0.18,
    "M125 0H340V88L329 85Q302 44 257 62Q221 72 217 139H201L204 194H135L138 118H125Z",
  ],
  6: [244, 73, 154, 66, 0.19, "M148 0H393V170H345L314 118Q262 53 207 64Q177 71 173 99H148Z"],
  8: [
    244,
    97,
    210,
    86,
    0.13,
    "M68 0H376V151L345 149Q317 89 257 86Q194 82 147 113L108 152L102 161L100 145Q98 138 89 139L79 130Q73 124 65 125L60 122Z",
  ],
  9: [220, 92, 208, 81, 0.05, "M83 0H414V206L355 206L328 193L320 150Q271 64 193 83Q147 92 123 150H83Z"],
};
const flying: Record<number, Fit> = {
  0: [238, 139, 87, 43, -0.15, "M197 88H276L281 145Q267 127 240 135Q211 139 202 179L191 184L193 119Z"],
  1: [289, 133, 90, 48, -0.15, "M244 81H354V152H334Q322 117 292 125Q259 131 252 171L246 176L241 110Z"],
  3: [224, 104, 80, 43, 0.06, "M185 62H263L264 114L262 134L260 142Q249 96 221 97Q200 97 183 126Z"],
  5: [
    267,
    143,
    124,
    62,
    -0.2,
    "M184 80H343V161L320 151Q303 115 262 137Q230 152 224 197L220 205L201 188L189 188L181 170Z",
  ],
  6: [204, 111, 83, 41, -0.05, "M167 68H242L246 129Q233 107 202 109Q173 107 167 157L163 155L164 102Z"],
};

function erase(a: Ink, shape: string) {
  a.c.save();
  a.c.globalCompositeOperation = "destination-out";
  a.path(shape, a.p.black);
  a.c.restore();
}

function cap(a: Ink, [x, y, width, height, tilt, mask]: Fit) {
  const c = a.c,
    p = a.p;
  erase(a, mask);
  a.push(x, y, 1, tilt);
  c.scale(width / 100, height / 44);
  const cloth = c.createRadialGradient(-12, -29, 3, -5, -18, 56);
  cloth.addColorStop(0, p.steel);
  cloth.addColorStop(0.35, p.blueLow);
  cloth.addColorStop(0.76, p.navy);
  cloth.addColorStop(1, p.dark);
  a.path("M-48 23Q-54 -36 -17 -40Q12 -49 37 -31Q53 -18 48 19C36 3 -29 -9 -48 23Z", cloth, p.dark, 1.6);
  a.path("M-39 8Q-43 -31 -5 -42M-4 -42Q36 -39 39 8", undefined, p.dark, 1.25);
  a.path("M-37 7Q-41 -30 -5 -41M-4 -41Q35 -38 37 7", undefined, p.steel + "99", 0.85);
  a.oval(-5, -41.5, 5, 1.7, p.navy, p.dark, 0.8);
  for (const side of [-1, 1]) {
    a.oval(side * 31, -21, 1.8, 1.5, p.dark, p.steel, 0.65);
  }
  a.label(sceneText.bay, 0, -16, 18, p.lemon, 52);
  const visor = c.createLinearGradient(0, -4, 1, 15);
  visor.addColorStop(0, p.steel);
  visor.addColorStop(0.35, p.navy);
  visor.addColorStop(1, p.black);
  a.path("M-44 15Q-38 -7 2 -6Q44 -3 49 15Q8 5 -44 15Z", visor, p.dark, 1.7);
  a.path("M-41 12Q1 1 46 12", undefined, p.gold, 1.65);
  a.pop();
}

// The hanging poses share the old page's string of lights. Keep the raised
// hands and their wristbands in the arcade, without carrying the string.
function arms(a: Ink, i: number, img: HTMLImageElement) {
  const c = a.c;
  if (i === 0) {
    erase(
      a,
      "M0 0H477V85H301L299 56L300 39L298 30L291 25L280 24L270 26L267 33L261 37L262 51L275 63L277 85H191L194 61L208 49L208 36L203 31L203 28L198 24L181 25L170 30L168 43L172 68L172 85H0Z",
    );
    a.path("M169 36L175 41L169 44ZM296 37L300 35V44L293 42Z", a.p.cocoa);
  } else if (i === 1) {
    erase(
      a,
      "M0 0H477V78H239L243 60L259 46L260 30L256 28L256 21L241 15L230 18L219 22L215 36L219 53L215 78H0Z",
    );
    a.path("M216 31L222 35L222 39L215 40Z", a.p.cocoa);
  } else if (i === 3) {
    // Complete the second raised hand with a mirrored crop of the first.
    const hand = new Path2D("M248 33L248 21L254 14L263 13L276 16L281 23L280 34L276 43L258 45Z");
    c.save();
    c.translate(174, 50);
    c.rotate(0.15);
    c.scale(-1, 1);
    c.translate(-267, -45);
    c.clip(hand);
    c.drawImage(img, 0, 0);
    c.restore();
    erase(a, "M231 18H248V33H231ZM281 17L300 17V35H281Z");
    for (const x of [165, 278]) a.oval(x, 27, 2.7, 3.3, a.p.cocoa);
  }
}

function pouch(a: Ink) {
  const p = a.p;
  erase(a, "M328 429L357 413H411L441 434V542H359L334 489Z");
  a.push(377, 468, 1, -0.19);
  const fabric = a.c.createLinearGradient(-52, -40, 48, 40);
  fabric.addColorStop(0, p.steel);
  fabric.addColorStop(0.34, p.navy);
  fabric.addColorStop(1, p.black);
  a.path("M-34 -31L-7 -55H17L36 -29", undefined, p.dark, 9);
  a.path("M-34 -31L-7 -55H17L36 -29", undefined, p.steel, 2);
  a.rect(-53, -39, 107, 93, fabric, 17, p.dark, 3);
  a.rect(-43, -18, 86, 60, p.navy, 10, p.dark, 2);
  a.rect(-43, 9, 86, 12, p.gold, 1);
  a.rect(-43, 12, 86, 5, p.white, 1);
  a.line(-38, -10, 38, -10, p.slate, 4);
  a.line(29, -10, 25, 0, p.grey, 5);
  a.pop();
}

// Called once per image on a fresh, full-size tile. Nothing here changes
// the source WebPs or the crew artwork used elsewhere on the website.
export function drawUniform(a: Ink, index: number, img: HTMLImageElement, flight: boolean) {
  a.c.drawImage(img, 0, 0);
  if (flight) arms(a, index, img);
  if (a.p.winter) return;
  const fit = (flight ? flying : portraits)[index];
  if (fit) cap(a, fit);
  if (flight) {
    // Continue the raised forearm behind the old hat trim.
    const sleeves: Record<number, [number, string]> = {
      0: [12, "M181 122H194L195 153L194 183L184 186L169 182L167 165L180 157Z"],
      1: [7, "M234 115H244L247 152L249 176L230 180L218 171L221 150L233 146Z"],
      3: [-8, "M264 85H275L284 131L274 138L264 136Z"],
      6: [5, "M152 96H165L167 156L157 159L144 155L143 143L152 132Z"],
    };
    const arm = sleeves[index];
    if (arm) {
      const c = a.c;
      c.save();
      c.clip(new Path2D(arm[1]));
      c.translate(arm[0], -18);
      c.scale(1, 1.7);
      c.drawImage(img, 0, 0);
      c.restore();
    }
    if (index === 5) {
      erase(a, "M179 180L195 174L210 192L203 206L183 218L168 205Z");
      a.path("M162 177L181 174L201 202L181 220L161 194Z", a.p.skin[1]);
      a.path("M173 222L201 199L217 228Z", a.p.navy);
    }
  }
  if (!flight && index === 0) {
    erase(
      a,
      "M0 0H196V175L123 155L94 115L53 123L22 147L99 195L83 304L92 374L164 422L200 482H0ZM661 0H452V257L493 177L558 122L645 143L565 214L557 379L495 449H661Z",
    );
  }
  if (flight && index === 1) pouch(a);
  if (flight && index === 4) {
    erase(a, "M95 166L126 178L147 194L165 203V242H95ZM374 209L396 189L408 166L446 165V242H382Z");
  }
}
