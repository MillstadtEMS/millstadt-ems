# Code 3 SlugFest

The public EMS Arcade entry opens `/games/code-3-slugfest/index.html`. This static page has no account, persistence, analytics, scoreboard service or portal integration. It uses WebGL 2 and local assets.

## Sound

Choose **Volume** on the title screen, pause menu or How to play screen. The four sliders adjust crowd, music, the AI announcer and game effects independently. Select **Play sample** to hear a home run at the current levels. Use left and right on the D-pad to adjust a slider and up and down to move between controls. **Sound off** mutes every channel. Captions stay visible. Levels last until the page closes and belong to this device only.

The game bundles crowd recordings, music and Power, the AI announcer, for offline play. See [CREDITS.md](CREDITS.md) for the recording sources and licenses. Bat, pitch and glove effects use Web Audio. The caption decks in `calls.js` and `booth/calls.js` rotate separately from the commentary clips. Neither captions nor audio need a microphone, a speech service or a network connection.

## Play

Choose **Play ball** for Millstadt EMS against Millstadt Fire. **Matchup** selects two agencies, home, away or alternate uniforms and one to four people. P1 and P3 are visitors. P2 and P4 are home. Partners alternate hitters and pitchers at each completed plate appearance. The teammate manages runners or fielders. With one person on a side that person controls both roles. The CPU handles an unoccupied side and all off-ball players.

| Seat | A | B | X |
| --- | --- | --- | --- |
| P1 or LAN | Space | S | D |
| P2 | J | K | L |
| P3 | Q | W | E |
| P4 | B | N | M |
| Pad or arcade stick | Button 1 | Button 2 | Button 3 |

Use arrows or the stick to move through menus and confirm with A. Use the first three browser button slots on a nonstandard gamepad. Keyboard-mode sticks use the corresponding key set. Pause with P, Escape or Start. LAN matches keep running when one device opens its menu.

- Throw with A for a fastball, B for a curve or X for a changeup. The pitch is committed with a single press. There is no public pitch selection indicator. A shared physical keyboard or touch screen cannot conceal hand movements.
- All pitches cross the strike zone. Swing with A when the needle reaches white. Early and late contact send the ball to opposite fields. Press B to sprint to first on a ground ball. On a base hit, B risks an extra base.
- On prompted flies, press A in the gold interval to dive or climb. On grounders, time A in gold for a fast transfer. With a runner on first, the defense goes to second and tries to turn two if there are fewer than two outs. On outfield hits, time B in the second gold window to throw behind a runner stretching a hit. The defense gets one attempt per prompt. A late or absent input still makes a slower throw. The gold ring follows the responsible defender.
- Three consecutive team hits widen the contact window. Three consecutive strikeouts increase pitch speed and narrow that window. A broken streak clears the boost. Highlights replay automatically. Press A to skip.
- Five innings, three outs per half, extra innings until a winner. After three innings, a ten-run advantage ends the game once the trailing side has had its turn. Walk-offs and an unnecessary final home half are handled automatically.

### Pitch selection

Press a number on the pitching screen, tap a pitch, or hold the indicated modifier while pressing a controller button. A keyboard or stick with three buttons keeps all existing assignments. Only the LAN pitcher sees the choices. Pitch type and radar speed appear on release. Flight is slowed for arcade timing. A right-handed release, drag, gravity and spin shape nine different paths to nine hittable points. Horizontal break and induced vertical break in inches follow the [Statcast movement convention](https://baseballsavant.mlb.com/leaderboard/pitch-movement). These are representative game profiles. The old single-target test now checks every crossing point against the zone and the animated barrel.

| Pad or stick | A | B | X |
| --- | --- | --- | --- |
| No modifier | 1 Four-seam | 2 Curve | 3 Changeup |
| LB or up | 4 Slider | 5 Slurve | 6 Sweeper |
| RB or down | 7 Two-seam | 8 12–6 curve | 9 Circle change |

### Home Run Derby

Choose one to four hitters and one agency per hitter. Use Start derby for the same screen, or Host LAN with guests connected by the usual room code. The host starts after everyone has joined. Each gets the same ten pitches from the CPU. Every ball counts including a take. Swing on white to drive the ball over the actual fence. Consecutive home runs build heat. A home run scores once even when the replay is skipped. Longest home run breaks a tie, then total home run distance. An exact tie can be replayed. Exit velocity and launch angle are arcade estimates. There is no persistent high-score tracking.

## Build and verify

Run these commands from this folder with Node 22 or later.

```sh
npm ci
npm test
npm run build
```

The build writes the checked-in browser bundle to the game directory under `public/games`. For the site, run the usual Next development server from the repository root. For separate devices, follow [the LAN guide](LAN.md). Only the optional local host supplies the socket client. The website and offline cabinet have a connection policy of `none`.

## Roster and artwork

Edit `teams.js` for team names, score abbreviations, colors and logo filenames. Comments give agency and color references. Palettes interpret uniforms, patches or vehicle liveries, including some older liveries. The original Millstadt EMS wordmark is the same unaltered PNG used by Kart Rush. The other 24 PNGs are exact copies of the corresponding local Code 3 Jam agency marks. Each source is credited beside its team entry. These include patches, wordmarks and special emblems, including MedStar's anniversary mark and the O’Fallon–Shiloh EMS coin. Use an approved PNG in `public/assets/logos/` and set the team filename before rebuilding. Missing image data falls back to the player number. The LAN host only serves listed names. The cabinet pins approved files by filename and digest.

The Matchup screen shares the field's WebGL context, skinned players and uniform texture generator. Choose a jersey for each team and use **View backs** to turn both players. Chest art, cap and sleeve patches use the supplied PNGs. The cover photo illustration uses the same separate Millstadt EMS overlay on the helmet and shirt. No marks are generated.

Choose **Tour** by the field name on the title screen to visit the covered grandstand, Rocket Park, Millstadt Consolidated School, the Parkview diamond, Millstadt Primary Center and the aerial view. The models use District 39’s Village Park survey and photo notes in `mcs-ballfields.mjs`, `mcs-park.mjs`, `recreation.mjs` and `campuses-notes.md`. Public references include the [Village Park inventory](https://www.villageofmillstadt.org/1197/Village-Park) and the [local rocket restoration photograph](https://certapro.com/belleville/portfolio/playground-rocket-ship-in-millstadt-il/?z=portfolio). The three sections of the covered stand follow the surveyed footprint. Row counts, roof construction, playground details and school finishes are estimates.

Tuffy Mueth Field uses a metric layout with a grass infield, 23.95 m basepaths, a clipped center field, Gooding-side roofed seating, two covered benches, backstop, practice lanes and ten lighting positions. Field dimensions follow existing Village Park measurements and are estimates. The same fence segments determine hit distances and the 3D perimeter. Seating finishes, fans, surrounding trees and sky are illustrative. The original title illustration, backdrop and clay surface are generated game artwork. No field photography or third-party game artwork is embedded.

Three.js is distributed under the MIT license in the bundle. Barlow Condensed and Racing Sans One reuse the existing local Redline font files and their adjacent licenses.
