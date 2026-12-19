'use strict';
(() => {
  const missions = {
    station: {
      scene: 'ems-alley',
      label: 'Visit the station',
      setup: 'Your shift starts in the EMS station. There’s a district map on the day room wall. A bridge on the usual route is closed in today’s story.',
      question: 'How could the crew use the map before a call?',
      answers: ['Estimate the number of calls today', 'Look for another way across town', 'Find out who is working at the hospital'],
      correct: 1,
      hint: 'The map shows roads and landmarks. Look for a way around the closed bridge.',
      why: 'Crews learn the roads before calls come in. In the game, visit the day room and look left for the map.'
    },
    pool: {
      scene: 'pool-gate',
      label: 'Visit the pool',
      setup: 'A visitor needs help at the village pool. In this fictional call, the crew knows the park, but there are several entrances.',
      question: 'Which message gives the crew the clearest location?',
      answers: ['“Village pool, at the gate beside the bathhouse.”', '“Somewhere near the park.”', '“We came in through the usual gate.”'],
      correct: 0,
      hint: 'Someone arriving for the first time needs a place name and a feature they can spot.',
      why: 'A specific entrance and a visible landmark help the crew find the right spot. Try to find the bathhouse from the gate.'
    },
    ambulance: {
      scene: 'practice-load',
      label: 'Explore M3935',
      setup: 'One crew member is at the wheel of ambulance M3935. Another stays with the patient in the back on the way to the hospital.',
      question: 'What does the crew member in the back do?',
      answers: ['Choose the next dispatch assignment', 'Schedule the hospital staff', 'Monitor the patient and share changes with the hospital'],
      correct: 2,
      hint: 'Think about why the ambulance has room for a crew member beside the patient.',
      why: 'Care continues during transport. The crew passes on what happened, what changed and what care they provided. Explore the ambulance and look for the cot.'
    }
  };
  const get = id => document.getElementById(id);
  const lesson = get('lesson'), confirm = get('confirm');
  const tiles = Array.from(document.querySelectorAll('[data-key]'));
  const storageKey = 'district39.missions.v1';
  const warning = document.querySelector('.storage');
  const feedback = lesson.querySelector('.feedback');
  const solved = new Set();
  let current;
  function restore() {
    try {
      const saved = JSON.parse(district39_localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) for (const key of Object.keys(missions)) if (saved.includes(key)) solved.add(key);
    } catch { warning.hidden = false; }
  }
  function renderProgress() {
    get('progress').textContent = solved.size + ' of ' + tiles.length + ' solved';
    get('reset').hidden = !solved.size;
    for (const tile of tiles) {
      const label = tile.querySelector('small');
      if (!label.dataset.initial) label.dataset.initial = label.textContent;
      const done = solved.has(tile.dataset.key);
      tile.classList.toggle('solved', done);
      label.textContent = done ? '✓ ' + label.dataset.initial.slice(2).trim() : label.dataset.initial;
      tile.setAttribute('aria-label', label.dataset.initial + ', ' + tile.querySelector('strong').textContent + (done ? ', solved' : ''));
    }
  }
  function save() {
    try {
      if (solved.size) district39_localStorage.setItem(storageKey, JSON.stringify([...solved]));
      else district39_localStorage.removeItem(storageKey);
      warning.hidden = true;
    } catch { warning.hidden = false; }
    renderProgress();
  }
  function openMission(tile) {
    current = tile;
    const key = tile.dataset.key, mission = missions[key];
    get('place').textContent = tile.querySelector('small').dataset.initial;
    get('scenario').textContent = mission.setup;
    get('question').textContent = mission.question;
    get('explore').textContent = mission.label;
    get('explore').href = 'game.html#' + mission.scene;
    get('next').hidden = true;
    feedback.classList.remove('correct');
    feedback.textContent = '';
    const choices = get('choices');
    choices.replaceChildren();
    for (const [index, text] of mission.answers.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.letter = 'ABC'[index];
      button.textContent = text;
      button.addEventListener('click', () => {
        if (choices.querySelector('.correct')) return;
        if (mission.correct !== index) {
          button.classList.add('incorrect');
          feedback.textContent = 'Try again. ' + mission.hint;
        } else {
          button.classList.add('correct');
          feedback.classList.add('correct');
          feedback.textContent = 'Correct. ' + mission.why;
          solved.add(key);
          save();
          get('next').textContent = solved.size === tiles.length ? 'Finish' : 'Next mission';
          get('next').hidden = false;
          for (const item of choices.children) item.setAttribute('aria-disabled', 'true');
        }
        feedback.scrollIntoView({block:'nearest'});
      });
      choices.append(button);
    }
    if (!lesson.open) lesson.showModal();
    else get('lesson').querySelector('.close').focus();
    lesson.scrollTop = 0;
  }
  for (const tile of tiles) tile.addEventListener('click', () => openMission(tile));
  get('next').addEventListener('click', () => {
    const start = tiles.indexOf(current) + 1;
    const next = [...tiles.slice(start), ...tiles.slice(0,start)].find(tile => !solved.has(tile.dataset.key));
    if (next) openMission(next);
    else lesson.close();
  });
  get('reset').addEventListener('click', () => confirm.showModal());
  get('clear').addEventListener('click', () => {
    confirm.close();
    solved.clear();
    save();
    tiles[0].focus();
  });
  for (const button of document.querySelectorAll('.close')) button.addEventListener('click', () => button.closest('dialog').close());
  window.district39Back = () => {
    const modal = document.querySelector('dialog[open]');
    if (!modal) return false;
    modal.close();
    return true;
  };

  // Navigate the hub without a touchscreen. Keep the DOM order for Tab and screen readers.
  const controls = () => [...(document.querySelector('dialog[open]') || document.querySelector('main'))
    .querySelectorAll('a[href],button:not([hidden])')].filter(el => el.getClientRects().length);
  const clearFocus = () => document.querySelector('.pad-focus')?.classList.remove('pad-focus');
  function move(key, isPad) {
    const items = controls(), old = document.activeElement;
    let target = items[0];
    if (items.includes(old)) {
      const at = items.indexOf(old);
      const step = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1;
      target = items[(at + step + items.length) % items.length];
    }
    if (!target) return;
    clearFocus();
    if (isPad) target.classList.add('pad-focus');
    target.focus();
  }
  document.addEventListener('pointerdown', clearFocus);
  document.addEventListener('keydown', event => {
    clearFocus();
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      move(event.key, false);
    } else if (event.key === 'Escape' && window.district39Back()) event.preventDefault();
  });
  let last = 'wait', active = true, frame = 0;
  function readPad() {
    frame = 0;
    if (!active || document.hidden || document.documentElement.classList.contains('tv-home')) return;
    let pads;
    try { pads = navigator.getGamepads?.(); } catch { return; }
    const pad = pads && Array.from(pads).find(p => p?.connected && p.mapping === 'standard');
    if (!pad) return;
    const down = n => pad.buttons[n]?.pressed;
    const key = down(1) ? 'back' : down(0) ? 'ok' :
      down(12) || pad.axes[1] < -.6 ? 'ArrowUp' : down(13) || pad.axes[1] > .6 ? 'ArrowDown' :
      down(14) || pad.axes[0] < -.6 ? 'ArrowLeft' : down(15) || pad.axes[0] > .6 ? 'ArrowRight' : '';
    if (key && !last) {
      if (key === 'back') window.district39Back();
      else if (key === 'ok') {
        const items = controls(), focused = document.activeElement;
        (items.includes(focused) ? focused : items[0])?.click();
      } else move(key, true);
    }
    last = key;
    frame = requestAnimationFrame(readPad);
  }
  function poll() { if (!frame) frame = requestAnimationFrame(readPad); }
  window.addEventListener('gamepadconnected', () => { last = 'wait'; poll(); });
  window.addEventListener('district39lifecycle', e => { active = e.detail?.active !== false; last = 'wait'; poll(); });
  document.addEventListener('visibilitychange', () => { last = 'wait'; poll(); });
  restore();
  renderProgress();
  poll();
})();
