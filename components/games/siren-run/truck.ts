// M3935, passenger side. The illustration uses a 200-unit/metre grid, with
// separate moving axles so suspension travel and tire spin match the simulation.
type Context = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ink = "#0a1223";
const white = "#fff";
const arch = "M113 353 Q135 264 224 264 Q337 264 361 349 M727 352 Q751 267 864 267 Q977 267 1001 352";
const fenderGlint = "M126 318 Q159 251 251 267 M740 321 Q782 251 891 270";

function painter(c: Context) {
  c.lineJoin = c.lineCap = "round";

  function tint(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function draw(p: Path2D, fill: Paint | null, width: number, edge: Paint) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke(p);
    }
  }

  function shape(d: string, fill: Paint | null, width = 0, edge: Paint = ink) {
    draw(new Path2D(d), fill, width, edge);
  }

  function line(d: string, width = 3, edge: Paint = ink) {
    shape(d, null, width, edge);
  }

  function box(x: number, y: number, w: number, h: number, r: number, fill: Paint, width = 0, edge: Paint = ink) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    draw(p, fill, width, edge);
  }

  function disc(x: number, y: number, r: number, fill: Paint, width = 0, edge: Paint = ink) {
    const p = new Path2D();
    p.arc(x, y, r, 0, 2 * Math.PI);
    draw(p, fill, width, edge);
  }

  function label(text: string, x: number, y: number, size: number, w: number, fill: Paint, width = 0, edge = ink) {
    c.font = `bold ${size}px Arial, sans-serif`;
    c.textAlign = "center";
    if (width) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.strokeText(text, x, y, w);
    }
    c.fillStyle = fill;
    c.fillText(text, x, y, w);
  }

  const chrome = (y: number, h: number) =>
    tint(y, h, "#fbfdff", "#a0c5de", "#fff", "#56708c", "#263753", "#c2d9ef", "#71859d");
  return { shape, line, box, disc, tint, chrome, label };
}

function medic(c: Context) {
  const { shape, line, tint, label } = painter(c);
  const skin = tint(132, 75, "#ffdd98", "#ffb570", "#de7750");
  // Seat, uniform, collar, shoulder belt.
  shape("M590 245 V161 Q590 144 612 149 L660 235Z", "#1a2743", 5);
  shape("M600 245 Q603 201 646 188 L684 194 L729 243Z", "#3865a0", 6);
  shape("M627 201 L637 182 L681 200 L667 220Z", "#152e58", 4);
  line("M600 184 L652 237", 13);
  line("M600 181 L650 230", 3, "#8aa1bd");
  shape("M647 174 L695 173 L683 206 Q652 202 645 192Z", "#d57650", 4);
  // Profile, ear and hair.
  shape(
    "M632 157 Q635 115 685 120 Q714 122 711 166 L722 173 Q726 181 710 180 Q712 210 682 203 Q659 201 649 183Z",
    skin,
    5,
  );
  shape("M625 147 Q619 174 638 188 L635 177 L650 183 L651 156 L672 145Z", "#523233", 5);
  shape("M655 166 C644 154 636 167 644 177 Q650 183 657 178", "#ffb270", 4);
  line("M647 170 Q652 168 652 174", 3, "#bf5836");
  shape("M683 182 Q698 187 710 184 Q701 202 683 182", white, 3);
  // Mirrored sunglasses and embroidered cap.
  line("M652 158 L710 156", 7);
  shape(
    "M671 153 Q679 149 710 152 L707 167 Q705 177 688 173 Q675 172 671 153Z",
    tint(151, 21, "#39d9ff", "#1766ac", "#13264d"),
    5,
  );
  shape("M678 155 L691 154 L682 165 Z M695 154 H700 L689 168 H685Z", "#ceffff");
  shape("M619 147 Q627 99 678 108 Q698 108 711 139 Q657 152 619 147Z", tint(108, 46, "#4675af", "#10223f"), 5);
  line("M626 139 Q629 116 664 112", 3, "#8ddcff");
  shape("M659 144 Q707 131 731 137 Q741 143 706 146 L657 148Z", "#1a324b", 4);
  line("M687 139 L726 137", 2, "#ffe73f");
  label("EMS", 683, 132, 15, 32, white);
  line("M738 206 L766 237", 10);
  shape("M669 232 L714 213 Q716 197 730 199 Q741 197 745 210 Q750 219 730 222 L719 238Z", skin, 4);
}

