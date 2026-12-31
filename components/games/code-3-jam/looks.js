// Original arcade players. These IDs are shared by both teams and sent over LAN.
// Appearance never affects stats, abilities, team eligibility or controller slots.
function player(name, skin, hair, cut, eyes, jaw, brow, smile, features = {}) {
  return { name, skin, hair, cut, eyes, jaw, brow, smile, ...features };
}

export const looks = [
  player('Andre', '#713d2c', '#211b20', 'highTop', '#75452d', 1.02, 0.24, 0.06, { band: true }),
  player('Kai', '#efb787', '#231e22', 'part', '#50342b', 0.93, 0.15, -0.07),
  player('Cooper', '#ffd5bc', '#92482b', 'waves', '#396781', 1.04, 0.19, -0.12, { freckles: true }),
  player('Mateo', '#be734a', '#282020', 'curls', '#8b572f', 0.97, 0.25, 0.11, {
    band: true,
    beard: 'chin',
  }),
  player('Eli', '#532c22', '#19171d', 'twists', '#704328', 0.96, 0.12, -0.03, { band: true }),
  player('Samir', '#a65a37', '#2a1f1d', 'sweep', '#684126', 1.07, 0.25, 0.04, { beard: 'full' }),
  player('Noah', '#ffddc2', '#cc8d46', 'crew', '#467063', 0.98, 0.14, -0.1, { band: true }),
  player('Ren', '#deb08a', '#151624', 'knot', '#553b2a', 1.03, 0.21, 0.1, { beard: 'chin' }),
  player('Isaiah', '#935133', '#271e24', 'round', '#805032', 0.96, 0.2, -0.08),
  player('Luca', '#e7a477', '#49322a', 'tight', '#396559', 1.06, 0.28, 0.07, {
    beard: 'full',
    band: true,
  }),
  player('Dev', '#844629', '#211e23', 'waves', '#473228', 0.92, 0.1, -0.05, { beard: 'chin' }),
  player('Theo', '#ffceb0', '#4e362b', 'sweep', '#477192', 1.09, 0.22, 0.12, { band: true }),
  player('Nico', '#cd8658', '#2d2122', 'braids', '#835534', 1, 0.13, -0.05, { band: true }),
  player('Miles', '#633426', '#221c21', 'shaved', '#503832', 1.08, 0.18, 0.1, {
    beard: 'full',
    band: true,
  }),
  player('Alex', '#eabb96', '#62402f', 'curls', '#657146', 0.94, 0.2, 0.08, { freckles: true }),
  player('Jay', '#b9784e', '#201e21', 'crest', '#754127', 1.05, 0.26, -0.12, { band: true }),
];
export const defaultLooks = [0, 1, 2, 3];

export function shuffleLooks() {
  const pool = looks.map((_, i) => i);
  return defaultLooks.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}
