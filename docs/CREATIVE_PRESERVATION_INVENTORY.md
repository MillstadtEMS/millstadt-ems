# Millstadt EMS creative preservation inventory

This is the **pre-restoration record**. Current means the incoming local redesign at `e294b77`. The intended chimney performance is the one at `40be579`, with the owner's directions taking precedence. Keep all other performances distinct. A different camera, a better rig or a new way to replay a scene does not grant permission to change its writing, cast, art or outcome.

## Evidence and how to recover a detail

The available local history runs from `455dafe` through `e294b77`. Compare the same path with `git show 40be579:path/to/file`. For a file that moved, use the source table below to locate its former parent. The tables record Git objects before restoration. They remain fixed even after the work is committed.

| Register | What to look up |
| --- | --- |
| [Artwork](creative/artwork.csv) | All 716 tracked paths under public/images and public/kids-club, including 467 winter files. Each row identifies the artwork by path and Git blob at six milestones. The entire set is byte-identical at those checkpoints. Preserve unused alternatives, painted faces, masks, animation files, photos, logos and prop sheets too. |
| [Source history](creative/sources.csv) | 187 creative component, script, style and data paths across the same six checkpoints, including hand-drawn SVG, procedural art and the station loop. Empty cells mean absent at that path. |
| [Lines and labels](creative/lines.csv) | Search by speaker, phrase, clue, field or file. Includes dialogue, reactions, lyrics shown as bubbles, accessible announcements, control labels, game prompts, captions and descriptive text. Some technical strings also match. |
| [Controls and targets](creative/controls.csv) | JSX event handlers and scene markers, including hit regions and actor state. The last column is an excerpt of the binding. |
| [Triggers and effects](creative/events.csv) | Listeners, scene events, stored choices, preview keys and Web Animation call sites. |
| [Motion](creative/keyframes.csv) | CSS animation names and definitions by file and line. For scripted motion use the scene map below alongside the source register. |

The last four tables are source indexes. They list each distinct binding or string per path, checking `e294b77` first, then `40be579`, then `455dafe`. Locations refer to the snapshot in each row. JSX whitespace is normalized. An apostrophe protects leading spreadsheet operators. Text rendered inside a painting lives in its original file. The references cover the checked-in public experience and the winter TV presentation. They cannot verify off-site media, database overrides, or what a browser actually displays.

## The fireplace

On the public site all six people have to come down from the lights. The fireplace gives the stage to one act at a time, with Gabby first when eligible. Her hidden performance plays once per visit. A reload resets it. Removing her from the wire makes her eligible for pop-ups. The visible short has its own replay, restart, pause, sound and close controls. The TV runs the opposite order and resets the crew. Keep the empty pause, reset, off-screen exits and separate triggers.

### Gabby and Santa

Use `components/gabby-gag/script.ts` at `40be579` for poses and cue identities. The original uses a drawn exclamation mark for the double take, sleeping Zs and eight timed lines. The following is the complete approved bubble sheet.

| Cue | Source | Exact text | Action |
| --- | --- | --- | --- |
| nope | Gabby | OH NO YOU DON'T! | Santa peeks, looks around and wedges belly-first upside down. Gabby enters from the left bareheaded, stops, looks away and snaps back before charging. |
| hn1 | Gabby, effort | HNNNGH! | Brace both boots and pull his arm with both hands. Santa resists. |
| hn2 | Gabby, effort | HNNNNGH!! | Slip, re-grip and haul again. |
| pop | Release | POP! | Santa tumbles onto his back. Gabby lands seated in dust. The glass, milk, cookie and plate fly. |
| milk | Gabby | YOU'RE GONNA FINISH YOUR MILK AND COOKIES! | Recover, take Santa's boot and turn. Speak while dragging him away. In the earlier code the line runs from 300 to 3,700 ms into the drag. Keep the complete line readable on a phone. |
| noo | Santa | NOOOO! | Protest as he is pulled away. The earlier code overlaps the protest with the drag, starting at the turn. Keep the tail and voice on Santa. Both disappear left. |
| beep | Pager | BEEP BEEP! | After the pause, Gabby walks back wearing Santa's hat, settles smugly into the green chair and dozes. The pager wakes her. |
| run | Gabby | GOTTA RUN! | Spring up, land, turn, wind up and sprint off left with the loose hat. Clear the treats and reset. |