function body(c: Context, logo?: HTMLImageElement, decals?: HTMLImageElement) {
  const { shape, line, box, tint, chrome, label } = painter(c);
  const yellow = tint(224, 147, "#ffff83", "#fff808", "#ffea00", "#e99f00");
  const graphite = tint(23, 214, "#65768a", "#3b485b", "#30394c", "#1a2539");
  const glass = tint(106, 119, "#183350", "#2d719a", "#76d0fa");
  const stripe = "#ffffff33";
  const red = tint(12, 14, "#ff8174", "#ff1526", "#a90325");

  // Frame rails, bumper shadows and steel kick plate.
  box(40, 302, 988, 88, 24, ink, 7);
  box(330, 365, 443, 45, 9, "#233049", 6);
  line("M370 390 H695", 6, "#687a8d");
  box(485, 391, 149, 28, 10, "#111829", 4);
  line("M500 397 H615", 4, "#3a4d6a");
  for (const x of [506, 608]) box(x, 392, 9, 26, 2, "#384865", 3);
  for (let x = 407; x < 466; x += 20) box(x, 376, 7, 7, 3, "#b7cbde");
  box(0, 344, 108, 42, 5, chrome(344, 42), 8);
  box(28, 379, 57, 21, 8, "#26415a", 6);
  box(33, 383, 39, 13, 6, ink);
  box(10, 350, 42, 14, 5, "#fa2934", 3);
  box(555, 354, 181, 33, 6, chrome(354, 33), 6);
  for (let x = 570; x < 715; x += 15) line(`M${x} 365 l6 -5`, 3, "#66749a");

  // The box module and its reflective diagonal stripe.
  box(9, 6, 544, 351, 13, yellow, 10);
  shape("M15 27 L177 191 H548 V242 H168 L15 78Z", ink);
  shape("M15 35 V23 Q15 11 24 11 H538 Q547 11 547 24 V209 H177Z", graphite);
  line("M15 65 L172 233 H546", 4, "#777e8f");
  shape("M19 28 H341 L296 33 H24Z M160 189 L235 207 H178Z", "#bddaf623");
  line("M19 86 L165 249 H546", 3, "#fffca7");
  shape("M20 14 H273 L119 166 L19 44Z M309 14 H346 L136 186 L121 167Z", "#ffffff11");
  shape("M16 38 H546 V23 H19Z", "#1c2a4166");
  box(12, 6, 538, 18, 7, chrome(6, 19), 5);
  box(8, 19, 11, 325, 3, chrome(10, 353), 3);
  box(533, 19, 18, 334, 3, chrome(10, 378), 3);
  box(17, 338, 531, 18, 3, chrome(338, 18), 4);
  for (const x of [33, 261, 285, 309, 523]) box(x - 8, 8, 16, 11, 4, red, 3);
  for (const y of [80, 259, 299]) box(3, y, 14, 36, 4, tint(y, 35, "#ff8482", "#df132b"), 4);
  // Rectified texture samples from M3935 passenger-side photos IMG_3889
  // (tower), IMG_3804 (cab emblem, Star of Life) and IMG_3806 (door lettering).
  line("M86 62 V176", 3, "#2e3644");
  line("M88 62 V176", 2, "#acb6c4");
  if (decals) c.drawImage(decals, 0, 0, 224, 464, 18, 150, 85, 189);

  // Side entry has a single square tinted window above the latch and lettering.
  box(307, 28, 118, 307, 3, "#0c13230c", 2, "#0e1728aa");
  box(434, 78, 92, 258, 4, "#0c132307", 3, "#0e1728aa");
  line("M310 32 V293 M438 82 V332", 2, stripe);
  box(315, 98, 101, 101, 6, tint(98, 101, "#3d5672", "#162338", "#080f1c"), 4);
  shape("M317 151 L381 100 H412 L317 179 Z M324 196 L414 123 V134 L339 196 Z", "#ffffff16");
  for (const x of [424, 525]) {
    for (const y of [91, 180, 292]) box(x, y, 8, 25, 3, chrome(y, 25), 2);
  }
  for (const x of [326, 452]) box(x - 6, 211, 13, 25, 4, chrome(211, 25), 3);
  if (decals) {
    c.drawImage(decals, 464, 0, 176, 176, 440, 103, 80, 80);
    c.drawImage(decals, 224, 272, 372, 80, 312, 246, 110, 24);
  } else {
    label("PARAMEDIC UNIT", 367, 258, 13, 106, ink);
    label("AMBULANCE", 367, 273, 13, 94, ink);
  }
  if (logo) {
    c.drawImage(logo, 80, 254, 1258, 909, 126, 61, 169, 122);
  } else {
    label("Millstadt", 211, 109, 47, 169, white, 5);
    label("EMS", 211, 171, 73, 158, white, 8, "#f1ce1f");
  }
  for (const [x, color] of [
    [117, "#dd1b26"],
    [280, "#ffa100"],
  ] as const) {
    box(x, 244, 24, 10, 4, tint(244, 10, "#fff7ca", color, color), 3);
  }

  // Cab and sculpted hood.
  shape(
    "M555 353 V117 Q555 89 579 89 H748 Q779 89 795 111 L856 196 L995 215 Q1028 222 1028 251 V353 Q1027 367 1009 367 H570Z",
    yellow,
    10,
  );
  shape("M559 254 V116 Q559 95 582 95 H746 Q778 94 790 115 L850 200 L996 220 Q1022 223 1023 250Z", graphite);
  line("M562 245 H1022", 9);
  line("M565 254 H1021", 3, "#adccdb");
  shape("M565 258 H751 L695 277 H565Z M761 258 H774 L739 277 H708Z", "#fffba7a8");
  shape("M572 336 H773 V347 H584Z", "#d97c005e");
  shape("M855 205 L900 212 L921 224 H849Z", "#8ea7bf");
  line("M793 121 L852 203 L997 222", 6, "#adc7da");
  line("M855 202 L950 215", 4, "#faffff");
  shape("M773 154 L826 206 L791 353 H755Z", "#061d3836");
  line("M567 131 V336 Q567 350 580 350 H771 L784 208", 3, "#3e3a35");
  line("M572 276 V332 M788 211 L782 273", 3, "#fff98c");
  box(574, 249, 21, 34, 5, ink, 2);
  line("M578 254 V277", 3, "#8b929d");
  if (decals) c.drawImage(decals, 224, 0, 240, 256, 618, 256, 85, 91);
  const window =
    "M578 222 V122 Q578 104 594 104 H746 Q762 104 778 122 L830 218 Q832 226 824 226 H586 Q578 226 578 222Z";
  shape(window, glass, 8);
  c.save();
  c.clip(new Path2D(window));
  medic(c);
  shape("M586 212 L741 102 H783 L607 226 H583Z M631 227 L790 114 L793 125 L646 226Z", "#d7ffff20");
  c.restore();
  line(window, 5);
  line("M583 125 Q583 109 597 109 H644", 3, "#abcbd7");
  // Mirror and front clearance lights.
  line("M776 185 L792 184 L800 218 H774", 10);
  box(753, 166, 34, 54, 10, tint(166, 54, "#87acc0", "#334258", "#1e2738"), 5);
  line("M760 175 H778", 3, white);
  box(864, 222, 72, 27, 5, chrome(222, 27), 3);
  box(871, 226, 58, 18, 5, tint(226, 18, "#ffaea3", "#ed0023", "#980d22"), 2);
  box(968, 247, 66, 79, 8, chrome(247, 79), 6);
  box(976, 254, 54, 29, 6, tint(254, 29, "#fff", "#fffdbe"), 3);
  box(977, 286, 52, 15, 3, "#ffa000", 3);
  box(978, 303, 51, 16, 3, "#bee9f9", 2);
  line("M984 260 H1018 M984 291 H1012", 4, white);
  // Heavy chrome grille guard and angled bumper.
  box(973, 325, 76, 48, 5, chrome(325, 48), 7);
  shape("M975 369 H1049 L1034 395 H999Z", chrome(360, 36), 6);
  const guard = "M1037 367 L1044 346 V246 Q1044 232 1028 232 H1009";
  line(guard, 24);
  line(guard, 13, "#95b2ca");
  line("M1040 302 V249 Q1040 237 1026 237 H1014", 5, white);

  shape("M960 230 L964 243 L978 246 L964 249 L960 262 L957 249 L941 246 L957 243Z", white);
  // Broad fender flares, exposed wells and running lights.
  shape("M113 353 Q135 264 224 264 Q337 264 361 349 V393 H113Z", ink);
  line(arch, 35);
  line(arch, 24, tint(251, 105, "#fffda0", "#ffef00", "#ffba00"));
  line(fenderGlint, 5, white);
  for (const x of [224, 864]) {
    c.beginPath();
    c.arc(x, 400, x === 224 ? 110 : 130, Math.PI, Math.PI * 2);
    c.fillStyle = ink;
    c.fill();
    box(x - 24, 280, 48, 92, 5, "#253348", 5);
    box(x - 9, 342, 18, 46, 3, chrome(342, 46), 3);
    for (let i = 0; i < 5; i++) {
      const y = 291 + i * 16;
      line(`M${x - 20} ${y} l40 -5`, 8, "#819cb2");
    }
  }
  // Roof lights alternate along both the box and the cab.
  box(576, 76, 160, 15, 4, chrome(76, 15), 5);
  for (const [x, y, blue] of lamps) {
    c.save();
    c.translate(x, y);
    if (x < 555) c.scale(0.78, 0.85);
    c.translate(-x, -y);
    box(x - 35, y - 19, 70, 38, 8, chrome(y - 19, 38), 5);
    box(
      x - 29,
      y - 13,
      58,
      26,
      5,
      tint(y - 13, 26, ...(blue ? ["#69eaff", "#0988ff", "#2334e5"] : ["#ff9191", "#f81428", "#ae0928"])),
      3,
    );
    for (let i = -1; i <= 1; i++) box(x + 16 * i - 6, y - 4, 12, 8, 3, "#ffffffb5");
    line(`M${x - 23} ${y - 9} h38`, 3, white);
    c.restore();
  }
}

