import { Ink, sceneLooks } from "./scene-ink";
import { sceneText } from "./copy";
import { drawUniform } from "./scene-caps";
import { fists, flightPose } from "./scene-poses";
type Pose = "ready" | "idle" | "fly" | "skate" | "seat" | "fork" | "wave" | "fold" | "pen" | "pet";
const root = "/images/winter/";
function person(file: string, upper: number, center: number, portrait: number, flight: string) {
  return {
    src: root + file + ".webp",
    upper,
    center,
    portrait,
    flight: root + flight + ".webp",
    composite: flight === fists,
  };
}
// Existing snowbank, ambush and Joyride actors. The three measurements
// describe the visible waist, centre of the face and portrait framing.
export const cast = [
  person("snow-chief-boo", 0.78, 0.49, 0.57, "hanging-startled"),
  person("kenny/snow-boo", 0.81, 0.51, 0.54, "kenny/hanging-startled"),
  person("kit/pop/mylie-wave", 0.96, 0.55, 0.65, fists),
  person("kit/pop/gabby-happy", 0.88, 0.5, 0.63, "kit/gabby/gabby-hang-still"),
  person("kit/pop/braeden-excited", 0.99, 0.52, 0.76, "kit/crew/braeden-hanging"),
  person("kit/pop/dylan-hello", 0.96, 0.57, 0.62, "kit/crew/dylan-hanging-startled"),
  person("kit/pop/kalista-hello", 0.96, 0.57, 0.61, "kit/crew/kalista-hanging"),
  person("kit/pop/medical-director-hello", 0.96, 0.6, 0.62, "kit/crew/medical-director-hanging"),
  person("kit/pop/audrey-follow", 0.99, 0.54, 0.65, fists),
  person("kit/pop/debbie-follow", 0.98, 0.56, 0.65, fists),
  person("kit/joyride/lead-stand", 0.4, 0.5, 0.242, fists),
  person("kit/joyride/partner-stand", 0.4, 0.5, 0.242, fists),
];
const portraits: HTMLImageElement[] = [],
  full: HTMLImageElement[] = [];
// Build the seasonal costume in the actor's native coordinates only once.
// Multiple flyers can use the same art without allocating during a flight.
const uniforms = new Map<string, HTMLCanvasElement>();
function costume(a: Ink, i: number, image: HTMLImageElement, flight = false) {
  if (flight ? ![0, 1, 3, 4, 5, 6].includes(i) : a.p.winter || ![0, 1, 3, 5, 6, 8, 9].includes(i))
    return image;
  const key = [i, flight, a.p.winter].join("/");
  const cached = uniforms.get(key);
  if (cached) return cached;
  const tile = document.createElement("canvas");
  tile.width = image.naturalWidth || image.width;
  tile.height = image.naturalHeight || image.height;
  const ctx = tile.getContext("2d");
  if (!ctx) return image;
  drawUniform(new Ink(ctx, a.p), i, image, flight);
  uniforms.set(key, tile);
  return tile;
}
const pending = new Map<string, Promise<HTMLImageElement | null>>();
export function registerCrew(index: number, img: HTMLImageElement, flight = false) {
  (flight ? full : portraits)[index] = img;
}
export function loadCrew(only?: number, flight = false) {
  return Promise.all(
    cast.map((actor, i) => {
      const src = flight ? actor.flight : actor.src;
      if (!src || (only !== undefined && i !== only) || typeof Image === "undefined") return;
      if (!pending.has(src))
        pending.set(
          src,
          new Promise<HTMLImageElement | null>((resolve) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => {
              pending.delete(src);
              resolve(null);
            };
            image.decoding = "async";
            image.src = src;
          }),
        );
      // Multiple actors share the same two fists, but each needs its own pose.
      return pending.get(src)?.then((image) => {
        if (image) registerCrew(i, image, flight);
      });
    }),
  );
}
function upper(a: Ink, i: number, bottom: number, h: number, head = false) {
  const image = portraits[i],
    actor = cast[i];
  if (!image) {
    a.oval(0, bottom - h * 0.5, h * 0.32, h * 0.32, a.p.navy, a.p.lemon, 2);
    a.label(sceneText.crew[i][0], 0, bottom - h * 0.5, h * 0.32, a.p.white);
    return;
  }
  const height = image.naturalHeight || image.height,
    width = image.naturalWidth || image.width;
  const sh = height * (head ? actor.portrait : actor.upper);
  const w = (width * h) / sh,
    x = -w * actor.center;
  a.c.drawImage(costume(a, i, image), 0, 0, width, sh, x, bottom - h, w, h);
}
export function launchCrew(a: Ink, role: number, bob: number) {
  a.push(0, 0, 1, bob * 0.008);
  upper(a, role, -14, 89);
  a.pop();
}
export function drawCrew(
  ctx: CanvasRenderingContext2D,
  i: number,
  x: number,
  y: number,
  height: number,
  winter = false,
) {
  const a = new Ink(ctx, winter ? sceneLooks.winter : sceneLooks.normal);
  a.push(x, y);
  upper(a, i, 0, height, true);
  a.pop();
}

