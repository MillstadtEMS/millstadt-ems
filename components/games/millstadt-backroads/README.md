# Millstadt Backroads

Free Ride starts in Turnrow Fields, an original 1.25-square-mile playground. It has 22 marked jumps, five mud pits, a creek and gravel farm roads. Go straight for a tabletop, the Grain Elevator and a kicker, or head anywhere across the fields. Each new jump landed during the session turns its map arrow green and earns boost. The full map pauses the ride. Hold brake at a standstill to reverse. The fields are fictional and are not a surveyed recreation of Millstadt or BET.

Select a ride in the garage for any event. The Banshee 350 is a fast twin two-stroke, the Timber 700 is a heavy, grippy four-stroke ATV and the Ridge 250 is an agile two-stroke dirt bike. Each has its own engine note, weight, suspension and power delivery.

Turnrow Circuit is an original 0.91-mile test loop. The circuit is fictional. The first two jumps are a tabletop and the Silo Launch. Hold the throttle on the opening straight to reach both. Hold preload up the ramp and release at the lip for more height. Release grabs and finish rotations before the tires touch down. Bank a trick on each successive jump to build a multiplier up to five. Use boost on the ground.

Choose a two-lap circuit race against #35, #26 and #77, a 90-second freestyle run, or open solo laps. Weather changes the track lighting and how the tires grip. In freestyle, score 2,500 for bronze, 5,000 for silver and 8,500 for gold. A trick in the air when the clock runs out still counts if you land it. Race records and top freestyle scores stay local.

| Action | Standard controller | Keyboard |
| --- | --- | --- |
| Choose machine in garage | D-pad up and down | A and D |
| Full map in Free Ride | Click left stick | M |
| Choose event in garage | LB and RB | [ and ] |
| Weather in garage | Y | T |
| Paint in garage | D-pad left and right | Left and right arrows |
| Change camera during play | Click right stick | C |
| Drive and brake | RT and LT | W and S |
| Steer | Left stick | A and D |
| Preload | A | Space |
| Drift and boost | RB and B | Left Ctrl and Left Shift |
| No-hander | X | 1 or X |
| Superman and heel clicker | Right stick up and down | 2 and 4 |
| Double can and one-hander | Right stick left and right | 3 and 5 |
| Backflip and frontflip | LB plus left stick down and up | F and V |
| Left and right 360 | LB plus left stick left and right | Q and E |
| Restart and pause | Y and Menu | R and Esc |

The same four right-stick gestures work with X and the left stick. Touch riders can hold or swipe Trick in the air, swipe Spin for flips and 360s and hold both pedals while turning to drift. Controller labels use Xbox positions. Connect the controller before play and press a button with the page focused. Some browsers require a tap or keypress to enable audio.

## Build and test

In this directory run `npm ci`, `npm test` and `npm run build`. The build writes HTML, CSS and a single script to `public/games/millstadt-backroads/` at the website root. The cover is a separate in-game frame. Serve over HTTPS or localhost with WebGL 2 and gzip DecompressionStream support. Check the menu, jump timing, controls, pause and exit on the served page. For an intentional change to the generated script, review the result and update its SHA-256 in the website ESLint configuration. The District 39 arcade also checks its own two offline editions against separate hashes.

The bundled mesh files contain original track, farm, rider, quad and motorcycle geometry. The rider articulates at runtime. The soundtrack is an original instrumental loop. Web Audio generates the motor and tire sounds. The stylesheet includes license notices for Three.js, Anton and Barlow. Best time, paint, assist and audio preferences stay on the device.