const lamps = [
  [59, 51, false],
  [161, 51, true],
  [453, 51, false],
  [520, 51, true],
  [614, 66, false],
  [696, 66, true],
] as const;

// Keep the wrap separate from the photographic decals. Break the belt line
// at the latch hardware and door seams, just as on the stock module.
function trim(c: Context, fire: boolean) {
  const { line, shape, box, tint } = painter(c);
  const hot = fire ? "#ff303e" : "#00eaff";
  const light = fire ? "#ffc48a" : "#c9ffff";
  const deep = fire ? "#a00928" : "#0062ca";
  const rail = "M21 61 L174 224 H314 M338 224 H422 M465 224 H526";
  line(rail, 14, ink);
  line(rail, 10, hot);
  line("M21 57 L176 220 H314 M339 220 H420 M465 220 H524", 2, light);
  line("M601 244 H779 M796 244 H856 M564 149 V115 Q564 98 584 98 H743", 7, hot);
  line("M810 158 L846 206 L982 225", 6, hot);
  // Racing chevrons under the side door and a matching skid plate.
  for (const x of [442, 464, 486]) {
    shape(`M${x} 329 l20 -32 h14 l-20 32Z`, hot, 3);
  }
  box(374, 362, 171, 11, 4, tint(362, 11, light, hot, deep), 3);
  box(561, 361, 146, 15, 4, tint(361, 15, light, hot, deep), 3);
  line("M390 397 H471 M647 397 H706", 6, hot);
  line(arch, 24, tint(251, 105, light, hot, hot, deep));
  line(fenderGlint, 5, white);
  for (const x of [224, 864]) {
    for (let i = 0; i < 5; i++) {
      line(`M${x - 20} ${291 + i * 16} l40 -5`, 7, hot);
      line(`M${x - 13} ${289 + i * 16} l16 -2`, 2, light);
    }
  }
}

