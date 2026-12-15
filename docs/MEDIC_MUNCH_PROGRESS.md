# Medic Munch | Public Games

## Public release

- The owner's revised brief puts the game at `/games/medic-munch` under a public Games tab. The staff prototype below was superseded before release. No employee lookup, public score submission or changes to either staff game are part of this release.
- Weekly and all-time scores live in the browser by preset call sign. The Monday cutoff uses America/Chicago. One paused game can be resumed on the same browser. Blocking site storage limits recovery to the open tab.
- The supplied Millstadt EMS mark is fixed above the cabinet and leaderboards, with its own space beside the controls during play. Desktop controls accept arrows and WASD. Touchscreen steering uses swipes.
- The doctor and nurse each have twelve original exchanges. The per-character rotation advances on a catch, stays fixed during recovery and carries over to the final score. A tap skips directly to play. Edit the dialogue in `lib/games/medic-munch/copy.ts`.
- The following log describes development, including the earlier private prototype on the feature branch.

## Original plan

1. Build an original EMS maze chase in fixed ticks. Verify the routes, pursuit, score limits, scene transitions and deterministic restores without a display. Play with shapes at phone and desktop sizes.
2. Add a hand-drawn pixel cast, lettering, sound, visual gags and floor detailing. Check legibility in motion.
3. Integrate the employee-only page, controls, pause and recovery. Add private score submission, moderation and the two board windows. Keep existing games on their current boards.
4. Exercise the finished client with synthetic sessions and stubs, capture play, check the build and record remaining device checks.

Base is 0452482 on an isolated local branch. No credentials, live scores or database writes are used in verification. The test harness stays outside this checkout.

## Movement pass

- Tested a 375px-wide shape-only board in a 390 × 844 viewport using a drag down, left and pause, then played via WASD and arrows on the desktop canvas. Queued corners worked. A deterministic route cleared level one in 3,105 steps including transitions, two gulps and no lost lives.
- The first layout had dead ends and a doubled center. The second had 326 walkable cells with too few lateral links. The chosen 344-cell plan has a cross-floor service lane, side bay shortcut and multiple ways out of each wing. The broad room gives the crew a visible point of departure.
- Fresh checkout baseline on the matching Next 16.5.1 dependency tree had four image type errors before Next generated next-env.d.ts. Unchanged lint, protected forms, public experience, elite protections and production build passed. The new test entry point was absent by definition on the base.

## Cabinet pass

- The engine snapshot passed TypeScript, lint, form fingerprints, public experience, elite protections, 14 game tests and the production build.
- Original pixel people share an atlas, including shoes and gowns. The menu and square card use the same lettering and sprites. Three silent scenes cover all five milestones. Checked 2,400 scene frames and reviewed the waiting room at phone scale.
- Web Audio uses synthesized percussion and a low plucked groove. Verify actual volume and distinctness from alerts at the station.

## Staff boards

- Added employee-bound requests, idempotent pending-run IDs, per-employee name reservations, server-side filtering on read and write, and Monday midnight Central filtering. Clinical games retain real names and level tabs. The staff-only game uses a separate response with no player identifiers unless the requesting employee is an administrator.
- Route tests use a fictional directory and a database double. They do not exercise PostgreSQL or production credentials.

## Lounge integration and branding

- The authenticated page runs inside LoungeShell. During play the canvas and controls move above notifications, reload banner and mobile tabs. Pausing returns those controls. The login landing page retries pending summaries for the same employee.
- Confirmed pause at 50 points, a reload and rotation to landscape, a three-second countdown and a return with all three lives. A refused name left the score in place and the suggested alternative could be accepted. These tests used local mocks.
- Owner update supersedes the original generic-brand direction. The supplied Millstadt EMS file is used unchanged on the title, game, scoreboards, pause and end screens. The title and game card use “Millstadt EMS presents Medic Munch”.
- In-app browser test on Apple M5 Pro, 390px-wide layout, fourfold DevTools CPU slowdown, 15 seconds after warm-up. The simulation and renderer presented 900 frame intervals in 14,999.9 ms (60.0 FPS). The 95th percentile script time was 1 ms. This sample excludes React menus, audio and recording.

## Final review

- Confirmed the brand stays in view while scrolling the game leaderboard, during play in both orientations and throughout the five scene breaks. A tablet rotation could scroll the paused heading underneath the logo. Resetting the scroll anchor on pause and rotation resolved this in a 768 × 1024 browser check. Keyboard focus now cycles through the two play controls.
- Early moderation probes missed split phonetic pranks and abbreviated slang. Added synthetic regressions for those. Added an exact compound surname exception for García López while retaining the check against another employee’s full name.
- The integrated build passed. The 23 tests include 1,000 deterministic simulated shifts, 2,536 idle-position trials, malformed saves, all levels, name moderation, route permissions, date boundaries, retries and a browser chunk scan. The repository has 36 existing lint warnings. No fingerprinted file was changed.
- The two browser recordings use the deterministic first-level route, a pause checkpoint, a catch on the next floor and selected milestone scenes. They show the canvas with recording controls composed for each size. The QA entry points, level selector and session stubs are outside the project.
- Remaining checks need physical iOS hardware and a nonproduction database. In particular, validate the audio in the crew room, Safari edge gestures and extended lock, simultaneous name reservations, and expired sessions through the real lounge. Weekly attribution follows server receipt. Local recovery requires browser storage.

## Playback and catch captions

- The first gesture starts the audio before the tab lock. Test sound and Unmute play a short chord. The control offers Retry audio when playback cannot run, and fresh steering gestures try to resume it.
- Local browser checks used only the generated game signal. Confirmed opening, gameplay, mute, unmute, suspended playback, closed device recovery and silence after the run. Hardware volume and silent-mode behavior still need a physical-device check.
- Both parts of each doctor or nurse exchange fit one line each. A successful gulp shares one row with its points. Reviewed all 24 exchanges at phone scale, including the ambulance driver comeback.

## Controller support

- The public game accepts both sticks, the D-pad and action buttons on browser-recognized gamepads over USB or Bluetooth. Arrow and OK remotes can start, steer, pause, resume and replay. Keyboard, swipe and on-screen controls remain available.
- Map controls learns four directions and one action from a joystick or arcade stick. The browser stores the mapping locally for the controller model and layout. Reset layout restores the defaults. Losing the active controller pauses the shift.
- All 38 automated game tests passed. A local browser simulation covered hot-plugging, disconnect recovery, mute, custom setup, reloading, switching to a remote and starting another shift. The simulator stays outside the site. Physical USB, Bluetooth and TV hardware still need an in-person check.
