// Millstadt's cream Braun and white unit 147, viewed from the passenger side.
// These vans have integrated high roofs, no chassis-to-module join and different axles.
type C = CanvasRenderingContext2D;
type Color = string | CanvasGradient;
const ink = "#101629",
  white = "#ffffff";
const cream = "#fff9e4";
const cache = new Map<string, { body: HTMLCanvasElement; wheel: HTMLCanvasElement }>();
const braunLamps = [
  [94, 81],
  [605, 81],
  [816, 26],
  [1003, 177],
];
const vintageLamps = [
  [118, 80],
  [529, 80],
  [699, 81],
  [632, 24],
];

function paints(c: C) {
  c.lineJoin = c.lineCap = "round";
  function tint(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  const metal = (y: number, h: number) =>
    tint(y, h, white, "#b5c3d8", "#e6f8ff", "#495166", "#1e2330", "#b7bdc6", white, "#72829b");
  function draw(p: Path2D, f: Color | null, w = 0, col: Color = ink) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke(p);
    }
  }
  function path(d: string, f: Color | null, w = 0, col: Color = ink) {
    draw(new Path2D(d), f, w, col);
  }
  function line(d: string, w: number, col: Color) {
    path(d, null, w, col);
  }
  function rect(x: number, y: number, w: number, h: number, r: number, f: Color | null, b = 0, col: Color = ink) {
    const p = new Path2D();
    if (p.roundRect) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
    draw(p, f, b, col);
  }
  function dot(x: number, y: number, r: number, f: Color, w = 0, col: Color = ink) {
    const p = new Path2D();
    p.arc(x, y, r, 0, 2 * Math.PI);
    draw(p, f, w, col);
  }
  function text(t: string, x: number, y: number, size: number, w: number, f: Color) {
    c.font = "900 " + size + "px Arial, sans-serif";
    c.fillStyle = f;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText(t, x, y, w);
  }
  return { tint, metal, path, line, rect, dot, text };
}

