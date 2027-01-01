# Code 3 Ice

Open `/games/code-3-ice/index.html` on the site, or pick Code 3 Ice at any of District 39’s six arcade machines. The game is a separate static page. It uses no accounts, saved profiles, portal routes, analytics or remote graphics. No changes to the website’s database or environment are needed.

Select **Quick match**, choose both teams and uniforms, then **Drop puck**. One to four local players can share the rink. P1 and P3 attack right, P2 and P4 attack left. The other skaters and both goalies are automated. Three three-minute periods lead to sudden death if tied.

Solo Quick Match starts on **Rookie**. Computer opponents skate slower, give you a moment to collect the puck before checking, and react later on face-offs when tied or trailing. Your skater can pick up the puck from a little farther away and tilted shots stay inside the posts. Goalies can still save them. Glove contests are off. Choose **Pro** for the original match rules. The choice lasts while the page is open. Shared-screen and LAN matches always use the original rules.

| Action | P1 | P2 | Gamepad or arcade stick |
| --- | --- | --- | --- |
| Skate and aim | WASD or arrows in solo play | Arrows | Left stick or D-pad |
| Shoot, check or mash | Space | Enter | A / Cross / button 1 or right-stick flick |
| Pass or change skater | E or X | Right Shift | B / Circle / button 2 or LT |
| Turbo | Left Shift or Z | / | RT, either bumper or button 5 |
| Deke | Q or C | . | X / Square / button 3 |
| Challenge a nearby opponent | F | , | Y / Triangle / button 4 |
| Pause and resume | Esc or P | Esc or P | Start / Options |
| Action or wide camera | V | V | View / button 9 or pause menu |

Press a button to connect. The title shows the number of detected controllers. Use A to enter setup, up and down to choose a row, left and right to change the selection and Start to drop the puck. B goes back. Start on any connected pad pauses or resumes play. A brief flick past the right stick threshold triggers a shot or check. Release the stick to center before flicking again.

Controllers take the last open seats first. Two people can share one keyboard using the two layouts. For four people use two keyboard layouts plus two pads, or up to four controllers. A stick that emulates a keyboard should use one of the two layouts. Gamepad button numbers refer to browser order starting at 1. Device mappings vary. An eight-button arcade stick uses button 8 for Start. The game reads joystick axes, D-pad buttons or a directional hat on axes 6 and 7. In multiplayer a CPU takes over a disconnected controller seat until a pad rejoins or its keyboard layout is used. The keyboard remains available for solo play. Touch controls hide while P1 uses a connected pad.

In landscape, home attacks right. On narrow portrait screens, home attacks up. Steering and right-stick aim turn with the camera locally, so LAN players can use different orientations. Aim toward a post to pick a corner. A neutral shot targets an opening. Pass then tap shoot before the puck reaches the receiver for a one-timer. Charge into a check near the boards to break glass. Tap shoot repeatedly in a glove contest. Three consecutive team goals boost speed and shot velocity until the opposing team scores. Goal replays use the actual last 1.6 seconds at 40% speed.

## Millstadt Tower Cup

Choose **Tower Cup** on the title screen and pick any local team. Face three rivals in 39-second rounds, each with sudden-death overtime for a tie. Win a round to earn one star. Complete three passes or keep a shutout for one extra star each. A loss lets you retry that round. Pause to see how close you are to the bonuses. Best scores stay in memory for this session only. Rookie includes the solo assists throughout all three rounds. Pro ramps up to standard match speed.

The Millstadt water tower on the title, bracket, awards and neutral-zone ice is original artwork. Signs sway in the stands with the action. Reduced motion disables the traveling wave and camera shake. During a goal replay, P1 can press Shoot to skip it. LAN guests follow the host.

## Rink sound

Select **Sound** on the title, setup or pause screen. Choose **Play sample** to hear the mix. Closing the mixer or muting the game stops the sample. Up and down choose a control and left and right adjust it in steps of five percent. B or Escape closes the mixer. You can also drag the sliders. The four channels are crowd, music, AI commentary and rink effects. **Mute all** leaves the onscreen calls visible. Each player on the LAN controls their own mix. Settings last until the page closes.

The game bundles real crowd recordings, music and the prerecorded Power AI voice in its JavaScript. A browser may require a tap or key press before it allows audio. The rink effects are short Web Audio sounds. The crowd reacts to open ice, shots, close scores and time pressure. Power announces the selected team names during the opening matchup and at the final result. Onscreen calls are separate from the recorded conversation. Their shuffled decks draw every line before a repeat. See [recording credits](CREDITS.md) for source details.

All three audio tracks are embedded at build time. The website, LAN package and cabinet play them locally. No microphone, speech service, account or connection to the recording sources is needed.

## Roster and artwork

Edit only `public/games/code-3-ice/teams.js` for the roster. Keep the assignment as JSON with a trailing semicolon. IDs determine PNG paths. Each entry records a verification URL, color reference notes and three hex values for the home jersey, alternate jersey and accent stripe. The away jersey starts white. The colors are visual interpretations. Shared and regional services are listed under their own names. Source links are notes only.

Each entry has a `cut` from 0 to 5 for the sweater's shoulder and stripe pattern. The menu and 3D jerseys share these selections. The `crest` record contains the image or document source, its context page, extraction notes and a SHA-256 digest of the shipped PNG. The game loads images locally and never contacts those sources. Scanned patches and photographs were cropped to the mark and exterior backgrounds removed where possible. No crests were traced or recreated. Some are historical or alternate agency artwork. Freeburg PD uses the lettering from a documented 2003 police car. MedStar uses its 40th anniversary artwork. Smithton PD and Dupo PD use photographed patches. Smithton Fire and Waterloo Fire use directory images. Public availability does not establish agency approval.

For replacements, use an authentic image in `public/assets/logos/<id>.png`, record its provenance, update the file digest and run the tests and package review below. For a new team with no verified mark, set `crest` to `null` and leave the PNG absent. A missing file leaves plain team initials on the chest. The Millstadt EMS file is byte-identical to the existing site mark under `public/images/millstadt-ems/logo.png`. The menu places the original Millstadt EMS PNG on the illustrated skater's chest and in the header. The arcade cover captures the same composition. The ice and rink signage use the department crest and yellow, charcoal and white palette. No agency crest was generated.

The Three.js skaters wear curved, animated sweaters. A single texture per player carries the chest crest, laces, stripes, sleeve numbers, back name and outlined number. The opening face-off briefly shows both jerseys up close before the puck drops. The wide camera, portrait end view and reduced-motion preference skip this move. The players, arena, animation and ice graphics are built in Three.js. Local font and Three.js license files are alongside the page.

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

The browser test needs Playwright Chromium or an existing Chrome headless executable supplied via ICE_BROWSER. Set ICE_WEB to the standalone page URL to check the web edition as well. Tests exercise all jersey combinations, a forced missing PNG, keyboard layouts, controller-only menus, four simulated controllers including an unmapped stick, camera switching, rejoining, HUD clearance and separate LAN host and guest browsers. They cannot establish compatibility with a particular physical controller. To test just the game with a local server, run `npm start` in `tools/code-3-ice-lan`. For HTTPS, host setup and sharing the LAN ZIP see [the LAN guide](../code-3-ice-lan/README.md).

After changing the roster size, update the expected counts in the roster and browser tests. Rebuild the ZIP after asset changes. In the paired District 39 checkout, review the resulting native and web file lists with `node native/arcade/review-code-3-ice.mjs /path/to/website` before building. The cabinet embeds available crest bytes and omits the network client. The site serves the LAN download separately.
