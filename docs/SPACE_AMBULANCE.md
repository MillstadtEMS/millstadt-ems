# Space Ambulance: Debris Rescue

The website owns the playable source under `public/games/space-ambulance/`.
The EMS Arcade links to `/games/space-ambulance/index.html`. The District 39
packager reads that same directory for the offline and web cabinets. Do not
edit generated cabinet files. Review and pin the two inventories with
`node native/arcade/review-space-ambulance.mjs <website-checkout>` in the
paired District branch after reviewing any changes to the game.

## Controls

| Input | Rotate | Thrust | Pulse |
| --- | --- | --- | --- |
| Pilot 1 | Left and right arrows | Up | Space or left Ctrl |
| Pilot 2 | A and D | W | F |
| Controller or USB stick | Horizontal axis or D-pad | Up, B or right bumper | A, X or right trigger |
| Touch | Left and right arrows | Up arrow | Yellow pulse button |

Start pauses or resumes. Esc pauses, M toggles audio. Use a stick or arrows
to highlight menu choices and A or Enter to confirm. A single pad controls
P2 in co-op so P1 can use the keyboard. With two pads, each flies one ship.
The two pilots share lives, score and one three-letter team entry.

## Game rules

A large object splits into two. Clear debris to finish a wave. Extra time
lets the pilots collect and dock remaining astronauts. A pickup earns 250
points and each delivered astronaut adds 500. An automatic tow preserves
passengers but earns no delivery bonus until the pilot leaves and docks again.

Levels continue indefinitely. To keep crowded screens playable, starting
debris tops out at 13, speed at 96 world units per second and comet strength
at 16 pulses. The comet appears every fifth level. A correct safety answer
awards one team life. A wrong answer shows the correct choice with no penalty.

Only the best ten scores and three A–Z initials per entry are stored, locally,
in the game's own key. No account, network scores, analytics, live services
or portal data are used. With storage blocked, scores last for this session.

## Verification

Run `node --test scripts/test-space-ambulance.mjs` from the website root.
With Playwright and Chromium installed, run
`node scripts/space-ambulance-browser.mjs`. The browser check serves just
the game and District's public frame bridge on loopback. It can use a local
Chromium executable supplied by the CHROMIUM_PATH environment variable.

## Credits and safety sources

The logo and Russo One font are from the site's Kart Rush assets. Manrope
comes from Rig Vault. Both font licenses are in the game folder. The yellow
and charcoal livery follows the website's Medic 3935 photo. The original
launch illustration was created with OpenAI image generation. The in-flight
sprites are Canvas drawings. The original 40-second soundtrack was created
with OpenAI Sound. Effects use Web Audio.

The safety prompts are original, child-friendly summaries based on the
[National 911 Program](https://www.911.gov/calling-911/), NHTSA guidance on
[bicycles](https://www.nhtsa.gov/road-safety/bicyclists),
[pedestrians](https://www.nhtsa.gov/road-safety/pedestrian-safety) and
[seat belts](https://www.nhtsa.gov/vehicle-safety/seat-belts), and the
[National Weather Service](https://www.weather.gov/safety/lightning-safety-overview).
These sources are for maintainers. The game never connects to them.
