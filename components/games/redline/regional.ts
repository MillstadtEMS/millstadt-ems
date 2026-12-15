// Painted in chassis coordinates so both the garage art and the moving
// ambulance use the same reflective bands, lettering and door insignia.
export function regional(c: CanvasRenderingContext2D, id: string) {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const gold = "#ffe57e";
  const ink = "#100e14";
  const serif = "Georgia, 'Times New Roman', serif";

  function shape(d: string, color: string | null, w = 0, trim = ink) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (w) {
      c.strokeStyle = trim;
      c.lineWidth = w;
      c.stroke(p);
    }
  }

  function text(
    t: string,
    x: number,
    y: number,
    size: number,
    width: number,
    fill: string,
    trim: string,
    weight: number,
    face = serif,
    variant = "bold",
  ) {
    c.save();
    c.font = variant + " " + size + "px " + face;
    c.translate(x, y);
    c.scale(width / Math.max(1, c.measureText(t).width), 1);
    c.lineWidth = weight;
    c.strokeStyle = trim;
    c.strokeText(t, 0, 0);
    c.fillStyle = fill;
    c.fillText(t, 0, 0);
    c.restore();
  }

  function lifeStar(x: number, y: number, r: number, blue: string, trim: string) {
    c.save();
    c.translate(x, y);
    c.scale(r / 36, r / 36);
    shape(
      "M-10 -36H10V-17L27 -27L37 -9L21 0L37 10L27 27L10 17V36H-10V17L-27 27L-37 10L-21 0L-37 -9L-27 -27L-10 -17Z",
      blue,
      2.4,
      trim,
    );
    shape("M-1.7 -27Q0 -30 1.7 -27L.6 28H-.6Z", trim);
    const snake = "M4 -21C-1 -25 -12 -18 -2 -11S6 -2 0 2Q-8 8 0 14Q4 17 0 20";
    shape(snake, null, 4.4, blue);
    shape(snake, null, 2.2, trim);
    c.restore();
  }

  if (id === "edwardsville") {
    // A gold keyline bounds the stepped dark stripe, including the cab.
    shape("M10 62H457L553 219H671V0H10Z", "#090c14", 2.2, gold);
    shape("M670 0H1100V219H670Z", "#222a36", 2, gold);
    shape("M10 219H515L538 253H1090V286H517L494 252H10Z", "#221f21", 2.6, gold);
    lifeStar(89, 129, 36, "#389bfd", "#f5fbff");
    text("E", 182, 110, 42, 25, gold, ink, 4);
    text("DWARDSVILL", 282, 101, 28, 175, gold, ink, 3.8);
    text("E", 384, 110, 42, 25, gold, ink, 4);
    shape("M193 106H370", null, 5, ink);
    shape("M193 106H370", null, 2.2, gold);
    text("FIRE DEPARTMENT", 282, 123, 17, 162, gold, ink, 2.5);
    text("AMBULANCE", 281, 209, 29, 173, "#2776c6", "#fff", 4.3, "Arial, sans-serif", "italic 900");
    text("1342", 603, 101, 33, 83, gold, ink, 2.5);
    // Small eagle emblem with crossed tools.
    shape(
      "M601 144C590 145 586 128 571 120Q590 116 600 126L604 119L613 121L607 126Q621 115 635 120C623 124 620 146 607 144L612 152H596Z",
      gold,
      1,
    );
    shape("M574 121L594 133M581 127L595 137M632 121L611 133M625 127L611 137", null, 1.6, "#9f7824");
    shape("M602 164A14 14 0 1 1 603 164Z", ink, 2.2, gold);
    shape("M592 140L613 162M612 140L591 162M589 143L595 137M610 137L616 143M595 166H611L605 173H600Z", null, 2, gold);
    text("EFD", 603, 152, 8, 16, gold, ink, 1.5);
    for (const [t, y, w] of [
      ["Advanced", 277, 57],
      ["Life", 292, 30],
      ["Support", 307, 48],
    ] as const) {
      text(t, 90, y, 15, w, gold, "#70221c", 1, "'Apple Chancery', Georgia, serif", "bold italic");
    }
    text("cityofedwardsville.com", 445, 333, 11, 132, "#34151e", "#a7212b", 0.6, "Arial, sans-serif");
    // Interlocked EFD mark spans the lower door stripe.
    text("F", 757, 283, 47, 24, gold, "#721620", 7);
    text("D", 796, 283, 47, 30, gold, "#721620", 7);
    shape("M791 251C779 236 756 255 776 266C751 286 781 304 792 284M773 266H788", null, 11, ink);
    shape("M791 251C779 236 756 255 776 266C751 286 781 304 792 284M773 266H788", null, 7, gold);
  } else if (id === "university") {
    const foil = "#ffdf87";
    const shadow = "#802921";
    shape("M5 0H671V210L491 88H5Z", "#0e1019");
    shape("M672 0H1100V191H672Z", "#12121a");
    const belt = "M12 249H499L570 294H900";
    shape(belt, null, 47, "#331b1d");
    shape(belt, null, 43, "#943533");
    shape(belt, null, 38, "#211d23");
    // The name follows the two opposing bows on either side of the star.
    const old = "'Old English Text MT', 'UnifrakturCook', Georgia, serif";
    // The gold blackletter can be drawn by the platform math font. Keep
    // a standard serif fallback on devices missing those glyphs.
    c.font = "bold 24px " + old;
    const useFraktur = c.measureText("𝖎").width !== c.measureText("𝖀").width;
    function lettering(s: string) {
      if (!useFraktur) return s;
      return s.replace(/[A-Za-z]/g, (ch) => {
        const code = ch.charCodeAt(0);
        return String.fromCodePoint(code >= 97 ? 0x1d586 + code - 97 : 0x1d56c + code - 65);
      });
    }
    function arch(s: string, y: number, w: number, lift: number) {
      const dx = w / s.length;
      Array.from(s).forEach((letter, i) => {
        const u = (i + 0.5) / s.length - 0.5;
        c.save();
        c.translate(302 + u * w, y + u * u * 4 * lift);
        c.rotate(Math.atan((8 * u * lift) / w));
        if (letter !== " ") {
          const upper = letter.toUpperCase() === letter;
          text(
            lettering(letter),
            0,
            0,
            upper ? 27 : 24,
            dx * (upper ? 1.06 : letter === "i" ? 0.64 : 0.84),
            foil,
            shadow,
            1.6,
            old,
          );
        }
        c.restore();
      });
    }
    arch("University City", 109, 222, 20);
    lifeStar(302, 133, 15, foil, "#d78d46");
    for (const sign of [1, -1]) {
      c.save();
      c.translate(302, 133);
      c.scale(sign, 1);
      shape("M23 0C40 -9 33 8 52 0Q47 9 35 4Q34 -2 28 3Q37 5 28 7Q21 8 23 0Z", foil);
      c.restore();
    }
    arch("Fire-Rescue", 172, 172, -11);
    text(lettering("Advanced Life Support"), 302, 195, 21, 214, foil, shadow, 1.5, old);
    text("LET’S", 97, 119, 18, 47, foil, shadow, 2, "Arial, sans-serif", "italic 900");
    text("ROLL", 88, 134, 18, 45, foil, shadow, 2, "Arial, sans-serif", "italic 900");
    c.save();
    c.translate(762, 230);
    for (let i = 0; i < 4; i++) {
      shape("M-11 -8L-16 -21Q0 -32 16 -21L11 -8Z", "#ae3d26", 1.2, foil);
      shape("M-11 -9L-19 -19M-10 -10L-16 -20M-12 -4L-21 -12", null, 1, foil);
      c.rotate(Math.PI / 2);
    }
    shape("M0 16A16 16 0 1 1 .1 16Z", "#382728", 2, foil);
    text("U CITY", 0, -17, 6, 20, foil, shadow, 0.8);
    text("FIRE", 0, 22, 6, 16, foil, shadow, 0.8);
    shape("M-10 7L-4 5L0 -10L6 4L10 7H3L0 4L-3 7Z", foil);
    c.restore();
  }
  c.restore();
}
