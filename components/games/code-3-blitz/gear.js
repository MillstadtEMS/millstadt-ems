const available = __LOGOS__;
const decals = new Map();
const loading = new Map();

// The title and the team picker can request the same in-flight file.
// Keep all listeners so a fast transition never freezes an initials preview.
export function preload(team, ready) {
  if (!available.includes(team.logo) || decals.has(team.id)) return;
  if (loading.has(team.id)) {
    if (ready) loading.get(team.id).add(ready);
    return;
  }
  const img = new Image();
  const waiting = new Set(ready ? [ready] : []);
  loading.set(team.id, waiting);
  img.onload = () => {
    loading.delete(team.id);
    decals.set(team.id, img);
    waiting.forEach((notify) => notify());
  };
  img.onerror = () => loading.delete(team.id);
  img.src = '/assets/logos/' + team.logo;
}

export function uniform(team, n) {
  const [base, accent, neutral] = team.colors;
  const station = team.id === 'millstadt-ems';
  const [jersey, pants, helmet, trim] = (
    station
      ? [
          [base, base, base, accent],
          [neutral, base, base, base],
          [accent, base, base, base],
        ]
      : [
          [base, neutral, base, accent],
          ['#fffdf5', base, '#fffdf5', base],
          [accent, base, neutral, base],
        ]
  )[n];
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
    helmetTrim: station ? accent : trim,
    ink: 0.3 * r + 0.59 * g + 0.11 * b > 146 ? '#12161a' : '#fff',
    hostLogo: decals.get('millstadt-ems') || null,
    logo: decals.get(team.id) || null,
  };
}

// The thread under the patch follows its alpha, never covering the artwork.
// Light type on white fabric (and dark badges on black) needs a contrasting edge.
export function thread(id) {
  return [
    'millstadt-ems',
    'freeburg-pd',
    'shiloh-pd',
    'millstadt-fire',
    'belleville-pd',
    'columbia-ems',
    'mascoutah-ems',
    'freeburg-fire',
    'mascoutah-pd',
    'fairview-heights-pd',
    'mascoutah-fire',
    'waterloo-fire',
    'swansea-pd',
  ].includes(id)
    ? '#13181d'
    : '#fff9df';
}

export function preview({ id, jersey, trim, ink, helmet, helmetTrim, pants, logo, short }, slot = 0) {
  const space = 'cloth' + slot;
  const badge = (cx, cy, w, h) => {
    if (!logo)
      return `<text x="${cx}" y="${cy + h * 0.17}" font-family="Barlow,sans-serif" font-size="${w * 0.48}" text-anchor="middle" stroke="${ink === '#12161a' ? '#fff' : '#091225'}" stroke-width="3" paint-order="stroke" fill="${ink}">${short}</text>`;
    const edge = w > 70 ? 1.05 : 0.72;
    const color = thread(id);
    const border = `drop-shadow(${edge}px 0 0 ${color}) drop-shadow(-${edge}px 0 0 ${color}) drop-shadow(0 ${edge}px 0 ${color}) drop-shadow(0 -${edge}px 0 ${color}) drop-shadow(0 1px 0.8px #0006)`;
    // The original site's transparent Millstadt PNG contains a generous margin.
    const margin = id === 'millstadt-ems' ? 1.1 : 1;
    return `<image x="${cx - (w * margin) / 2}" y="${cy - (h * margin) / 2}" width="${w * margin}" height="${h * margin}" preserveAspectRatio="xMidYMid meet" style="filter:${border}" href="${logo.src}"/>`;
  };
  return `<svg viewBox="0 0 310 194" aria-label="${short} football jersey and helmet" class="kit">
    <defs>
      <pattern id="${space}" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#000" opacity=".23"/></pattern>
      <path id="shirt${slot}" d="M5 67 14 33Q19 19 36 16L85 4H139L187 16Q204 19 209 33L219 67 175 82 169 65 173 167Q112 176 51 167L55 65 49 82Z"/>
    </defs>
    <path fill="${pants}" stroke="#070e1a" stroke-width="4" d="M57 164H168L174 190H119L112 180 105 190H50Z"/>
    <path fill="${helmetTrim}" d="M58 166H65L60 190H53ZM164 166H157L162 190H169Z"/>
    <use href="#shirt${slot}" fill="${jersey}" stroke="#050b17" stroke-width="4" stroke-linejoin="round"/>
    <use href="#shirt${slot}" fill="url(#${space})"/>
    <path fill="#000" opacity=".18" d="M11 65 51 49 61 41 55 65 49 82 7 67ZM213 65 173 49 163 41 169 65 175 82 217 67ZM57 76 69 139 87 146 56 142ZM167 76 155 139 137 146 168 142Z"/>
    <path fill="white" opacity=".24" d="M17 34Q19 21 40 18L86 6 55 19Q30 21 17 34ZM207 34Q205 21 184 18L138 6 169 19Q194 21 207 34Z"/>
    <path fill="none" stroke="${trim}" stroke-width="9" d="M10 48 53 62M214 48 171 62M53 153Q112 159 171 153"/>
    <path fill="none" stroke="${ink}" stroke-width="2.8" d="M7 58 51 72M217 58 173 72M54 162Q112 168 170 162"/>
    <path fill="#090f1b" d="M82 4H142L112 29Z"/>
    <path stroke="${trim}" fill="none" stroke-width="9" d="M84 5 112 28 140 5"/>
    <path stroke="${ink}" stroke-width="1.3" fill="none" d="M81 9 112 35 143 9"/>
    <path d="M58 30V50M166 30V50M61 138Q112 145 163 138" fill="none" stroke="${ink}" stroke-width=".75" opacity=".6" stroke-dasharray="2 1.5"/>
    <g text-anchor="middle" fill="${ink}" stroke="#0d152533" stroke-width=".6" font-family="Anton, sans-serif" font-size="21" paint-order="stroke">
      <text transform="translate(36 45) rotate(17)">39</text><text transform="translate(188 45) rotate(-17)">39</text>
    </g>
    ${badge(112, 89, 106, 99)}
    <path fill="#060e19" opacity=".35" d="M183 184Q143 142 169 103 190 66 254 83L264 183Z"/>
    <path fill="${helmet}" d="M174 160Q161 123 181 96Q199 70 240 77Q275 82 282 126L258 136 241 180H195Z" stroke="#060d19" stroke-width="4"/>
    <path fill="none" stroke="${helmetTrim}" stroke-width="9" d="M218 78Q254 79 262 128"/>
    <path fill="white" opacity=".29" d="M178 114Q191 79 235 82Q193 91 178 114Z"/>
    <path fill="#071223" opacity=".16" d="M173 142Q182 164 233 160L235 177H196L176 159Z"/>
    ${badge(209, 126, 56, 57)}
    <path fill="#081426" stroke="#070e18" stroke-width="3" d="M241 127L283 123 288 147 275 170 249 168 239 146Z"/>
    <path d="M244 132L283 128 284 132 247 138Z" fill="#91afc5"/>
    <g fill="none" stroke="#aebdcb" stroke-width="4.5" stroke-linejoin="round">
      <path d="M240 144 296 140 305 177 275 188 239 166ZM239 154 300 152M264 144 272 186M281 141 289 181"/>
    </g>
    <circle cx="231" cy="162" r="6" fill="#101826" stroke="${trim}" stroke-width="1.5"/>
    <circle cx="231" cy="162" r="2.5" fill="#b8c5d4"/>
  </svg>`;
}
