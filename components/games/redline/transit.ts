// M3925, passenger side. The large Star of Life spans the sliding-door rail.
type Context = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ink = "#090e1c",
  navy = "#0c1b4a",
  gold = "#efbf58",
  white = "#ffffff";
const flashers = [
  [138, 63],
  [693, 65],
  [984, 243],
];

function plate(width: number, height: number, draw: (ctx: Context) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d")!;
  c.lineJoin = c.lineCap = "round";
  draw(c);
  return canvas;
}

function tools(c: Context) {
  function paint(p: Path2D, fill: Paint | null, w: number, col: Paint) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke(p);
    }
  }
  function path(d: string, fill: Paint | null, w = 0, col: Paint = ink) {
    paint(new Path2D(d), fill, w, col);
  }
  function line(d: string, w: number, col: Paint = ink) {
    path(d, null, w, col);
  }
  function box(x: number, y: number, w: number, h: number, r: number, f: Paint, s = 0, edge: Paint = ink) {
    const p = new Path2D();
    if (p.roundRect) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
    paint(p, f, s, edge);
  }
  function dot(x: number, y: number, r: number, f: Paint, s = 0, edge: Paint = ink) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    paint(p, f, s, edge);
  }
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function chrome(y: number, h: number) {
    return grad(y, h, "#e6f7ff", "#a8bad5", white, "#8692ac", "#38415c", "#131b31", "#93a3b7", "#f1f7ff");
  }
  return { path, line, box, dot, grad, chrome };
}

