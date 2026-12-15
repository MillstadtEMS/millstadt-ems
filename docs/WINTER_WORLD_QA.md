# Winter scenes and interactions

This review covers the seasonal world surrounding the chimney performance and the road passes. The [preservation inventory](CREATIVE_PRESERVATION_INVENTORY.md) identifies the art, dialogue, controls and trigger sources. The reference is `40be579`. The incoming redesign is `e294b77`. The table separates verified behavior from visual checks that still need a device or an unblocked source.

## Findings before restoration

A local Chrome rehearsal used the incoming production build at five viewport sizes. The numbers below are CSS pixels. The crew measurement uses the lowest transformed figure box, including transparent artwork margins. The timer margin runs from the bottom of the tiles to the upper edge of the firehouse cupola hiding spot. A negative margin means the timer covers part of that band of the illustration.

| Viewport | Crew below the room | Timer margin |
| --- | ---: | ---: |
| 320 × 568 | 47 | −57 |
| 390 × 844 | 51 | −42 |
| 768 × 1024 | 0, with 65 to spare | 0 |
| 1440 × 900 | 114 | 40 |
| 2560 × 1440 | 401 | 220 |

A separate 430 × 932 preview had a −34 pixel timer margin. The incoming portrait globe misplaced the cocoa vendor at 320, 390 and 430 pixels. The sideways 932 × 430 control kept the vendor aligned. The four beacons switched on and off and the mug responded across the first five widths. A single 390 × 844 practice preview registered a hit, paused and resumed. Concurrent game previews can pause each other on focus loss. Test these individually.

## What changed and how to check it

| Feature and reference | Treatment | Verification |
| --- | --- | --- |
| Ladder 3919, wall switch and home replay | Restored Jen, Gabby, Dylan, Kalista and Kenny’s replies verbatim. Restored Santa’s original last-rescue cue and condition. Kept the two unchanged replies, replay, newer closing lines and the switch’s fictional rescue labels. | Check that a full rescue lowers all six from right to left, including the original final line. End and replay should restore the crew and return the page to use. Check the still performance separately. |
| Pop-ups and carolers | Restored Dylan’s original landing and 1.9-second read after the boot-contact puff. Source moved from WinterSnowballAmbush to winter/ambush. Kept the later radio asides, cast reservations and existing musical reactions. | Test the exact line, then observe the flip, wave, peek, duet, serenade, solo and trio. A hit should interrupt the current performance without a ghost bubble. |
| Roofline and SHAKE | Kept the six positions, hats, expressions, grip masks and separate motion. Capped public rig size against the painted banner. The dynamic room now reserves 200 pixels on desktop and an approximation of the painted height on phones while loading. | Inspect the first frame, loaded room, keyboard aim and wall switch. Verify the SHAKE invitation and physical grip response on a motion-capable phone. |
| Fireplace and turkey heist | The editor’s forced chimney preview temporarily clears the hanging crew without knocking them down. Ordinary unlock, shared reservation, turkey poses, refrigerator, roast and chase remain separate. | Confirm all six return after editor playback and that ordinary visits still require the last drop. Check turn order separately on the station. |
| TV, fire, smoke and music | A muted TV held during a tab change can resume its picture when visible. Silent playback no longer interrupts a different audible tab. The local audio fallback now attaches the room observers when it switches to video. | Check opt-in sound and expansion. Local fixtures block external video, so the actual soundtrack, cross-tab audio and provider retry need a separate live-media check. |
| Postcard, fish stand and street | Moved the title and clock above the painting on narrow phones. The painted town keeps the original 2:1 coordinates. Reduced the stack inside smaller globes. The clock, stand, trout and fleet lights can rest offscreen. | Read the timer and inspect the upper shop windows, flag and cupola. Toggle all four vehicle lights and take the mug. The bell tower was present in the rehearsal. Its tune was not played. |
| Snow globe and gift thief | The exit receives focus, Tab stays inside the globe and Escape returns to its opener. Keyboard search projects the lens through the same rotation as the painting. No modal exclusion was added to the snowball game. | Check both phone orientations. Search with arrows, fine-step with Shift and test the lens with Enter. Check all 22 hiding places and the five-hit transport independently of the clue controls. |
| Cocoa run, rink and medics | Corrected coordinates for the turned rink and booth. The shared frame clock pauses outside the viewport. A short return resumes in place, and an unattended scene releases its actors. Decode timers are cleared. The skating simulation, axel, hockey, collision queue, stretcher and three response units keep their existing code. | Compare vendor and stall bounds after rotation. Watch the mitten transfer, sip, heart, paired skate and exit. Verify a three-hit fall and queued transport while the remaining skaters make room. |
| Snowbank chiefs, fleet medics and ambient fight | Preserved deliberate-scroll reveals, coal, aiming, ducking, hand anchors, shot cleanup, Time Out and lane priority. | Verify a visitor throw and a return, then scroll back up. Check that passive layout changes cannot pop the chiefs up. |
| Timed game and practice | Each portrait now uses its painted width and height in the lane, including the sidearm release. Scoring, three waves, practice target and paused clock are unchanged. | Check 1, 2 and 3 shortcuts, a bonus windup, pause, resume and close. Compare the release with the painted throwing hand. |
| Trinkets and ornaments | Kept all four dragons, twelve Neds, the Gift-Box Ned storage key, six route-specific ornaments and separate collections. | The tests check each collectible file and protected exclusions. Route-specific ornaments require the real route. The isolated fixture has a shared browser pathname, so it cannot certify correct selection. |
| About and seasonal artwork | Paused the gingerbread house’s bulbs, stars, chimney smoke and snow glints while hidden. Kept its three roof sizes, mission text, crest, twine and decorative art. The other seasonal photo, logos, garland, greeting and leadership elements are unchanged here. | Scroll away and back. Check reduced-motion styling and legibility of the mission panels at phone and desktop widths. |
| Station, parade and calendar | Station presentation, crew reset, clocks and weather remain separate. Both reference and incoming shells mount the compact street parade on standalone routes. No public parade was added. Weather snow and Chicago calendar cutoffs retain their existing logic. | Verify station in its own environment. The local fixture blocks station and staff routes. Check calendar and motion regressions through the existing boundary suites. |

## Reproducible checks

Run `node --import tsx --test scripts/test-winter-world.ts` from the project root. The seven checks cover rotated and unloaded stall geometry, the keyboard lens coordinate, the four throwers, collectible art and exclusions, room eligibility and historical dialogue. The isolated TypeScript and lint checks passed before integration. These checks do not establish visual timing or physical touch behavior.

The rehearsal did not send forms, sign in or contact an external media provider. Viewport emulation does not exercise actual phone rotation locks, sensor permission prompts or the vehicle browser. The measurements above describe the incoming build. Use the phase log for the integrated comparison.
