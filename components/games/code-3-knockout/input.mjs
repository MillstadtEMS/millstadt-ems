// A single set of actions for the website and the District 39 frame. The
// frame exposes its forwarded controller through navigator.getGamepads().
const KEY = 'mems.knockout.v1.controls';
const initial = {
  key: { pause: 'KeyP', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
    lp: 'KeyZ', rp: 'KeyX', ko: 'KeyC' },
  pad: { pause: 'B9', up: 'B12', down: 'B13', left: 'B14', right: 'B15',
    lp: 'B2', rp: 'B0', ko: 'B1' },
};
// Process directions before punches sampled in the same gamepad frame.
const actions = Object.keys(initial.key);
const keyNames = {
  ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN',
  ControlLeft: 'L CTRL', ControlRight: 'R CTRL', AltLeft: 'L ALT', AltRight: 'R ALT',
  ShiftLeft: 'LSHIFT', ShiftRight: 'RSHIFT', Backspace: 'BKSP', Backquote: 'TILDE',
  BracketLeft: 'L BRKT', BracketRight: 'R BRKT', Backslash: 'BSLASH', Semicolon: 'SEMI',
  PageUp: 'PGUP', PageDown: 'PGDN', CapsLock: 'CAPS',
};
const padNames = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START',
  'L3', 'R3', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'HOME'];
const stick = { 'A0-': 'left', 'A0+': 'right', 'A1-': 'up', 'A1+': 'down' };
const validKey = code => Object.prototype.hasOwnProperty.call(keyNames, code) ||
  /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Divide|Multiply|Decimal)|F([1-9]|1\d|2[0-4])|Space|Home|End|Insert|Delete|Minus|Equal|Comma|Period|Slash|Quote)$/.test(code);
const validPad = code => /^(B\d{1,3}|A\d\d?[+-])$/.test(code);

function keyCode(e) {
  if (e.code && e.code !== 'Unidentified') return e.code;
  if (e.key === ' ') return 'Space';
  if (/^[a-z]$/i.test(e.key)) return 'Key' + e.key.toUpperCase();
  if (/^\d$/.test(e.key)) return 'Digit' + e.key;
  return e.key;
}

function bindingsFor(win) {
  let saved;
  try { saved = JSON.parse(win.localStorage.getItem(KEY)); } catch { /* private storage */ }
  const bindings = { key: { ...initial.key }, pad: { ...initial.pad } };
  for (const device of ['key', 'pad']) {
    const values = actions.map(action => saved?.[device]?.[action]);
    if (new Set(values).size !== actions.length ||
        !values.every(v => typeof v === 'string' && (device === 'key' ? validKey(v) : validPad(v)))) continue;
    for (const action of actions) bindings[device][action] = saved[device][action];
  }
  return bindings;
}

function sample(pad, last) {
  const now = new Set();
  // Separate press and release thresholds prevent a wobbly stick from
  // turning a held block into a double tap. Raw USB sticks can use any axis.
  for (let i = 0; i < pad.axes?.length; i++) {
    const v = pad.axes[i];
    const id = 'A' + i + (v < 0 ? '-' : '+');
    if (Math.abs(v) <= 1 && Math.abs(v) >= (last?.has(id) ? .32 : .58)) now.add(id);
  }
  for (let i = 0; i < pad.buttons?.length; i++) {
    const b = pad.buttons[i], id = 'B' + i;
    if (b?.pressed || (b?.value ?? b) >= (last?.has(id) ? .25 : .5)) now.add(id);
  }
  return now;
}

