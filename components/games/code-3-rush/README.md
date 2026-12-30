# Code 3 Rush

The EMS Arcade tile opens `/games/code-3-rush/index.html`. This standalone WebGL 2 game uses the site's existing EMS logo and two licensed typefaces from Redline. All vehicles and scenery are original procedural models. The 1.25-mile course evokes Millstadt and uses fictional street geometry. The game contains no incident or patient data.

## Play

Choose Medic 3935, Engine 3910 or the Interceptor. Tap left or right to move a lane. Holding a direction keeps changing lanes. The rig cruises automatically. Gas increases speed, braking reduces impact damage and the air horn makes nearby moving cars yield. Kits repair 20 percentage points. A finisher wins over a disabled rig. Among finishers, the higher score wins, then the faster time. If neither finishes, distance wins.

Use arrows or WASD and Space, touch controls, or a standard gamepad with the stick or D-pad, RT, LT and A. Press Escape, Menu or the on-screen pause button to pause. Audio and siren switches are separate. Solo best and preferences stay on the device.

## Two players

Open the game on two devices on one Wi-Fi network. Pick a rig on each device. Under Wi-Fi race, choose Host on one and Join on the other. Scan the host's QR in the joining game or copy its entire invite to the other device. Return the reply code the same way within 90 seconds. Each driver selects Ready. A round uses the same seeded course on both devices. Pausing freezes both games.

This is a friendly peer-to-peer competition. Clients simulate and report their own scores. There is no account, signaling server, public leaderboard, TURN relay or STUN service. Codes are private to the two players and contain temporary session information. Network isolation, WebRTC restrictions or device policies can prevent a connection. Camera access is requested only on Scan. Scanning is local and optional. Use copy/paste if unavailable, or use the hosted game in Safari or Chrome if a packaged browser cannot pair.

## Rebuild

Run `npm ci`, `npm test` and `npm run build` in this directory. Dependencies are only for generating the standalone game bundle. The checked-in browser files in `public/games/code-3-rush` require no install. After reviewing a changed bundle, update the pinned script digest in the website's ESLint configuration and the corresponding native cabinet review. Keep the code and third-party license notices together. The District 39 packaging adapter uses the HTML entry, style sheet and script, adds frame lifecycle and maps the exit action to the arcade cabinet.