// All three casings share the 0.61 m rolling radius and the same bead seat.
function stock(c: Context) {
  const { line, box, disc } = painter(c);
  disc(0, 0, 115, "#263044", 9);
  for (let i = 0; i < 24; i++) {
    c.rotate(Math.PI / 12);
    box(-12, -120, 24, 31, 3, "#111c31", 4);
    line("M-9 -115 H8 L10 -106", 4, "#41516b");
  }
  disc(0, 0, 103, "#1f2a41", 5);
  disc(0, 0, 92, "#151b2c", 3, "#39455a");
}

function mud(c: Context) {
  const { disc, shape, line } = painter(c);
  disc(0, 0, 104, "#141b2a", 6);
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    // Staggered shoulder blocks with a cut on the trailing edge.
    shape("M-18 -92 L-15 -118 L8 -120 L19 -109 L14 -90 L-5 -83Z", "#263244", 5);
    shape("M-13 -115 L7 -117 L15 -109 L-13 -106Z", "#586678");
    line("M-10 -112 L5 -113", 3, "#93a3b6");
    line("M16 -105 L-4 -102 L-10 -94", 4);
    shape("M-1 -90 L11 -98 L10 -88 L-3 -82Z", "#465267");
  }
  disc(0, 0, 87, "#222739", 4);
  disc(0, 0, 82, ink, 3, "#768295");
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    line("M-42 -78 Q-15 -91 18 -86", 5, "#f4e9d5");
    line("M27 -83 L32 -81", 5, "#f4e9d5");
  }
}