export function createInput(onPress, onMapped = () => {}, win = window) {
  const held = new Set(), sources = new Map();
  let bindings = bindingsFor(win), pads = new Map(), capturing = null;
  let generation = 0, raw = false, tabbing = false;

  function reset() {
    generation++;
    held.clear();
    sources.clear();
    pads.clear();
    capturing = null;
  }
  function save() {
    try { win.localStorage.setItem(KEY, JSON.stringify(bindings)); } catch { /* session only */ }
  }
  function capture(action) {
    reset();
    if (actions.includes(action)) capturing = action;
  }
  function cancel() {
    if (!capturing) return;
    reset();
    onMapped(null);
  }
  function assign(device, code) {
    // Swap a conflicting binding so a cabinet never loses a required button.
    const action = capturing, map = bindings[device];
    const other = actions.find(name => map[name] === code);
    if (other) map[other] = map[action];
    map[action] = code;
    reset();
    save();
    onMapped(action, device);
  }
  function defaults() {
    reset();
    bindings = { key: { ...initial.key }, pad: { ...initial.pad } };
    save();
  }
  function label(action, device = 'key') {
    const code = bindings[device]?.[action];
    if (!code) return '';
    if (device === 'pad') return code.startsWith('B') && !raw ? padNames[+code.slice(1)] ?? code : code;
    return keyNames[code] || code.replace(/^(Key|Digit)/, '').replace('Numpad', 'N').toUpperCase().slice(0, 6);
  }

  function release(source) {
    const action = sources.get(source);
    if (!sources.delete(source)) return;
    for (const other of sources.values()) if (other === action) return;
    held.delete(action);
  }
  function activate(source, action) {
    if (sources.get(source) === action) return;
    release(source);
    sources.set(source, action);
    if (held.has(action)) return;
    held.add(action);
    onPress(action, held);
  }
  function touch(action, down, id = action) {
    const source = 't' + id;
    if (!down) release(source);
    else if (!capturing && actions.includes(action)) activate(source, action);
  }

  function keyDown(e) {
    if (e.defaultPrevented || e.isComposing || e.metaKey ||
        e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    const code = keyCode(e);
    if (code === 'Tab') { tabbing = true; return; }
    if (tabbing && ['Enter', 'NumpadEnter', 'Space'].includes(code) &&
        e.target?.closest?.('button,a[href]')) return;
    // Cabinet keyboard encoders often use Ctrl and Alt as punch buttons.
    // Don't intercept browser shortcuts when these modifiers are unbound.
    if ((e.ctrlKey || e.altKey) && !/^(Control|Alt|Arrow|Space)/.test(code) &&
        !Object.values(bindings.key).some(v => /^(Control|Alt)/.test(v))) return;
    const action = code === 'Escape' ? 'back' : code === 'Enter' || code === 'NumpadEnter' ? 'accept' :
      actions.find(a => bindings.key[a] === code);
    if (!action && !(capturing && validKey(code))) return;
    e.preventDefault();
    if (e.repeat) return;
    if (!capturing) activate(code, action);
    else if (action === 'back') cancel();
    else if (validKey(code)) assign('key', code);
  }

  function poll() {
    let list = [];
    try { list = Array.from(win.navigator.getGamepads?.() || []); } catch { /* unavailable */ }
    const next = new Map(), edges = [];
    raw = false;
    for (const [slot, pad] of list.entries()) {
      if (!pad || pad.connected === false) continue;
      const index = pad.index ?? slot, last = pads.get(index), now = sample(pad, last);
      next.set(index, now);
      if (next.size === 1) raw = pad.mapping !== 'standard';
      // On entry or reset require each held control to return to neutral.
      // A resting analog trigger on a raw stick must not lock the whole pad.
      if (last) for (const code of now) if (!last.has(code)) edges.push([index, code]);
    }
    for (const [index, last] of pads) {
      for (const code of last) if (!next.get(index)?.has(code)) release(index + code);
    }
    pads = next;
    if (!edges.length) return;
    if (capturing) return assign('pad', edges[0][1]);
    const epoch = generation;
    for (const action of actions) {
      for (const [index, code] of edges) {
        const bound = bindings.pad[action];
        // Until remapped, the D-pad and left stick are interchangeable.
        if (bound !== code && !(stick[code] === action && bound === initial.pad[action] &&
            !Object.values(bindings.pad).includes(code))) continue;
        activate(index + code, action);
        if (generation !== epoch) return; // An action just changed menus.
      }
    }
  }

  const events = { keydown: keyDown, keyup: e => release(keyCode(e)),
    pointerdown: () => { tabbing = false; }, blur: reset };
  for (const [type, fn] of Object.entries(events)) win.addEventListener(type, fn);
  function destroy() {
    reset();
    for (const [type, fn] of Object.entries(events)) win.removeEventListener(type, fn);
  }
  return { held, poll, reset, capture, cancel, defaults, label, touch, destroy,
    get capturing() { return capturing; }, get connected() { return pads.size > 0; } };
}
