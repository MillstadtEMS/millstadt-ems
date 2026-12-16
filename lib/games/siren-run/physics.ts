// Metres, seconds, y up. Body pitch is positive nose-up. The wheels are
// rendered clockwise, so their (unwrapped) angle increases going forward.
export type Rig = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  rear: number;
  front: number;
  spin: number;
  hold: number; // signed seconds of sustained midair pedal input
  recovering: boolean;
  grounded: boolean;
  crashed: boolean;
};

type Ground = (x: number) => number;
const dt = 1 / 120;
const gravity = 13.2;
const axle = 1.6;
const tire = 0.61;
const rest = 0.68;
const extended = 0.91;
const stop = 0.39;
const inertia = 2.65; // moment of inertia per unit mass
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function spawn(height: Ground): Rig {
  const clearance = rest + tire;
  let angle = 0;
  let y = 0;
  // Fit the contact points to the starting grade, including their shift
  // relative to the centre of mass when the ambulance is pitched.
  for (let i = 0; i < 5; i++) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const rear = height(clearance * s - axle * c);
    const front = height(clearance * s + axle * c);
    y = (front + rear) * 0.5 + clearance * c;
    angle += Math.atan(((front - rear) / (2 * axle) - s) * c);
  }
  return {
    x: 0,
    y,
    vx: 0,
    vy: 0,
    angle,
    omega: 0,
    rear: rest,
    front: rest,
    spin: 0,
    hold: 0,
    recovering: false,
    grounded: true,
    crashed: false,
  };
}

// Resolve each strut against a local road tangent. Sampling under the hub
// (instead of the chassis centre) allows one axle to climb, jump or land first.
function contact(r: Rig, height: Ground, c: number, s: number, offset: number, travel: number, suspension: number) {
  const x = r.x + offset * c + travel * s;
  const slope = (height(x + 0.1) - height(x - 0.1)) * 5;
  const tx = 1 / Math.sqrt(1 + slope * slope),
    ty = slope * tx;
  const alignment = c * tx + s * ty;
  const depth = tire - (r.y + offset * s - travel * c - height(x)) * tx;
  const compression = alignment > 0.1 ? Math.max(0, extended - travel + depth / alignment) : 0;
  const length = Math.max(stop, extended - compression);
  const dx = offset * c + length * s;
  const dy = offset * s - length * c;
  const lever = dx * tx + dy * ty;
  const inward = r.vx * ty - r.vy * tx - r.omega * lever;
  // Each spring carries half the weight at rest. A unilateral damper cannot
  // pull the tires down over a crest or give thrust while airborne.
  const spring = ((gravity * 0.5) / (extended - rest)) * (1 + suspension * 0.05);
  const force = compression > 0 ? Math.max(0, spring * compression + (4.4 + suspension * 0.55) * inward) : 0;
  return {
    tx,
    ty,
    lever,
    length,
    force,
    arm: dx * ty - dy * tx + tire,
    depth: depth + (length - travel) * alignment,
  };
}

// A short impulse at full compression prevents bottoming out through the road.
// Only the component of velocity into the surface is corrected.
function bump(r: Rig, tx: number, ty: number, lever: number, depth: number, rebound: number) {
  if (depth <= 0) return;
  const inward = r.vx * ty - r.vy * tx - r.omega * lever;
  const impulse = Math.max(0, inward * (1 + rebound) + (0.18 * depth) / dt) / (1 + (lever * lever) / inertia);
  r.vx -= ty * impulse;
  r.vy += tx * impulse;
  r.omega += (lever * impulse) / inertia;
}

// Local outline: bumpers, hood, cab, and the extended roof of the patient box.
const hull = [
  [-2.64, -0.5],
  [2.5, -0.5],
  [2.51, 0.14],
  [1.52, 1],
  [0.25, 1.43],
  [-1.21, 1.43],
  [-2.67, 1.43],
] as const;
const inverted = -Math.cos((25 * Math.PI) / 180);

// Resolve the deepest contact once per step. A corner striking a hillside
// can roll back onto its wheels. Only a roof landing relative to that slope
// ends the run, even when the chassis has spun through several turns.
function bodyContact(r: Rig, height: Ground) {
  const c = Math.cos(r.angle),
    s = Math.sin(r.angle);
  let depth = 0,
    dx = 0,
    dy = 0;
  for (const [x, y] of hull) {
    const rx = x * c - y * s,
      ry = x * s + y * c;
    const overlap = height(r.x + rx) - r.y - ry;
    if (overlap > depth) {
      depth = overlap;
      dx = rx;
      dy = ry;
    }
    if (overlap >= 0 && y >= 1) {
      const slope = (height(r.x + rx + 0.1) - height(r.x + rx - 0.1)) * 5;
      if ((c + s * slope) / Math.hypot(1, slope) <= inverted) {
        r.crashed = true;
        return;
      }
    }
  }
  if (!depth) return;
  const x = r.x + dx;
  const slope = (height(x + 0.1) - height(x - 0.1)) * 5;
  const tx = 1 / Math.sqrt(1 + slope * slope),
    ty = slope * tx;
  const lever = dx * tx + dy * ty;
  const normal = r.vy * tx - r.vx * ty;
  const impact = Math.max(0, -normal - r.omega * lever);
  // Separate along the road normal so a sliding end can't tunnel into it.
  r.x -= depth * tx * ty;
  r.y += depth * tx * tx;
  bump(r, tx, ty, lever, depth * tx, 0.22);
  if (c * tx + s * ty > 0.55) return;

  // Give a steep hit a short, springy kick toward the wheels. Bias spin
  // only at contact, leaving the player free to trim the rebound in the air.
  const direction = Math.sign(c * ty - s * tx);
  const kick = Math.min(4.5, 1.8 + 0.18 * impact);
  r.omega = direction * Math.max(kick, direction * r.omega);
  // Limit energy transferred from a fast spin into the second jump.
  const outgoing = r.vy * tx - r.vx * ty;
  const lift = clamp(outgoing, Math.min(3.6, impact * 0.32), Math.max(4, normal)) - outgoing;
  r.vx -= ty * lift;
  r.vy += tx * lift;
  r.hold = 0;
  r.recovering = true;
}

