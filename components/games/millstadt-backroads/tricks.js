// Chorded controls and a second-stick shortcut. No brand-specific button codes.
export const moves = {
  nohander: ['NO-HANDER', 120],
  onehand: ['ONE-HANDER', 90],
  superman: ['SUPERMAN', 240],
  can: ['DOUBLE CAN', 200],
  heel: ['HEEL CLICKER', 210],
  backflip: ['BACKFLIP', 450],
  frontflip: ['FRONTFLIP', 500],
  left360: ['LEFT 360', 350],
  right360: ['RIGHT 360', 350],
};
export function direction(x, y) {
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.53) return '';
  return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'can' : 'onehand') : y < 0 ? 'superman' : 'heel';
}
export function readPad(pad) {
  const buttons = pad?.buttons || [];
  const axis = (i) => {
    let a = pad?.axes?.[i] || 0;
    return Math.abs(a) < 0.13 ? 0 : Math.sign(a) * Math.min(1, (Math.abs(a) - 0.13) / 0.87);
  };
  const value = (i) => Math.max(0, Math.min(1, buttons[i]?.value ?? +!!buttons[i]?.pressed));
  const held = Array.from({ length: 17 }, (_, i) => value(i) > 0.4);
  const x = axis(0) + value(15) - value(14),
    y = axis(1) + value(13) - value(12);
  const use = direction(x, y);
  const move = direction(axis(2), axis(3)) || (held[2] ? use || 'nohander' : '');
  const spin = held[4]
    ? { heel: 'backflip', superman: 'frontflip', can: 'left360', onehand: 'right360' }[use] || ''
    : '';
  return { gas: value(7), brake: value(6), steer: x, pitch: y, move, spin, held };
}
export function clearAir(r) {
  r.move = '';
  r.trick = 0;
  r.trickHeld = 0;
  r.combo = [];
  r.spin = '';
  r.spinT = 0;
  r.spinAngle = 0;
  r.spinReady = true;
  r.sideCam = 0;
}
function earn(r, name) {
  if (!r.combo.includes(name)) r.combo.push(name);
}
export function airStep(r, u, dt) {
  const move = u.move || (u.trick ? 'nohander' : '');
  const change = r.move !== move;
  if (change && r.trick < 0.075) {
    r.move = move;
    r.trickHeld = 0;
  }
  const holding = !!move && r.move === move;
  r.trick = Math.min(1, Math.max(0, r.trick + dt * (holding ? 5.5 : -7.5)));
  if (holding) {
    r.trickHeld += dt;
    if (r.trickHeld >= 0.255) earn(r, move);
  }
  if (!u.spin) r.spinReady = true;
  if (!r.spin && u.spin && r.spinReady) {
    r.spin = u.spin;
    r.spinT = 0;
    r.spinReady = false;
  }
  if (r.spin) {
    r.spinT = Math.min(1, r.spinT + dt / (r.spin.includes('360') ? 0.74 : 0.94));
    r.spinAngle = 2 * Math.PI * r.spinT * r.spinT * (3 - 2 * r.spinT);
    if (r.spinT === 1) {
      earn(r, r.spin);
      r.spin = '';
      r.spinAngle = 0;
    }
  }
}
export function points(r) {
  return r.combo.reduce((sum, x) => sum + moves[x][1], 0) * (1 + 0.35 * Math.max(0, r.combo.length - 1));
}
export function trickName(r) {
  const all = r.combo.slice();
  if (r.spin) all.push(r.spin);
  if (r.move && r.trick > 0.3 && !all.includes(r.move)) all.push(r.move);
  return all.map((k) => moves[k][0]).join(' + ');
}