`8eb6017` replaced the exchange with “I fit last year.”, “On three, Santa!”, “ONE…”, “TWO…”, “…three.”, a caught cookie and “CRUNCH!”, “I said ONE cookie.”, “Per house!”, “Just five minutes…” and “Millstadt EMS, en route!”. Those lines and the catch are superseded. Keep the responsive camera, projection, contact geometry, loading failure handling, visibility pause, accessible captions and replay. Keep the sound switch off initially. The cinema synthesizes start, jam, both efforts, release, landing, pager and end sounds. Cookie, crunch and house cues belong to the rewrite. The in-room performance is decorative.

### Separate acts and changes to writing

- **Turkey heist.** The officer peeks twice from the right, creeps up, opens the old refrigerator, takes the roast with a drumstick in his teeth, kicks the door shut and bolts. The uniformed turkey charges from the left and pursues him off right. Keep the fridge layer, poses, running cycle and the gap between shows. Newer continuous peeks and loading guards belong to this act.
- **Santa's aerial rescue.** The wall pull and the newer home control call Ladder 3919. It drives in beneath the wire, raises and turns the aerial, creeps across to reach the next person, and Santa lowers each by rope from right to left. Each lands in front, cheers or waves and leaves. Santa descends, the ladder retracts and the truck takes him away. Keep the shared street reservation, the replay and the static alternative. The switch originally read “PULL FOR EMERGENCY” and “HELP IS ON THE WAY”. It now labels the fictional Ladder rescue and replay.
- **Dialogue drift beyond the chimney.** The comparison below records the earlier wording even where the incoming branch removed it. Preserve the originals when restoring these performances. Keep functional status announcements distinct from spoken jokes.

| Voice or moment | Earlier performance at 40be579 | Incoming performance at e294b77 |
| --- | --- | --- |
| Santa, first five rescues | Ho ho ho! Grab the rope! · Hold on tight! · Easy does it… · I've got you! · Down you go! | Same pool |
| Santa, last rescue | Ho ho ho! Last one! | Last one! Ready, Kenny? |
| Jen | Thank you, Santa! | I said hang the lights! |
| Gabby | My hero! | I’m switching to wreaths. |
| Dylan | Thanks, big guy! | Both boots accounted for! |
| Braeden | ¡Gracias, Santa! | Unchanged |
| Kalista | Best rescue ever! | I’ll check the crew! |
| Kenny | Thanks, Santa! Want some coal? | Who’s taking the lights down? |
| Dr. Hsu, reserve entry | Thank you, Santa! | Unchanged. Outside the six-person public lineup. |
| Santa, extra closing lines | No additional punchline | Next year, we’re getting a projector. · That’s a wrap, Millstadt! |
| Dylan, backflip landing | Ta-da! | Totally planned. |
| Classic and waving pop-ups | No radio exchange | Scene’s safe! · All clear! · Send backup! · Scratch that. |

## Vehicles and combinations

`455dafe` already has the detailed unit and holiday art. `cf1610f` improved the year-round visibility and session guard. `40be579` and `8eb6017` retain the fleet. `46d1336` split the former AmboScroll implementation into the regular pass and winter modules. Compare styles, decoded source, painted bounds and the moving layers before blaming an asset. The Git image bytes rule out a lower-quality replacement in the sampled history.

