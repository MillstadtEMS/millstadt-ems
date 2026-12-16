# Millstadt Kart Rush

Run these commands here with Node.js 22 or later.

```sh
npm ci
npm test
npm run build
npm run check
```

The build writes only `../../public/games/kart-rush/play.js`. Keep the compiled file with the source when committing. The HTML, CSS, cover, logo, fonts and third-party licenses live alongside that bundle under `public/games/kart-rush`. The website serves it inside the full-screen `/games/kart-rush` page. The game package is independent of the Next.js build.

- `ui.js` handles navigation, inputs, the map and local records. `tilt.js` converts optional device motion into steering. `audio.js` synthesizes the music and effects.
- `race.js` contains the roster, vehicle handling, opponents and scoring. `race.test.js` exercises the simulation without a browser.
- `view.js`, `kart.js`, `faces.js` and `hair.js` render the vehicles and drivers.
- `town.js`, `buildings.js` and `props.js` render the course scenery. See [MAPS.md](MAPS.md) for the origins of `routes.js` and `streets.js`.

After rebuilding, test the Games menu, driver picker, course selection, race and pause controls in a WebGL 2 browser. Check a phone-sized viewport and a desktop viewport.
