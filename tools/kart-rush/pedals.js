const arrow = (button) => ['left', 'right'].includes(button?.dataset.key);

// Include the rounded corners and the gap between adjacent controls. Once a
// thumb is down, give it a little extra room to wobble before switching keys.
export function pedalAt(zones, x, y, previous) {
  let best = null, distance = 10;
  for (const { button, rect } of zones) {
    const { left, right, top, bottom } = rect;
    const d = Math.max(left - x, x - right, top - y, y - bottom) - (button === previous ? 8 : 0);
    if (d < distance) {
      best = button;
      distance = d;
    }
  }
  return best;
}

export class Pedals {
  contacts = new Map();
  thumb = null;
  pending = new Set();

  press(id, button) {
    this.release(id);
    if (arrow(button)) {
      // A new steering thumb always supersedes the previous direction.
      this.release(this.thumb);
      this.pending.delete('left');
      this.pending.delete('right');
      this.thumb = id;
    }
    this.contacts.set(id, button);
    this.pending.add(button.dataset.key);
    button.classList.add('held');
  }
  slide(id, button) {
    if (!this.contacts.has(id)) return;
    // Keep each thumb on its own side. Items require a separate, deliberate tap.
    const next = button && arrow(button) === (id === this.thumb) ? button : null;
    const previous = this.contacts.get(id);
    if (previous === next) return;
    this.contacts.set(id, next);
    this.unhold(previous);
    if (next) {
      next.classList.add('held');
      this.pending.add(next.dataset.key);
    }
  }
  unhold(button, keepTap = false) {
    if (button && !this.held(button.dataset.key)) {
      button.classList.remove('held');
      if (!keepTap) this.pending.delete(button.dataset.key);
    }
  }
  release(id, keepTap = false) {
    if (this.thumb === id) this.thumb = null;
    const button = this.contacts.get(id);
    this.contacts.delete(id);
    this.unhold(button, keepTap);
  }
  clear(keepTaps = false) {
    for (const id of this.contacts.keys()) this.release(id, keepTaps);
    if (!keepTaps) this.pending.clear();
  }
  held(key) {
    for (const button of this.contacts.values()) if (button?.dataset.key === key) return true;
    return false;
  }
  get steering() {
    if (this.thumb === null) return undefined;
    const key = this.contacts.get(this.thumb)?.dataset.key;
    return key === 'left' ? -1 : key === 'right' ? 1 : 0;
  }
  sample() {
    // A quick down/up between rendered frames should reach the simulation
    // exactly once. Cancels, pauses and rotations discard unconsumed taps.
    const active = (key) => this.pending.has(key) || this.held(key);
    const state = {
      steer: this.steering ?? (active('left') ? -1 : active('right') ? 1 : undefined),
      brake: active('brake'),
      drift: active('drift'),
      gas: active('gas'),
    };
    this.pending.clear();
    return state;
  }
}
