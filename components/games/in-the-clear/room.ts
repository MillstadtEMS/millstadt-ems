type Paint = string | CanvasGradient;

// One architectural pass, in 100-unit tiles. The same illustration continues
// off the board so a wide display can reveal the rest of the department.
export function paintRoom(c: CanvasRenderingContext2D, night: boolean) {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  const ink = "#102447";
  function box(x: number, y: number, w: number, h: number, fill: Paint, r = 0, edge?: string) {
    c.fillStyle = fill;
    if (!edge && !r) {
      c.fillRect(x, y, w, h);
      return;
    }
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
    if (edge) {
      c.lineWidth = 2.5;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function shape(path: string, fill?: Paint, edge?: string, width = 2) {
    const p = new Path2D(path);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function fade(x: number, y: number, u: number, v: number, ...colors: string[]) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function vertical(y: number, h: number, ...colors: string[]) {
    return fade(0, y, 0, y + h, ...colors);
  }
  function glow(x: number, y: number, w: number, h: number, color: string) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    box(-1, -1, 2, 2, g);
    c.restore();
  }
  function at(x: number, y: number, draw: () => void, s = 1) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    draw();
    c.restore();
  }
  function star(x: number, y: number, s: number) {
    at(x, y, () => shape("M0 -10 Q1 0 8 0 Q1 0 0 10 Q-1 0 -8 0 Q-1 0 0 -10", "#f7ffff"), s);
  }

  // Beyond the glass: cool sky, warm windows and a row of low rooftops.
  box(-900, -160, 2700, 163, vertical(-160, 160, "#02092e", "#123099", "#08adf0"));
  glow(337, -47, 540, 150, "#327fff98");
  for (let i = 0; i < 89; i++) {
    const x = i * 31 - 900,
      y = -154 + ((i * 53) % 103);
    box(x, y, 2, 2, "#f1faff");
    if (i % 11 === 0) star(x, y, 0.52);
  }
  for (let i = 0; i < 46; i++) {
    const x = i * 60 - 901,
      y = -15 - ((i * 17) % 67);
    box(x, y, 64, 90, i % 2 ? "#123873" : "#0a2862");
    for (let j = 0; j < 6; j++) {
      const u = x + 8 + 17 * (j % 3),
        v = y + 8 + 13 * Math.floor(j / 3);
      box(u, v, 8, 6, (i + j) % 4 ? "#75dbff91" : "#ffcb78");
    }
  }
  box(-900, -20, 2700, 21, "#09204b");
  for (let i = -8; i < 18; i++) {
    const x = i * 100 + 42;
    glow(x, -22, 44, 30, "#ff8f35a2");
    box(x - 4, -25, 8, 4, "#ffe8a0", 2);
  }

  // The dry hall has pearl blue tiles. The freshly mopped tiles are darker,
  // with long reflections of each window and thin, interrupted glints.
  box(-900, 92, 2700, 1208, vertical(100, 1100, "#4088b5", "#9cc7e0", "#7196c4"));
  box(-900, 100, 2700, 500, vertical(100, 500, "#165d9a", "#44becb", "#349cc3", "#247ba5"));
  box(-900, 1200, 2700, 100, vertical(1200, 100, "#7c8dab", "#e6b592", "#ffcf88"));
  for (let y = 100; y < 1300; y += 100) {
    const wash = vertical(y, 100, "#122e6d29", "#fff0", "#ddfaff20", "#14285220");
    box(-900, y, 2700, 100, wash);
    box(-900, y, 2700, 2, "#102b582f");
    box(-900, y + 2, 2700, 2, "#ffffff40");
    for (let x = -900; x < 1800; x += 100) {
      if ((x + y) % 200 === 0) box(x, y, 100, 100, "#f6ffff0d");
      box(x, y, 2, 100, "#163f632f");
      box(x + 2, y, 1, 100, "#fff3");
    }
  }
  for (let x = -800; x < 1800; x += 200)
    at(x, 0, () => {
      glow(50, 158, 87, 420, "#00fff882");
      shape("M15 102 H84 L111 559 H-15Z", vertical(102, 464, "#afffff92", "#64f5ff26", "#a3eaff00"));
      shape("M101 100 H184 L78 479 H6Z", vertical(100, 380, "#ebfcff5c", "#f3feff00"));
      box(12, 103, 6, 316, vertical(103, 316, "#e8faffc5", "#c7fdff00"));
      for (let j = 0; j < 9; j++) {
        const u = 3 + ((j * 53 + x + 820) % 85),
          v = 127 + ((97 * j + x + 820) % 434);
        box(u, v, 10 + ((j * 17) % 47), 2.5, "#d5ffff69", 1.2);
        if (j % 3 === 0) box(u - 13, v + 5, 23, 2, "#e4ffff70", 1);
      }
      glow(42, 1259, 100, 127, "#ffe398c0");
    });
  for (let i = 0; i < 19; i++) {
    const x = 22 + ((i * 191) % 850),
      y = 133 + ((i * 59) % 445);
    glow(x, y, 30, 19, "#c6faff90");
    star(x, y, 0.5 + 0.36 * (i % 3));
  }
  if (night) box(-900, 700, 2700, 500, "#08164091");
  // Pools from the real ceiling fixtures stay quieter than the alert cones.
  for (let x = -800; x < 1800; x += 400) {
    glow(x + 50, 866, 245, 350, night ? "#a7caff39" : "#e0f8ff63");
    glow(x + 248, 1065, 171, 348, night ? "#73d5ff26" : "#dff8ff50");
    box(x + 28, 735, 43, 407, vertical(735, 407, "#fff0", "#ffffff17", "#fff0"));
  }

  // Steel spandrels between the five individual glass doors.
  box(-900, 0, 2700, 100, vertical(0, 100, ink, "#365378", "#577ca0", "#182c55"));
  box(-900, 95, 2700, 6, "#092048");
  box(-900, 101, 2700, 3, "#b9f2ff");
  for (let i = -1; i <= 4; i++)
    at(200 * i, 0, () => {
      if (i >= 0) {
        box(5, 2, 90, 95, ink, 6);
        box(10, 7, 80, 84, vertical(7, 84, "#075486", "#11bbda", "#063775"), 3);
        shape("M11 17 L57 8 L13 78 H11Z M63 8 H80 L30 88 H14Z", "#c1f9ff45");
        box(48, 7, 4, 84, "#122f59");
        box(44, 36, 3, 23, "#d6eaf4", 1);
        box(53, 36, 3, 23, "#d6eaf4", 1);
        box(11, 3, 78, 6, "#7ff7ff", 2);
        box(11, 93, 78, 5, "#b8ffff", 2);
      }
      for (const x of [97, 182]) {
        box(x, 0, 21, 94, fade(x, 0, x + 21, 0, "#264c74", "#9dc5e5", "#4f7492", "#1f3c5d"));
        box(x, 76, 21, 18, "#263b56");
      }
      box(124, 21, 51, 23, "#101f44", 5);
      box(130, 26, 39, 9, "#fffbd7", 3);
      glow(150, 31, 55, 30, "#fff5a39c");
      box(127, 63, 45, 23, "#294564", 3);
      for (let k = 0; k < 3; k++) box(132, 67 + k * 6, 35, 3, "#0d2d4e");
    });

  function monitor() {
    glow(0, -38, 96, 74, "#06dafa91");
    box(-20, -6, 40, 7, "#10294d", 3);
    box(-7, -23, 14, 20, "#334e72", 2);
    box(-47, -71, 94, 58, vertical(-71, 58, "#324f75", "#122649"), 5, "#0a183a");
    box(-40, -64, 80, 42, vertical(-64, 42, "#006297", "#16396e"), 3);
    box(-36, -59, 28, 4, "#98f4fb");
    box(-36, -48, 20, 19, "#58bbe8");
    for (let k = 0; k < 3; k++) box(-9, -48 + k * 7, 38 - (k % 2) * 13, 3, "#75cedf");
    shape("M-40 -64 H9 L-17 -22 H-40Z", "#dcffff23");
    box(29, -19, 7, 3, "#8bfab4");
  }
  // Station. Dark fascia, cyan toe kick and a rounded counter lip.
  box(-900, 600, 2700, 100, vertical(600, 100, "#0b3765", "#224b77", "#0a264b"));
  box(-900, 694, 2700, 9, "#8af6ff");
  box(-900, 704, 2700, 36, vertical(704, 36, "#05e3f860", "#09ebff00"));
  for (let i = -9; i < 18; i++) box(i * 100 + 3, 660, 94, 25, vertical(660, 25, "#123363", "#285785"), 3);
  box(-900, 594, 2700, 63, vertical(595, 62, "#38799f", "#69c4d8", "#b2ebfb", "#476797"));
  box(-900, 596, 2700, 3, "#e3feff");
  box(-900, 643, 2700, 4, "#e7fdff");
  box(-900, 654, 2700, 5, "#071e47");
  for (const x of [112, 782]) {
    at(x, 618, monitor, 0.75);
    const u = x < 450 ? 183 : 662;
    box(u + 5, 620, 48, 22, "#385d7e6e", 3);
    box(u, 614, 48, 22, "#dfd2ad", 3, ink);
    box(u + 5, 611, 43, 22, "#fffdf3", 3);
    for (let k = 0; k < 3; k++) box(u + 10, 616 + k * 5, 26, 2, "#6f9abd");
    box(x - 32, 619, 64, 10, "#294464", 3);
    for (let j = 0; j < 8; j++) box(x - 28 + j * 7, 621, 5, 4, "#84b7d9");
  }

  // A little folding sign. The silhouette is a slipping medic with two boots.
  at(858, 614, () => {
    glow(0, 0, 50, 19, "#032444bb");
    shape("M-21 -73 H21 L38 0 H-35Z", "#d8800a", ink, 3);
    shape("M-21 -73 H21 L29 0 H15 L14 -8 H-16 L-17 0 H-30Z", vertical(-73, 73, "#fff987", "#ffbc0a"), ink, 3);
    box(-10, -68, 20, 5, "#513611", 2);
    shape(
      "M-12 -34 L1 -40 L11 -33 L17 -36 M4 -38 L9 -50 L16 -50 M-6 -37 L-14 -46 M-7 -36 L2 -27",
      undefined,
      ink,
      5,
    );
    box(-19, -40, 11, 11, ink, 5);
    shape("M-21 -20 H10 M3 -15 H19", undefined, ink, 3);
  });
  // Family rooms and corridors extend out of the playable area.
  function bed() {
    box(-55, -46, 124, 199, "#0717355c", 23);
    box(-61, -64, 122, 207, "#597a9e", 17, ink);
    box(-54, -61, 108, 193, "#ecf7fc", 15);
    box(-43, -51, 86, 42, vertical(-51, 42, "#fff", "#c2dced"), 14, "#7693ad");
    box(-54, 0, 108, 127, vertical(0, 127, "#5fa6cd", "#a1dcec", "#6496bb"), 11);
    box(-55, -5, 110, 20, "#e4f5ff", 6);
    box(-60, 114, 120, 26, "#d4edf6", 8, ink);
    for (const u of [-62, 51]) box(u, 15, 11, 77, "#d9f6fa", 4, ink);
  }
  function waitingRoom() {
    // Stitching and curved seat cushions, with space left for the door.
    for (const x of [21, 94, 167]) {
      box(x, 50, 76, 81, "#09244f55", 13);
      box(x, 43, 74, 80, "#2a5169", 10, ink);
      box(x + 7, 73, 61, 44, vertical(73, 44, "#18608d", "#3c97b0", "#247499"), 9, ink);
      box(x + 6, 41, 62, 38, vertical(41, 38, "#5acbda", "#21759d"), 11, ink);
      box(x + 14, 47, 46, 4, "#bbffff63", 2);
    }
    box(31, 147, 133, 66, "#1830496b", 16);
    box(25, 138, 133, 66, vertical(138, 66, "#eab488", "#b2704f"), 16, ink);
    at(66, 171, () => {
      c.rotate(0.28);
      box(-16, -20, 33, 42, "#e5f4ff", 3, ink);
      box(-14, -16, 29, 24, "#e67264", 1);
      box(-11, 12, 21, 3, ink);
    });
    at(216, 171, () => {
      box(-34, -27, 62, 66, "#2c3f59", 26, ink);
      box(-29, -22, 52, 55, "#c98c69", 22, ink);
      for (let j = 0; j < 9; j++) {
        c.rotate(0.698);
        const length = j % 2 ? 44 : 34;
        shape("M0 0Q-19 -21 0 -" + length + " Q19 -23 0 0", j % 2 ? "#47b99a" : "#26948a", ink);
      }
    });
  }
  function wing(right: boolean) {
    for (let i = 0; i < 3; i++)
      at(75 + i * 278, 0, () => {
        for (const y of [103, 349, 703, 950]) {
          box(0, y, 270, 235, "#203c61", 12, "#092041");
          box(6, y + 6, 258, 220, vertical(y, 220, "#294771", "#6d95b6"), 8);
          box(5, y + 5, 260, 28, "#284672", 4);
          box(23, y + 15, 108, 8, "#bbebff", 3);
          glow(75, y + 42, 116, 88, "#4bdafa88");
          if ((i + (right ? 1 : 0)) % 2 === 0 ? y === 349 : y === 703) {
            at(0, y, waitingRoom);
            continue;
          }
          at(83, y + 94, bed, 0.91);
          box(160, y + 69, 82, 119, "#365b80", 8, ink);
          for (let k = 0; k < 3; k++) {
            box(165, y + 76 + 35 * k, 72, 30, "#84afc6", 3);
            box(188, y + 81 + 35 * k, 25, 6, "#345676", 2);
          }
          at(201, y + 76, monitor, 0.82);
          for (let k = 0; k < 4; k++) {
            const u = k * 11 + 219;
            box(u, y + 5, 16, 216 - (k % 2) * 7, fade(u, 0, u + 16, 0, "#246386", "#75cac4", "#377eb2"), 5);
          }
        }
        at(100, 636, monitor);
        at(175, 580, () => box(0, 0, 52, 55, "#275982", 5, ink));
      });
    for (const y of [182, 424, 766, 1007]) {
      box(0, y, 45, 145, "#0c3351", 7, ink);
      box(8, y + 5, 28, 134, vertical(y, 145, "#8adedc", "#408fbb", "#3e6690"), 5);
      box(4, y + 8, 8, 120, "#beffff", 4);
      glow(5, y + 65, 49, 111, "#9bf3ff82");
    }
    box(0, -160, 904, 1460, fade(0, 0, 895, 0, "#02143540", "#040c30b8", "#030b26ec", "#030922"));
    box(0, 0, 5, 1300, ink);
  }
  // Warm door recesses at the safe start, with the light spilling up the hall.
  for (let i = -4; i <= 8; i++)
    at(i * 200, 1200, () => {
      glow(50, 85, 112, 139, "#ff9c2678");
      box(-12, 93, 126, 7, "#fdf6c1");
      box(117, 8, 63, 98, "#294264", 4, ink);
      box(125, 12, 47, 95, vertical(12, 83, "#736372", "#db8753", "#ffba5b"), 3);
      box(128, 18, 41, 8, "#fffad5", 3);
      glow(149, 25, 56, 51, "#ffdc939e");
      box(130, 64, 28, 24, "#7a503a", 4);
      box(133, 67, 22, 4, "#ffc987");
    });
  at(900, 0, () => wing(true));
  c.save();
  c.scale(-1, 1);
  wing(false);
  c.restore();
  for (const x of [0, 900]) glow(x, 650, 100, 747, "#06134363");
  c.restore();
}
