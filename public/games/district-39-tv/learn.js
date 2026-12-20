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
    },
    crew: {
      scene: "practice-crewCheck",
      label: "Start crew check",
      setup: "An ambulance struck a building. Two crew members need a ride. Your unit is taking one to Valley and a second unit has the other.",
      question: "Which update accounts for everyone?",
      answers: ["“We’re taking one. The second unit has the other.”", "“Our ambulance is leaving.”", "“There are two units here.”"],
      correct: 0,
      hint: "Make sure the dispatcher can account for each crew member.",
      why: "Both crew members now have a ride. In the scene, check on each one before leaving."
    },
    porch: {
      scene: "practice-houseFire",
      label: "Join the fire crew",
      setup: "Neighbors can see fire from two windows. From the engine, you spot another glow along the porch roof.",
      question: "What did your view add to the report?",
      answers: ["A count of the people inside", "The cause of the fire", "A third visible spot above the porch"],
      correct: 2,
      hint: "Report what the engine crew can actually see.",
      why: "The porch is a separate target. Try the hose in the game and watch the glow change at all three spots."
    },
    rider: {
      scene: "practice-minibike",
      label: "Start the collision",
      setup: "The rider remembers a truck turning. The truck driver is still at the scene and saw the turn from the other direction.",
      question: "Whose account is missing from the call log?",
      answers: ["The rider’s", "The truck driver’s", "The hospital’s"],
      correct: 1,
      hint: "Which person saw the turn through a windshield?",
      why: "The driver saw the other side of the turn. Find the rider and the driver in the scene."
    },
    plant: {
      scene: "practice-plantFire",
      label: "Go to the plant",
      setup: "The plant crew marked three separate fires. Your team reports one out. The aerial crew reports a different one out.",
      question: "What is still open on the incident board?",
      answers: ["One fire to check", "Two fires to check", "The entire site is clear"],
      correct: 0,
      hint: "Count each of the two reports once.",
      why: "Two of three targets are complete. Follow the markers and watch for the last glow at the plant."
    },
    garage: {
      scene: "practice-garageImpact",
      label: "Enter the garage scene",
      setup: "A coupe has struck a garage. The driver is outside. The caller saw someone else through the passenger window.",
      question: "What detail does the arriving crew still need?",
      answers: ["The color of the garage roof", "A passenger may still be inside the car", "The price of the car"],
      correct: 1,
      hint: "The driver is already accounted for.",
      why: "The passenger is still missing from the count. Check the garage and look for the side door in the game."
    },
    shoulder: {
      scene: "practice-rollover",
      label: "Start the rollover",
      setup: "An overturned sedan is on the shoulder. Pieces of its bumper extend into the right lane.",
      question: "Which radio update matches the entire scene?",
      answers: ["“Both lanes are clear.”", "“The car is in the left lane.”", "“Car on the shoulder, debris in the right lane.”"],
      correct: 2,
      hint: "The car and the loose pieces are in different places.",
      why: "That update locates both. Use the scene lights and mark the debris before searching the car."
    },
    storefront: {
      scene: "practice-blockFire",
      label: "Join the block fire",
      setup: "Two stores share a wall. One has a striped awning. The other has a brick front with flames above its upper window.",
      question: "Which description identifies the target?",
      answers: ["The building on the block", "The brick front, above the upper window", "The striped awning"],
      correct: 1,
      hint: "Match both the building and the height.",
      why: "Brickwork and the upper window distinguish this store. Look up toward its roofline during the scene."
    },
    ankle: {
      scene: "practice-ankle",
      label: "Start the ankle call",
      setup: "Your partner is inside with a resident who missed a step. The task list says to collect the cot. It is still aboard M3935.",
      question: "Where does the next leg of the trip end?",
      answers: ["At the rear doors of M3935", "At the firehouse bays", "Inside the hospital"],
      correct: 0,
      hint: "Find the vehicle that carried the cot.",
      why: "The rear doors are your pickup point. Follow the marker back inside once you have the cot."
    },
    sleeve: {
      scene: "practice-laceration",
      label: "Start the workshop call",
      setup: "A caller with a forearm injury is seated with one sleeve rolled up. A second person stands by the doorway and waves the crew in.",
      question: "Which person matches the dispatch description?",
      answers: ["The person waving", "Everyone at the door", "The seated person with a rolled sleeve"],
      correct: 2,
      hint: "Match the two details from the caller.",
      why: "Position and clothing both match. Find the seated caller, then complete the cot trip back to M3935."
    },
    patrol: {
      scene: "practice-speed",
      label: "Take the patrol call",
      setup: "Dispatch wants a location update when the moving vehicle pulls over. Your patrol car is already stopped at a light.",
      question: "What ends the wait for that update?",
      answers: ["Your own speedometer reads zero", "The other vehicle comes to a stop", "The light turns green"],
      correct: 1,
      hint: "Watch the vehicle ahead of the cruiser.",
      why: "The update is about the other car. In the game, signal it and follow the stop prompt."
    },
    flight: {
      scene: "practice-air",
      label: "Fly to Valley",
      setup: "Your crew has handed the patient to the flight team. The assignment says “Valley.” A station marker is also on the map.",
      question: "Which marker completes this transport?",
      answers: ["The crew’s station", "The pickup point", "Valley"],
      correct: 2,
      hint: "The pickup is complete. Look for the destination.",
      why: "The flight ends at Valley. Follow the flight cues to finish the trip."
    },
    whiteout: {
      scene: "weather",
      label: "Check current conditions",
      setup: "Dispatch has a report of snow. From the cab, you can see the nearest driveway but the next intersection has disappeared in blowing snow.",
      question: "Which update adds useful information?",
      answers: ["“The next intersection is hidden by blowing snow.”", "“It’s winter.”", "“The whole district is closed.”"],
      correct: 0,
      hint: "Use a landmark to describe what changed.",
      why: "The intersection gives the report a reference point. In free drive, visibility changes as weather moves through the district."
    },
    bends: {
      scene: "backroads-218",
      label: "Open the back road",
      setup: "The route card calls for the west entrance to a winding lane off Saxtown Road. A second approach comes in from the east.",
      question: "Which start matches your route card?",
      answers: ["The east entrance", "The west entrance", "The pool deck"],
      correct: 1,
      hint: "Match the direction on the route card.",
      why: "Choose the west approach, then follow the S-bends toward the clearing."
    },
    bays: {
      scene: "firehouse-white",
      label: "Visit the bays",
      setup: "You enter the firehouse on East White. The relief crew is waiting at the Jefferson Street bays on the other side of the station.",
      question: "Where is the meeting point?",
      answers: ["At the door where you entered", "Outside the EMS day room", "Across the station at the Jefferson bays"],
      correct: 2,
      hint: "The two sides of the station face different streets.",
      why: "East White is your starting point. Walk across the bay and look for the Jefferson side."
    },
    parkway: {
      scene: "practice-ground",
      label: "Drive to Valley",
      setup: "The patient is aboard. Your route card lists three stops in order, the pickup, Valley and the station. The pickup is checked off.",
      question: "Where does the crew go next?",
      answers: ["Valley", "Back to the pickup", "Straight to the station"],
      correct: 0,
      hint: "The station is the last stop on the card.",
      why: "The hospital comes before the return trip. Drive the parkway and follow the arrival cues."
    }
  };
  const get = id => document.getElementById(id);
  // Android's message port is deliberately installed only on the driving
  // document. Home is a local navigation link, never a network participant.
  const apple = !!window.webkit?.messageHandlers?.d39LAN;
  const android = window.location.origin === 'https://appassets.androidplatform.net';
  const relay = window.location.protocol === 'http:' &&
    /^(127\.0\.0\.1$|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(window.location.hostname) &&
    /^\/[\w-]{32}\/index\.html$/.test(window.location.pathname);
  const tv = document.documentElement.classList.contains('tv-home');
  if (!tv) {
    const picker = get('responder-choice'), actorKey = 'district39.actor.v1';
    const options = [...picker.querySelectorAll('[data-actor]')];
    function choose(sex) {
      let saved;
      try { saved = JSON.parse(district39_localStorage.getItem(actorKey)); } catch {}
      const actor = {
        sex: sex || (saved?.sex === 'male' ? 'male' : 'female'),
        height: saved?.height === 'short' ? 'short' : 'tall',
        skin: Number.isInteger(saved?.skin) && saved.skin >= 0 && saved.skin <= 5 ? saved.skin : 2
      };
      for (const b of options) b.setAttribute('aria-pressed', String(b.dataset.actor === actor.sex));
      if (sex) {
        try { district39_localStorage.setItem(actorKey, JSON.stringify(actor)); } catch {
          picker.querySelector('span').textContent = 'Choose again in Settings';
        }
      }
    }
    for (const b of options) b.addEventListener('click', () => choose(b.dataset.actor));
    window.addEventListener('pageshow', () => choose());
    choose();
    picker.hidden = false;
  }
  const backToGame = get('go-back');
  // Apple and Android already cover the WebView until its first frame.
  get('arrival').hidden = apple || android || /\/(game|info|turns)\.html([?#]|$)/.test(document.referrer);
  if (apple || android || relay) {
    // Preserve the fixed four-column TV remote order and Arcade shortcut.
    const link = tv ? backToGame : document.createElement('a');
    link.href = 'game.html#together';
    link.textContent = 'Play Together';
    if (!tv) {
      link.id = 'together';
      get('turns').before(link);
    }
  }
  if (!tv) backToGame.hidden = true;
  const lesson = get('lesson'), confirm = get('confirm');
  const tiles = Array.from(document.querySelectorAll('[data-key]'));
  const storageKey = 'district39.missions.v1';
  const warning = document.querySelector('.storage');
  const feedback = lesson.querySelector('.feedback');
  const solved = new Set();
  let current, unsaved = false;
  // A background hub may return from the page cache after another window
  // solved or reset a mission. Never overwrite progress from a stale copy.
  function restore() {
    if (unsaved) return;
    try {
      const saved = JSON.parse(district39_localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(saved)) throw new Error('Invalid saved missions');
      solved.clear();
      warning.hidden = true;
      for (const key of Object.keys(missions)) if (saved.includes(key)) solved.add(key);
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
  const checkpoint = window.district39Missions;
  // Installed Android has a transactional checkpoint. In a shared
  // browser origin, serialize each read, change and write across tabs.

  let revision = 0, saving = false;
  function mirror() {
    try {
      if (solved.size) district39_localStorage.setItem(storageKey, JSON.stringify([...solved]));
      else district39_localStorage.removeItem(storageKey);
      unsaved = false;
      warning.hidden = true;
    } catch { unsaved = true; warning.hidden = false; }
  }
  function applyCheckpoint(values) {
    if (!Array.isArray(values)) return;
    solved.clear();
    for (const key of Object.keys(missions)) if (values.includes(key)) solved.add(key);
    mirror();
    // The durable Android record is usable even if Web Storage is blocked.
    warning.hidden = true;
  }
  // Keep Next and navigation behind the transaction. Leaving this document
  // while the answer is still pending could otherwise discard the last save.
  function save(key, done) {
    ++revision;
    function finish(values) {
      saving = false;
      if (values) applyCheckpoint(values);
      else mirror();
      if (checkpoint && !values) {
        warning.textContent = 'Could not confirm the save. Check your progress before leaving.';
        warning.hidden = false;
      }
      renderProgress();
      done();
    }
    saving = true;
    if (!checkpoint) {
      return withSaveLock(window,storageKey,()=>{
        if (key) {
          restore();
          solved.add(key);
        } else solved.clear();
        finish();
      });
    }
    const persisted = key ? checkpoint.solve(key, [...solved]) : checkpoint.clear();
    persisted.then(finish);
  }
  {
    document.addEventListener('click', event => {
      if (saving) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
    for (const dialog of [lesson, confirm]) dialog.addEventListener('cancel', event => {
      if (saving) event.preventDefault();
    });
  }
  function openMission(tile) {
    current = tile; lesson.dataset.key = tile.dataset.key;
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
          restore();
          solved.add(key);
          for (const item of choices.children) item.setAttribute('aria-disabled', 'true');
          // The browser may queue behind another tab just like the native
          // checkpoint. Remove any previous wrong-answer hint immediately.
          feedback.textContent = 'Saving…';
          save(key, () => {
            feedback.classList.add('correct');
            feedback.textContent = 'Correct. ' + mission.why;
            get('next').textContent = solved.size === tiles.length ? 'Finish' : 'Next mission';
            get('next').hidden = false;
            if (document.documentElement.classList.contains('tv-home')) get('next').focus();
            lesson.querySelector('.actions').scrollIntoView({block:'nearest'});
          });
          return;
        }
        (get('next').hidden ? feedback : lesson.querySelector('.actions')).scrollIntoView({block:'nearest'});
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
    solved.clear();
    save(null, () => {
      confirm.close();
      tiles[0].focus();
    });
  });
  for (const button of document.querySelectorAll('.close')) button.addEventListener('click', () => button.closest('dialog').close());
  function classroom(show) {
    get('lessons').hidden = !show;
    get('watch').hidden = show;
    get('classroom').setAttribute('aria-expanded', String(show));
    (show ? get('lessons-back') : get('classroom')).focus();
  }
  get('classroom').onclick = () => classroom(true);
  get('lessons-back').onclick = () => classroom(false);
  window.district39Back = () => {
    if (saving) return true;
    const modal = document.querySelector('dialog[open]');
    if (!modal) {
      if (get('lessons').hidden) return false;
      classroom(false);
      return true;
    }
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
  function refresh() {
    if (saving) return;
    restore();
    renderProgress();
    if (lesson.open && !get('next').hidden) {
      get('next').textContent = solved.size === tiles.length ? 'Finish' : 'Next mission';
    }
  }
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (!checkpoint || !event.key || event.key === storageKey) { revision++; refresh(); }
  });
  refresh();
  if (checkpoint) {
    const request = revision;
    checkpoint.load(warning.hidden ? [...solved] : undefined).then(values => {
      if (revision !== request || !values) return;
      applyCheckpoint(values);
      renderProgress();
    });
  }
  poll();
})();

function withSaveLock(host, key, change) {
  let ran = false;
  const once = () => {
    if (ran) return;
    ran = true;
    return change();
  };
  // On an older WebView or an HTTP preview without Web Locks, a readwrite
  // transaction on one shared object store also serializes tabs. The store
  // is just a mutex. An erased answer is never copied back from it.
  function fallback() {
    let open;
    try {
      if (!host?.indexedDB) return once();
      open = host.indexedDB.open('district39.save-queue', 1);
    } catch (error) {
      if (ran) throw error;
      return once();
    }
    return new Promise((resolve, reject) => {
      const apply = () => {
        try { resolve(once()); } catch (error) { reject(error); }
      };
      open.onupgradeneeded = () => open.result.createObjectStore('locks');
      open.onerror = open.onblocked = apply;
      open.onsuccess = () => {
        const db = open.result;
        try {
          if (ran) return;
          const tx = db.transaction('locks','readwrite');
          tx.onabort = apply;
          tx.objectStore('locks').get(key).onsuccess = apply;
        } catch { apply(); }
        finally { db.close(); }
      };
    });
  }
  try {
    const locks = host?.navigator?.locks;
    if (typeof locks?.request === 'function') {
      return locks.request(key, once).catch(error => {
        if (ran) throw error;
        return fallback();
      });
    }
  } catch (error) {
    if (ran) throw error;
  }
  return fallback();
}