/** Advance exactly 1/120 s. Pedals are analog [0, 1], upgrades range from 0 to 4. */
export function step(
  r: Rig,
  height: Ground,
  gas: number,
  brake: number,
  motor: number,
  grip: number,
  suspension: number,
  moon = false,
  mudTires = false,
) {
  if (r.crashed) return;
  const c = Math.cos(r.angle),
    s = Math.sin(r.angle);
  const back = contact(r, height, c, s, -axle, r.rear, suspension);
  const front = contact(r, height, c, s, axle, r.front, suspension);
  r.front = front.length;
  r.rear = back.length;
  const load = back.force + front.force;
  // A fully unloaded damper can still be extending. Wait until both
  // tires are actually clear before awarding hang time and air control.
  r.grounded = Math.min(r.front, r.rear) < extended;

  const pedal = gas - brake;
  if (r.grounded) r.recovering = false;
  const spinning = !r.grounded && !r.recovering && Math.abs(pedal) >= 0.8;
  if (!spinning || pedal * r.hold < 0) r.hold = 0;
  const speed = r.vx * c + r.vy * s;
  let wheelSpeed = speed;
  let ax = -0.0026 * r.vx * Math.abs(r.vx);
  // Lunar springs keep their stiffness. More traction at low normal load
  // lets a stock rig leave the start and accelerate between long jumps.
  let ay = moon ? -gravity * 0.3 : -gravity;
  let torque = 0;
  if (load > 0) {
    const revs = Math.max(0, speed) / (16.7 + 1.25 * motor);
    const drive = (6.45 + 0.95 * motor) * Math.max(0, 1 - revs ** 4);
    const reverse = speed > 0 ? 11.5 : 5 * clamp(1 + speed / 5.5, -1, 1);
    const demand = pedal * (pedal > 0 ? drive : reverse) - clamp(speed / dt, -0.4, 0.4);
    const friction = (0.55 + 0.12 * grip + (mudTires ? 0.16 : 0)) * (moon ? 3.15 : 1);
    // Split drive and braking by normal load so the wheel off the ground
    // cannot accelerate the truck or apply a phantom pitching moment.
    const traction = clamp(demand / load, -friction, friction);
    for (const wheel of [back, front]) {
      ax += wheel.force * (-wheel.ty + traction * wheel.tx);
      ay += wheel.force * (wheel.tx + traction * wheel.ty);
      torque += wheel.force * (wheel.lever + traction * wheel.arm * (moon ? 0.28 : 1));
    }
    const slip = clamp(demand - traction * load, -4, 4);
    // Hard braking locks the tires before the truck starts reversing.
    wheelSpeed = speed * pedal < 0 && speed * (speed + slip) < 0 ? 0 : speed + slip;
  } else if (!r.grounded) {
    // Small taps trim the attitude. Commit to a spin for a full flip or
    // countersteer to slow the rotation before touching down.
    if (spinning) r.hold += Math.sign(pedal) * dt;
    const spinUp = 40 * clamp((Math.abs(r.hold) - 0.23) / 0.12, 0, 1);
    let damping = 2 - 1.6 * Math.abs(pedal);
    if (r.recovering) damping = 2.5;
    else if (Math.abs(r.omega) > 3 && r.omega * pedal <= 0) damping = 6;
    else if (r.omega * pedal < 0) damping = 2.4;
    torque = inertia * (pedal * (2.8 + spinUp) - r.omega * damping);
    wheelSpeed = r.vx + 4 * pedal;
  }

  r.spin += (wheelSpeed * dt) / tire;
  r.vx += ax * dt;
  r.vy += ay * dt;
  r.omega += (torque * dt) / inertia;
  for (const wheel of [back, front]) {
    if (wheel.length === stop)
      bump(r, wheel.tx, wheel.ty, wheel.lever, wheel.depth, 0.14 - 0.03 * suspension);
  }
  r.omega = clamp(r.omega, -9.2, 9.2);
  r.x += r.vx * dt;
  r.y += r.vy * dt;
  r.angle += r.omega * dt;
  bodyContact(r, height);
  if (r.x < -4) {
    r.x = -4;
    r.vx = Math.max(0, r.vx);
  }
}
