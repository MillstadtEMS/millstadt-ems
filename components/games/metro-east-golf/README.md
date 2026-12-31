# Metro East First Responder Golf

## Triple Lakes and Elmwood

Tap the course name or press H for an illustrated yardage book. Choose any of the 18 holes at Triple Lakes in Millstadt or nine holes at Elmwood in Belleville. Play a single hole or start a three-, nine- or eighteen-hole round. A round wraps to the first tee after the last hole. Elmwood rounds stop at nine. Pick Flyover to see the route before playing. The tee shot starts aimed along the fairway on longer doglegs.

The small map shows the route and projected finish. Tap it to switch to an overhead view. Its carry distance follows a straight line to the pin and shows the last pond crossing. The game opens on the 185-yard third at Triple Lakes. The cartoon course features a Millstadt water tower, Medic 3935, geese, a runaway stretcher and a surprise tone-out that changes the wind on some replays. The game needs WebGL 2. For a standalone game, open the built `preview/index.html`. Audio starts on the first interaction. The 67 AI-voiced lines rotate by event, with a single pending call so the commentary can finish even during fast-forward.

Select the agency badge to try seven golfers, each with three uniforms and a unique special. A glove and a bare hand follow one shared club grip. Choose Replay after a shot to watch a slow-motion swing, scrub it or freeze at Impact.

- **Solo practice** plays from tee to cup.
- **Agency showdown** lets you play out the hole first. The computer then plays the same hole in the same wind.
- **Closest to the pin** measures the final resting distance of one shot.
- **Ring Rush** gives you five drives. Hit up to three rings worth 100, 100 and 200 points. Earn up to 100 more for proximity to the pin. The last lane is set up for your special.
- **Putt streak** gives five putts from different lies. The first make scores 100 and each consecutive make adds 50 more. Sink all five for 1,000.
- **Pin Duel** is available with the separate [local network host](LAN.md). Two to four players on the same Wi-Fi compete over three rounds. The static website and native arcade play offline without a lobby.

## Controls

| Action | Keyboard | Standard controller | Touch or mouse |
| --- | --- | --- | --- |
| Aim | Left or right | Left stick or D-pad | Drag scene or hold aim arrows |
| Change club | Up or down | Bumpers or D-pad | Club arrows |
| Start, set power, strike | Space or Enter three times | A three times | Press the yellow button three times |
| Special | X | X | Lightning bolt |
| Shot shape | Q | Left trigger | Straight, Draw, Fade, Backspin or Stinger |
| Course and starting hole | H | Pause, then Choose course | Hole number |
| Overhead | C | Y | Camera |
| Choose golfer | G | Pause, then Choose golfer | Player badge |
| Game modes | V | View | Game modes |
| Fast forward | Space during flight | A | Fast forward |
| Replay last swing | R | Right trigger | Replay |
| Replay pause, impact, return | Space, X, Escape | A, X, B | Playback bar |
| Pause or back | Escape | Menu or B | Pause |
| Sound | M | Use sound control | Speaker |

Press to start, then press in the green power zone. Press once more as the marker returns to the center for accuracy. The meter loops until pressed. Try Easy timing from Pause for wider zones and a slower meter. On the green the putter replaces your club, and the wind display switches to slope. Water and out-of-bounds shots cost a penalty stroke and replay from the last lie in stroke play. The stroke limit is ten. A special can be used once per hole before putting, or once per drive in Ring Rush.

The overhead guide estimates a clean strike. Moving hazards can change the outcome. The trees, buildings and bridge are decorative. See [course references and artistic choices](COURSES.md). This release focuses on one hole. Multi-hole rounds and mini golf are outside this version.

## Local build

Use Node.js 22 or later. Run these commands from this directory.

```sh
npm ci
npm test
```

Tests build the game first. Run `npm run build` to rebuild alone. The tests include a simulated clock and display for control and gameplay checks, frame-by-frame grip checks, all shot shapes and specials, and temporary loopback hosts for LAN scoring and cleanup.

- `preview/index.html` is the offline single-file build.
- `preview/games/metro-east-golf/` is the static website package. Copy all four files into the website's public games directory and update its reviewed bundle digest.
- `preview/arcade/` is the District 39 flat HTML, CSS and JavaScript cartridge. Keep the host's own frame.js when integrating. The cartridge handles host suspension, disposal, controller forwarding and cabinet exit.

The game uses the agency badges from the Millstadt EMS website project. The characters, golf scenery and commentary are original. Third-party code and font licenses are embedded in the bundled script. Only challenge and round records are saved locally. [Course data and credits](COURSES.md) cover the adapted OpenStreetMap data, estimated hazards and USGS elevations. The static game includes no accounts, telemetry, ads, purchases or remote asset requests.
