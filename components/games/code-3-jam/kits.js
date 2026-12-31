import * as T from 'three';
export function kit(team, uniform) {
  const [primary, secondary, accent] = team.colors;
  const [body, trim] = [
    [primary, secondary],
    ['#fff9eb', primary],
    [secondary, primary],
  ][uniform];
  const [r, g, b] = body
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  return {
    body,
    trim,
    accent,
    ink: r * 0.299 + g * 0.587 + b * 0.114 > 154 ? '#12172a' : '#ffffff',
    abbr: team.abbr,
    style: team.id.includes('fire') ? 1 : /-pd$|sheriff/.test(team.id) ? 2 : 0,
    variant: uniform,
  };
}
export function logoPath(team) {
  if (window.JAM_LOGOS) return window.JAM_LOGOS[team.id] || null;
  const name = __LOGOS__[team.id];
  return name ? '/assets/logos/' + name : null;
}
// A shield and a wide wordmark must both keep their original proportions.
export function fitMark(image, width, height) {
  const scale = Math.min(width / image.width, height / image.height);
  return [image.width * scale, image.height * scale];
}
export async function gameKit(team, uniform) {
  const k = kit(team, uniform),
    path = logoPath(team);
  if (path) {
    const image = new Image();
    image.src = path;
    try {
      await image.decode();
      k.logo = new T.Texture(image);
      k.logo.colorSpace = T.SRGBColorSpace;
      k.logo.anisotropy = 4;
      k.logo.needsUpdate = true;
    } catch {
      /* Plain abbreviation stays on the uniform. */
    }
  }
  return k;
}
