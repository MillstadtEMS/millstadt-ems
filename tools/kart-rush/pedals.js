const arrow = (button) => ['left', 'right'].includes(button?.dataset.key);

// A steering thumb can slide between arrows while a second thumb holds drift.
// Supersede the old steering contact so lifting the newer one can't revive it.
export class Pedals {
  contacts = new Map();
  thumb = null;

  press(id, button) {
    this.release(id);
    if (arrow(button)) {
      this.release(this.thumb);
      this.thumb = id;
    }
    this.contacts.set(id, button);
    button.classList.add('held');
  }
  slide(id, button) {
    if (this.thumb !== id) return;
    const next = arrow(button) ? button : null;
    const previous = this.contacts.get(id);
    if (previous === next) return;
    previous?.classList.remove('held');
    this.contacts.set(id, next);
    next?.classList.add('held');
  }
  release(id) {
    if (this.thumb === id) this.thumb = null;
    const button = this.contacts.get(id);
    this.contacts.delete(id);
    if (button && !this.held(button.dataset.key)) button.classList.remove('held');
  }
  clear() {
    for (const id of this.contacts.keys()) this.release(id);
  }
  held(key) {
    for (const button of this.contacts.values()) if (button?.dataset.key === key) return true;
    return false;
  }
  get steering() {
    // A thumb in the gap explicitly steers straight, even with tilt enabled.
    if (this.thumb === null) return undefined;
    const key = this.contacts.get(this.thumb)?.dataset.key;
    return key === 'left' ? -1 : key === 'right' ? 1 : 0;
  }
}
