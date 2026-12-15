// Poses are assembled once from the site's original uniform, face, boots
// and raised fists. Coordinates refer to the source artwork, before outlining.
type Art = HTMLImageElement | HTMLCanvasElement;
type Context = CanvasRenderingContext2D;
export const fists = "kit/shake/dylan-hanging-arms";

function cut(c: Context, source: Art, mask: string) {
  c.save();
  c.clip(new Path2D(mask));
  c.drawImage(source, 0, 0);
  c.restore();
}

function reach(c: Context, arms: Art, x: number, y: number, right: boolean, angle: number, orange = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  // Fit the isolated fist and forearm to a short sleeve at the new shoulder.
  c.save();
  if (!right) {
    c.clip(new Path2D("M-32 -188H32V-137L10 -130L8 -78L9 -45L14 -21H-32Z"));
    c.fillStyle = "#ad2752";
    c.fillRect(-17, -143, 26, 8);
  }
  c.drawImage(arms, right ? 263 : 145, 6, 62, 198, -31, -187, 62, 198);
  c.restore();
  if (right) c.scale(-1, 1);
  const sleeve = c.createLinearGradient(-26, 0, 32, 0);
  sleeve.addColorStop(0, orange ? "#a53317" : "#060d1c");
  sleeve.addColorStop(0.45, orange ? "#fa7723" : "#293551");
  sleeve.addColorStop(1, orange ? "#c54910" : "#101b30");
  const shape = new Path2D("M-25 -21L11 -41Q24 -22 46 -17L36 57L-20 22Q-30 0 -25 -21Z");
  c.fillStyle = sleeve;
  c.strokeStyle = orange ? "#83260b" : "#080d18";
  c.lineWidth = 2;
  c.fill(shape);
  c.stroke(shape);
  if (orange) {
    c.fillStyle = "#e2ddd5";
    c.fill(new Path2D("M-25 -15L14 -35L18 -30L-25 -8Z"));
  }
  c.restore();
}

// Native coordinates of the two 192 px wide dress uniform portraits.
// Split at the hips so one boot kicks up while the other trails behind.
function boots(c: Context, image: Art, male: boolean) {
  const crotch = male ? 267 : 251;
  const left = male ? "M45 232H97V510H21L22 315L47 308L49 260Z"
    : "M47 220H97V518H20L26 310L48 289L49 242Z";
  const right = male ? "M96 232H146L143 289L150 314H170V512H96Z"
    : "M96 220H141L142 288L157 300H170V516H96Z";
  for (const side of [-1, 1]) {
    const hip = side < 0 ? 72 : 118;
    c.save();
    c.translate(hip, crotch);
    c.rotate(side < 0 ? 0.24 : -0.08);
    c.translate(-hip, -crotch);
    cut(c, image, side < 0 ? left : right);
    c.restore();
  }
}

function officer(c: Context, image: Art, arms: Art, male: boolean) {
  reach(c, arms, 187, 213, false, -0.09);
  c.save();
  c.translate(240, 86);
  c.scale(1.18, 1.18);
  c.translate(-96, 0);
  boots(c, image, male);
  // The free hand stays at the radio belt. Exclude the original lowered
  // arm on the leading side, including the fingers alongside the trousers.
  cut(c, image, male
    ? "M10 0H192V315H151L145 264H46L46 219L53 157L42 137L51 100Z"
    : "M12 0H192V300H143L138 247H48L52 200L56 148L45 136L50 100Z");
  c.restore();
}

const tops: Record<number, [number, number, number, string]> = {
  // Shoulder height, waist centre and scale of each portrait.
  2: [226, 202, 0.57, "M121 0H375V244Q290 266 276 400L270 500H80L65 362L69 284L134 229L156 189L121 177Z"],
  8: [294, 232, 0.58, "M84 0H400V306L343 323L333 422L314 500H131L93 340L88 305L125 276L176 272L180 241L132 199L144 185L135 128L105 159L104 133L104 101Z"],
  9: [303, 208, 0.58, "M0 0H430V300L328 313L295 386L293 500H113L80 331L89 308L143 291L87 257L130 199L124 165L85 123L0 111Z"],
};

export function flightPose(index: number, portrait: Art, arms: Art, uniform: Art) {
  const tile = document.createElement("canvas");
  tile.width = 480;
  tile.height = 720;
  const c = tile.getContext("2d");
  if (!c) return null;
  c.imageSmoothingQuality = "high";
  if (index >= 10) officer(c, portrait, arms, index === 10);
  else {
    const [shoulder, center, scale, mask] = tops[index];
    c.save();
    c.translate(240, 368);
    c.scale(1.08, 1.08);
    c.translate(-96, -203);
    boots(c, uniform, false);
    cut(c, uniform, "M46 190H144V250H46Z");
    c.restore();
    const y = 368 - (500 - shoulder) * scale;
    reach(c, arms, 178, y + 15, false, -0.075, index !== 2);
    reach(c, arms, 302, y + 15, true, 0.075, index !== 2);
    c.save();
    c.translate(240, 368);
    c.scale(scale, scale);
    c.translate(-center, -500);
    cut(c, portrait, mask);
    c.restore();
  }
  return tile;
}
