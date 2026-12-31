# Code 3 Knockout

A single-player charity boxing game for the Millstadt EMS Arcade and District 39. The twelve fictional fighters represent six police and six fire agencies. The fighters, referee, venues, typography and title are original pixel art drawn in JavaScript. The uniforms use the site's department patches. The offline MP3 contains original AI-generated announcer calls, name introductions and crowd recordings. Web Audio plays those clips alongside synthesized bells and glove impacts.

## Fight night

Choose **Fighters** to see each boxer’s signature punch, agency and stamina perk. Then use **Modes** to pick Rookie, Classic or Pro.

- **Ladder** starts at Firemen’s Park, visits Rocket Park, the pool, the EMS station and Laurel Street, then ends beneath the Tin Man water tower. Win to advance. Earn a star for the win, one for three counters and one for a five-hit combo. Clearing the last stop awards a belt and opens a replay with previous star records intact.
- **Exhibition** lets you practice against any opposing fighter without changing your ladder.
- **Mitt Rush** runs for 40 seconds. Follow Coach Rio’s lit mitts. Five matches bank a power punch that works on either mitt. Earn medals at 5, 12 and 20 matches.

The title screen runs a silent demonstration after 35 seconds of inactivity. Tap, press a key or use the joystick to return.

## Play

Choose a side with left or right. Punch or press Enter to start. Up and down move through the menus. Choose Controls to bind a key, gamepad button or joystick axis. Assigning a control that's already in use swaps the two bindings.

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Left or right body punch | Z or X | X or A |
| Left or right head jab | Hold Up and punch | Hold Up and punch |
| Dodge | Left or Right | D-pad or left stick |
| Block | Hold Down | Hold Down |
| Duck | Tap Down twice | Tap Down twice |
| Power punch | C | B |
| Pause | P or Escape | Start |

On touchscreens, hold the up arrow with one thumb and tap L or R with the other to aim high. The opponent guards the level of the last clean hit. Change targets, dodge the incoming glove, then land a counter before the green timer expires. Later fighters give you less time to counter. A counter earns twice as much KO charge as a regular punch. A full charge buys one power punch.

When down, tap either punch repeatedly to beat the ten-count. Three knockdowns in a round end the bout by TKO. If both fighters finish three 90-second rounds, cumulative points decide the winner. A tie is a draw.

The device stores the top five initials for boxing and Mitt Rush separately, team and difficulty progress, stars and mute state in `mems.knockout.v1`. Bindings use `mems.knockout.v1.controls`. The embedded website cabinet scopes its saves separately. No account, API, telemetry or remote assets are required.

## Rebuild

From the website root with the locked dependencies installed, run

```sh
node components/games/code-3-knockout/build.mjs
node components/games/code-3-knockout/build.mjs --check
node --test components/games/code-3-knockout/*.test.mjs
```

To run the browser suite with Playwright and Chromium available, start the local site and run `node scripts/test-code-3-knockout.cjs`. Supply a full game URL as the first argument for a different port. Set `KO_CABINET` to the District 39 preview origin to include the cabinet tests. See the script header for browser path overrides.

The site serves `/games/code-3-knockout/index.html`. District 39 packages that same page, stylesheet, script and cover. After a reviewed change to these files, update the two cabinet inventories using the matching District 39 checkout and run its cartridge tests as described in `native/README.md`.
