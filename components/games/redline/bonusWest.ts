// Hospital transport units. References: American Response Vehicles' 2026
// deliveries for Christian Hospital NE (F-450) and Cardinal Glennon (F-550).
export function bonusWest(c: CanvasRenderingContext2D, id: string) {
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const red = "#bc1321",
    blue = "#0c1546",
    white = "#fff";
  function fill(d: string, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function line(d: string, width: number, col: string) {
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke(new Path2D(d));
  }
  function text(
    label: string,
    x: number,
    y: number,
    size: number,
    w: number,
    col: string,
    style = "bold",
    face = "Arial",
  ) {
    c.font = style + " " + size + "px " + face;
    c.fillStyle = col;
    c.fillText(label, x, y, w);
  }
  if (id === "christian") {
    fill("M0 27L677 276V360L0 93Z", "#051733");
    fill("M0 98L700 319V344L0 152Z", "#102553");
    fill("M23 135L678 304V365H23Z", "#ffffff0f");
    fill("M34 232L680 340V367H34Z", "#ffffff0d");
    const star = "M30 0H140V100L250 37L292 111L184 176L289 238L249 310L140 250V370H30V246L0 268V70L30 93Z";
    const brass = c.createLinearGradient(0, 0, 285, 35);
    brass.addColorStop(0, "#e3b538");
    brass.addColorStop(0.38, "#c9a138");
    brass.addColorStop(0.76, "#9b813842");
    brass.addColorStop(1, "#bda14411");
    fill(star, brass);
    line("M93 69L93 295", 10, white);
    line(
      "M73 89C108 57 125 105 100 123C69 144 78 157 101 172C122 185 102 204 89 213C72 226 91 241 101 246Q109 253 91 267",
      7,
      white,
    );
    fill("M63 101Q61 80 84 77L86 86L75 100Z", white);
    const serif = "Georgia, 'Times New Roman', serif";
    line("M341 54H400Q409 54 409 63V92H350Q341 92 341 84Z", 2.5, white);
    text("BJC", 375, 84, 32, 63, white, "normal", serif);
    text("HealthCare", 375, 128, 41, 226, white, "normal", serif);
    text("Christian Hospital", 375, 156, 25, 220, white, "normal", serif);
    text("EMS", 375, 197, 40, 100, white);
    text("AMBULANCE", 533, 245, 26, 202, white);
    text("8418", 504, 56, 21, 63, white);
    for (let i = 0; i < 5; i++) line("M599 " + (78 + i * 6) + "h13m6 0h13", 2, "#95a7c5");
    fill("M670 213L901 191H1080V254L670 301Z", "#051633");
    fill("M670 325L874 250V282L670 343Z", "#145397");
    fill(
      "M761 217H787V246L812 231L825 254L800 268L825 282L812 304L787 290V320H761V290L736 304L723 282L748 268L723 254L736 231L761 246Z",
      white,
    );
    line("M774 232V306", 4, blue);
    line("M768 239C778 232 787 245 772 253S791 262 774 273S780 283 775 294", 3, blue);
    fill("M920 216H970Q980 216 980 226V241H930Q920 241 920 230Z", white);
    text("BJC", 950, 236, 23, 54, blue, "bold", serif);
  } else if (id === "cardinal") {
    fill("M20 0H672V83C463-22 78 47 70 368H20Z", red);
    fill("M43 362C61 74 419-42 672 83C379-14 94 116 73 362Z", blue);
    fill("M25 13H670V22H25Z", white);
    line("M48 72H198M48 118H198", 2, white);
    text("NEONATAL & PEDIATRIC", 123, 90, 13, 142, white);
    text("TRANSPORT TEAM", 123, 111, 17, 145, white);
    for (let i = 0; i < 5; i++) line("M67 " + (147 + i * 6) + "h12m6 0h12", 2, "#fa8988");
    function sun(x: number, y: number, r: number, w: number, count: number, span: number) {
      c.save();
      c.translate(x, y);
      c.lineWidth = w;
      c.strokeStyle = red;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.stroke();
      for (let j = 0; j < count; j++) {
        const t = (j / count) * Math.PI * 2;
        c.beginPath();
        c.moveTo(Math.sin(t) * r, Math.cos(t) * r);
        c.lineTo(Math.sin(t) * span, Math.cos(t) * span);
        c.stroke();
      }
      c.restore();
    }
    sun(376, 304, 60, 15, 17, 195);
    // The shortened pediatric module has an additional rear-side window.
    c.beginPath();
    c.roundRect(207, 94, 105, 64, 9);
    c.fillStyle = "#0c101b";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = "#3a3c46";
    c.stroke();
    fill("M216 99H295L223 147H212V103Z", "#253452");
    fill("M616 248H671V353H616Z", "#20232b");
    sun(748, 244, 9, 1.9, 16, 31);
    text("SSM Health", 797, 269, 11, 64, "#4c6579", "normal");
    text("Cardinal", 755, 285, 17, 59, "#842230", "normal");
    text("Glennon", 815, 285, 17, 62, red);
    text("Children’s Hospital", 808, 299, 10, 82, "#25334a", "normal");
    fill("M884 205H1100V275L857 272Z", white);
    fill("M973 213H1023V235H973Z", "#22263a");
    fill("M977 216H1019V232H977Z", "#4383e6");
    line("M983 220H1013", 4, white);
  }
  c.restore();
}