function wheel(c: C, orange: boolean) {
  const { dot, metal, tint, line } = paints(c);
  c.translate(80, 80);
  dot(0, 0, 75, tint(-74, 148, "#3f4857", "#1f2230", "#0a0b15"), 5);
  dot(0, 0, 66, "#171926", 1.75, "#5b5e6f");
  dot(0, 0, 58, "#0a0d16", 2, "#050813");
  dot(0, 0, 48, metal(-46, 92), 3);
  dot(0, 0, 43, orange ? "#121525" : metal(-43, 86), 2, ink);
  for (let i = 0; i < 20; i++) {
    c.rotate(Math.PI / 10);
    line("M-7 -72L6 -72", 2.4, ink);
    if (i % 2 === 0) {
      dot(0, -37, 3.6, ink, 1, orange ? "#4f5061" : "#d6eaff");
      if (!orange) dot(0, -26, 3, "#a4abb7", 2, ink);
    }
  }
  if (orange) {
    dot(0, 0, 32, metal(-32, 64), 2, "#d0d8da");
    dot(0, 0, 23, tint(-24, 48, "#bcd8fc", "#fcfff6", "#605846", "#c7b688", "#fcedcb"), 1.8);
    dot(0, 0, 10, "#3b404d", 2, "#fff7d7");
  } else {
    dot(0, 0, 21, metal(-22, 44), 2);
    dot(0, 0, 13, "#525a64", 2, white);
    dot(0, 0, 6, "#a1a9bb");
  }
}
function windowGlass(c: C, pathD: string, cab = false) {
  const { path, tint, line } = paints(c);
  path(pathD, tint(123, 92, "#101c2e", "#355775", "#1f3448", "#101526"), 6);
  c.save();
  c.clip(new Path2D(pathD));
  if (cab) {
    path(
      "M697 223V155Q704 145 720 163L733 205H769Q756 188 771 181Q751 167 761 151Q770 139 790 148L800 162L796 166L795 175L786 177L790 183L820 193L841 184L847 197L831 217Z",
      "#0b1424cc",
    );
    line("M826 181L851 212", 6, ink);
  }
  for (let i = 0; i < 10; i++) {
    c.save();
    c.translate(i * 122, -2);
    path("M-43 208L54 115H80L-18 208Z M-3 208L89 115H94L3 208Z", "#b0edff36");
    c.restore();
  }
  c.restore();
}
function body(c: C, o: boolean, rear: number, front: number) {
  const { tint, metal, path, line, dot, rect, text } = paints(c);
  const enamel = o ? cream : white;
  const highlight = o ? "#ffc181" : "#6a8979";
  const cab = o
    ? "M695 202V143Q695 130 708 130H796Q814 130 819 141L855 202Z"
    : "M689 202V141Q689 131 703 131H793Q808 131 816 146L846 202Z";
  const van = o
    ? "M34 340L32 143L46 80Q52 46 93 44H745Q804 44 831 112L887 193L1034 193L1066 221V336L1040 352H60Z"
    : "M42 344L46 123L64 82Q81 43 139 43H691Q796 43 824 115L877 196L1043 207Q1069 210 1069 230V337L1046 350H60Z";
  rect(50, 312, 992, 60, 15, ink);
  rect(321, 346, 439, 33, 5, tint(346, 33, "#555f71", "#0b0f21"), 4);
  rect(18, 337, 124, 23, 4, metal(337, 23), 4);
  for (const x of [rear - 98, front - 98]) rect(x, 319, 16, 69, 3, ink);
  path(van, tint(44, 305, white, enamel, o ? "#e9dfd0" : "#dfebf4", enamel, "#c2c4cc"), 5);
  c.save();
  c.clip(new Path2D(van));
  // Fiberglass high top. The orange truck has a side nameplate and a low bar.
  path("M39 117H841V40H39Z", tint(41, 82, white, enamel, o ? "#e4d9c8" : "#cbd6e4", enamel));
  line(o ? "M49 110H833" : "M49 111H828", o ? 3 : 2, o ? "#c75717" : "#95a1ac");
  line("M37 119H841", 5, "#77808a");
  line("M37 117H841", 2, white);
  line(o ? "M82 49H743Q799 48 824 113" : "M122 50H692Q776 52 813 110", 5, white);
  path(
    "M37 208H873L886 195H1010L1020 204H1075V247H37Z",
    o
      ? tint(193, 55, "#ff8630", "#f56613", "#d5430d", "#ae2c0c")
      : tint(196, 50, "#324f41", "#12352c", "#091f22", "#0f3225"),
  );
  line("M38 211H873L889 198", 2, highlight);
  line("M38 248H1080", 2, o ? "#823b28" : "#14232b");
  path("M49 124H248L151 206H45Z M258 124H295L200 206H161Z M325 318H793L814 298H524Z", "#fafcff52");
  line("M46 326H1054", 4, "#46566866");
  line("M46 329H1054", 3, "#ffffffc9");
  line("M47 301H1042", 2, "#ffffff94");
  c.restore();
  function seam(d: string) {
    line(d, 2, "#32394e9c");
    c.save();
    c.translate(2, 1);
    line(d, 1.5, "#ffffff95");
    c.restore();
  }
  seam("M63 120V331M681 124V337Q682 342 694 342H805L853 266L863 208");
  if (o) {
    // Cream ambulance with flush utility hatch and two blue emblems.
    seam("M459 132H651L658 300H459ZM459 302H658");
    rect(469, 261, 11, 24, 3, ink, 2, "#b3ac9a");
    rect(635, 261, 11, 24, 3, ink, 2, "#b3ac9a");
    rect(198, 65, 269, 32, 15, metal(65, 32), 2);
    rect(203, 70, 259, 22, 11, ink);
    text("B R A U N", 331, 88, 19, 162, white);
    for (const x of [163, 504]) {
      c.save();
      c.translate(x, 165);
      path(
        "M-11 -34H11V-19L25 -27L36 -9L20 0L36 9L25 27L11 19V34H-11V19L-25 27L-36 9L-20 0L-36 -9L-25 -27L-11 -19Z",
        "#289acc",
        3,
        white,
      );
      line("M0 -27V27", 3.5, white);
      line("M4 -19C-8 -26 -11 -16 1 -9C17 -1 -16 0 -1 11Q6 15 0 20", 2.4, white);
      c.restore();
    }
    line("M762 88H808", 12, "#7f151e");
    rect(243, 158, 186, 32, 3, white, 1, "#d4cfc3");
    text("MILLSTADT", 336, 181, 22, 164, "#273147");
    // Side plates and hood beacons.
    rect(748, 37, 70, 8, 2, ink);
    rect(735, 12, 110, 26, 6, tint(12, 26, "#788294", "#f6edd0", "#3f3330", "#423137"), 3);
    rect(795, 15, 45, 19, 4, tint(15, 19, "#ff8272", "#9c091f", "#4d1022"), 2);
    path("M987 190Q986 160 1003 161Q1020 162 1019 190Z", tint(160, 30, "#fc6654", "#af0f1e", "#370d24"), 3);
    rect(982, 186, 42, 5, 2, metal(186, 5), 2);
  } else {
    // White van with dark green beltline, double rear side doors, horn and rotating beacon.
    seam("M330 124V332H666V124ZM497 125V332");
    windowGlass(c, "M346 143Q346 134 357 134H476Q484 134 484 143V194Q484 201 474 201H355Q346 201 346 194Z");
    windowGlass(c, "M510 143Q510 134 521 134H643Q653 134 653 143V193Q653 201 644 201H520Q510 201 510 193Z");
    for (const x of [461, 513]) rect(x, 257, 26, 11, 2, metal(257, 11), 2);
    for (const x of [331, 661]) for (const y of [146, 275]) rect(x - 4, y, 9, 20, 3, metal(y, 20), 1);
    text("147", 757, 238, 29, 57, white);
    rect(597, 38, 70, 8, 3, metal(38, 8), 3);
    rect(606, 4, 52, 36, 4, tint(4, 36, "#f57368", "#a70011", "#570318"), 3);
    rect(612, 8, 6, 23, 2, "#ffb58c");
    path("M679 35H733L767 20V54L733 42H679Z", metal(22, 30), 3);
    rect(759, 19, 11, 36, 5, metal(19, 36), 2);
    line("M697 45V39", 6, ink);
    line("M821 114L877 195", 6, "#253140");
  }
  for (const [x, col] of (o
    ? [
        [94, true],
        [153, false],
        [544, false],
        [605, true],
      ]
    : [
        [118, true],
        [176, false],
        [469, false],
        [529, true],
        [699, true],
      ]) as [number, boolean][]) {
    dot(x, 81, 22, metal(59, 44), 2);
    dot(x, 81, 17, col ? tint(64, 34, "#ef4237", "#bf0d1e", "#6f0c15") : metal(64, 34), 2);
    line("M" + (x - 9) + " 74q5 -7 14 -3", 3, col ? "#ffbc9b" : white);
  }
  windowGlass(c, cab, true);
  line(o ? "M804 124L868 203" : "M803 124L860 203", 5, "#24303f");
  line(o ? "M826 110L885 195H947" : "M819 110L875 196L963 202", 3, white);
  line("M800 133L816 202", 3, "#111828");
  rect(693, 251, 28, 12, 3, metal(251, 12), 2);
  rect(10, 343, 111, 20, 3, metal(343, 20), 3);
  rect(347, 345, 451, 16, 3, metal(345, 16), 3);
  for (let x = 354; x < 787; x += 11) line("M" + x + " 348l3 -2", 2, "#77808f");
  for (const x of [rear, front]) {
    const arch =
      "M" + (x - 89) + " 352V333Q" + (x - 89) + " 258 " + x + " 258Q" + (x + 89) + " 258 " + (x + 89) + " 333V352";
    path(arch + "Z", ink);
    line(arch, 9, "#414c61");
    line(arch, 6, enamel);
    line("M" + (x - 69) + " 278q33 -34 98 -22", 3, white);
  }
  for (const y of [207, 276]) rect(o ? 29 : 38, y, 15, 41, 3, tint(y, 41, "#ff7e52", "#ed1020", "#931222"), 2);
  rect(52, 303, 25, 9, 3, "#f51c1b", 2);
  rect(960, 257, 26, 9, 3, "#ffa91b", 2);
  // Separate headlamp profiles, steel bumper and original mirror braces.
  rect(1022, o ? 221 : 230, 50, o ? 88 : 76, 4, metal(o ? 221 : 230, 80), 3);
  if (o) {
    rect(1027, 228, 40, 37, 5, tint(228, 37, white, "#fff1bc", "#c9deec"), 3);
    rect(1027, 273, 40, 23, 5, "#fff8df", 3);
    rect(1030, 232, 31, 4, 2, white);
  } else {
    dot(1047, 258, 21, "#fbf0ce", 3);
    dot(1047, 258, 14, "#fff", 2, "#e2d6b4");
    rect(1031, 286, 32, 11, 2, "#f9cc79", 2);
  }
  rect(1021, 307, 67, 35, 5, metal(307, 35), 4);
  if (o) rect(1070, 272, 10, 77, 4, metal(272, 77), 2);
  const bracket = o ? "M806 243L859 209L852 178H823" : "M789 248L850 202L832 156H801";
  line(bracket, 8, ink);
  line(bracket, 4, metal(157, 91));
  rect(791, o ? 158 : 143, 44, o ? 30 : 52, 6, metal(o ? 158 : 143, 40), 3);
  if (o) dot(837, 141, 15, metal(126, 30), 3);
}

