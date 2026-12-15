// Drawn from the supplied Missouri fleet photographs in the same coordinates
// as the chassis, before the body reflections and metalwork are added.
export function west(c: CanvasRenderingContext2D, id: string) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const ink = "#090e20",
    white = "#fffdf7",
    navy = "#07195a";
  const serif = "Georgia, 'Times New Roman', serif";
  function mark(d: string, color: string | null, width = 0, stroke = ink) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (width) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function line(d: string, w: number, col: string) {
    mark(d, null, w, col);
  }
  function dot(x: number, y: number, r: number, col: string, w = 0, edge = white) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    if (w) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function text(
    name: string,
    x: number,
    y: number,
    size: number,
    w: number,
    color: string,
    stroke = 0,
    edge = ink,
    face = serif,
    weight = "bold",
  ) {
    c.font = weight + " " + size + "px " + face;
    if (stroke) {
      c.strokeStyle = edge;
      c.lineWidth = stroke;
      c.strokeText(name, x, y, w);
    }
    c.fillStyle = color;
    c.fillText(name, x, y, w);
  }
  function around(name: string, r: number, span: number, size: number, col: string, lower = false) {
    const dir = lower ? -1 : 1;
    Array.from(name).forEach((s, i) => {
      c.save();
      c.rotate(dir * ((i + 0.5) / name.length - 0.5) * span);
      text(s, 0, -dir * r, size, ((r * span) / name.length) * 1.1, col);
      c.restore();
    });
  }
  function star(x: number, y: number, w: number, h: number, col: string, trim: string, staff: string) {
    c.save();
    c.translate(x, y);
    c.scale(w / 100, h / 100);
    mark(
      "M-14-49H14V-25L35-37L49-13L27 0L49 13L35 37L14 25V49H-14V25L-35 37L-49 13L-27 0L-49-13L-35-37L-14-25Z",
      col,
      3,
      trim,
    );
    line("M0-38V39", 5, staff);
    line("M5-29C-9-37-11-21 1-15S8-7 0-2S-6 6 1 11S4 17-2 22", 4, staff);
    dot(5, -29, 3, staff);
    c.restore();
  }
  const cross =
    "M-31-80 Q0-106 31-80 Q26-59 22-44 Q36-37 44-22 L80-31 Q106 0 80 31 L44 22 Q36 37 22 44 L31 80 Q0 106-31 80 L-22 44 Q-37 36-44 22 L-80 31 Q-106 0-80-31 L-44-22 Q-36-37-22-44Z";
  function cityCrest(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    // Compass rose and the quartered municipal seal.
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      const tip = i % 2 ? 123 : 106;
      mark("M-14-50L0-" + tip + "L14-50Z", "#e1a75a", 2, "#271122");
      mark("M0-50L0-" + (tip - 7) + "L9-50Z", "#fff1c9");
    }
    const crest =
      "M-88 0 Q-88-22-71-33 L-68-57 Q-46-51-34-67 Q0-97 34-67 Q46-51 68-57 L71-33 Q88-22 88 0 Q88 22 71 33 L68 57 Q46 51 34 67 Q0 97-34 67 Q-46 51-68 57 L-71 33 Q-88 22-88 0 Z";
    mark(crest, "#9d1937", 10, ink);
    line(crest, 5, "#eee5ca");
    text("F", -70, 11, 33, 23, "#d79a55", 2);
    text("D", 70, 11, 33, 23, "#d79a55", 2);
    dot(0, 0, 58, navy, 1, "#e9debc");
    around("CITY OF SAINT CHARLES", 44, 4.72, 12, white);
    around("EST. 1809", 54, 1.09, 8, white, true);
    dot(0, 0, 39, white, 1.5);
    mark("M0 0H-38A38 38 0 0 1 0-38Z", "#173884");
    mark("M0 0H38A38 38 0 0 0 0-38Z", "#a71935");
    mark("M0 0V38A38 38 0 0 1-38 0Z", "#216045");
    mark("M0 0V38A38 38 0 0 0 38 0Z", "#42254f");
    line("M-39 0H39M0-39V39", 1.6, white);
    mark("M-4-37 C-5-27-23-29-21-17 Q-22-12-15-7 L-11-2H-24 C-24-14-33-12-28-22 Q-19-34-4-37Z", white);
    text("⚜", 16, -5, 28, 25, "#fff4bb", 0, ink, "serif");
    mark("M-33 6 Q-11 0-4 30 Q-10 14-33 6 M-25 13Q-11 17-8 31 Q-23 27-25 13", white);
    line("M5 32V13H27V21M3 13H30M11 12V6H22V12M11 17V30M17 17V26M23 17V24", 2, white);
    mark(
      "M-53 63L-64 53L-42 56V47 Q-25 42-3 52 Q21 60 42 48V59 L61 55L51 63L59 72L34 70Q23 75-4 69Q-31 57-43 69L-63 73Z",
      "#ab1531",
      1.5,
      white,
    );
    c.save();
    c.rotate(0.07);
    text("MISSOURI", 0, 63, 14, 79, white);
    c.restore();
    c.restore();
  }
  function metro(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    const blue = "#061f7b",
      brass = "#f5b637";
    mark("M-96 0L-80-8V-2H101V-8L118 0L101 8V2H-80V8Z M62-79L70-63H64V63H70L62 79L54 63H60V-63H54Z", blue);
    text("Metro", -31, -4, 45, 104, blue, 4, "#ffdc5a", serif, "normal");
    text("West", -28, 31, 45, 91, blue, 4, "#ffdc5a", serif, "normal");
    text("Fire Protection District", -29, 45, 10, 83, blue, 0, ink, "Arial");
    text("St. Louis County, MO", -29, 56, 10, 83, blue, 0, ink, "Arial");
    c.save();
    c.translate(62, 0);
    c.scale(0.505, 0.505);
    mark(cross, "#951622", 6, "#ffdf65");
    dot(0, 0, 48, "#a41617", 3, brass);
    line("M-23 31L26-33M-29-30L28 36M-12-19H14M0-27V27M-9 27H11", 4, brass);
    c.restore();
    c.restore();
  }
  function westCountySeal(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    mark(cross, "#b8313a", 6, white);
    dot(0, 0, 57, "#871025", 2);
    around("FIRE", 65, 1.01, 19, white);
    around("EMS", 80, 1, 19, white, true);
    text("WEST COUNTY", 0, -29, 12, 80, white);
    line("M-25 32L28-26M-28-26L25 32", 5, "#fff7db");
    mark("M-6 21V1H-20Q-30-6-20-12H-6V-25H6V-12H20Q30-6 20 1H6V21L12 27H-12Z", navy, 2, white);
    c.restore();
  }
  switch (id) {
    case "stcharles": {
      mark("M0 0H1090V214H676L650 174H0Z", "#0c1425");
      line("M12 174H650L676 214H1090", 2.5, "#f8ca78");
      const stripe = "M0 267H920";
      line(stripe, 45, "#201e24");
      line(stripe, 37, "#ab252d");
      line(stripe, 31, "#171920");
      cityCrest(159, 171, 116);
      const cream = "#ffe3a3";
      text("CITY OF ST. CHARLES", 347, 70, 37, 381, cream, 3, "#812635");
      text("FIRE DEPARTMENT", 372, 107, 28, 279, cream, 2.5, "#812635");
      text("MOBILE INTENSIVE CARE UNIT", 372, 128, 16, 256, cream);
      text("PARAMEDIC", 431, 275, 22, 134, cream);
      text("UNIT", 579, 275, 22, 78, cream);
      text("9427", 604, 105, 21, 75, white);
      star(615, 217, 54, 55, cream, "#a8752c", "#805224");
      cityCrest(776, 263, 32);
      for (let j = 0; j < 5; j++) line("M474 " + (189 + j * 6) + "h20", 3, "#afa5a4");
      break;
    }
    case "metrowest": {
      const blue = "#082e9e",
        yellow = "#ffdf52",
        stripe = "M136 171H511L637 303H884";
      c.lineJoin = "miter";
      line(stripe, 51, blue);
      line(stripe, 45, yellow);
      line(stripe, 35, blue);
      c.lineJoin = "round";
      star(83, 179, 285, 329, blue, blue, white);
      star(83, 179, 268, 310, blue, yellow, white);
      text("PARAMEDIC UNIT", 356, 181, 28, 265, white);
      metro(349, 72, 66);
      metro(765, 251, 37);
      text("Your Life... Our Mission.", 354, 139, 18, 226, navy, 0, ink, serif, "italic bold");
      text("3327", 607, 94, 24, 70, navy);
      text("EMERGENCY", 405, 222, 12, 83, blue);
      text("DIAL", 381, 240, 13, 30, blue);
      text("911", 418, 247, 31, 48, "#91111d");
      text("www.metrowest-fire.org", 448, 327, 17, 185, blue);
      break;
    }
    case "westcounty": {
      const blue = "#081739";
      mark("M10 0H1090V208H673L632 203L514 62H10Z", blue);
      line("M10 62H514L632 203L673 208H1090", 2, white);
      // Curved flag behind the Maltese cross, and the two-level white bolt.
      mark("M23 62L83 62Q115 89 157 83L208 225L28 271Z", white);
      for (let j = 0; j < 6; j++) {
        c.save();
        c.translate(0, j * 23);
        mark("M20 82Q91 79 170 96L187 108Q114 90 20 94Z", "#c72535");
        c.restore();
      }
      mark("M21 49L89 61L133 181L19 194Z", blue);
      for (let row = 0; row < 6; row++)
        for (let col = 0; col < 4; col++) {
          dot(41 + col * 15 + (row % 2) * 6, 74 + row * 15, 2.5, white);
        }
      const bolt = "M139 187H453L395 244H1090";
      c.lineJoin = "miter";
      line(bolt, 37, blue);
      line(bolt, 27, white);
      c.lineJoin = "round";
      westCountySeal(105, 179, 95);
      westCountySeal(773, 244, 38);
      text("WEST COUNTY", 333, 102, 39, 297, white, 3, "#620b17");
      text("EMS & FIRE", 332, 145, 38, 251, white, 3, "#620b17");
      text("3517", 589, 77, 24, 71, white);
      text("WEST COUNTY", 774, 301, 14, 123, white);
      break;
    }
    case "medic10": {
      const stripe = "M0 173H585L648 244H1089",
        red = "#ab0d25";
      line(stripe, 42, red);
      line(stripe, 35, white);
      line(stripe, 23, "#191b22");
      text("ST. LOUIS FIRE DEPT.", 226, 99, 35, 351, "#9e0d1b", 1.5, ink, "Arial");
      text("EMERGENCY MEDICAL SERVICES", 228, 121, 17, 322, "#841220", 0, ink, "Arial");
      text("10", 481, 313, 106, 91, "#c70c18", 5, "#1e1321", "Arial Black, Arial");
      dot(777, 249, 28, white, 3, red);
      text("S", 771, 258, 35, 26, red, 0, ink, serif, "bold italic");
      text("t", 787, 250, 22, 16, red, 0, ink, serif, "bold italic");
      text("L", 782, 268, 32, 23, red);
      text("FD", 773, 250, 13, 22, red);
      break;
    }
    case "gerald": {
      const band = "M0 208H863L905 191L1080 214",
        blue = "#17468f";
      line(band, 44, blue);
      line(band, 39, "#101824");
      c.save();
      c.translate(302, 139);
      around("GERALD", 62, 2.2, 35, blue);
      c.restore();
      star(302, 119, 52, 51, blue, white, white);
      text("EMS", 302, 179, 29, 112, blue, 0, ink, "Arial");
      line("M21 208H104L120 174L135 211H154L164 157L182 257L193 208H282", 7, "#121a27");
      line("M108 208L120 174L135 209H154L164 157L182 257L193 208", 2.3, white);
      line("M154 208L164 157L182 257L193 208", 3.5, ink);
      break;
    }
  }
  c.restore();
}
