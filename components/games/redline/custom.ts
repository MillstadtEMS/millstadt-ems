// Side graphics are drawn in chassis coordinates inside the body clip.
// Driver-side references keep their compartment layout, with readable type.
type Paint = string | CanvasGradient;
const ink = "#15131a";
const gold = "#fac978";
const silver = "#f4f5ff";
const blue = "#153676";
const brass = "Georgia, 'Times New Roman', serif";
const condensed = "'Arial Narrow', Arial, sans-serif";

export function custom(c: CanvasRenderingContext2D, id: string) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  function path(d: string, color: Paint | null, line = 0, edge: Paint = ink) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = edge;
      c.stroke(p);
    }
  }

  function line(d: string, w: number, color: Paint) {
    path(d, null, w, color);
  }

  function disc(x: number, y: number, r: number, color: Paint, lw = 0, edge: Paint = ink) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (lw) {
      c.strokeStyle = edge;
      c.lineWidth = lw;
      c.stroke();
    }
  }

  // For lettering on apparatus the decal's width is fixed, regardless of
  // which system font is installed on the player's device.
  function type(
    text: string,
    x: number,
    y: number,
    size: number,
    width: number,
    color: Paint,
    font = brass,
    lw = 0,
    edge: Paint = ink,
  ) {
    c.save();
    c.font = "bold " + size + "px " + font;
    c.translate(x, y);
    c.scale(width / Math.max(1, c.measureText(text).width), 1);
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = edge;
      c.strokeText(text, 0, 0);
    }
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    c.restore();
  }

  function arch(
    text: string,
    x: number,
    y: number,
    size: number,
    width: number,
    rise: number,
    color: Paint,
    edge: Paint = ink,
  ) {
    const r = (width * width) / (8 * rise) + rise / 2;
    const span = 2 * Math.asin(width / (2 * r));
    c.font = "bold " + size + "px " + brass;
    const weights = Array.from(text, (ch) => c.measureText(ch).width + size * 0.045);
    const unit = span / weights.reduce((a, b) => a + b, 0);
    let angle = -span / 2;
    for (const [i, ch] of Array.from(text).entries()) {
      const a = unit * weights[i];
      c.save();
      c.translate(x, y + r);
      c.rotate(angle + a / 2);
      if (ch !== " ") type(ch, 0, -r, size, a * r * 0.91, color, brass, size * 0.095, edge);
      c.restore();
      angle += a;
    }
  }

  function star(x: number, y: number, radius: number, base: string, rod: string, outline: string) {
    c.save();
    c.translate(x, y);
    c.scale(radius / 50, radius / 50);
    const shape =
      "M-14 -50H14V-24L36 -37L50 -13L28 0L50 13L36 37L14 24V50H-14V24L-36 37L-50 13L-28 0L-50 -13L-36 -37L-14 -24Z";
    path(shape, base, base === ink ? 8 : 3.5, outline);
    if (base === ink) {
      line(shape, 4.6, base);
      line(shape, 1.7, rod);
    }
    path("M-1.2 39L-2.5 -38Q0 -42 2.6 -38L1 39Z", rod, 0.85, base);
    const snake = "M3 -28C-8 -35 -10 -27 -6 -20C-2 -13 12 -9 2 1C-12 9 5 13 3 21Q0 25 -1 29";
    line(snake, 5, base);
    line(snake, 3.35, rod);
    path("M-2 -31Q4 -35 6 -27L1 -27Z", rod);
    disc(2.8, -30, 0.68, base);
    line("M-2 -18L-1.7 -13M1 10L1 15", 3, rod);
    c.restore();
  }

  function badge(
    x: number,
    y: number,
    r: number,
    face: string,
    label: string,
    letters: string,
    bottom: string,
    flash = "#ffe299",
  ) {
    c.save();
    c.translate(x, y);
    c.scale(r / 36, r / 36);
    const outline =
      "M-16 -30L0 -37L16 -30L13 -17L17 -13L30 -16L37 0L30 16L17 13L13 17L16 30L0 37L-16 30L-13 17L-17 13L-30 16L-37 0L-30 -16L-17 -13L-13 -17Z";
    path(outline, face, 3.25, ink);
    line(outline, 1.8, gold);
    for (let i = 0; i < 4; i++) {
      line("M-26 -13L-17 -17L-13 -26M-25 -15L-15 -25", 1.75, flash);
      c.rotate(Math.PI / 2);
    }
    disc(0, 0, 19.5, face, 1.5, ink);
    disc(0, 0, 17.5, face, 1, flash);
    arch(label, 0, -22, 7.6, 27, 5, flash, face);
    type(letters, 0, 6, 18, 30, flash, brass, 1.4);
    type(bottom, 0, 29, 8.2, 25, flash, brass, 0.8, face);
    if (id === "fenton") star(27, 0, 6.2, blue, silver, gold);
    else type("•", 27, 4, 12, 6, flash);
    line("M-30 5L-26 -6L-22 5M-29 1H-24M-28 -2H-25", 1.5, flash);
    c.restore();
  }

  function slfd(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 30, r / 30);
    disc(0, 0, 29, "#a12733", 3.75, silver);
    type("S", -5, 9, 29, 21, silver);
    type("L", -8, 16, 18, 14, silver);
    type("F", 4, 1, 22, 14, silver);
    type("D", 10, 15, 21, 16, silver);
    c.restore();
  }

  function reflective(d: string, fill: string, trim: string, width: number) {
    line(d, width + 11, fill);
    line(d, width + 5, trim);
    line(d, width, fill);
  }

  switch (id) {
    case "highland": {
      path("M0 0H675V77H0ZM0 285H894V380H0Z", "#111116");
      path("M0 74H675V77H0ZM675 213H868L906 240H1085V244H904L867 217H675Z", gold);
      const trace =
        "M10 285H270L278 279L289 285H315L320 288L324 282L329 288L335 240L338 296L343 284H480L489 279L495 285H545L553 280L566 285L572 277L577 294L583 215L589 304L595 281Q599 272 606 285H910";
      line(trace, 5.8, "#8c4914");
      line(trace, 4.2, gold);
      star(85, 193, 98, ink, gold, "#251818");
      type("ADVANCED LIFE SUPPORT", 338, 55, 22, 267, gold, brass, 2);
      type("FIRE DEPT.", 602, 108, 21, 108, gold, brass, 2);
      arch("HIGHLAND", 335, 111, 34, 211, 25, gold);
      type("F", 300, 169, 41, 31, "#100d12", brass, 2, gold);
      type("D", 369, 169, 41, 32, "#100d12", brass, 2, gold);
      type("H", 334, 180, 66, 52, "#100d12", brass, 2.8, gold);
      type("AMBULANCE", 334, 217, 34, 246, gold, brass, 2.8);
      type("Service Before Self", 436, 257, 13, 116, "#ffd58c", "'Apple Chancery', Georgia, serif", 1.4);
      badge(775, 252, 30, "#9d1520", "HIGHLAND", "FHD", "RESCUE");
      badge(508, 143, 23, "#951d22", "FIRE", "FD", "EMS");
      path("M494 123Q495 114 489 109Q501 109 504 117Q513 110 508 99Q525 115 521 123Z", "#ff9822", 1.2, gold);
      path("M373 311L380 301H427L421 314H375Z", "#d9311d", 1, gold);
      line("M392 304H383L380 311H389M394 304L395 311L402 304M405 304H417M411 304L408 311", 1.8, gold);
      type("1541", 944, 232, 25, 72, gold, brass, 2);
      break;
    }
    case "granite":
      path("M0 215H1090V254H0Z", "#e2ebfc");
      arch("GRANITE CITY", 241, 81, 25, 196, 19, gold);
      star(242, 139, 27, "#113375", silver, silver);
      type("FIRE DEPARTMENT", 242, 191, 23, 226, gold, brass, 2.5);
      type("AMBULANCE", 242, 243, 23, 157, "#cf9634", brass, 2.8);
      type("F", 756, 250, 30, 24, gold, brass, 6, "#7b0f18");
      type("D", 792, 251, 29, 25, gold, brass, 6, "#7b0f18");
      type("G", 767, 257, 34, 28, gold, brass, 4, "#7b0f18");
      type("C", 782, 254, 29, 23, gold, brass, 3, "#7b0f18");
      type("ALS", 775, 314, 19, 45, gold, brass, 2.3);
      type("4443", 606, 90, 21, 67, gold, brass, 1.8);
      break;
    case "creve": {
      // Fine orange outline of the heart and fleur-de-lis on the back half.
      const accent = "#fa361c";
      line(
        "M282 351C92 220 45 101 102 83C157 58 181 89 190 103C201 49 232 20 271 30Q357 47 360 128Q366 270 282 351Z",
        9,
        accent,
      );
      path(
        "M261 253C277 227 282 221 272 201L256 211L232 193C212 194 204 209 174 212C196 200 190 185 187 171C182 143 171 129 153 135C142 138 139 151 145 164C118 135 137 104 162 109Q198 109 203 167C204 129 185 123 191 94C201 105 237 95 249 90C281 77 283 52 300 44Q288 79 309 101Q331 122 345 124C314 138 275 136 255 151C303 153 311 172 308 194C297 173 277 179 266 182L281 197L304 188L293 216Q312 239 295 256L282 241Z",
        accent,
      );
      type("2397", 605, 84, 19, 56, gold, condensed, 1.8);
      // The two script words share a wide, open capital C.
      c.save();
      c.translate(226, 86);
      c.scale(1.02, 1.1);
      for (const [offset, w, color] of [
        [2, 8.5, "#421322"],
        [0, 6.5, gold],
      ] as const) {
        c.save();
        c.translate(offset, offset);
        for (const x of [0, 115]) {
          c.save();
          c.translate(x, 0);
          line("M27 17C35 -5 13 -4 6 13C-4 36 13 49 29 30", w, color);
          c.restore();
        }
        line(
          "M28 35L33 16Q32 22 40 17L43 20M45 29C66 23 55 11 49 17C34 39 59 39 64 28L65 17Q62 49 77 18L80 20M82 29C104 24 93 11 87 17C73 38 94 39 104 29",
          w - 1.5,
          color,
        );
        c.translate(9, 0);
        line(
          "M144 16C130 13 131 41 143 33C150 29 151 14 143 17M148 21L157 20M156 29C177 24 166 11 160 17C149 34 158 43 178 26L179 17Q171 48 191 17Q181 44 201 28L204 17Q203 24 213 17L216 19",
          w - 1.5,
          color,
        );
        c.restore();
      }
      c.restore();
      type("FIRE PROTECTION DISTRICT", 343, 148, 14, 217, "#fbd69b", "Arial, sans-serif", 2.8);
      badge(777, 260, 31, "#dcb064", "CREVE COEUR", "CC", "FIRE", "#721a26");
      path("M509 293H545V317H509Z", silver, 1, ink);
      type("CAUTION", 527, 304, 8, 33, "#bb161e", condensed);
      line("M513 309H540M513 312H540", 1, ink);
      break;
    }
    case "fenton":
      reflective("M0 239H1100", silver, "#901827", 20);
      type("FENTON", 272, 92, 46, 202, gold, brass, 3);
      type("FIRE DISTRICT", 273, 113, 21, 173, gold, brass, 1.5);
      star(177, 153, 32, blue, silver, silver);
      type("AMBULANCE", 314, 166, 36, 184, blue, condensed, 2.2, silver);
      type("www.fentonfire.org", 277, 216, 14, 123, silver, "Arial, sans-serif", 1);
      disc(81, 150, 17, "#172b55", 2, silver);
      badge(81, 150, 12, "#901827", "FIRE", "F", "EMS");
      type("PROUDLY SERVING FENTON", 81, 176, 5, 66, silver, condensed);
      type("SOUTHWEST ST. LOUIS COUNTY", 81, 182, 5, 67, silver, condensed);
      type("1", 605, 194, 62, 40, "#e2ac4c", brass, 4);
      path("M578 174Q603 168 631 174L627 177L632 183Q603 179 578 183L582 178Z", silver, 1, ink);
      type("ISO CLASS", 605, 180, 8, 42, ink);
      badge(773, 262, 31, "#ebbd60", "FIRE", "FPD", "E.M.S.", "#8c1d27");
      break;
    case "collinsville": {
      const side = "M0 176H360L522 310H900";
      line(side, 49, gold);
      line(side, 45, ink);
      line(side, 39, silver);
      type("COLLINSVILLE", 253, 86, 40, 304, gold, brass, 3);
      type("FIRE DEPT.", 254, 124, 37, 212, gold, brass, 3);
      type("AMBULANCE", 247, 186, 26, 192, "#eeb960", brass, 3);
      type("ADVANCED LIFE SUPPORT", 248, 221, 17, 196, gold, brass, 1.8);
      star(90, 279, 45, silver, "#a00920", "#f7d583");
      type("1242", 944, 238, 25, 71, ink, brass, 4);
      type("1242", 943, 236, 25, 71, gold, brass, 2);
      disc(774, 252, 31, "#33131a", 1.5, gold);
      disc(774, 252, 25, "#831825", 1, gold);
      arch("COLLINSVILLE", 774, 236, 6.9, 33, 14, gold);
      type("FIRE DEPT.", 774, 270, 6.2, 28, gold);
      type("ILLINOIS", 774, 282, 4.8, 24, gold);
      for (let i = -10; i <= 10; i++) {
        disc(774 + Math.sin(i * 0.14) * 28, 252 - Math.cos(i * 0.14) * 28, 0.85, gold);
      }
      path("M765 247L774 242L783 247L781 252L783 257L774 262L765 257L767 252Z", silver);
      break;
    }
    case "medic9":
      path("M0 8H671V23H0Z", silver);
      reflective("M0 202H596L654 278H910", "#fff", "#b83b39", 19);
      type("AMBULANCE", 313, 82, 35, 209, silver, condensed);
      type("ST. LOUIS FIRE DEPARTMENT", 313, 117, 33, 449, silver, condensed);
      type("EMERGENCY MEDICAL", 313, 148, 26, 291, silver, condensed);
      type("SERVICE", 313, 175, 26, 124, silver, condensed);
      star(613, 137, 33, "#2364b6", silver, silver);
      type("MEDIC 9", 132, 253, 33, 162, silver, condensed);
      slfd(762, 236, 27);
      break;
    case "medic2":
      path("M0 0H671V72H0ZM673 90H1100V208H673Z", "#14151b");
      reflective("M0 160H563L641 240H1090", "#1c1921", "#982329", 21);
      type("ST. LOUIS FIRE DEPT.", 226, 112, 36, 350, silver, "Arial, sans-serif", 2);
      type("EMERGENCY MEDICAL SERVICES", 226, 133, 19, 316, silver, "Arial, sans-serif", 1.5);
      type("2", 483, 320, 113, 80, silver, "Arial Black, Arial, sans-serif", 6);
      slfd(776, 243, 27);
      break;
  }
  c.restore();
}
