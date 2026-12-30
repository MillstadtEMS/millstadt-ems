# District 39 First Responder Pinball

The Games directory links to `/games/first-responder-pinball/index.html`. Serve the page over HTTP(S) for ES modules. The game keeps scores and unlocks in local storage. Calendar challenges use repeatable seeds. They have no public leaderboard.

## Play

Use the left and right arrows or the two Shift keys. Hold both to cradle. Release Space to fire. A and D nudge sideways. Up and Down nudge vertically. Escape pauses. On a standard controller, use L2 and R2, LT and RT or D-pad left and right. Pull the right stick down and release, or press the bottom face button to launch. On touchscreens, press either half of the table or drag the plunger.

Choose Multiplayer, then Same Wi-Fi, Host game and Invite a player. Each guest enters a separate six-digit code in Join game within two minutes. The host starts once the seats are filled. Rescue Roll handles pairing. Scores travel directly over WebRTC with no external ICE servers. An invitation and reply can be copied privately when pairing is unavailable. To rejoin, leave the original page open and get a new invitation. The host checks the round, seat, sequence, turn, ball number and score progression. The match trusts the players' devices for individual switch hits.

## Reproduce the automated checks

Run from the repository root with Node 24.

```sh
node --test scripts/pinball/*.test.mjs scripts/pinball/physics-controls.mjs
node scripts/pinball/physics-sweep.mjs 25000 > /tmp/pinball-trials.json
node scripts/pinball/physics-report.mjs /tmp/pinball-trials.json
node scripts/pinball/sessions.mjs 400
```

The first run of the release suite passed 22 mechanical fixtures, 5 input checks and 52 match checks. The input checks include rapid presses, both triggers, D-pad, menu navigation, no accidental nudges and reset on disconnect.

| Table | Launches | At 45 s still in play | Coil assists | Full games | Missions | Achievements |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Code 3 | 25,000 | 1,463 | 35 | 50 | 25 | 25 |
| Working Fire | 25,000 | 2,776 | 16 | 131 | 25 | 25 |
| Night Patrol | 25,000 | 3,994 | 45 | 50 | 25 | 25 |
| All Call | 25,000 | 3,635 | 18 | 344 | 25 | 25 |

The 100,000-launch sweep used 4° to 10° inclines, including 1,888 multiball trials. All balls cleared the shooter. No sampled crossing, stall or out-of-bounds flag occurred. Position checks ran at 60 Hz and rail overlap checks at 15 Hz. The separate 575 full games took 2,969 launches, reached all 100 missions and achievements, unlocked all six designs, collected all 20 coins, triggered the wizard 332 times and passed 575 save round trips. These simulations do not establish physical device latency, sustained FPS or exhaustive collision safety.

Nine additional WebRTC scenarios on one Mac exercised direct data channels, 54 local pairing requests, full and short invites, all four modes, two through four peers, reconnect, rematch and eight completed player games. Final scores matched on both peers for each table. Multi-device Wi-Fi, production database behavior, mobile WebViews and physical gamepads need separate testing.

## Defects and retests

| Finding | Change and result |
| --- | --- |
| Raised flipper could pinch the sling post | Adjusted posts and slings. Maximum sampled overlap fell from 10.81 to 2.61 under the 5.5-unit limit. |
| Slow shot balanced near a wire crest | Extended coil search to wireforms, preserving direction. The marginal shot and sweep passed. |
| Ball hung behind a pivot | Raised the inlane ends. Staged catches released and transferred on both sides. |
| A collision could send an automatic feed back to the shooter | Retry after a 320 ms settle. All 26 original failures passed on replay. |
| Rails obscured switches and balls | Changed drawing order and checked all four tables and five-ball play. |
| Opening a shortcut invalidated all cached artwork | Retain the base and ordinary rails. Exercised repeated hidden-ramp activations. |
| A very short paddle press could be missed between frames | Latch a quick tap once. Checked release, pause reset, mixed keys and simultaneous buttons. |
| Departures left gaps or orphaned guests | Compact seats before countdown, reserve active seats and notify guests of shutdown. Disconnect and rejoin passed. |
| Missing ball number interrupted score handling | Reject invalid reports before transmission. Reran rules and score synchronization checks. |

## Credits

Original illustrated playfields use layered Canvas rendering with simulated depth. Wordmarks and apparatus cutouts come from existing Millstadt EMS, Fire and Police branding and fleet assets. The station and landmark miniatures are illustrations. Fonts are the local Rescue Roll copies of Barlow Condensed and Racing Sans One with the included notices. Music and fictional dispatch and announcer recordings were generated for the game. Mechanical and emergency effects use Web Audio.
