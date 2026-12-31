# Find the Rig

The game lives at `/games/find-the-rig/index.html`. Serve the whole public directory over HTTP so the photo hunt can use the same local thumbnails as Rig Vault. The cabinet importer reads this folder and packages both the scripts and the artwork with the game. After an asset or script change, update both cabinet inventories and recheck the cabinet before release.

## Picture book

Each of the 100 entries in `atlas.js` sets a title, a recurring character, road control points, six rows of scenery and the requested vehicle indices. The pairs of digits in a road are column and row, counted from zero. Slashes separate roads. Lowercase a through f specify foreground cover for the target cards in order. Those lots and the ones marked with an asterisk always contain vehicles. Up to seventeen extra rigs share lots with other scenery. The picker gives each target a close visual match from the existing fleet, excludes alternate renderings of the same unit and separates the two similar International cabs. Food stands, parade floats and carts pick up the colors of the target vehicles.

Each level has three disjoint sets of target positions. Finishing a level advances its saved set for the next visit. Restart also advances it. Reloading an unfinished level keeps the same positions and progress. The first hint marks an area of the scene. Asking again for the same rig shows its exact location. Hints reduce the rating from three stars to a minimum of one.

The painter draws the background once per page. A foreground object hides one end of each rig, and a second object covers part of its lower edge. A planter or a fair banner can cover the other end when a marking sits near the middle. The normalized coordinates in rigCues protect a distinguishing number, marking, cab or grille on each model. Adjust these coordinates if a sprite changes. The painter uses the original vehicle image when zooming in. The click mask uses its visible pixels, and the camera inverts pan and zoom for pointer events. Drawing uses local browser APIs without a server account. Stars, elapsed time, the timer switch, unfinished targets and postcard matches are saved on the device under `mems.findtherig.v1`. Older saves start with the first set of hiding spots and retain their stars and postcards.

## Challenges and Scout

The yellow Challenges button opens Family Relay and Daily Hunt. Family Relay is a shared-screen game for two to four players. Each player gets one early and one late scene. Daily Hunt has three stops chosen using the device’s calendar date. Each stop asks for one vehicle. Every wrong rig and every hint costs one star, down to a minimum of one. Empty taps are free. A player can exit a challenge from the pause menu. The next visit resumes their saved campaign. The daily high score persists on the device, while a family match lasts for the session.

Scout is a bonus search in every campaign level. The Dalmatian wears a yellow helmet with a 39 badge. Tap Scout in the picture or choose Find Scout after finishing the level. The clue is free. Finish returns to the results even if Scout is still hiding. Paw prints appear on the level map. The game records a personal best only when a player earns three stars with the timer on for the entire search. Sound effects can be switched off in the game menu.

The scenery includes the Millstadt Tin Man, station bays, South Jefferson mill, neighborhood shops and Tuffy Field. The scenes are playful illustrations, with the landmarks visible from different parts of the picture book.

## Fleet sources

- Redline and First Response Cup share 37 side illustrations. The r- entries use the existing paint, decals and wheel renderers, including both heritage vehicles. Keep the order of existing fleet entries stable when adding a rig.
- The d- entries show nine Millstadt ambulances and concepts, two air ambulances and two unnumbered training or support rigs. Do not assign invented unit numbers to the concepts. The picker excludes a second representation of the same named unit from that scene.
- St. Charles County Ambulance District’s ambulance and AmbuBus use the existing Rig Vault illustrations.
- Each level has a companion Postcards sheet with 20 matching challenges. It combines two groups of ten, offset by 37 pages. All 1,000 Rig Vault EMS entries occur twice. Each card retains its source, title, author and license under Inspect photos. Pictures remain in the Rig Vault folder.
- New Athens EMS and a separate Waterloo EMS design have no verified matching vehicle art. Monroe County EMS is already present.

## Browser checks

With Playwright and Chromium available, run the following from the website checkout. The optional OUT directory receives one screenshot per level and a JSON report. Use a temporary directory outside the web root. Set PLAYWRIGHT_MODULE and PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH when using an external Playwright installation or Chromium binary.

```sh
python3 -m http.server 39662 --bind 127.0.0.1 --directory public
```

In another terminal, play through each set of hiding spots and run the touch checks.

```sh
OUT=/tmp/find-rig-review node scripts/find-the-rig-check.cjs http://127.0.0.1:39662/games/find-the-rig/index.html --postcards
OUT=/tmp/find-rig-second node scripts/find-the-rig-check.cjs http://127.0.0.1:39662/games/find-the-rig/index.html --round=1
OUT=/tmp/find-rig-third node scripts/find-the-rig-check.cjs http://127.0.0.1:39662/games/find-the-rig/index.html --round=2
node scripts/find-the-rig-touch.cjs http://127.0.0.1:39662/games/find-the-rig/index.html
node scripts/find-the-rig-buttons.cjs http://127.0.0.1:39662/games/find-the-rig/index.html
```

The playthrough opens every level through the interface, compares target cards with scene art, checks for at least twenty distinct decoys and a close match per target, tests a wrong choice and clicks every target. It requires 28 to 57 percent of each vehicle to remain visible, with at least 1,000 selectable pixels, at least 100 readable pixels and at least 95 percent of the identifying detail visible. The average exposure for a full run must stay below 39 percent. The check also verifies that foreground pixels cannot register a match and that the final world hides more of the fleet than the first.

The touch check exercises two-finger gestures, both hint stages, scoring, reloads, older saves, unfinished progress, new hiding spots on restart and replay, postcard inspection and seven viewport sizes. Review the rendered scenes after layout changes. A visibility threshold alone cannot check a vehicle’s lettering.

The button check plays each relay size and repeats the daily hunt. It verifies Scout, challenge penalties, campaign restoration, numbered level buttons, pause, exit and the cabinet back action with both mouse and touch. Use --challenges for the new modes alone or --smoke to sample the level buttons in each world.
