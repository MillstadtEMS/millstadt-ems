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
  };
}
export function logoPath(team) {
  if (window.JAM_LOGOS) return window.JAM_LOGOS[team.id] || null;
  return __LOGOS__.includes(team.id) ? '/assets/logos/' + team.id + '.png' : null;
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
      k.logo.needsUpdate = true;
    } catch {
      /* Plain abbreviation stays on the uniform. */
    }
  }
  return k;
}
