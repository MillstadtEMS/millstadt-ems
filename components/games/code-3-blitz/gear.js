const available = __LOGOS__;
const decals = new Map();
export function preload(team, ready) {
  if (!available.includes(team.logo) || decals.has(team.id)) return;
  const img = new Image();
  decals.set(team.id, null);
  img.onload = () => {
    decals.set(team.id, img);
    ready?.();
  };
  img.src = '/assets/logos/' + team.logo;
}

export function uniform(team, n) {
  const [base, accent, neutral] = team.colors;
  const [jersey, pants, helmet, trim] = [
    [base, neutral, base, accent],
    ['#fffdf5', base, '#fffdf5', base],
    [accent, base, neutral, base],
  ][n];
  const [r, g, b] = jersey
    .slice(1)
    .match(/../g)
    .map((n) => parseInt(n, 16));
  return {
    id: team.id,
    short: team.short,
    jersey,
    pants,
    helmet,
    trim,
    ink: 0.3 * r + 0.59 * g + 0.11 * b > 146 ? '#0a1529' : '#fffbee',
    logo: decals.get(team.id) || null,
  };
}

export function preview({ jersey, trim, ink, helmet, pants, logo, short }) {
  const badge = (x, y, size) =>
    logo
      ? `<image x="${x}" y="${y}" width="${size}" height="${size}" href="${logo.src}"/>`
      : `<text x="${x + size / 2}" y="${y + size * 0.68}" font-family="Barlow,sans-serif" font-size="${size * 0.55}" text-anchor="middle" stroke="${ink === '#0a1529' ? '#fff' : '#091225'}" stroke-width="3" paint-order="stroke" fill="${ink}">${short}</text>`;
  return `<svg viewBox="0 0 288 180" aria-hidden="true" class="kit">
    <path fill="${pants}" stroke="#091222" stroke-width="4" d="M58 142h105l6 34h-47l-11-16-8 16H54Z"/>
    <path fill="${jersey}" stroke="#070f20" stroke-width="4" d="M13 43 34 20 86 6h48l52 14 21 23 7 44-45 13-9-26 4 74H56l4-74-9 26L6 87Z"/>
    <path fill="none" stroke="${trim}" stroke-width="11" d="M13 54 55 68M207 54l-42 14M84 9l26 21 26-21M57 138h106"/>
    <path fill="none" stroke="${ink}" stroke-width="4" d="M10 66 52 80M210 66l-42 14"/>
    <path fill="#000" opacity=".22" d="M54 48 73 84l-9 26 36 19-42-5 2-50-9 26-45-13 1-7 40 8ZM164 48l-19 38 7 39-37 5 47 3Z"/>
    <path fill="#fff" opacity=".26" d="M15 44 36 21 78 11 42 29ZM201 44l-17-23-42-10 37 19Z"/>
    ${badge(66, 37, 88)}
    <g stroke="#040c1c" stroke-width="4" stroke-linejoin="round">
    <path fill="${helmet}" d="M160 144Q148 75 208 72Q257 71 262 120L224 122 221 164H185Z"/>
    <path stroke="${trim}" stroke-width="7" fill="none" d="M208 76Q241 76 246 116"/>
    <path fill="#fff" opacity=".25" stroke="none" d="M166 120Q169 80 210 81L195 88 177 103Z"/>
    <path fill="#070e17" d="M224 122l36-2-7 30-32-7z"/>
    ${badge(169, 94, 54)}
    <path fill="none" stroke="#abb7c3" stroke-width="5" d="M220 135l50-4 8 29-28 9-29-15M223 145l51 1M245 135l4 34"/>
    <circle cx="214" cy="149" r="5" fill="white"/></g></svg>`;
}