function lunar(c: Context) {
  const { disc, shape, line } = painter(c);
  disc(0, 0, 117, "#13213a", 9);
  disc(0, 0, 109, "#163459", 6, "#7299c0");
  for (let i = 0; i < 24; i++) {
    c.rotate(Math.PI / 12);
    // Wire mesh alternating with ribbed, articulated titanium tread pads.
    line("M-12 -104 L11 -86 M12 -104 L-11 -86", 3, "#8ec9ef");
    shape("M-12 -111 L-11 -120 H10 L13 -111 L10 -107 H-9Z", "#7e9dbf", 3);
    line("M-8 -117 H8", 3, "#e3fcff");
    if (i % 3 === 0) {
      shape("M-11 -83 L-5 -108 H5 L11 -83Z", "#0986c4", 3);
      line("M0 -103 V-90", 5, "#91ffff");
    }
  }
  disc(0, 0, 85, "#214371", 6);
  disc(0, 0, 83, "#081838", 6, "#4dffff");
}

function chromeRim(c: Context) {
  const { shape, line, disc } = painter(c);
  disc(0, 0, 75, "#9caec4", 8);
  disc(0, 0, 68, "#354664", 4, "#f0ffff");
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    shape("M-7 -28 L-14 -63 H14 L7 -27Z", "#bcd5e6", 3);
    line("M-9 -59 L-5 -42", 3, white);
    disc(20, -48, 8, ink, 2, "#90a9c9");
  }
  disc(0, 0, 37, "#657994", 4);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    disc(0, -29, 5, "#f5faf9", 2);
  }
  disc(0, 0, 18, "#ffd617", 5);
  disc(0, 0, 9, "#56687f", 3);
}

function forgedRim(c: Context, gold: boolean) {
  const { shape, disc, line, tint } = painter(c);
  const edge = gold ? "#fff1ac" : "#8b9ab1";
  const shadow = gold ? "#a85508" : "#070c15";
  const face = gold ? "#ffbd22" : "#242c3d";
  const metal = tint(-75, 150, edge, face, shadow, face, edge);
  disc(0, 0, 76, metal, 5);
  disc(0, 0, 66, "#080e19", 4, edge);
  disc(0, 0, 52, "#1c2232", 3, "#475470");
  const spokes = gold ? 10 : 6;
  for (let i = 0; i < spokes; i++) {
    c.rotate((Math.PI * 2) / spokes);
    if (gold) {
      shape("M-9 -28 L-6 -65 H12 L7 -54 L5 -22Z", face, 3, shadow);
      shape("M-5 -62 H8 L-3 -37Z", edge);
      line("M9 -65 L16 -69", 4, face);
    } else {
      // Machined edges on a recessed split spoke.
      shape("M-12 -17 L-7 -42 L-23 -63 L-9 -68 L2 -49 L18 -65 L22 -56 L8 -35 L12 -18Z", face, 3, shadow);
      line("M-16 -62 L-2 -43 L-6 -29 M3 -43 L18 -61", 3, "#708197");
      line("M-9 -64 L2 -48 L12 -58", 3);
    }
  }
  disc(0, 0, 29, metal, 4, shadow);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    disc(0, -23, 5, "#e5f2ff", 2);
  }
  disc(0, 0, 14, ink, 3, edge);
  disc(0, 0, 7, gold ? "#ffd344" : "#8996a8");
}

function gloss(c: Context, radius = 119) {
  const { line, disc, tint } = painter(c);
  disc(0, 0, radius, tint(-117, 234, "#beeaff38", "#00000000", "#01072288"));
  line("M-88 -58 A105 105 0 0 1 -20 -103", 4, "#bfd9ec77");
  line("M-69 -7 A69 69 0 0 1 25 -64", 5, white);
  line("M-30 -5 A30 30 0 0 1 -9 -29", 4, "#faffff96");
  line("M8 70 A70 70 0 0 0 60 36", 4, "#c8ebffd9");
  line("M-9 4 L-3 -6", 5, white);
}

