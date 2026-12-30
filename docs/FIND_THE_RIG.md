# Find the Rig

The game lives at `/games/find-the-rig/index.html`. Serve the whole public directory over HTTP so the photo hunt can use the same local thumbnails as Rig Vault. The cabinet importer reads this folder and packages both the scripts and the artwork with the game. After an asset or script change, update both cabinet inventories and recheck the cabinet before release.

## Picture book

Each of the 100 entries in `atlas.js` sets a title, a recurring character, road control points, six rows of scenery and the requested vehicle indices. The pairs of digits in a road are column and row, counted from zero. Slashes separate roads. Lowercase a through f choose the cover at each target position in reading order. An asterisk places a comparison vehicle. Nine to twelve additional comparison rigs share space with the local scenery. The same level always opens to the same hiding spots. The picker excludes two International variants that would be difficult to tell apart by wheelbase.

The painter draws the background once per page. A foreground object hides one end of each rig, and a second object covers part of its lower edge. A planter can cover the other end when a marking sits near the middle. The normalized coordinates in rigCues protect a distinguishing number, marking, cab or grille on each model. Adjust these coordinates if a sprite changes. The painter uses the original vehicle image when zooming in. The click mask uses its visible pixels, and the camera inverts pan and zoom for pointer events. Drawing uses local browser APIs without a server account. Stars, elapsed time, the timer switch, unfinished targets and postcard matches are saved on the device under `mems.findtherig.v1`.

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

In another terminal, run both checks.

```sh
OUT=/tmp/find-rig-review node scripts/find-the-rig-check.cjs http://127.0.0.1:39662/games/find-the-rig/index.html --postcards
node scripts/find-the-rig-touch.cjs http://127.0.0.1:39662/games/find-the-rig/index.html
```

The first check opens every level through the interface, compares the target card and scene art, checks distinct vehicle identities, measures the final silhouette and the protected detail, tests a wrong choice, and clicks every target. The earlier generic center test favored fully visible vehicles. The current test requires 28 to 65 percent of each vehicle to remain visible, with at least 1,000 selectable pixels and 88 percent of its specific identifying detail. It checks that foreground pixels cannot register a match and that the final world hides more of the fleet than the first. The second exercises two-finger gestures, hint scoring, reloads, unfinished progress, result buttons, postcard inspection and seven viewport sizes. Review each rendered scene after layout changes. A visibility threshold alone cannot check a vehicle’s lettering.