// The cream outline is cached once per actor/season. No walk cycles in the air.
const silhouettes = new Map<string, HTMLCanvasElement>();
function airborne(a: Ink, index: number) {
  const img = full[index];
  if (!img) return false;
  const key = [index, a.p.winter].join("/");
  let tile = silhouettes.get(key);
  if (!tile) {
    let source: HTMLImageElement | HTMLCanvasElement;
    if (cast[index].composite) {
      const portrait = portraits[index];
      const uniform = index >= 10 ? portrait : portraits[11];
      if (!portrait || !uniform) return false;
      const posed = flightPose(index, costume(a, index, portrait), img, uniform);
      if (!posed) return false;
      source = posed;
    } else source = costume(a, index, img, true);
    tile = document.createElement("canvas");
    tile.width = tile.height = 360;
    const c = tile.getContext("2d");
    if (!c) return false;
    const height = 332;
    const width = (source.width * height) / source.height;
    const middle = index === 1 ? 0.56 : 0.5;
    const left = 180 - width * middle, top = (360 - height) / 2;
    c.imageSmoothingQuality = "high";
    for (let j = 0; j < 16; j++) {
      const t = (j * Math.PI) / 8;
      c.drawImage(source, left + Math.cos(t) * 7, top + Math.sin(t) * 7, width, height);
    }
    c.globalCompositeOperation = "source-in";
    c.fillStyle = a.p.white;
    c.fillRect(0, 0, 360, 360);
    c.globalCompositeOperation = "source-over";
    c.drawImage(source, left, top, width, height);
    silhouettes.set(key, tile);
  }
  a.c.drawImage(tile, -57, -109, 114, 114);
  return true;
}

// Knee and ankle each rotate about their own pivot. Trousers are behind
// the illustrated torso, with a utility belt hiding the waist seam.
function leg(a: Ink, side: number, thigh: number, knee: number) {
  const c = a.c,
    p = a.p;
  a.push(side * 6, -45, 1, thigh);
  const cloth = c.createLinearGradient(-8, 0, 8, 0);
  cloth.addColorStop(0, p.dark);
  cloth.addColorStop(0.5, p.navy);
  cloth.addColorStop(1, p.outline);
  a.path("M-6 -4 Q-10 3 -6 19 L-4 23 L5 22 Q9 11 7 -3Z", cloth, p.dark, 1.4);
  a.rect(-6, 4, 11, 8, p.navy, 1, p.dark, 1);
  a.line(-6, 6, 4, 6, p.steel, 1);
  a.push(0, 20, 1, knee);
  a.path("M-6 -2 Q-8 6 -5 18 L5 18 Q8 6 6 -2 L1 -4Z", cloth, p.dark, 1.35);
  a.path("M-5 2L5 0L-3 5L4 5", undefined, p.navy, 1.4);
  a.rect(-6, 14, 12, 3, p.grey, 1, p.navy, 0.75);
  a.path("M-5 17H5Q6 21 12 21L14 25H-6Z", p.dark, p.outline, 1.5);
  a.line(-5, 25, 13, 25, p.slate, 1.2);
  a.line(4, 20, 9, 22, p.steel, 1.3);
  a.pop();
  a.pop();
}

export function crew(a: Ink, i: number, pose: Pose, beat = 0) {
  const p = a.p;
  const fly = pose === "fly";
  if (fly && airborne(a, i)) return;
  const sitting = ["seat", "fork", "fold", "pen", "pet"].includes(pose);
  const stand = pose === "idle" || pose === "wave" || pose === "ready";
  if (i >= 10 && stand && portraits[i]) {
    a.c.drawImage(portraits[i], -20, -104, 40, 108);
    return;
  }
  a.push(0, sitting ? 23 : 0);
  // Use the uniformed standing legs from the two full-height site drawings.
  const trousers = portraits[[1, 4, 5, 7].includes(i) ? 10 : 11];
  if (stand && trousers) {
    const male = trousers === portraits[10];
    const y = male ? 241 : 222;
    const width = male ? 111 : 104;
    const height = male ? 270 : 289;
    a.c.save();
    a.c.beginPath();
    a.c.moveTo(-11.9, -49);
    a.c.lineTo(11.9, -49);
    a.c.lineTo(11, -35);
    a.c.lineTo(14, 0);
    a.c.lineTo(-14, 0);
    a.c.lineTo(-11, -35);
    a.c.closePath();
    a.c.clip();
    a.c.drawImage(trousers, 96 - width / 2, y, width, height, -12, -49, 24, 49);
    a.c.restore();
  } else
    for (const sign of [-1, 1]) {
      const d = sign * beat * 0.06;
      leg(
        a,
        sign,
        sitting ? -1.38 : fly ? sign * 0.42 + d : !stand && sign < 0 ? 0.42 : sign * -0.13,
        sitting ? 1.2 : fly ? 0.55 - d : !stand && sign < 0 ? 0.88 : 0.03,
      );
    }
  a.push(0, -46, 1, stand ? beat * 0.011 : beat * 0.018);
  a.path("M-10 -22H10L14 2H-14Z", i === 8 || i === 9 ? p.pumpkin : p.navy, p.outline, 1);
  upper(a, i, 0, 56);
  a.rect(-13, -2, 26, 5, p.dark, 2, p.outline, 1);
  a.rect(-4, -2, 8, 4, p.grey, 0.7, p.black, 1);
  a.rect(-13, -3, 6, 8, p.navy, 1, p.black, 1);
  a.line(-12, -1, -8, -1, p.grey, 0.7);
  a.rect(8, -3, 7, 8, p.dark, 1, p.outline, 1);
  if (pose === "fork" || pose === "pen") {
    a.push(-20, -19 + beat, 1, -0.31);
    a.rect(-1.7, -22, 3.4, 24, pose === "pen" ? p.gold : p.paper, 1, p.outline, 1);
    if (pose === "fork") a.path("M-4 -28V-22Q0 -17 4 -22V-28M0 -22V-28", undefined, p.white, 2);
    a.pop();
  }
  a.pop();
  a.pop();
}
