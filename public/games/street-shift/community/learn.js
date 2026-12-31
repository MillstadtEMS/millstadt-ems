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
      setup: "An overturned sedan is on the shoulder after dark. You have lights and a marker. The open door is hard to see.",
      question: "What helps you inspect the wreck in the game?",
      answers: ["Report everyone found", "Head back to the station", "Raise the lights and mark the damage"],
      correct: 2,
      hint: "Look at the equipment beside the wreck.",
      why: "The lights reveal the open door. The marker identifies the damaged end of the car."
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
  // Each new report changes what is known. Keep the opening scene and
  // destination together, and award the original mission key only once.
  function update(setup,question,answers,correct,hint,why) {
    return {setup,question,answers,correct,hint,why};
  }
  const reports = {
    station: [
      update('The map shows two detours. The short one ends on the closed bridge. The other crosses at the mill.',
        'Which crossing still connects both sides?', ['The closed bridge','The station lot','The mill crossing'], 2,
        'Trace each line all the way across.', 'The longer line reaches the far bank.'),
      update('The next crew wants your route. They have the same map but missed the closure notice.',
        'What belongs on the route card?', ['Bridge closed, cross at the mill','Take the short route','Start at the station'], 0,
        'Include the change and the way around it.', 'The next crew can trace the detour and see why it matters.')
    ],
    pool: [
      update('The gate beside the bathhouse is locked. A worker opens the gate with the blue flag instead.',
        'Which entrance should the marker show?', ['The bathhouse gate','The blue flag gate','The ticket window'], 1,
        'Check which gate just opened.', 'The blue flag marks the usable entrance.'),
      update('A second crew is still heading to the bathhouse. A lifeguard is waiting by the blue flag.',
        'Which update corrects their route?', ['The pool has several gates','The lifeguard is outside','Use the blue flag gate by the lifeguard'], 2,
        'Give them the new landmark.', 'The flag and the lifeguard identify the same gate.')
    ],
    ambulance: [
      update('The observer in the back hears the patient ask for their blue backpack. The driver is following the route.',
        'Who heard the request firsthand?', ['The observer beside the patient','The driver','The waiting team'], 0,
        'Recall where each crew member is sitting.', 'The observer can add the request to the crew log.'),
      update('At the bay, the hospital team has the log. A blue backpack is still under the bench.',
        'What remains to be accounted for?', ['A second driver','The backpack under the bench','The route map'], 1,
        'Match the request to the item in the cab.', 'The team can now match the bag with its owner.')
    ],
    crew: [
      update('The driver joins your unit. The passenger crosses the safety line to meet a second unit.',
        'Who should be on your passenger list?', ['Both crew members','The driver alone','The passenger alone'], 1,
        'Follow the driver’s assignment.', 'The passenger has a separate ride.'),
      update('Both units have departed. Dispatch asks if anyone is still waiting for a ride.',
        'Which count agrees with both reports?', ['One still waiting','Two still waiting','Both accounted for'], 2,
        'Count each crew member once.', 'One person in each unit accounts for both people.')
    ],
    porch: [
      update('Both window markers have gone dark. The glow over the porch is still visible.',
        'Which marker remains active?', ['Porch roof','Left window','Right window'], 0,
        'Compare the original three spots.', 'Only the roof marker is still lit.'),
      update('The roof marker goes dark. A teammate asks what started the fire.',
        'What can the crew confirm?', ['It started at the porch','All three markers are out','It started at the window'], 1,
        'Look at the markers, then separate guesses from observations.', 'The markers show what changed. The cause is still unknown.')
    ],
    rider: [
      update('The truck driver describes a broken mirror. A piece of mirror lies beside the minibike.',
        'Which detail supports that report?', ['The truck’s color','The number of cones','The mirror fragment'], 2,
        'Look for something that matches the damaged part.', 'The fragment connects the driver’s account to the scene.'),
      update('The rider described the turn. The driver described the mirror. The crew wants both accounts.',
        'Which log entry keeps the sources straight?', ['Rider saw a turn, driver reported mirror damage','Driver saw both events','Only the rider spoke'], 0,
        'Give each observation to its speaker.', 'The log now distinguishes the two accounts.')
    ],
    plant: [
      update('The two completed markers are at the tanks and the pump house. The third is by the fence.',
        'Where should the team look next?', ['The tanks','The pump house','The fence'], 2,
        'Cross off the two completed locations.', 'The fence is the only unchecked location.'),
      update('A second message repeats the tank report. The fence marker still glows.',
        'How many different sites are complete?', ['Three','Two','One'], 1,
        'A repeat report names the same place twice.', 'The repeated message leaves the fence task open.')
    ],
    garage: [
      update('The driver is outside. A crew member spots someone sitting behind the passenger door.',
        'Which part of the car matches the new report?', ['Passenger side','Driver’s side','Trunk'], 0,
        'Follow the crew member’s sight line.', 'The passenger side gives the crew access to the second occupant.'),
      update('The door opens and the crew moves the passenger onto a stretcher. The driver remains outside.',
        'Which update accounts for both occupants?', ['Both are still in the car','Only the driver is located','Driver outside, passenger with crew'], 2,
        'Keep the two occupants separate.', 'Each person now has a confirmed location.')
    ],
    shoulder: [
      update('The open cabin is empty. A red cap lies near the rear of the car. Muddy prints lead away from it.',
        'Where does the trail lead?', ['Back to the radio','Along the prints to the hedge','Inside the empty car'], 1,
        'Follow the new clue beyond the cap.', 'The prints lead to a gap in the hedge.'),
      update('A voice answers at the hedge. The driver steps into the light. A crew member waits by the road.',
        'What completes the search?', ['Escort the driver to the crew','Report an empty car and leave','Move the marker again'], 0,
        'The crew is waiting for the missing driver.', 'The crew meets the driver and takes over the next part of the call.')
    ],
    storefront: [
      update('The brick store has two upper windows. A teammate calls out the one beside the clock.',
        'Which marker matches the update?', ['Upper window by the clock','Lower doorway','Striped awning'], 0,
        'Match the floor and the landmark.', 'The clock distinguishes the two upper windows.'),
      update('The clock-side marker clears. A second glow appears on the shared roofline.',
        'Which update describes the change?', ['The awning moved','Both windows are clear','Window clear, new glow at roofline'], 2,
        'Include what ended and what began.', 'The crew can distinguish the new target from the completed one.')
    ],
    ankle: [
      update('You collect the cot at M3935. Your partner is still with the resident inside.',
        'Which marker completes the return trip?', ['Hospital entrance','Station garage','Resident and partner'], 2,
        'Go back to the person waiting for the cot.', 'The resident and cot are now together.'),
      update('The crew is back at M3935. The loading screen shows the cot inside and the rear doors open.',
        'Which part of this scene still needs attention?', ['The rear doors','The front steps','The station gate'], 0,
        'Look at the unfinished item on the loading screen.', 'The door indicator changes when this task is complete.')
    ],
    sleeve: [
      update('The seated caller gives their account. The person in the doorway says they arrived afterward.',
        'Which account describes the original event?', ['The visitor’s guess','The seated caller’s account','The arrival time alone'], 1,
        'Who was there when it happened?', 'The caller was present before the visitor arrived.'),
      update('At the workshop exit the crew asks who is coming with them. The person at the door stays behind.',
        'Which person belongs on the transport card?', ['The visitor','The caller with the rolled sleeve','Both people'], 1,
        'Use the feature you matched at the start.', 'The caller’s description remains the same throughout the trip.')
    ],
    patrol: [
      update('The car stops by a green sign. A second car passes it and turns into a lot.',
        'Which vehicle was the patrol following?', ['The passing car','The parked cruiser','The car by the green sign'], 2,
        'Keep track of the vehicle that stopped first.', 'The passing car is a different vehicle.'),
      update('The green sign reads “Village Park.” Dispatch wants the stop location.',
        'What identifies the stop most clearly?', ['Beside the Village Park sign','Somewhere past a light','In the lot with the other car'], 0,
        'Use the landmark beside the stopped car.', 'The park sign identifies the actual stop.')
    ],
    flight: [
      update('The flight display lists the pickup as complete. The Valley landing marker is ahead.',
        'Which part of the flight is still open?', ['Pickup','Arrival at Valley','Return to the station'], 1,
        'Read the destination marker.', 'The crew still has to arrive at the marked destination.'),
      update('The aircraft is on the pad. The receiving team is waiting and the handoff box is empty.',
        'Which event completes the patient’s trip?', ['The aircraft leaves again','The crew checks the map','The receiving team accepts the handoff'], 2,
        'Look at the last unchecked box.', 'The receiving team now has the patient.')
    ],
    whiteout: [
      update('A minute later the intersection comes back into view. Snow is still blowing across the road.',
        'Which part of the earlier report has changed?', ['The season','The road’s name','The intersection is visible again'], 2,
        'Compare the same landmark across both reports.', 'The landmark is visible even though snow continues.'),
      update('Another crew asks about a road on the far side of town. Your only view is from this intersection.',
        'How far does your observation reach?', ['Every road in town','This intersection only','The far side of town only'], 1,
        'Stay within what the crew can see.', 'A local observation describes a single part of the map.')
    ],
    bends: [
      update('The west approach splits. Your card shows two bends before a clearing. One branch is straight.',
        'Which branch matches the card?', ['The branch with two bends','The straight branch','The road back east'], 0,
        'Compare the shape of the route.', 'The two bends are a second check on the chosen approach.'),
      update('You pass the first bend and see a small pullout. The card shows the clearing after both bends.',
        'Which landmark should come before the clearing?', ['The east gate','The pool','The second bend'], 2,
        'Keep the landmarks in order.', 'The pullout comes too early to be the destination.')
    ],
    bays: [
      update('You reach a doorway marked East White. Across the apparatus floor a sign reads Jefferson.',
        'Which sign points to the relief crew?', ['East White','Jefferson','Day room'], 1,
        'Recall which side the relief crew chose.', 'The Jefferson sign identifies the meeting side.'),
      update('The relief crew is at the Jefferson bays. A teammate is still waiting at the original entrance.',
        'Which message connects the two locations?', ['Cross from East White to the Jefferson bays','Stay at East White','Meet outside the EMS station'], 0,
        'Name the starting side and the destination.', 'The teammate now has both ends of the route.')
    ],
    parkway: [
      update('At Valley, the team is waiting beside the receiving entrance. The handoff is still open.',
        'What does the crew finish before returning?', ['The hospital handoff','Another pickup','The station tour'], 0,
        'Check the current stop on the card.', 'The patient’s trip ends with the receiving team.'),
      update('The pickup and Valley are both marked complete. The last line on your route card is still blank.',
        'Where does the card say to finish the shift?', ['The pickup point','The station','Valley again'], 1,
        'Recall the last stop in the original sequence.', 'The return trip completes the three-stop route.')
    ]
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
      try { saved = JSON.parse(localStorage.getItem(actorKey)); } catch {}
      const actor = {
        sex: sex || (saved?.sex === 'male' ? 'male' : 'female'),
        height: saved?.height === 'short' ? 'short' : 'tall',
        skin: Number.isInteger(saved?.skin) && saved.skin >= 0 && saved.skin <= 5 ? saved.skin : 0
      };
      // A saved fixed responder takes precedence until a custom slot is tapped.
      const fixed = !sex && (saved?.identity === 'ethan' && (!saved.sex || saved.sex === 'male') ? 'Ethan' :
        saved?.identity === 'emma' && (!saved.sex || saved.sex === 'female') ? 'Emma' : null);
      picker.querySelector('span').textContent = fixed ? 'Playing as ' + fixed : 'Play as';
      for (const b of options) b.setAttribute('aria-pressed', String(!fixed && b.dataset.actor === actor.sex));
      if (sex) {
        try { localStorage.setItem(actorKey, JSON.stringify(actor)); } catch {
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
    link.href = '/games/street-shift/index.html#together';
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
  let current, stage = 0, coached = false, unsaved = false;
  // A background hub may return from the page cache after another window
  // solved or reset a mission. Never overwrite progress from a stale copy.
  function restore() {
    if (unsaved) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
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
      if (solved.size) localStorage.setItem(storageKey, JSON.stringify([...solved]));
      else localStorage.removeItem(storageKey);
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
    // IndexedDB orders commits, but two WebViews can receive their completion
    // callbacks in reverse order. Hold the same lock through the mirror write.
    return withSaveLock(window, storageKey, () => {
      const persisted = key ? checkpoint.solve(key, [...solved]) : checkpoint.clear();
      return persisted.then(finish);
    });
  }
  {
    document.addEventListener('click', event => {
      if (saving) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
    for (const dialog of [lesson, confirm]) dialog.addEventListener('cancel', event => {
      if (saving) event.preventDefault();
    });
  }
  function reveal(why, label) {
    feedback.classList.add('correct');
    feedback.textContent = 'Correct. ' + why;
    const next = get('next');
    next.textContent = label;
    next.hidden = false;
    if (tv) next.focus();
    lesson.querySelector('.actions').scrollIntoView({block:'nearest'});
  }
  function openMission(tile, part = 0) {
    // A hint stays with this run, including after a correction. A new
    // run starts at the first decision and never erases an earlier solve.
    if (part === 0) coached = false;
    stage = part;
    current = tile;
    const key = tile.dataset.key, mission = missions[key];
    const task = stage ? reports[key][stage - 1] : mission;
    get('place').textContent = tile.querySelector('small').dataset.initial + ' · ' + (stage + 1) + '/3';
    get('scenario').textContent = task.setup;
    get('question').textContent = task.question;
    get('explore').textContent = mission.label;
    get('explore').href = (mission.scene.startsWith('practice-')?'/games/street-shift/index.html#':'/games/street-shift#') + mission.scene;
    get('next').hidden = true;
    feedback.classList.remove('correct');
    feedback.textContent = '';
    const choices = get('choices');
    choices.replaceChildren();
    for (const [index, text] of task.answers.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.letter = 'ABC'[index];
      button.textContent = text;
      button.addEventListener('click', () => {
        if (!lesson.open || button.parentNode !== choices || choices.querySelector('.correct')) return;
        if (task.correct !== index) {
          coached = true;
          button.classList.add('incorrect');
          feedback.textContent = 'Try again. ' + task.hint + ' Replay all three without hints for credit.';
        } else {
          button.classList.add('correct');
          for (const item of choices.children) item.setAttribute('aria-disabled', 'true');
          if (stage < reports[key].length) {
            reveal(task.why, 'Continue');
            return;
          }
          if (coached) {
            const result = solved.has(key) ? 'Your earlier solve still counts.' :
              'Replay all three without hints to solve this mission.';
            reveal(task.why + ' Practice complete. ' + result, 'Retry mission');
            return;
          }
          restore();
          solved.add(key);
          // The browser may queue behind another tab just like the native
          // checkpoint. Remove any previous wrong-answer hint immediately.
          feedback.textContent = 'Saving…';
          save(key, () => reveal(task.why, solved.size === tiles.length ? 'Finish' : 'Next mission'));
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
    if (!lesson.open || get('next').hidden || saving) return;
    if (stage < reports[current.dataset.key].length) return openMission(current, stage + 1);
    if (coached) return openMission(current);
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
  // The hub loads only the shared skills bundle on first use. No dispatch,
  // driving scene, microphone or second copy of the game is started here.
  const skills = get('hub-skills'), note = get('skills-note');
  const skillDialog = () => get('d39-why') || get('d39-scope') || get('d39-skills');
  let loading = null, wanted = false;
  function cancelSkills() {
    wanted = false;
    skills?.removeAttribute('aria-busy');
    if (note) note.textContent = '';
  }
  function launchSkills() {
    if (!wanted) return;
    cancelSkills();
    if (document.hidden || document.querySelector('dialog[open]') || get('watch').hidden) return;
    skills.focus({preventScroll:true});
    window.district39Skills(() => skills.focus({preventScroll:true}));
  }
  if (skills) {
    skills.onclick = () => {
      if (wanted || skillDialog() || document.querySelector('dialog[open]')) return;
      wanted = true;
      if (window.district39Skills) return launchSkills();
      skills.setAttribute('aria-busy', 'true');
      note.textContent = 'Opening Skills…';
      if (loading) return;
      const script = loading = document.createElement('script');
      script.src = 'skills.js';
      script.onload = () => {
        loading = null;
        if (window.district39Skills) launchSkills();
        else script.onerror();
      };
      script.onerror = () => {
        script.remove();
        loading = null;
        if (!wanted) return;
        cancelSkills();
        note.textContent = 'Skills could not open. Select Skills to retry.';
      };
      document.head.append(script);
    };
    window.addEventListener('pagehide', cancelSkills);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelSkills(); });
    document.addEventListener('click', e => { if (wanted && !skills.contains(e.target)) cancelSkills(); }, true);
  }
  window.district39Back = () => {
    if (wanted) { cancelSkills(); return true; }
    // Let the active exercise pause or close before its parent Skills menu.
    const exercise = document.querySelector('#d39-field[open], #d39-sequence[open]');
    if (exercise) {
      exercise.dispatchEvent(new window.Event('cancel', {cancelable:true}));
      return true;
    }
    const front = skillDialog();
    if (front) {
      front.querySelector('#sk-close, #aw-back, #sk-exit')?.click();
      return true;
    }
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
    const home = get('web-home');
    if (home?.open && !get('web-lan').hidden) {
      home.scrollTop += (key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1) * Math.max(90, home.clientHeight - 76);
      return;
    }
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
    if (lesson.open && event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      return;
    }
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      move(event.key, false);
    } else if (event.key === 'Escape' && window.district39Back()) event.preventDefault();
  });
  let last = 'wait', active = true, frame = 0;
  function readPad() {
    frame = 0;
    if (!active || document.hidden) return;
    let pads;
    try { pads = navigator.getGamepads?.(); } catch { return; }
    const pad = pads && Array.from(pads).find(p => p?.connected && p.mapping === 'standard');
    if (!pad) return;
    const down = n => pad.buttons[n]?.pressed;
    const key = down(1) ? 'back' : down(0) ? 'ok' :
      down(12) || pad.axes[1] < -.6 ? 'ArrowUp' : down(13) || pad.axes[1] > .6 ? 'ArrowDown' :
      down(14) || pad.axes[0] < -.6 ? 'ArrowLeft' : down(15) || pad.axes[0] > .6 ? 'ArrowRight' : '';
    // The active skill owns its pad. Wait for release on return to the hub.
    if (skillDialog()) { last = 'wait'; frame = requestAnimationFrame(readPad); return; }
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
    if (!coached && lesson.open && !get('next').hidden && stage === reports[current.dataset.key].length) {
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
    withSaveLock(window, storageKey, async () => {
      if (revision !== request) return;
      restore();
      const values = await checkpoint.load(warning.hidden ? [...solved] : undefined);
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
