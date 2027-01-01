# Code 3 Jam

The EMS Arcade entry opens [Code 3 Jam](/games/code-3-jam/index.html). The checked-in page runs directly in a WebGL 2 browser. Quick play starts Millstadt EMS versus Millstadt Fire at Millstadt Panthers. Set up game offers agency, uniform, player, court and big-head choices.

**Set up game → Players** opens four rotating previews. Pick from 16 fictional players independently for each spot, including CPU slots, or use **Shuffle** for four different players. On Xbox press Y in setup to open the lineup. Move up or down to change slots and left or right to choose a player. Press X to turn the models and Y to return. Numbers stay with their slots. Appearance never changes stats or abilities. The LAN host selects the lineup and all clients see the same choices. No personal profiles are saved.

## Local gyms

Open **Gyms** from the title or **View gyms** in local setup. Use the arrows or D-pad to switch gyms. **Change view** or controller X cycles through the two ends and the sidelines. **Use court** takes the selection to setup. All three gyms are unlocked immediately. LAN hosts choose the gym under **Court**. Station 39 and the two secret courts keep their original IDs and unlock rules.

See [the reference notes](GYMS.md) for school photographs and the limits of the reconstruction.

## Play

Quick play starts on **Rookie**. Drive right and press Shoot near the hoop to dunk with one button. On touchscreens, Shoot changes to Dunk within 5.4 metres. Pass changes to Call when your CPU teammate holds the ball. Your team gets 20 seconds to shoot, extra protection after a catch, and more accurate jump shots inside 12 metres. Opponents run slower, give you room and attempt fewer blocks and shoves.

Choose **Set up game → Difficulty → Pro** for the original challenge. Rookie is available solo or with both players on the same team. Both teams in Pro, head-to-head and LAN games use the original 15-second clock and turbo dunk controls. The game determines the difficulty at tip-off, so unplugging a controller cannot change it.

Four two-minute quarters make up a game. A live shot can beat the horn. Ties go to one-minute overtime periods until one team wins. The home team attacks right and the away team attacks left. The triangle under the score marks possession.

| Action | Keyboard 1 | Keyboard 2 | Xbox controller or USB stick |
| --- | --- | --- | --- |
| Move | WASD | Arrows | Left stick or D-pad |
| Shoot or block | Space | K | A or button 1 |
| Pass, call for the ball or shove | E | L | X or button 3 |
| Alley-oop | Q | I | Y or button 4 |
| Turbo | Left Shift | J | B, RB, RT or button 2 |
| Dunk near the rim | Left Shift + Space | J + K | RT + A |
| Pause or resume | P or Escape | P or Escape | Menu (Start) |

Assign the four slots independently. P1 and P2 play together against P3 and P4. For a head-to-head game on one keyboard, assign Arrows to P3. Quick play accepts WASD and the most recently used pad. Press A on a connected Xbox controller to start Quick play. To pick a team first, press Down and then A from the title screen. Setup assigns the active pad to P1 until you manually assign slots. Use up and down to move through the settings, left and right to change a choice, A to confirm and B to go back. Press X to turn both players around. Press Menu to tip off. In a local match, the CPU covers a disconnected pad’s slot until it reconnects at that index. A digital arcade stick can report axes or D-pad buttons. A keyboard encoder should send a keyboard layout from the table. Touch controls operate the first human slot. Empty slots use the CPU.

Use turbo and shoot within 4.8 metres for a dunk. Pass the ball up high when the receiver is near the rim to finish an alley-oop. The first slam breaks the backboard. Three consecutive baskets by the same player ignite unlimited turbo, longer dunks and more accurate shooting until someone else scores. The meter above each player shows remaining turbo. Make a dunk to open Night Watch or catch fire to open Heat Wave. In LAN play only your own slot earns unlocks on your device.

## Local network

Use Node 22 or newer. From the website checkout run the following commands.

```sh
cd components/games/code-3-jam
npm ci
npm run lan
```

1. Use a trusted private network. The host prints its address and a fresh six-digit code. Open the same private IPv4 address on every device, including the host. The loopback address works only on the host computer.
2. Choose **LAN play**, enter the code and choose an open position and input. To enter the code from a controller, move up or down to change a digit and left or right to choose its position. A advances to the next digit or field. Each device takes one slot. The first player sets the teams and starts the match. Other slots remain available for late arrivals.
3. A pause applies to everyone. A disconnected player is replaced by the CPU. If the host player leaves, the next occupied slot takes over. Stop the server with Control-C. Restarting issues a new code. Set `JAM_PORT` to change the default port of 3932.