function sprite(w: number, h: number, fn: (c: C) => void) {
  const b = document.createElement("canvas");
  b.width = w;
  b.height = h;
  fn(b.getContext("2d")!);
  return b;
}

export function classic(c: C, id: string, rotation: number, time: number, lights: boolean, tilt: number) {
  const o = id === "braun",
    axles = o ? [236, 920] : [264, 915];
  const key = o ? "braun" : "green";
  const art = cache.get(key) ?? {
    body: sprite(1100, 398, (ctx) => body(ctx, o, axles[0], axles[1])),
    wheel: sprite(160, 160, (ctx) => wheel(ctx, o)),
  };
  cache.set(key, art);
  c.save();
  c.fillStyle = "#050822c0";
  c.beginPath();
  c.ellipse(550, -12, 543, 23, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(420, -76);
  c.rotate(tilt);
  c.translate(-420, -350);
  c.drawImage(art.body, 0, 0);
  if (lights) {
    const alpha = c.globalAlpha;
    const lamps = o ? braunLamps : vintageLamps;
    for (const [i, [x, y]] of lamps.entries()) {
      const phase = Math.sin(time * 8.6 + Math.PI * i);
      if (phase <= 0) continue;
      c.globalAlpha = phase * alpha;
      const glow = c.createRadialGradient(x, y, 2, x, y, 65);
      glow.addColorStop(0, "#fffbd8");
      glow.addColorStop(0.21, "#ff6046");
      glow.addColorStop(1, "#ff270000");
      c.fillStyle = glow;
      c.fillRect(x - 65, y - 65, 130, 130);
      c.fillStyle = "#ffebe3";
      c.fillRect(x - 10, y - 4, 20, 8);
    }
  }
  c.restore();
  for (const x of axles) {
    c.save();
    c.translate(x, -76);
    c.rotate(rotation);
    c.drawImage(art.wheel, -80, -80);
    c.restore();
    c.strokeStyle = "#fffc";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, -76, 46, 3.65, 5.1);
    c.stroke();
  }
  c.restore();
}
