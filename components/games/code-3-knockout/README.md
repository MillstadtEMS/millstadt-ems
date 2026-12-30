# Code 3 Knockout

This is the first playable exhibition for the Millstadt EMS Arcade. The two fictional fighters are Dash Mercer of Millstadt PD and Hank Flint of Millstadt Fire. Either corner is playable. Their star patches are temporary. The title, bitmap letters, fighters and arena are drawn locally. Web Audio generates the bell, crowd and punch effects. There is no voice track in the playtest.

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

On touchscreens, hold the up arrow with one thumb and tap L or R with the other to aim high. The opponent guards the level of the last clean hit. Change targets, dodge the incoming glove, then land a counter within 1.1 seconds. A counter earns twice as much KO charge as a regular punch. A full charge buys one power punch.

When down, tap either punch repeatedly to beat the ten-count. Three knockdowns in a round end the bout by TKO. If both fighters finish three 90-second rounds, cumulative points decide the winner. A tie is a draw.

The device stores up to five three-letter scores and mute state in `mems.knockout.v1`. Bindings use `mems.knockout.v1.controls`. The embedded website cabinet scopes its saves separately. No account, API, telemetry or remote assets are required.

## Rebuild

From the website root with the locked dependencies installed, run

```sh
node components/games/code-3-knockout/build.mjs
node components/games/code-3-knockout/build.mjs --check
node --test components/games/code-3-knockout/*.test.mjs
```

The site serves `/games/code-3-knockout/index.html`. District 39 packages that same page, stylesheet, script and cover. After a reviewed change to these files, update the two cabinet inventories using the matching District 39 checkout and run its cartridge tests as described in `native/README.md`.
