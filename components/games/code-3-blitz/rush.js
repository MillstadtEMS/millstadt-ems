// One controller or screen passes around the room. No profile or saved score.
export const drives = [
  { name: 'Rocket Park', yards: 30, opponent: 'millstadt-fire', calls: [1, 2, 0, 4] },
  { name: 'Laurel Street', yards: 39, opponent: 'millstadt-pd', calls: [4, 0, 5, 1] },
  { name: 'The Tin Man', yards: 50, opponent: 'st-clair-sheriff', calls: [0, 3, 1, 5] },
];
export function resultFor(s, drive) {
  const td = s.end.kind === 'touchdown';
  const yards = td ? drive.yards : Math.max(0, Math.min(drive.yards, s.stats[0].yards));
  const moves = s.stats[0].escapes;
  const bonus = td ? 250 + (4 - s.down) * 50 : 0;
  return { yards, moves, bonus, td, points: yards * 10 + moves * 40 + bonus };
}

export class TowerRush {
  constructor(count, seed = Math.random() * 4294967295) {
    this.seed = seed >>> 0;
    this.turn = 0;
    this.rows = Array.from({ length: count }, (_, i) => ({ player: i, points: 0, tds: 0 }));
  }
  get player() {
    return this.turn % this.rows.length;
  }
  get round() {
    return Math.floor(this.turn / this.rows.length);
  }
  get drive() {
    return drives[this.round];
  }
  get done() {
    return this.round === drives.length;
  }
  get leaders() {
    const best = Math.max(...this.rows.map((r) => r.points));
    return this.rows.filter((r) => r.points === best);
  }
  finish(s) {
    const result = resultFor(s, this.drive);
    const row = this.rows[this.player];
    row.points += result.points;
    row.tds += +result.td;
    this.turn++;
    return result;
  }
}

// Assist only fills in forward motion for the runner. Steering, choosing
// a target, diving, using turbo and timing evasions stay with the player.
export function assist(s, inputs) {
  if (s.canPass || s.flight || s.exchange || s.phase !== 'live') return;
  const i = s.controls.indexOf(s.carrier);
  const c = inputs[i];
  if (c && !c.y && !c.x) c.y = 1;
}
