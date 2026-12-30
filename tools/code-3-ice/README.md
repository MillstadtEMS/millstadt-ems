# Code 3 Ice

Open `/games/code-3-ice/index.html` on the site, or pick Code 3 Ice at any of District 39’s six arcade machines. The game is a separate static page. It uses no accounts, saved profiles, portal routes, analytics or remote graphics. No changes to the website’s database or environment are needed.

Select **Quick match**, choose both teams and uniforms, then **Drop puck**. One to four local players can share the rink. P1 and P3 attack right, P2 and P4 attack left. The other skaters and both goalies are automated. Three three-minute periods lead to sudden death if tied.

| Action | P1 | P2 | Gamepad or arcade stick |
| --- | --- | --- | --- |
| Skate and aim | WASD or arrows in solo play | Arrows | Left stick or D-pad |
| Shoot, check or mash | Space | Enter | A / button 1 |
| Pass or change skater | X | Right Shift | B / button 2 |
| Turbo | Z | / | RB, RT or button 5 |
| Deke | C | . | X / button 3 |
| Challenge a nearby opponent | F | , | Y / button 4 |
| Pause | Esc or P | Esc or P | Start |

Press a button to make a controller visible to the browser. Controllers take the last open seats first. Two people can share one keyboard using the two layouts. For four people use two keyboard layouts plus two pads, or up to four controllers. A stick that emulates a keyboard should use one of the two layouts. Gamepad button numbers refer to browser order starting at 1. Device mappings vary. Touch controls are available on touch screens.

Aim up or down to pick a corner. Pass then tap shoot before the puck reaches the receiver for a one-timer. Charge into a check near the boards to break glass. Tap shoot repeatedly in a glove contest. Three consecutive team goals boost speed and shot velocity until the opposing team scores. Goal replays use the actual last 1.6 seconds at 40% speed. Original calls use a local English speech voice when available, with captions otherwise. Sound effects use Web Audio.

## Roster and artwork

Edit only `public/games/code-3-ice/teams.js` for the roster. Keep the assignment as JSON with a trailing semicolon. IDs determine PNG paths. Each entry records a verification URL, color reference notes and three hex values for the home jersey, alternate jersey and accent stripe. The away jersey starts white. The colors are visual interpretations. Shared and regional services are listed under their own names. Source links are notes only.

Supply unmodified, authorized PNGs at `public/assets/logos/<id>.png`. A missing file leaves plain team initials on the chest. The Millstadt EMS file is byte-identical to the existing site mark under `public/images/millstadt-ems/logo.png`. The standalone illustrated menu and cover use original hockey artwork. No agency crest was generated. The players, arena, animation and ice graphics are built in Three.js. Local font and Three.js license files are alongside the page.

## Build and check

Use Node 22 or newer. From the website repository root run the following commands.

```sh
cd tools/code-3-ice-lan
npm ci --ignore-scripts
cd ../code-3-ice
npm ci
npm run build
npm --prefix ../code-3-ice-lan run pack
npm test
npm --prefix ../code-3-ice-lan test
npm run browser
```

The browser test needs Playwright Chromium or an existing Chrome headless executable supplied via ICE_BROWSER. Set ICE_WEB to the standalone page URL to check the web edition as well. Test cases include two input layouts, four simulated controllers and separate LAN host and guest browsers. To test just the game with a local server, run `npm start` in `tools/code-3-ice-lan`. For HTTPS, host setup and sharing the LAN ZIP see [the LAN guide](../code-3-ice-lan/README.md).

After changing the roster size, update the expected counts in the roster and browser tests. Rebuild the ZIP after asset changes. In the paired District 39 checkout, review the resulting native and web file lists with `node native/arcade/review-code-3-ice.mjs /path/to/website` before building. The cabinet embeds available crest bytes and omits the network client. The site serves the LAN download separately.
