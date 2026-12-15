# Medic Munch | Staff arcade

## Plan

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
