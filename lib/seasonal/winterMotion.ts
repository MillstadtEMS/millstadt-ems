// Snow is drawn in CSS pixels. Keep the same particles across viewport and
// weather changes, so rotating a phone never resets the entire sky.
const intensities = [
  { count: 1, speed: 1, size: 1, wind: 1 },
  { count: 1.4, speed: 1.08, size: 1, wind: 1.1 },
  { count: 2, speed: 1.18, size: 1.08, wind: 1.22 },
  { count: 2.8, speed: 1.3, size: 1.15, wind: 1.45 },
] as const;

export function snowField(width: number, height: number, level: number, car: boolean, saveData: boolean) {
  const boost = intensities[level] ?? intensities[0];
  const base = Math.min(car ? 120 : saveData ? 65 : 210, Math.max(55, Math.round(width * height / 4600)));
  return {
    width, height,
    count: Math.min(car ? 220 : saveData ? 110 : 520, Math.round(base * boost.count)),
    size: Math.min(1.6, Math.max(.85, width / 1440)) * boost.size,
    speed: Math.min(1.6, Math.max(.8, height / 900)) * boost.speed,
    wind: boost.wind,
  };
}
type Field = ReturnType<typeof snowField>;
type Flake = {
  layer: number; x: number; y: number; phase: number; size: number;
  speed: number; alpha: number; roll: number;
};

export function resizeFlakes(flakes: Flake[], previous: Field, next: Field) {
  if (flakes.length > next.count) flakes.length = next.count;
  for (const flake of flakes) {
    flake.x *= next.width / previous.width;
    flake.y *= next.height / previous.height;
  }
  while (flakes.length < next.count) {
    const index = flakes.length;
    const layer = index % 13 === 0 ? 2 : index % 3 === 0 ? 1 : 0;
    flakes.push({
      layer,
      x: Math.random() * next.width,
      y: Math.random() * next.height,
      phase: Math.random() * Math.PI * 2,
      size: [3.2, 7.2, 13][layer] * (.75 + Math.random() * .8),
      speed: [19, 38, 62][layer] * (.75 + Math.random() * .55),
      alpha: [.7, .92, .78][layer] * (.72 + Math.random() * .28),
      roll: (Math.random() - .5) * 1.6,
    });
  }
  return flakes;
}

// Nearby flakes catch the same gust in turn as it moves across the street.
// Each crystal also drifts and tumbles a little at its own pace.
export function advanceSnow(flakes: Flake[], field: Field, time: number, step: number) {
  const { width, height, speed, wind } = field;
  for (const flake of flakes) {
    const distance = flake.speed * speed * step;
    const gust = Math.sin(time * .55 - flake.x / width * 2.5 + flake.y / height * .9);
    const flutter = Math.sin(time * (.7 + .18 * flake.layer) + flake.phase);
    flake.x += distance * wind * (.22 + .3 * gust + .21 * flutter);
    flake.y += distance * (1 + .09 * flutter);
    const radius = flake.size * field.size / 2;
    if (flake.y > height + radius) flake.y -= height + 2 * radius;
    if (flake.x > width + radius) flake.x -= width + 2 * radius;
    if (flake.x < -radius) flake.x += width + 2 * radius;
  }
}

type RinkBox = Pick<DOMRect, "left" | "right" | "top" | "width" | "height">;
type Point = { x: number; y: number };

// The snow globe's portrait fallback rotates the stage clockwise 90 degrees.
// Throws travel in viewport space, but ice spray is painted in rink space.
export function rinkToScreen(box: RinkBox, point: Point): Point {
  return box.height > box.width
    ? { x: box.right - point.y, y: box.top + point.x }
    : { x: box.left + point.x, y: box.top + point.y };
}
export function screenToRink(box: RinkBox, point: Point): Point {
  return box.height > box.width
    ? { x: point.y - box.top, y: box.right - point.x }
    : { x: point.x - box.left, y: point.y - box.top };
}

// Mylie's walk, the mitten holding the cup and both skaters share the painted
// rink's coordinates. In a portrait snow globe the long axis runs down the page.
export function cocoaRinkLayout(
  rink: RinkBox, booth: RinkBox | undefined, picture: RinkBox | undefined,
  viewport: { width: number; height: number },
) {
  const turned = rink.height > rink.width;
  const W = turned ? rink.height : rink.width;
  const R = turned ? rink.width : rink.height;
  const w = booth ? (turned ? booth.height : booth.width) : W * .114;
  const h = booth ? (turned ? booth.width : booth.height) : w * 500 / 398;
  const origin = booth
    ? screenToRink(rink, { x: turned ? booth.right : booth.left, y: booth.top })
    : { x: W * .042, y: R * .75 - h };
  const stage = picture ?? rink;
  const start = turned ? stage.top : stage.left;
  const end = turned ? stage.top + stage.height : stage.right;
  const limit = turned ? viewport.height : viewport.width;
  const fraction = (edge: number) => Math.max(0, Math.min(1, (edge - (turned ? rink.top : rink.left)) / W));
  return {
    W, R, stall: { ...origin, w, h },
    left: fraction(Math.max(0, start)), right: fraction(Math.min(limit, end)),
  };
}