| Pass | Preserve these details | Interaction or variation |
| --- | --- | --- |
| Regular | The 1,536 × 1,024 cartoon 3935, full insignia and markings, emergency lamps and painted wheels | Footer reaches the observer threshold while visible. One successful start per session. The enabled setting and employee exclusions apply. |
| classic | 3935, tow connection, Jen and her sleigh, Mylie | Mylie waves through the glass at the wheel or sits behind Jen. Either seat can combine with no follower, Engine 3911 or Ladder 3919. |
| chaos | Painted 3935, crowded screaming crew, guitar, four books, three sheets and two hats | Driver or rear waving Mylie. Maintain both snow contours, seeded prop flight and the existing Tesla subset. |
| roof | First painted roof crew and side riders, Jen's sleigh and Mylie with her cup | Dancing Gabby falls back on a hit, reappears angry, says “HMPH!” and resumes. Respect the painted occlusion edge. |
| roof2 | Second painting with larger front riders, distinct scale and placement | Mirrored Gabby tumbles behind the cab, peeks back above the edge and climbs back onto her corner. Keep both variants. |
| reindeer | Santa, low-flying team, sleigh, five snow layers, animated scroll and still fallback | On hits 1, 4 and 8 use “Ho ho ho!”, “Ho ho... HO!” and “Ho ho ho! Watch it!” from the reaction pool. On hit 10 stop, shake off the snow and show one readable naughty list. Resume after the reaction. |
| engine and ladder | Engine 3911 and Ladder 3919, dedicated lights, attached riders where painted, individual outlines and snow | Each can follow classic and accumulate its own hits. Solo passes are preview-only. At both 40be579 and e294b77 the documented editor pins are filtered out by the production weight list. Do not add solo trucks to that list. |
| Tow | Millstadt police pickup 250, occupied and empty cab, walking Santa, hook, winch line, spinning tires, drift, powder and breakaway | Reposition for room if needed. Santa hooks up, returns to the cab, reverses and pulls everyone free. Hits on police or Santa flash the lights and elicit “Ho ho ho!”. Never start a second tow during the first. |

Keep 12–22 seconds before the first winter pass and 120 seconds of visible time between passes. The draw weights are .34 classic and .22 each for chaos, roof and reindeer, excluding broken entries and the immediate previous choice when alternatives exist. Roof versions and eligible seats split equally. Classic has a .30 chance of a follower, split equally. Hits over 5 snow stages stop a truck or follower at 12. Riders bury to their eyes at 10. A roof hit knocks Gabby off only once until she returns. Preserve target leading, held throws, Time Out, tab visibility and lane coordination. Limited resources and reduced motion select the page-specific tow or list still in winter and suppress regular travel.

## Crew, games and places

The following map records how to find each scene. Unless a change is specified the creative action remains in the incoming code. A moved source file is not evidence that the visible scene survived. Check contact, occlusion, responsiveness, timing, interaction and reset in a browser.

