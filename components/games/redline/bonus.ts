// Troy 2043 and Alton Memorial 70, passenger-side views.
export function bonus(c: CanvasRenderingContext2D, id: string) {
  c.save();
  c.lineJoin = "round";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const ink = "#111322",
    gold = "#ffdc80",
    blue = "#002c81",
    white = "#fff",
    serif = "Georgia, serif",
    sans = "Arial, sans-serif";
  function draw(d: string, f: string | CanvasGradient | null, w = 0, col = ink) {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (w) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function label(t: string, x: number, y: number, w: number, h: number, f: string, font = serif, s = 0, trim = ink) {
    c.save();
    c.translate(x, y);
    c.font = "bold " + h + "px " + font;
    c.scale(w / Math.max(1, c.measureText(t).width), 1);
    if (s) {
      c.strokeStyle = trim;
      c.lineWidth = s;
      c.strokeText(t, 0, 0);
    }
    c.fillStyle = f;
    c.fillText(t, 0, 0);
    c.restore();
  }
  function star(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 40, r / 40);
    draw(
      "M-12 -40H12V-20L29 -30L40 -10L23 0L40 10L29 30L12 20V40H-12V20L-29 30L-40 10L-23 0L-40 -10L-29 -30L-12 -20Z",
      blue,
      4,
      white,
    );
    draw("M0 -30V31M4 -22C-10 -27 -9 -15 1 -10S5 0 0 3S-4 8 1 13S3 18 0 20", null, 3, white);
    c.restore();
  }
  if (id === "troy") {
    const stripe = "M0 128H89L172 239H1100";
    draw(stripe, null, 34, white);
    draw(stripe, null, 25, "#79021a");
    draw(stripe, null, 19, white);
    label("TROY", 265, 107, 190, 61, gold, serif, 4);
    label("FIRE PROT. DIST.", 265, 145, 231, 33, gold, serif, 3.5);
    label("AMBULANCE", 265, 181, 190, 32, blue, sans, 5, white);
    star(604, 155, 34);
    label("ALS", 83, 295, 30, 15, gold, serif, 2);
    label("DIAL 911", 83, 314, 60, 15, gold, serif, 2);
    label("2043", 928, 218, 55, 17, gold, serif, 2);
    c.save();
    c.translate(777, 262);
    for (let i = 0; i < 4; i++) {
      draw("M-13 -12L-20 -30Q0 -38 20 -30L13 -12Z", ink, 2, gold);
      draw("M-14 -13L-26 -27L-17 -15", null, 2, white);
      c.rotate(Math.PI / 2);
    }
    draw("M0 18A18 18 0 1 1 .1 18Z", ink, 1.4, gold);
    label("TROY", 0, -21, 21, 8, gold);
    label("FIRE DEPT.", 0, 29, 29, 7, gold);
    label("T", 0, 8, 15, 22, gold);
    label("F", -10, 4, 8, 12, gold);
    label("D", 10, 4, 8, 12, gold);
    for (const sign of [1, -1]) for (let i = -3; i <= 3; i++) label("•", sign * 25, i * 3.2, 5, 7, gold);
    c.restore();
  } else if (id === "alton") {
    const fade = c.createLinearGradient(100, 168, 866, 369);
    fade.addColorStop(0, "#0070d2");
    fade.addColorStop(0.42, "#298bdd");
    fade.addColorStop(0.86, "#a7d8ff");
    fade.addColorStop(1, "#eff9ff");
    draw("M0 167 C333 158 488 244 674 234 L888 238V370H0Z", fade);
    draw(
      "M0 119C264 125 612 247 541 155C450 40 580 74 690 66M0 148C338 158 669 297 635 201L566 100",
      null,
      17,
      "#cfeaf9",
    );
    label("A", 252, 103, 57, 57, blue);
    label("LTON", 332, 104, 104, 29, blue);
    label("M", 223, 136, 43, 39, blue);
    label("EMORIAL", 320, 136, 153, 29, blue);
    label("HOSPITAL", 297, 164, 149, 23, "#298452", sans);
    draw("M150 76Q200 67 189 79C157 107 271 67 278 96", null, 4, "#338c56");
    draw("M154 82Q188 75 176 84C146 110 268 72 278 102", null, 4, "#0070bc");
    label("A M B U L A N C E", 296, 237, 202, 28, white, sans);
    label("70", 105, 337, 117, 97, white, sans);
    for (const [t, w, y] of [
      ["ADVANCED", 84, 291],
      ["LIFE SUPPORT", 109, 306],
      ["UNIT", 36, 321],
    ] as const)
      label(t, 427 + w / 2, y, w, 14, white, sans);
    draw("M427 326H453V341H427Z", blue);
    label("BJC", 440, 338, 23, 14, white);
    label("HealthCare", 486, 338, 61, 12, blue);
    star(405, 300, 8);
    draw("M746 249L756 242H798L808 249Q800 254 806 286L777 302L748 286Q754 254 746 249Z", "#eba944", 3, "#462538");
    label("ALTON MEMORIAL", 777, 254, 43, 6, blue);
    label("HOSPITAL", 777, 262, 27, 6, blue);
    star(777, 277, 12);
    label("EMS", 777, 294, 17, 7, blue);
  }
  c.restore();
}