function body(c: Context) {
  const { path, line, box, dot, grad, chrome } = tools(c);
  const whitePaint = grad(
    10,
    360,
    "#f5f8ff",
    "#e1e8f1",
    "#f8fbff",
    "#f0f2fa",
    "#fff",
    "#dbe4ed",
    "#f4f9ff",
    "#c6d0e3",
    "#eef2fb",
  );
  const dark = grad(286, 85, "#495568", "#343d50", "#232a3b", "#10131f");
  const amber = grad(57, 21, "#ffb9a1", "#ff1e39", "#9d0525");
  const glass = grad(57, 165, "#2f455d", "#111c31", "#081222", "#030b1b");
  // Boxless unibody, long wheelbase with an extended rear overhang.
  box(44, 297, 973, 74, 18, ink);
  box(346, 346, 510, 31, 7, "#202437", 3);
  box(478, 361, 364, 19, 4, chrome(361, 19), 3);
  for (let x = 486; x < 836; x += 9) line("M" + x + " 368l4 -3", 2.4, "#21304d");
  const shell =
    "M33 345L39 90Q39 39 55 26Q70 13 125 13H702Q782 12 815 59L946 198L1030 221Q1061 229 1073 270L1083 318L1064 351L379 363H88Q35 363 33 345Z";
  path(shell, whitePaint, 6);
  c.save();
  c.clip(new Path2D(shell));
  line("M37 38H733Q772 38 801 62M49 54H755", 3, "#c0cada");
  line("M58 30H728Q785 30 810 67", 5, white);
  line("M39 216H714M400 304H833", 4, "#c1cadd");
  line("M36 211H716M399 298H840", 5, white);
  path("M38 94L490 86V151H40Z", "#ced8e427");
  box(491, 78, 244, 126, 10, glass, 4);
  path("M499 81H668L615 117H495Z M677 81H699L656 117H632Z", "#8edcff1c");
  // Two gold edges around the continuous navy lightning stripe.
  const bolt = "M217 134H712L629 222H983L999 272H497L582 186H217Z";
  path(bolt, gold, 4);
  path("M217 144H688L605 232H975L984 262H522L606 176H217Z", navy, 1);
  path("M594 236H732V249H580Z M748 236H953L960 246H740Z", "#43507b6b");
  // Oversized rear graphic, cropped along the rear doors and sill.
  const star =
    "M110 19H225V94L305 48L363 147L284 193L363 239L305 338L225 291V337H110V291L25 341L-32 240L50 193L-32 145L25 46L110 94Z";
  path(star, gold, 3);
  path(
    "M120 29H215V111L301 62L349 143L263 193L349 242L301 324L215 274V327H120V274L28 327L-17 243L69 193L-17 140L29 60L120 111Z",
    navy,
    2,
  );
  path("M38 82L106 121L108 112L42 76Z M219 119L301 71L318 100L219 157Z", "#35487777");
  path("M157 50Q167 41 177 50L170 337Q167 351 163 337Z", grad(46, 300, white, "#c4cfdb", white), 2, "#1c2b54");
  path(
    "M181 91Q140 56 135 99C127 153 218 147 186 178C148 219 140 230 166 249C188 265 176 278 160 295Q141 313 168 329Q151 311 168 301C203 276 184 253 169 243Q149 228 182 202C249 142 134 134 146 100Q148 93 157 97Q184 104 181 91Z",
    white,
    2,
    "#304062",
  );
  line("M177 60L175 120M172 150L170 189M168 220V240M167 279V296", 9, "#f4f7ff");
  dot(176, 92, 2.1, navy);
  // Actual lettering is blocky, gold with a heavy dark outline.
  function type(t: string, x: number, y: number, size: number, width: number, color: string, stroke: number) {
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.font = "900 " + size + "px Arial Black, Arial, sans-serif";
    c.fillStyle = color;
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.strokeText(t, x, y, width);
    c.fillText(t, x, y, width);
  }
  type("MILLSTADT", 488, 126, 39, 238, gold, 5);
  type("AMBULANCE", 482, 172, 35, 265, gold, 2);
  type("3925", 864, 257, 29, 81, gold, 2);
  type("3925", 1030, 298, 18, 55, navy, 0.4);
  // Door seals, body creases, track, locks and handles.
  line("M47 77H731 M49 278H443 M484 278H864", 2, "#ffffff77");
  line("M487 18V347 M739 62L751 351 M905 200L911 288 M87 20L78 336", 1.8, "#121c3ba8");
  line("M489 20V347 M741 66L753 348", 1.3, "#ffffff99");
  box(139, 215, 347, 13, 5, chrome(215, 13), 2);
  for (const x of [704, 774]) {
    box(x - 23, 215, 47, 10, 5, ink, 2);
    box(x - 11, 211, 30, 8, 4, grad(211, 7, "#485265", "#20263e"), 1);
  }
  dot(820, 266, 3.9, "#becbd7", 1.7);
  // The driver's dark profile sits behind the windshield reflection.
  const window =
    "M756 94Q756 84 772 84H798Q811 84 829 103L918 207Q923 212 912 212H867Q808 205 775 182Q762 171 760 149Z";
  path(window, grad(82, 132, "#182944", "#416885", "#234561", "#0f263c"), 7);
  c.save();
  c.clip(new Path2D(window));
  path(
    "M749 177L765 132L781 145L788 169L805 158Q793 148 795 131C795 112 824 110 827 131L835 140L827 144Q829 155 820 156L825 171L865 183L876 200L842 198L806 184L801 203Z",
    "#0a1425d1",
  );
  line("M862 167L841 201M851 187L885 208", 5, ink);
  path("M737 144L804 80H832L750 168Z M768 177L834 104L841 113L781 186Z M807 195L861 140L872 157L828 206Z", "#d7feff31");
  line("M776 91H794Q811 91 826 107", 2.3, "#d8fbff");
  c.restore();
  path("M796 57L824 71L950 200L928 206L889 160Z", "#242d42", 3);
  line("M812 65L944 196L1038 225", 3, "#e0f4ff");
  line("M825 83L931 191", 2.5, "#7eb0ce");
  path("M751 28Q780 30 794 40L814 59L778 49Z", amber, 2);
  // Grey plastic lower quarter panels and wheel flares.
  path("M28 299L835 289L889 286L995 299L1088 303V358L1010 356L967 336L27 345Z", dark, 2);
  line("M32 303L836 293M999 303L1065 306", 2, "#919db0");
  line("M487 299V352M750 295V343", 2, ink);
  line("M60 353H845", 3, "#fff");
  for (const x of [277, 925]) {
    const arch = "M" + (x - 77) + " 358a77 77 0 0 1 154 0";
    path(arch + "v26h-154Z", ink, 8);
    line(arch, 13, "#2f3747");
    line(arch, 6, "#101522");
    line("M" + (x - 76) + " 323q30 -65 106 -43", 3, "#a3adbe");
  }
  c.restore();
  // Mirror, wraparound lights, rear step and two-level bumper.
  line("M906 209L893 187M883 202L900 203", 9);
  box(872, 153, 38, 59, 7, grad(153, 59, "#526275", "#212d3e", "#080f20"), 4);
  line("M878 163Q878 158 884 158H899", 2, "#b5cbe3");
  box(876, 190, 30, 7, 2, chrome(189, 9));
  box(27, 197, 31, 133, 9, grad(198, 135, "#ee182a", "#c30013", "#720519", "#bd0920", "#fb252b"), 4);
  path("M32 255L52 234V283L32 292Z", chrome(241, 42), 2);
  line("M32 210V239M32 302V318", 3, "#ffab93");
  box(17, 329, 70, 29, 7, dark, 4);
  box(2, 353, 82, 18, 5, chrome(353, 18), 3);
  box(55, 361, 33, 8, 3, "#bc0b1d", 1);
  box(243, 250, 32, 15, 4, amber, 2);
  path("M990 224L1040 234Q1061 242 1067 265L1011 270Z", chrome(224, 48), 3);
  path("M994 230L1008 238L1019 263L1010 267Z", "#ff9b0c");
  path("M1014 236L1044 244L1060 260L1027 263Z", "#fff9d6", 2);
  line("M1028 246L1042 250", 4, white);
  path("M1066 257Q1083 275 1083 306H1069Z", chrome(257, 49), 3);
  path("M1000 302L1083 304L1089 326L1071 352L1006 357Z", dark, 4);
  dot(1054, 326, 15, chrome(310, 31), 2);
  dot(1054, 326, 11, "#12172b");
  dot(1054, 326, 7, "#e7eff6");
  line("M1022 348L1069 345", 3, "#929eb9");
  for (const [x, y] of [[635, 65], ...flashers]) {
    const clear = x === 635;
    box(x - 23, y - 15, 46, 30, 6, chrome(y - 15, 30), 3);
    box(x - 19, y - 11, 38, 22, 4, clear ? "#b7d1e0" : x === 693 ? "#195cc7" : "#d90c22", 1.6);
    for (let i = -12; i <= 12; i += 8) dot(x + i, y, 2.7, clear ? "#f7ffff" : "#fff7db");
    line("M" + (x - 15) + " " + (y - 8) + "h29", 2, "#fff9");
  }
}