| Scene and trigger | Cast, action and continuity | Preservation check |
| --- | --- | --- |
| Roofline and SHAKE | Left to right, Kenny, Kalista, Braeden, Dylan, Gabby, Jen. Preserve the coal motif, sombrero, Jen's starred tree hat, individual calm, scared, straining and mad faces, articulated kicks, grip masks, pouches, bulb swags and TV gap. | A visitor hit or slipping grip can drop a person. A passing snowball can swing and startle them. Test touch, the permission invitation, wire ripple, single and group falls, reload and the last fall unlocking the fireplace. |
| Station TV | A moon, stars, snow-laden pines, village, countdown, room, weather and clock surround the recurring crew loop. One, two or three drop in random order. Heist first, then Gabby. Dr. Hsu enters from the left carrying the wooden extension ladder, extends and steadies it, waves everyone back up and carries it out. | Keep this reset separate from Santa's rescue. The station now loads its winter scene independently. No public menus, trinkets or game controls. Reduced motion keeps the crew on the lights. |
| Room, TV and fire | Living-room video and still, stockings, hearth, embers, soot, steam, hiss lettering, dimming, sparks, trick-candle relight. Snowball hits the peeking Santa instead during his window and draws “Ho ho ho!”. | Distinguish a painted sound effect from audio. Keep the 1990s TV glass, expandable player, muted start, local recording option, retry, offline fallback and movie-page exclusion. The soundtrack is Christmas Saves the Year by Twenty One Pilots. The newer player dropped persistent automatic unmuting. |
| Village postcard | Tin Man water tower, corner store, former firehouse, St. James, snowy roofs, tree, snowman, flag, gifts, lamps, lit windows, wordmark and countdown to Christmas morning Central time. Fish stand, Fishing Santa, rod, swinging trout, rose beagle on his doghouse and the Grinch. | Keep the village anchor, foreground snowbanks and occlusion, full-screen sideways snow globe, turn hint and exit. The bell tower plays the opening of Joy to the World in D on request. |
| Fleet and corner store | Tap 3925, 3935, 3926 and Old No. 5 individually for their beacons. The woman with the hymnal, grandfather with the lantern and boy sway independently and throw. | Crew rise individually from behind each rig, wave, wind up, throw and duck. Only the exposed part is hittable. The vendor's offered mug is a hidden button that delivers cocoa and “Enjoy your hot cocoa!” |
| Snowbank chiefs | Scroll down intentionally to reveal Jen and Kenny in Santa hats. Kenny keeps his coal. Scroll up to bury them. | Tap for incoming ball, mad face, wind-up, return and lens splat. Layout movement alone must not trigger them. |
| Gift thief | Twenty-two clues and hiding positions from the shop door to the two drifts. Peek, raise finger, shush, adjust lighting, scale and cover for each hiding place. | Find, then hit five times within 2.4 seconds to knock him down. The medics collect him. He hides again using the shuffled session deck. Preserve hints, rounds and storage fallback. All clues appear under WinterVillageHunt in the lines register. |
| Rink | Speed skater, girl in red, green jacket with snowball, Dylan's dip and 3½-turn triple axel with backward landing, and the rare Red Wings versus Blues puck chase and collision. | Keep depth sorting, passing, still positions, throw reactions, delayed falls during an airborne jump and three-hit knockdowns. Simulation, clock and renderer moved from WinterStreet into winter/rink. |
| Medics | The white Transit, yellow paramedic unit and white box rotate. Crew wheel in the stretcher, lower, bend, lift, raise and transport. | Other skaters make room. Keep queued patients in order, including the thief. Resume skating and avoid duplicate pickups. |
| Mylie's cocoa run | Mylie walks in from the left, turns toward the vendor, takes a cup, bounces, sips with steam and a heart, then steps onto the ice. Dylan glides in and waits. She raises her cup and both glide out right. | Check the vendor's handoff and planted blades. Preserve the distinct painted walk, stand and skate rigs. This separate performance takes no clicks. |
| Snowball fight | Fighters throw from raised hands at one another, Santa and the screen. Visitors throw back. Portraits on the leadership page spin faster on repeated hits. | Preserve hit masks, burst and splat, target-only roles, hand anchors, projectile cleanup, menu, typing and modal exclusions, and the persistent Time Out choice. Foreground figures must yield to the convoy. |
| Opt-in snowball game | Added by cf1610f. Three lanes, Kalista, Dylan, Braeden and Dr. Hsu. A 30-second round has three escalating waves. Practice ends at ten hits. | Count throws at release. Score 10 times streak capped at 3× plus 10 for wind-up. An enemy throw resets the streak. Hold the clock and ball in pause. Keep separate from the ambient preference. |
| Pop-ups | Classic, wave, peek, serenade, flip, solo caroler, trio and the rare duet. A person is reserved for only one competing act. Audrey and Debbie have boosted debuts. Floor, drift and both corners use different placements. | Preserve the 5–9 second gaps, return button and Alt+Shift+S. The cast, acts, effects, geometry and art moved from WinterSnowballAmbush into winter/ambush. Verify hits interrupt the old act cleanly. |
| Trinket hunt | Four Trash the Dragon poses, perched, flying, sitting and snowflake. Twelve Neds, jester, peeking, nutcracker, reindeer, cocoa, skating, caroling, gift-box, medic, snowman, pajama and star. | Keep all 16 slugs including gingerbread-elf for Gift-Box Ned. One or two eligible figures hide behind real layout edges, seeded by page, season and Chicago date. Hop, morph, stocking jiggle, sparkle, count and collection survive navigation. Preserve protected exclusions. Now split under winter/trinkets. |
| Ornament shelf | Lantern lights the station. Wind-up engine shows Old No. 5. Globe reveals skaters. Stocking reveals Snoopy. Star shines over town. Present reveals cocoa. | Keep the six route groups, seasonal collection, replay, close and focus return. This collection is separate from the trinket stocking. |
| Parade | Market, fleet, rink, play, press and charity scenes each cast five from the beagle, Grinch, engine, carolers, neighbors, family, solo skater and cocoa stall. | Preserve exact slot order in WinterStreetParade, lamps, ice, steam, running lights, flakes, boughs, drift and compact staff rendering. The incoming SiteShell directly mounts this component only for standalone routes. Check public reachability before assuming it is visible. |
| Seasonal design | Snow at three depths, lights, tree and portrait details, seasonal crew photo, logos, ribbons, leader garland and holly, trim, station and financial share art. About's gingerbread mission, vision and values house keeps its candy, icing, twine, windows, bulbs and crest. | Keep Chicago cutoffs, preview and emergency override precedence. Inspect normal first response separately. New dynamic imports and weather-aware snowfall should leave ordinary pages free of holiday payloads. |
| Other holidays | Five-second photo greeting, tributes, confetti, fireworks or snow on the 17 dates listed in lib/seasonal/holiday.ts. The navy paramedic turkey flies during Thanksgiving week. | Keep its Star of Life, flap speed, wave, depth and direction. Do not confuse this bird with the refrigerator chase. |
| Year-round interactions | Original photos and carousel controls, prayer, call totals, gallery viewer, regular ambulance, service links and the single hero financial entry. Kids Club keeps its ambulance explorer, guided call, decision practice, activities, badges and printables. ECG retains its student and clinician levels, daily, practice and timed modes, keyboard answers, pause, feedback and restart. | Keep content and destinations intact. Check keyboard focus, motion pause, image fit and mobile reachability. Do not touch operational tools or send data to exercise a scene. |

