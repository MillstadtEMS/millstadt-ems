// District 39 • fictional medication cinematic. Sizes, hand motions, and
// traces are decorative. No dosing logic, measurements, or patient images.
const ink = "#0f2234",
  gold = "#ffd76d",
  aqua = "#77f5db",
  white = "#f2f9ff";
const clamp = (n) => Math.max(0, Math.min(1, n));
const blend = (a, b, n) => {
  const x = clamp((n - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const cache = new Map();
function paint(c) {
  function shape(d) {
    if (typeof d !== "string") return d;
    if (!cache.has(d)) cache.set(d, new Path2D(d));
    return cache.get(d);
  }
  function line(d, color, w = 1) {
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke(shape(d));
  }
  function fill(d, color, edge, w = 1) {
    c.fillStyle = color;
    c.fill(shape(d));
    if (edge) line(d, edge, w);
  }
  function box(x, y, w, h, r, ...colors) {
    const a = new Path2D();
    a.roundRect(x, y, w, h, r);
    fill(a, ...colors);
  }
  function oval(x, y, w, h, ...colors) {
    const a = new Path2D();
    a.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    fill(a, ...colors);
  }
  function grad(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  }
  function text(label, x, y, size, color, max = 500, align = "center", font = "Arial, sans-serif") {
    c.font = "bold " + size + "px " + font;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(label, x, y, max);
  }
  function group(x, y, sx, sy, fn) {
    c.save();
    c.translate(x, y);
    c.scale(sx, sy);
    fn();
    c.restore();
  }
  return { c, line, fill, box, oval, grad, text, group };
}

function rig(p, t, recheck, stage) {
  const { c, line, fill, box, oval, grad, text, group } = p;
  box(-1600, -700, 4400, 2100, 0, grad(0, 0, 0, 545, "#537989", "#152837", "#25425a"));
  fill("M-100 0H1300L925 90H275Z", grad(0, 0, 0, 99, "#344e63", "#a9c6d1"));
  box(324, 53, 552, 285, 23, "#486378", "#254459", 8);
  box(341, 75, 518, 250, 16, grad(0, 75, 0, 277, "#7495aa", "#364d65"));
  line("M600 80V305", "#102d43", 6);
  for (let f = 0; f < 2; f++)
    group(f * 1200, 0, f ? -1 : 1, 1, () => {
      fill("M-80 0H56L313 78V355H-80Z", "#567889");
      for (let j = 0; j < 2; j++)
        group(0, 124 * j, 1, 1, () => {
          fill("M-18 31L205 75V176L-18 151Z", "#a7cad5", ink, 5);
          fill("M-18 40L195 82V165L-18 143Z", grad(40, 20, 95, 135, "#48667d", "#1a3144"));
          box(9, 80, 36, 58, 5, "#956850");
          box(48, 99, 56, 46, 7, "#ba8033");
          for (let i = 0; i < 3; i++) {
            box(108 + 24 * i, 102, 18, 45, 3, "#adc6d1");
            box(108 + 24 * i, 112, 18, 11, 1, "#498397");
          }
          fill("M9 42L72 56L7 142H-9Z", "#c4ffff20");
          box(15, 123, 41, 12, 5, ink);
        });
      line("M125 30L310 76H380", "#244860", 19);
      line("M125 30L310 76H380", "#ecfcff", 9);
      line("M226 0L394 40H592", "#c4ebef", 7);
      line("M237 0L397 35H600", "#5c8797", 4);
      box(351, 88, 80, 154, 9, "#33445a", ink, 5);
      for (let i = 0; i < 5; i++) box(367, 121 + 17 * i, 47, 7, 3, "#192e43");
      box(19, 295, 215, 47, 10, "#1b3146");
      line("M40 315H186", gold, 5);
    });
  box(455, 94, 290, 204, 20, "#15283a", "#8fa8b4", 6);
  box(471, 108, 258, 175, 9, "#051629");
  for (let i = 0; i < 9; i++) box(486 + i * 28, 121, 1, 142, 0, "#153244");
  for (let i = 0; i < 6; i++) box(486, 121 + i * 28, 225, 1, 0, "#153244");
  const wave = new Path2D();
  for (let i = 0; i < 224; i++) {
    const a = (i + t * 60) % 104;
    const h =
      a < 13
        ? 5 * Math.sin((Math.PI * a) / 13)
        : a > 23 && a < 30
          ? -8
          : a >= 30 && a < 36
            ? 35 - Math.abs(a - 33) * 12
            : a >= 36 && a < 41
              ? -13
              : a > 48 && a < 72
                ? 10 * Math.sin((Math.PI * (a - 48)) / 24)
                : 0;
    wave.lineTo(488 + i, 207 - h);
  }
  c.save();
  c.shadowColor = aqua;
  c.shadowBlur = 7;
  line(wave, aqua, 4);
  c.restore();
  oval(494, 139, 6, 6, aqua);
  text("39   /   SIM", 611, 149, 27, white, 190);
  text(stage, 600, 263, 25, recheck ? aqua : gold, 230);
  box(511, 304, 178, 16, 8, "#273c4c");
  for (let i = 0; i < 4; i++) oval(548 + i * 35, 312, 5, 5, i < 2 ? aqua : gold);
}

function drawMedic(p, x, emma, active, t, recheck) {
  const { c, group, fill, grad, line, oval, box, text } = p;
  const breath = Math.sin(t * 2 + (emma ? 0 : 1.1)),
    lean = active ? 7 : 0;
  const hair = emma ? "#492a2c" : "#241f25",
    skin = emma ? "#ffbc89" : "#cf835c",
    shade = emma ? "#ba604d" : "#8e4840";
  group(x, 163 + breath * 2 + (emma ? 10 : 0) + lean, emma ? 1 : -1, 1, () => {
    if (emma) {
      oval(-64, -58, 43, 41, hair, ink, 5);
      line("M-94 -53Q-95 -85 -59 -87M-88 -40Q-93 -70 -64 -76", "#9a5741", 5);
      fill("M-76 -50Q-97 60 -71 101L45 77L65 -27Z", hair, ink, 5);
    }
    fill(
      "M-179 218L-155 118Q-151 99 -104 85L-39 69H39L114 90Q148 98 158 128L177 224Z",
      grad(-94, 74, 22, 217, "#375878", "#162b47"),
      ink,
      6,
    );
    fill("M-145 118L-63 97L-72 119L-154 145Z M145 118L63 97L72 119L154 145Z", "#b2dddf");
    fill("M-155 143L-72 116L-73 125L-156 152Z M155 143L72 116L73 125L156 152Z", "#cadc57");
    fill("M-31 39L-36 83L0 121L36 83L31 39Z", grad(0, 41, 0, 105, shade, skin), ink, 4);
    fill("M-39 61L-66 84L-46 126L-25 104L-4 134Z M39 61L66 84L46 126L25 104L4 134Z", "#406486", ink, 4);
    line("M-3 127V204", ink, 5);
    oval(2, 151, 5, 5, "#718da2");
    fill("M-118 139H-54Q-52 178 -86 190Q-120 178 -118 139Z", "#dba140", ink, 4);
    fill("M-109 148H-63Q-66 171 -86 179Q-106 171 -109 148Z", "#1c4a7a");
    line("M-86 150V171M-96 155L-76 166M-96 166L-76 155", white, 5);
    box(20, 136, 120, 37, 6, active ? gold : ink, active ? "#fdf0ce" : "#50718f", 3);
    group(80, 163, emma ? 1 : -1, 1, () =>
      text(emma ? "EMMA" : "PARTNER", 0, 0, 24, active ? ink : white, 107),
    );
    c.rotate((emma ? 0.045 : -0.025) + 0.022 * Math.sin(t * 2) - 0.1 * recheck);
    const sx = emma ? 0.93 : 1.02;
    group(0, 0, sx, 1, () => {
      oval(-62, 9, 16, 21, shade, ink, 4);
      oval(66, 9, 15, 21, shade, ink, 4);
      fill(
        emma
          ? "M-64 -39Q-72 16 -53 42Q-30 79 7 84Q34 86 62 43Q78 10 65 -38Q4 -114 -64 -39Z"
          : "M-64 -44L-60 32L-49 63L-20 80Q14 93 42 77L61 59L68 10L63 -48Q13 -107 -64 -44Z",
        grad(-69, -2, 62, 1, shade, skin, emma ? "#ffd6aa" : "#edaf7d"),
        ink,
        5,
      );
      if (emma) {
        fill(
          "M-45 9Q-76 -1 -78 -31Q-87 -88 -31 -101Q34 -123 76 -68Q90 -36 66 -7Q56 -41 30 -54Q1 -15 -56 -14L-54 18Z",
          hair,
          ink,
          5,
        );
        line("M-57 -30Q17 -47 37 -82M-66 -50Q-5 -90 25 -79M41 -70Q57 -62 66 -38", "#a95f40", 6);
        line("M-44 -43Q0 -58 17 -77", "#db8454", 3);
        oval(-67, 29, 5, 6, gold);
      } else {
        fill(
          "M-63 16L-74 -34L-68 -61L-80 -78L-47 -76Q-14 -103 38 -94L25 -85Q51 -86 76 -70L64 -62L76 -42L65 9L52 -41Q2 -28 -44 -50Z",
          hair,
          ink,
          5,
        );
        line("M-54 -70Q-15 -52 45 -74M-45 -58Q-2 -39 38 -53", "#514047", 5);
        fill("M-61 12Q-43 45 -21 46L-1 41H27L48 48Q63 31 66 9L61 57Q56 87 12 89Q-33 87 -51 64Z", "#392832");
        fill("M-12 56Q12 46 34 56Q21 76 -12 56Z", skin);
      }
      for (let i of [-1, 1])
        group(8 + i * 30, 4, 1, 1, () => {
          const blink = (t + (emma ? 0 : 1.25)) % 3.9 < 0.115;
          if (!blink) {
            oval(0, 0, 14, 10, "#fff2df");
            oval(4, 4 - 6 * recheck, 8, 8, emma ? "#1a6c71" : "#583831");
            oval(5, 5 - 6 * recheck, 5, 5, ink);
            oval(2, 1 - 6 * recheck, 2.7, 2.7, white);
          }
          line("M-15 1Q-6 -13 14 -4", hair, emma ? 4 : 5);
          line("M-15 -17Q-7 -23 13 -16", hair, emma ? 4 : 7);
        });
      line("M11 8L17 25L8 28", shade, 4);
      line("M-7 50Q12 58 29 49", emma ? "#96423f" : "#633332", 4);
      if (emma) {
        oval(-31, 26, 14, 6, "#e96d6045");
        line("M-4 56Q10 61 20 56", "#f47866", 3);
      }
    });
  });
}

function glove(p, x, y, left, scale = 1) {
  const { group, fill, line, grad, box, oval } = p;
  group(x, y, left ? scale : -scale, scale, () => {
    fill("M-740 98L-151 -5L-113 58L-237 142L-740 183Z", grad(0, 0, 0, 100, "#3e6381", "#142d49"), ink, 5);
    fill("M-251 12L-221 7L-189 122L-214 133Z", "#bedece");
    fill("M-227 10L-215 8L-180 116L-189 122Z", "#d7e16c");
    fill(
      "M-178 9Q-148 -5 -129 -24L-83 -53Q-64 -60 -32 -44L-12 -34Q4 -23 -8 -7L-42 -2L-30 43Q-65 69 -123 72L-153 89Z",
      grad(2, -50, 2, 75, "#ffc162", "#f77b22", "#bf411a"),
      "#73341e",
      5,
    );
    for (let i = 0; i < 3; i++)
      box(
        -68 + i * 4,
        -30 + i * 21,
        65 - i * 3,
        27,
        14,
        grad(0, -27 + i * 21, 0, -3 + i * 21, "#ffb143", "#ef6a21"),
        "#9e3f1b",
        3,
      );
    fill(
      "M-125 20Q-85 4 -61 -25L-37 -49Q-12 -64 -4 -43Q-2 -31 -21 -12L-52 18L-68 44",
      grad(-44, -48, -55, 39, "#ffc266", "#f77c26"),
      "#a1451b",
      4,
    );
    line("M-131 -5L-151 21M-119 -4L-138 17M-73 -4Q-56 -22 -34 -40", "#ffbd56", 5);
    oval(-22, -43, 9, 4, "#ffd995");
  });
}

function syringe(p, n, accent) {
  const { box, grad, group, line, fill, text, oval } = p;
  const draw = blend(0.08, 0.43, n),
    push = blend(0.63, 0.84, n);
  const stop = 844 - 230 * draw * (1 - push),
    thumb = stop - 286;
  const lift = blend(0.43, 0.49, n),
    meet = blend(0.49, 0.6, n),
    end = blend(0.85, 1, n);
  group(-55 * (lift - meet + end), 449 + 12 * (lift - meet) + 64 * end, 1, 1, () => {
    box(thumb, -16, 290, 32, 7, grad(0, -16, 0, 16, "#9bbcca", white, "#7794a6"), ink, 4);
    box(thumb - 10, -53, 24, 106, 9, "#e5f7fa", ink, 5);
    glove(p, thumb - 10, 0, true);
    box(877, -15, 60, 30, 5, "#a5c4d0", ink, 5);
    box(893, -19, 25, 38, 5, accent, ink, 3);
    box(584, -46, 298, 92, 14, grad(0, -46, 0, 46, "#a6c6d9", "#e6f8fb", "#779bb1"), ink, 6);
    box(stop, -38, 874 - stop, 76, 6, grad(0, -38, 0, 38, "#5bc5c8", "#abffed", "#30849f"));
    box(stop - 17, -41, 25, 82, 6, "#17334a", ink, 3);
    box(576, -73, 24, 146, 9, grad(576, 0, 600, 0, "#7394b2", white), ink, 5);
    line("M612 -31H857", "#ffffffad", 8);
    box(696, -18, 93, 36, 8, "#193048");
    text("SIM", 743, 10, 28, white);
  });
  if (n < 0.49)
    group(935 + 200 * lift, 449 + 220 * lift, 1, 1, () => {
      glove(p, 120, 10, false, 0.92);
      fill(
        "M0 -17H21L37 -40H123Q134 -40 134 -28V28Q134 40 123 40H37L21 17H0Z",
        grad(0, -40, 0, 40, "#93b7c0", white, "#597d94"),
        ink,
        5,
      );
      box(-3, -25, 22, 50, 4, accent, ink, 3);
      box(43, -39, 67, 78, 3, accent);
      text("39", 76, 13, 36, ink);
    });
  if (n > 0.49)
    group(935 + 135 * (1 - meet), 449 + 212 * (1 - meet) + 35 * end, 1, 1, () => {
      glove(p, 140, 12, false);
      box(-4, -25, 80, 50, 10, "#71c7d0", ink, 5);
      box(22, -36, 38, 72, 9, white, ink, 4);
      box(55, -54, 114, 108, 24, "#224a69", ink, 5);
      box(65, -44, 94, 88, 19, ink);
      oval(112, -11, 13, 13, meet >= 1 ? aqua : gold);
      text("PORT", 112, 26, 25, white);
    });
}
function alternate(p, kind, n, t, accent) {
  const { group, line, fill, box, oval, grad, text } = p;
  const rise = blend(0.12, 0.54, n),
    drop = blend(0.79, 1, n);
  const u = rise - drop;
  group(600, 467 - 27 * u + 80 * drop, 1, 1, () => {
    glove(p, -121 + 70 * u, 12, true);
    glove(p, 121 - 70 * u, 12, false);
    if (kind === "fluid") {
      box(-65, -74, 130, 141, 23, grad(-65, 0, 65, 0, "#9fc3d7", "#e6f7fe", "#96afc4"), ink, 4);
      box(-57, -45 + 53 * u, 114, 95 - 53 * u, 12, "#50bcd5");
      box(-34, -30, 68, 53, 3, white);
      text("SIM", 0, 5, 24, ink);
      box(-13, 61, 26, 16, 3, accent, ink, 3);
      line("M0 79Q2 101 104 72T315 115", ink, 14);
      line("M0 79Q2 101 104 72T315 115", "#bcdce7", 8);
    } else if (kind === "sl") {
      box(-77, -44, 154, 96, 10, grad(-77, -44, 65, 65, "#7c9ead", white, "#6d93b3"), ink, 5);
      for (let i = 0; i < 3; i++) {
        oval(i * 48 - 48, 4, 20, 30, "#6895af", ink, 3);
        oval(i * 48 - 48, 4, 15, 24, white);
      }
    } else if (kind === "in") {
      box(-47, -32, 94, 95, 27, "#deeff6", ink, 4);
      box(-30, -50, 60, 28, 8, "#a5bcca", ink, 4);
      box(-16, -77, 32, 32, 6, white, ink, 4);
      box(-73, -41, 146, 19, 9, accent, ink, 4);
      text("SIM", 0, 26, 29, ink);
    } else if (kind === "oral") {
      fill("M-82 -50H82L56 69H-56Z", grad(-82, 0, 82, 0, "#5a879a", white, "#aed4e3"), ink, 5);
      oval(0, -50, 83, 21, "#b8d7e2", ink, 5);
      oval(0, -50, 69, 14, "#31576d");
      oval(0, -47, 58, 10, accent);
      text("SIM", 0, 30, 32, ink);
    } else if (kind === "neb") {
      line("M0 22V68Q3 109 159 64T355 102", ink, 23);
      line("M0 22V68Q3 109 159 64T355 102", "#83afc1", 14);
      fill(
        "M-71 -2Q-38 -86 0 -86Q38 -86 71 -2Q106 50 0 57Q-106 50 -71 -2Z",
        grad(-63, 0, 63, 0, "#49a4a4", "#b8f5e7", "#5c9fad"),
        ink,
        5,
      );
      line("M-50 -8Q-33 -49 -10 -64", white, 7);
      oval(0, 18, 30, 29, accent, ink, 5);
      box(-14, 17, 28, 55, 6, "#a3cadc", ink, 4);
      for (let i = 0; i < 16; i++) {
        const f = (t * 1.1 + i / 16) % 1;
        oval(
          20 * Math.cos(i * 2) + (i % 3) * 8,
          -6 - f * 91,
          7 + f * 9,
          8 + f * 12,
          "rgba(235,255,255," + 0.68 * (1 - f) * u + ")",
        );
      }
    } else {
      box(-84, -65, 168, 130, 18, "#e9f2ed", ink, 5);
      box(-81, -61, 162, 26, 10, accent);
      line("M-21 4H21M0 -17V25", "#15788a", 15);
      text("SIM", 0, 54, 23, ink);
    }
  });
}

export function renderMedication(
  ctx,
  { drug = "", doseLabel = "", volumeLabel = "", route = "", medic = "Emma", progress = 0, time = 0 } = {},
) {
  const { width, height } = ctx.canvas;
  if (!width || !height) return;
  const r = String(route || "")
      .trim()
      .toUpperCase(),
    label = String(drug || "Medication");
  const code = r.replace(/\s*\/\s*/g, "/");
  const kind = /^(PRACTICE PORT|IV|IO|IV\/IO|IO\/IV|INTRAVENOUS|INTRAOSSEOUS)( PUSH)?$/.test(code)
    ? /fluid|ringer|saline|infusion|drip/i.test(label)
      ? "fluid"
      : "port"
    : r === "SL"
      ? "sl"
      : r === "IN"
        ? "in"
        : /^(ORAL|PO|BY MOUTH)$/.test(r)
          ? "oral"
          : /^(NEB|NEBULIZED|NEBULISED|NEBULIZER|INHALED|INHALATION)$/.test(r)
            ? "neb"
            : "kit";
  const n = clamp(Number(progress) || 0),
    t = (Number(time) || 0) / 1000;
  const k = Math.min(width / 1200, height / 675),
    p = paint(ctx),
    { box, grad, oval, text } = p;
  const accent = /rocuro/i.test(label) ? "#ff9689" : /ketamine/i.test(label) ? "#c4afff" : aqua;
  const recheck = blend(0.84, 0.96, n);
  const stage =
    n < 0.09 ? "CHECK" : n < 0.45 ? "PREP" : n < 0.63 ? "READY" : n < 0.85 ? "DELIVERY" : "REASSESS";
  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(k, 0, 0, k, width / 2 - 600 * k, height / 2 - 337.5 * k);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    rig(p, t, recheck, stage);
    drawMedic(p, 280, true, medic !== "Partner", t, recheck);
    drawMedic(p, 920, false, medic === "Partner", t, recheck);
    box(-1500, 364, 4200, 302, 0, grad(0, 365, 0, 545, "#80a8b8", "#446b83", "#1d3b55"), ink, 6);
    box(-1500, 373, 4200, 5, 0, "#cbf8fc80");
    oval(607, 510, 507, 28, "#11243850");
    if (kind === "port") syringe(p, n, accent);
    else alternate(p, kind, n, t, accent);
    box(17, 538, 1166, 124, 22, "#081c30", "#7093ab", 3);
    box(40, 557, 8, 79, 4, accent);
    text(label, 69, 594, 44, white, 471, "left");
    text(r || "GAME SIMULATION", 69, 632, 27, accent, 466, "left");
    box(551, 559, 2, 76, 0, "#33516c");
    text("DOSE", 582, 576, 23, "#abccdd", 210, "left");
    text(String(doseLabel || "—"), 582, 625, 38, white, 249, "left");
    box(850, 549, 313, 95, 14, "#103547");
    text("VOLUME", 1007, 576, 23, aqua, 274);
    text(String(volumeLabel || "—"), 1007, 626, 43, aqua, 288, "center", "monospace");
    if (n > 0) box(49, 651, 1102 * n, 6, 3, recheck > 0.5 ? aqua : gold);
  } finally {
    ctx.restore();
  }
}