function wheel(c: Context) {
  c.translate(72, 72);
  const { dot, line, path, grad } = tools(c);
  dot(0, 0, 63, grad(-66, 132, "#2f3b4a", "#101728", "#080b14"), 5);
  dot(0, 0, 58, "#161a28", 2, "#41485c");
  dot(0, 0, 49, "#0d1323", 2);
  for (let i = 0; i < 30; i++) {
    c.rotate(Math.PI / 15);
    line("M-3 -61L4 -63", 2.8);
  }
  dot(0, 0, 43, grad(-43, 86, "#e9faff", "#b3c1d2", "#dae2e8", "#8e99b2"), 3);
  dot(0, 0, 38, "#485066", 2, white);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    path("M-7 -39L5 -39Q5 -31 14 -19L7 -7L-7 -14Z", "#ced9eb", 1.5, "#697184");
    line("M-6 -35L-6 -18", 2, "#fafbff");
    path("M10 -36Q18 -37 21 -30L15 -23Z", ink);
  }
  dot(0, 0, 18, "#a3adc1", 3, white);
  for (let i = 0; i < 5; i++) {
    c.rotate((Math.PI * 2) / 5);
    dot(0, -13, 2.5, "#162238", 1, white);
  }
  dot(0, 0, 8, "#1a3d7c", 1.5, white);
}

let shell: HTMLCanvasElement | undefined, rim: HTMLCanvasElement | undefined;
export function transit(c: Context, rotation: number, time: number, lights: boolean, tilt: number) {
  shell ??= plate(1100, 388, body);
  rim ??= plate(144, 144, wheel);
  c.save();
  c.fillStyle = "#050822c0";
  c.beginPath();
  c.ellipse(550, -12, 545, 23, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(420, -66);
  c.rotate(tilt);
  c.translate(-420, -360);
  c.drawImage(shell, 0, 0);
  if (lights) {
    const alpha = c.globalAlpha;
    for (const [i, [x, y]] of flashers.entries()) {
      const pulse = Math.sin(time * 8.6 + i * Math.PI);
      if (pulse <= 0) continue;
      c.globalAlpha = alpha * pulse;
      const beam = c.createRadialGradient(x, y, 2, x, y, 71);
      beam.addColorStop(0, white);
      beam.addColorStop(0.21, i % 2 ? "#58c9ff" : "#ff623f");
      beam.addColorStop(1, i % 2 ? "#0088ff00" : "#ff163000");
      c.fillStyle = beam;
      c.fillRect(x - 71, y - 71, 142, 142);
      c.fillStyle = white;
      c.fillRect(x - 16, y - 4, 32, 8);
    }
  }
  c.restore();
  for (const x of [277, 925]) {
    c.save();
    c.translate(x, -66);
    c.rotate(rotation);
    c.drawImage(rim, -72, -72);
    c.restore();
    c.strokeStyle = "#ffffffb3";
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, -66, 41, 3.6, 5.2);
    c.stroke();
  }
  c.restore();
}
