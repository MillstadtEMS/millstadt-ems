# Code 3 Blitz

The standalone page lives at `/games/code-3-blitz/index.html`. The EMS Arcade lists it at `/games`. The game uses a private in-memory match and includes no login, leaderboard, analytics, portal requests, cookie access or saved player profiles. The Three.js scene has a Canvas fallback for devices without WebGL2.

## Build and play

Run these commands in this directory with Node 24 and npm.

```sh
npm ci
npm run build
npm test
npm run lan
```

On the host Mac, open [the local game](http://127.0.0.1:3939/). For a shared screen, choose **Play game**, set 1–4 players, tap each player to change sides, pick jerseys and kick off. Open positions use the CPU. The offense always goes up the screen. Earn 30 yards in four downs or reach the end zone. A touchdown awards seven, a safety two. Each of four 120-second quarters starts on its first snap. The clock runs between plays and holds the last second for a live snap. The visitors receive the second half. If the score is tied after the fourth quarter’s final play, a coin toss gives one team a fresh drive at midfield. Overtime is untimed. Turnovers and first downs work as usual, and the first touchdown or safety wins.

**Tower Rush** gives one to four players three short drives each. Pass one controller, keyboard (P1 keys) or screen to the next player. Everyone gets the same starting defense and field position each round. There is no play-pick timer. Gain 10 points per yard and 40 per successful dodge. A touchdown earns 250 more, plus 50 for each down left. The best total lasts until the page closes or reloads.

**Rookie** is the solo default. The quarter clock stops in the playbook and waits for your choice. The opposing defense rushes more slowly, receivers have longer to get moving after a catch, and the computer throws and dodges less aggressively. Select **Pro** before kickoff for the original difficulty. Shared-screen matches, LAN games and Tower Rush retain their original rules.

**Run assist** moves a runner upfield when you release the stick or movement keys. It starts on for Rookie and Tower Rush and off for Pro and shared-screen matches. Toggle it before kickoff or during a timeout. Tap Hit while a pass is in the air to jump for it.

Press 1–6, tap a diagram or use directions and confirm to call a play. The caller rotates between teammates each snap. In Pro and multiplayer matches, the CPU selects any missing play after 20 seconds. The camera switches to a 40% speed replay after the first whistle and on highlights. Press Enter or A to skip.

| Action | Keyboard P1 | Controller |
| --- | --- | --- |
| Move | WASD | Left stick or D-pad |
| Turbo | Hold left Shift | Hold RB, LB or RT |
| Pass to target A / B / C | J / K / L | A / B / X |
| Scramble | I | Y |
| Spin / hurdle | J / K | A / B |
| Hit / switch defender | J / K | A / B |
| Pause | Esc | Start |

A CPU receiver follows the route until you take control on a catch. A teammate can steer their own receiver. Double Take fakes the handoff before opening the pass. Reverse Sweep automates two exchanges. Two consecutive completions to the same receiver heat up that receiver. Two consecutive sacks heat up the defense. Hits use stars, knockback and short tumbles. Contact stops at the whistle.

For a mixed setup, tap **First controller** to use the keyboard for P1 and start the controllers at P2. USB arcade sticks should send directions and buttons 1–4 plus turbo on 5, 6 or 8, or emulate the keyboard. Touch inputs control the local player.

| Player | Up / left / down / right | Turbo | A / B / C / scramble |
| --- | --- | --- | --- |
| P2 | Arrow keys | Right Shift | Numpad 1 / 2 / 3 / 5 |
| P3 | T / F / G / H | R | V / B / N / Y |
| P4 | 8 / 7 / 0 / 9 | Minus | U / O / P / [ |

## Sound

Open **Sound** on the title screen or during a time out. Set crowd, music and the AI announcer separately. Select **Sample** to hear a touchdown at those settings. With a controller, press up from **Play game** to select **Sound**, confirm, then use up and down to pick a channel and left and right to adjust it in five-point steps. B returns. The speaker button mutes the entire game. Settings are local to each screen and reset on reload.

The crowd responds to the score, late-game pressure and big runs. The game bundles field recordings, original music and Power, the AI announcer, in the offline script. The short on-screen calls describe each play independently of the spoken dialogue and stay visible when muted. Slow replays reuse the original call without repeating the audio. See [CREDITS.md](CREDITS.md) for recording sources, licenses and edits.

## Private LAN games

1. Run the host on a trusted private IPv4 network. It prints the available addresses. Allow inbound connections for the game on the private network if prompted. Do not forward this port to the internet.
2. Open the same printed LAN address on each device, such as `http://192.168.1.10:3939/`. Use the host computer’s actual address. Other devices cannot connect to the host using their own localhost.
3. One player selects **LAN play → Host game**, chooses teams and uniforms, and creates the room. The other players select **LAN play**, enter the six-character code and join before kickoff. Each device has one seat. P1 and P3 play home, P2 and P4 play away.
4. The host starts the game. Only each side’s current caller gets its playbook. The server shares lock status and keeps the actual choices private until the snap. The host can pause and skip replays. A disconnected seat becomes CPU-controlled. Stop the host with Control-C to close all rooms.

The server runs the same 60 Hz simulation as the standalone game and sends snapshots at 30 Hz. It serves an explicit list of game files and rejects unrelated origins. Codes identify rooms. Plain HTTP and WS do not encrypt network traffic. An HTTPS page generally cannot open an insecure ws:// socket. The public game and the offline cabinet omit the transport altogether. The local server supplies it on the same origin and chooses WS or WSS to match the page.

Gamepads may require a secure context on remote devices. For encrypted play, provide a certificate valid for the LAN IP and trusted by each player device. Keep both files outside the repositories and game assets.

```sh
TLS_CERT=/path/to/lan-cert.pem TLS_KEY=/path/to/lan-key.pem PORT=3939 npm run lan
```

Open the printed HTTPS address. See [MDN on mixed WebSocket connections](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications#security_considerations) and [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).

## Roster and artwork

Edit `teams.js` for all agencies, abbreviations, colors, PNG filenames and verification sources. The palettes interpret actual fleet and uniform references, including the throwbacks identified in the file. They are illustrative sports uniforms. The game uses the original Millstadt EMS site mark and 28 agency marks from department materials, patches, directories and local coverage. Source notes are beside each filename. These are visual references, with no claim of department endorsement or permission for public redistribution. Freeburg PD comes from an embroidered uniform in a station-tour still and has less detail than the other marks. Select a jersey on the team screen to see its artwork alongside the actual game model. On WebGL2 devices, drag the player to inspect the stitching and helmet from any angle or press Rotate for quarter turns. Other devices retain the enlarged jersey and helmet. The game preserves each emblem’s proportions and places contrast stitching behind it. Missing or unavailable files fall back to initials. Place authorized artwork in `public/assets/logos/` using the exact listed filenames, then rebuild. The illustrated cover was generated for this game with a blank chest panel. The original site PNG is placed on that panel. The home running back wears the cover’s number 39. The title lettering, field, helmets and uniforms are project artwork. The bundle carries Three.js’s MIT notice. The two font license files accompany Anton and Barlow Condensed.

## District 39

Use the matching release of `MillstadtEMS/district-39-source` with `DISTRICT39_SITE` set to this website checkout. All six world cabinets use the same additional cartridge. District packages the offline script, local artwork and lifecycle controls. Its iframe blocks network connections. The website entry works separately.

Review and update the generated play.js SHA-256 in the website’s `eslint.config.mjs` after rebuilding. When adding agency images, add the new approved filenames to the District cartridge inventory. Review both cabinet editions with `node native/arcade/review-code-3-blitz.mjs /path/to/website` from the District repo, inspect the pin changes, then run the cabinet checks. Neither checkout should be merged or published by these commands.