function pulse(c: Context, blue: boolean) {
  const { box, line } = painter(c);
  const g = c.createRadialGradient(0, 0, 6, 0, 0, 77);
  g.addColorStop(0, white);
  g.addColorStop(0.23, blue ? "#4df5ff" : "#ff342f");
  g.addColorStop(0.52, blue ? "#0789ffaa" : "#ff193baa");
  g.addColorStop(1, blue ? "#0d44ff00" : "#ff003000");
  box(-77, -77, 154, 154, 0, g);
  box(-26, -9, 52, 18, 6, blue ? "#cdffff" : "#fff3e4");
  line("M-44 0 H44", 3, white);
}

function sprite(w: number, h: number, x: number, y: number, paint: (ctx: Context) => void) {
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const ctx = layer.getContext("2d")!;
  ctx.translate(x, y);
  paint(ctx);
  return layer;
}

const loaded = new Set<() => void>();

// Build a layer the first time it is equipped, then share it across builds.
function options(width: number, height: number, x: number, y: number, paints: ((c: Context) => void)[]) {
  const layers: HTMLCanvasElement[] = [];
  return (choice: number) => {
    const i = Number.isInteger(choice) && choice >= 0 && choice < paints.length ? choice : 0;
    return (layers[i] ??= sprite(width, height, x, y, paints[i]));
  };
}

function artwork() {
  const cache = {
    chassis: sprite(1080, 436, 10, 6, body),
    trim: options(1080, 436, 10, 6, [(c) => trim(c, false), (c) => trim(c, true)]),
    tire: options(248, 248, 124, 124, [stock, mud, lunar]),
    rim: options(160, 160, 80, 80, [chromeRim, (c) => forgedRim(c, false), (c) => forgedRim(c, true)]),
    shine: options(248, 248, 124, 124, [gloss, (c) => gloss(c, 104)]),
    red: sprite(154, 154, 77, 77, (c) => pulse(c, false)),
    blue: sprite(154, 154, 77, 77, (c) => pulse(c, true)),
  };
  // Draw the rig immediately. Rebuild just the fixed chassis on texture load.
  const logo = new Image();
  const decals = new Image();
  function refresh() {
    cache.chassis = sprite(1080, 436, 10, 6, (c) =>
      body(c, logo.naturalWidth ? logo : undefined, decals.naturalWidth ? decals : undefined),
    );
  }
  const done = () => {
    refresh();
    for (const paint of loaded) paint();
  };
  logo.onload = decals.onload = done;
  logo.src = "/images/millstadt-ems/logo.png";
  decals.src = "/games/siren-run/decals.webp";
  return cache;
}

let art: ReturnType<typeof artwork> | undefined;

// The garage is a still illustration, so repaint it when textures arrive.
export function prepareTruck(paint?: () => void) {
  art ??= artwork();
  if (paint) loaded.add(paint);
  return () => {
    if (paint) loaded.delete(paint);
  };
}

/** Call in chassis space (metres, y down). Rotation in radians, time in seconds. */
export function drawTruck(
  ctx: Context,
  rear: number,
  front: number,
  rotation: number,
  time: number,
  lights: boolean,
  tires = 0,
  rims = 0,
  accent = 0,
) {
  const cache = (art ??= artwork());
  const { chassis, red, blue } = cache;
  const tire = cache.tire(tires);
  const rim = cache.rim(rims);
  const shine = cache.shine(tires === 1 ? 1 : 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.scale(0.005, 0.005);
  ctx.translate(-544, -292);
  ctx.drawImage(chassis, -10, -6);
  if (accent === 1 || accent === 2) ctx.drawImage(cache.trim(accent - 1), -10, -6);
  for (const x of [224, 864]) {
    const y = 292 + 200 * (x === 224 ? rear : front);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.drawImage(tire, -124, -124);
    ctx.drawImage(rim, -80, -80);
    ctx.restore();
    ctx.drawImage(shine, x - 124, y - 124);
  }
  if (lights) {
    const opacity = ctx.globalAlpha;
    const phase = Math.sin(time * 12);
    for (const [x, y, isBlue] of lamps) {
      ctx.globalAlpha = opacity * Math.max(0, isBlue ? phase : -phase);
      ctx.drawImage(isBlue ? blue : red, x - 77, y - 77);
    }
  }
  ctx.restore();
}