### Pop-up dialogue and reactions

The standard four crew members are Kalista, Braeden, Dylan and Dr. Hsu. Audrey, Debbie, Mylie and Gabby are the additional peek actors. Classic and wave usually take one or two hits. A returning actor can scoop and throw again. Peeks can take two or three. A third hit can turn a character green before they sink. Braeden can only peek when holding his guitar.

- Mylie and Gabby accumulate snow with “Hey!”, “Brrr!” or “No fair!”. Mylie wriggles, says “Mmmph!” and sinks. Gabby bursts out seated and cross with “Seriously?!”.
- Braeden greets with “¡Feliz Navidad!”, strums and finishes with “¡Olé!”. A first hit makes a sour note, “¡Ay!” and faster playing. A second ends the act with “¡Ay, ay, ay!”.
- Dylan waves with “Watch this!”, crouches, flips, lands and delivers the original “Ta-da!”. A hit produces “Whoa!” and a tumbling exit.
- Curly and straight-haired soloists and the full or half trio use the eight song bubbles in the lines register. Preserve “♪ Merry Christmas! ♪”, “Hmph!”, the soloist's louder “♪ FA LA LA LA LA!”, the little singer's answering throw with “♪ …fa la la!” and “Fiddlesticks!” when they give up. A wide-screen duet can pair the serenade with a singer or the trio.

### Local review shortcuts

Start with `?preview=ve&season-preview=winter` and add one scene parameter at a time. The ordinary site must retain its own triggers. Use `gag-preview=now`, `mylie-preview=now` or `seek`, `dylan-preview=now`, `hockey-preview=now`, `turkey-preview=now`, `fight-thrower`, `medic-preview=now` with `medic-unit` and `medic-person`, or `pop-preview` with `pop-person`, `pop-edge` and `pop-tough`. For the convoy use `driveby-variant`, `driveby-follower` and `driveby-mylie`. Verify the actual rendered vehicle, speaker and scene. A URL alone does not establish that the requested variant played.
