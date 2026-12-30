# Station Bowl

The Games page links directly to `/games/station-bowl/index.html`. The static directory is also the source for the District 39 cabinet packer. Keep the relative imports, local artwork, CSS and font files together. The game requires WebGL 2. Sound is optional.

## Play

- Swipe up to throw, or drag above the ball to aim and use Bowl. Drag across the bottom of the lane to change release position. The arrows move the aim point 2 cm at a time. Adjust power and hook before releasing.
- The menu has solo, computer, and two to four player pass-and-play modes. The score at the top opens all scorecards. A frame stays blank until any strike or spare bonus is known.
- For two separate devices, open Wi-Fi play on each. On the first, host a lane. On the second, join a lane and scan the first screen or paste its invite. The first device scans or pastes the reply. Leave both pages active. The host is Player 1.
- Camera access is optional and starts only after a scanner button is pressed. Use HTTPS for camera access. If guest Wi-Fi isolates clients or the browser cannot negotiate local WebRTC, the two devices cannot connect. Use pass and play on one device instead. If the link drops, the scorecard can continue locally.

## Night Shift and replay

Choose Night Shift from the lane or open `/games/station-bowl/index.html#night`. Each player has one shot per call. Gold pins are targets. The cone drill also requires keeping the white pins upright, and the curve requires at least 25 percent hook. In All Units the three balls share the deck and each can go into a gutter independently. Ten points per pin, gold only on the cone drill. Each clear earns 100 points plus 25 per preceding consecutive clear, up to 75 extra. These points stay separate from ten-pin scores.

The daily layout changes at midnight in Millstadt. Choose New route after a local shift to shuffle it, or Play again to retry the same six calls. In Wi-Fi play choose Host Night Shift or Host a lane for standard ten-pin. Both devices use the host's layout. For local games choose Replay, R or controller Y to rewatch the previous impact without changing the outcome. On the website, the score poster and its public game QR code are generated locally. No session credentials or player data are included.

Graphics starts in Auto and lowers rendering cost when frames arrive late. Select Graphics in the game menu to switch to Smooth, which draws one pass with a lighter floor finish. Both settings run the same fixed-step physics. Use reduced motion in the device settings to suppress the camera sweep and confetti.

## Implementation

The game sends shot inputs and the host's settled rack over an ordered WebRTC data channel. Only direct local host candidates are accepted. No signaling server, STUN, TURN, account, recording or analytics are involved. QR invitations use a URL fragment. The service stores no matches. The browser saves local best scores, sound and graphics preferences under `station-bowl-v1`.

The lane uses a 3D pin deck with 180 Hz fixed steps, an analytic approach and a shared aim guide. The three balls have identical handling. Their artwork takes cues from the site’s Medic 3935, Engine 3911 and police truck. The EMS decal is a copy of `public/images/millstadt-ems/logo.png`. The unit cutout is the website’s own `public/images/millstadt-ems/medic-3935.webp`. The cover uses the game's own renderer. All sound effects are synthesized locally.

The vendored browser modules are ES module bundles produced with esbuild. Three.js 0.180.0 handles WebGL, cannon-es 0.20.0 supplies the rigid bodies, and qrcode 1.5.4 and jsQR 1.4.0 encode and decode pairing codes. The local WOFF2 files use Barlow, Barlow Condensed and Yellowtail from Fontsource. Keep the license notices and verify the exact vendor hashes when updating these libraries.

## Verification

Run from the website root.

```sh
node --test scripts/test-station-bowl-physics.mjs scripts/test-station-bowl-rules.mjs scripts/test-station-bowl-shift.mjs
node scripts/test-station-bowl-lan.mjs --serve
node scripts/test-station-bowl-match.mjs --serve
node scripts/test-station-bowl-match.mjs --serve --night
node scripts/test-station-bowl-performance.mjs --serve --full
```

Run the browser scripts separately and open each printed loopback URL. They also support automated Chromium checks without the flag when Playwright is installed. The first browser test checks pairing, QR recognition, cancellation and camera cleanup. The match tests exercise two complete game instances, scoring, turn enforcement, disconnect and local recovery. The performance test measures rolling frames and reports time in the background separately. Use the same viewport and lane count for comparisons. For a hardware check, repeat the exchange on two separate phones on the same Wi-Fi and finish a game with a tenth-frame bonus. A loopback test cannot confirm physical Wi-Fi permissions, camera focus or router behavior.
