# Germ Invaders: Ambulance Defense

The EMS Arcade links to `/games/germ-invaders/index.html`. The site serves a static Canvas 2D game. District 39 packages that same page, assets and JavaScript for offline cabinets. There are no runtime API calls or accounts. Only the muted flag and up to five three-letter A–Z scores are stored under `mems.germin.v1` on the device.

## Play

Pick a starting level with the green flag, then choose one or two players. Gold numbers start a boss wave. There are eight chapters of five levels each. The formations repeat after level 40 with the higher speed and difficulty retained. Both ambulances share lives, power-ups and score.

| Control | Steer | Shoot | Switch |
| --- | --- | --- | --- |
| Keyboard 1 | Left and right arrows | Space, Z, or left Ctrl | 1–3, X, left Alt or up/down |
| Keyboard 2 | A and D | F | G |
| Standard controller | Stick or D-pad | A or RT | X or bumpers |
| Raw USB stick | Horizontal axis or D-pad | Button 1 | Buttons 2 and 3 |
| Touch | Drag on the playfield or press arrows | Hold a drag or FIRE | Tap an icon |

In co-op, begin a drag on the left for P1 or on the right for P2. P or Start pauses, Escape goes back and M toggles sound. Type initials or use the arrows and confirm button.

- Use soap for green germs, ice packs for fever bugs and water for flame critters. Unmatched hits count for one third. Bosses have a meter and speed up at half health.
- Three fast matched clears give the team 4.5 seconds of triple shots and double regular match points. The gold stethoscope earns 500.
- Catch the gold-framed siren, engine and police car for a freeze, a column spray and a temporary shield.
- Safety answers award one life. The US questions follow [911.gov](https://www.911.gov/calling-911/) and [CDC hand and respiratory hygiene guidance](https://www.cdc.gov/hygiene/about/coughing-and-sneezing.html).

## Build and verify

From the website root with Node 24 and the locked npm dependencies installed, run

```sh
node components/games/germ-invaders/build.mjs
node components/games/germ-invaders/build.mjs --check
node --test components/games/germ-invaders/*.test.mjs
```

The first command rebuilds the checked-in classic script. The tests include autonomous solo and co-op play through all 40 levels, controller and keyboard input, data filtering, artwork integrity and offline checks. Keep the reviewed cabinet asset hashes aligned with any change to the files under `public/games/germ-invaders/`.

The truck is the department's existing transparent Medic 3935 cutout. Its lights follow the website's drive-by animation timing. The logo matches the EMS Kart Rush artwork. The game uses original pixel art, a new instrumental loop and synthesized effects. Jersey 10 is bundled with its SIL Open Font License in `OFL.txt`.