The server holds a single room in memory, runs the simulation at 60 Hz and sends snapshots at 30 Hz. It only serves a fixed list of game files and checks the socket origin against its own local address. It requires loopback or RFC 1918 IPv4. Guest Wi-Fi isolation and host firewall rules can prevent connections. Keep the port off the public internet. The join code controls entry, and plain HTTP traffic is unencrypted.

### HTTPS

An HTTPS page generally cannot open a plain `ws://` socket on a LAN. This is [mixed content](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications#security_considerations). The public page and offline cabinet contain no socket client. Their LAN button explains how to open the local host instead. The host serves both the game and its same-origin socket. It defaults to HTTP with WS. Some browsers limit gamepad access to secure contexts. On the host, use http://127.0.0.1:3932/ for controller play. On other devices use trusted HTTPS if controllers are unavailable on the HTTP address.

For HTTPS with WSS, supply a matching locally trusted certificate and key outside the repository. The certificate must cover the exact LAN IP address and every device must trust its issuer. Never put a private key in the public folder.

```sh
JAM_TLS_CERT=/path/to/lan-cert.pem JAM_TLS_KEY=/path/to/lan-key.pem npm run lan
```

## Roster and artwork

Edit [teams.js](teams.js) to change the agency roster. The shared player appearances are in [looks.js](looks.js). Each agency entry has a stable ID, display name, abbreviation, three colors, verification URL and notes about the uniform palette. Colors approximate real uniforms, apparatus and insignia for gameplay. They are not certified brand values. O’Fallon-Shiloh EMS and Dupo Fire & EMS each have one entry. The fire coverage for Shiloh and Fairview Heights spans multiple providers. Agency sources never load during play.

All 33 entries include insignia sources. Many are department graphics or patches extracted from municipal publications. Some are photographs of actual uniform embroidery, including the Freeburg police chief's chest insignia. O'Fallon-Shiloh EMS uses its agency coin and MedStar uses its published anniversary logo. See each team's `insignia` record for the source and any crop. The game uses local PNGs with exterior backgrounds masked where applicable. No mark was invented or redrawn. A reference identifies the artwork and does not establish permission or an endorsement.

Keep the original website logo at `public/assets/logos/millstadt-ems.png`. Other teams use `public/assets/logos/jam-<id>.png` so sibling arcade titles can manage their own files. Keep proportions and transparent edges when replacing a file. Update its source in the roster, rebuild, then review and pin the corresponding District 39 artwork. Unavailable images fall back to plain initials. All three uniforms, the scoreboard and the home court use the same local PNG.

The 3D uniform preview and live players use the same models. Click or drag either player in setup for a closer look at the front, sides and back. The logo, numbers, panels and stitching share a texture on the jersey. A lightweight animation deforms the fabric with each stride, turn, reach, jump and landing. Each shorts leg bends with the player’s thigh and stays anchored at the waist. These basketball uniforms are original game designs.

The title illustration was generated for this project. Three.js builds the players, ball, effects, hoops and court from original geometry and textures. The website's existing Redline fonts use their included licenses. The Three.js license ships in the bundle. Web Audio creates court sounds. The broadcast uses Power, a pre-rendered AI announcer, and field recordings of real crowds. See CREDITS.md for sources, licenses and edits. Open Controls → Audio mix or Pause → Audio mix. Adjust each slider with touch, arrows, or the controller D-pad. Play sample previews a dunk at the selected levels. The preview respects mute. Browser autoplay rules can require one tap or keypress when starting by controller alone.

The HUD rotates short text calls separately from spoken dialogue. The shared mixer in arena-audio.js uses the crew.js index to decode individual lines from crew.mp3. Music and crowd recordings are in music.mp3 and stands.mp3. Keep all six audio files, including the credits, together. The build embeds the recordings in the offline script. The mixer uses separate buses and briefly lowers the house sound during dialogue. It does not request a microphone, live speech service or credentials.

Run `npm run build`, then `npm test` from this folder. The browser script is bundled without the server, references or development libraries. Review its SHA-256 and update the corresponding entry in the website's ESLint config. Lint the editable source, including the host and tests. The game only stores audio preference and court unlocks under `mems.jam.v1`. It uses no accounts, score service, cookies, external analytics, CAD feed or portal data.

Build District 39 with `DISTRICT39_SITE` pointing to this website checkout. Follow the cabinet review instructions in the District 39 native README before accepting new assets. The offline build uses local fonts and approved logos, a separate public storage namespace, gamepad forwarding, pause/dispose events and return to the arcade. Find a cabinet via **Arcade machines** in the District 39 pause menu.
