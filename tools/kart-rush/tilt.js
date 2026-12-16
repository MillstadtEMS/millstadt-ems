// Project gravity onto the display's horizontal axis. A lower right edge
// produces a positive turn regardless of which end of the phone is up.
const rad = Math.PI / 180;
export function screenTilt(beta, gamma, angle) {
  if (![beta, gamma, angle].every(Number.isFinite)) return null;
  const b = beta * rad,
    g = gamma * rad,
    a = angle * rad;
  const drop = Math.cos(b) * Math.sin(g) * Math.cos(a) + Math.sin(b) * Math.sin(a);
  return Math.asin(Math.max(-1, Math.min(1, drop))) / rad;
}

export class TiltSteering {
  constructor() {
    this.reset();
  }
  reset() {
    this.angle = null;
    this.last = -Infinity;
    this.center = this.current = this.steer = 0;
  }
  recenter() {
    this.center = this.current;
    this.steer = 0;
  }
  sample(beta, gamma, angle, now) {
    const reading = screenTilt(beta, gamma, angle);
    if (reading === null || !Number.isFinite(now)) return false;
    const elapsed = now - this.last;
    this.current = reading;
    this.last = now;
    if (this.angle !== angle) {
      this.angle = angle;
      this.recenter();
    }
    const delta = reading - this.center;
    const magnitude = Math.min(1, Math.max(0, (Math.abs(delta) - 2.5) / 19.5));
    const target = Math.sign(delta) * magnitude * (0.73 + 0.27 * magnitude);
    // A short low-pass filter rejects hand tremor at different sensor rates.
    const factor = 1 - Math.exp(-Math.max(1, elapsed) / 53);
    this.steer += (target - this.steer) * factor;
    return true;
  }
  value(now) {
    const age = now - this.last;
    if (age > 800 || Math.abs(this.steer) < 0.004) return 0;
    return this.steer * Math.min(1, (800 - age) / 250);
  }
}
